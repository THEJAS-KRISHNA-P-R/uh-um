// filepath: src/hooks/ai/useSpeechRec.ts
import { useEffect, useRef, useCallback, useState } from 'react';
import { getSpeechRecognitionConstructor } from '../../utils/browserSupport';
import { detectFillerWords } from '../../utils/fillerDetector';
import type { FillerWordMatch } from '../../types';

interface UseSpeechRecOptions {
    enabled: boolean;
    language?: string;
    onTranscript?: (transcript: string, interim: string) => void;
    onFillerDetected?: (fillers: FillerWordMatch[]) => void;
}

interface UseSpeechRecReturn {
    isSupported: boolean;
    isListening: boolean;
    error: string | null;
    transcript: string;
    interimTranscript: string;
    start: () => void;
    stop: () => void;
    resetTranscript: () => void;
}

export function useSpeechRec({
    enabled,
    language = 'en-US',
    onTranscript,
    onFillerDetected,
}: UseSpeechRecOptions): UseSpeechRecReturn {
    const [isSupported] = useState(() => getSpeechRecognitionConstructor() !== null);
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcript, setTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const processedTextRef = useRef<string>('');
    const lastFillerTimeRef = useRef<number>(0); // To prevent double-counting
    const isIntentionalStop = useRef(false);

    const initializeRecognition = useCallback(() => {
        if (recognitionRef.current) return;

        const SpeechRecognitionClass = getSpeechRecognitionConstructor();
        if (!SpeechRecognitionClass) {
            setError('Speech recognition is not supported in this browser');
            return;
        }

        const recognition = new SpeechRecognitionClass();
        recognition.continuous = true;
        recognition.interimResults = true; // CRITICAL: We need interim results to catch 'um'
        recognition.lang = language;

        recognition.onstart = () => {
            console.log("🎤 Speech Recognition Started");
            setIsListening(true);
            setError(null);
        };

        recognition.onend = () => {
            console.log("🎤 Speech Recognition Ended");
            setIsListening(false);

            if (!isIntentionalStop.current && enabled) {
                console.log("🔄 Restarting speech recognition...");
                setTimeout(() => {
                    try {
                        recognition.start();
                    } catch (err) {
                        console.error("Restart failed:", err);
                    }
                }, 300);
            }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            console.error("Speech Error:", event.error);
            setError(`Speech error: ${event.error}`);
        };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let finalTranscript = '';
            let currentInterim = '';

            for (let i = 0; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript + ' ';
                } else {
                    currentInterim += result[0].transcript;
                }
            }

            console.log('📝 Final:', finalTranscript || '(none)');
            console.log('💬 Interim:', currentInterim || '(none)');

            // 1. UPDATE STATE
            const fullTranscript = (transcript + finalTranscript).trim();
            setTranscript(fullTranscript);
            setInterimTranscript(currentInterim);
            onTranscript?.(fullTranscript, currentInterim);

            // 2. DETECT FILLERS IN FINAL TEXT (Standard detection)
            // Use diffing to only scan NEW text, not the whole history
            const newText = finalTranscript.trim();
            if (newText && newText !== processedTextRef.current) {
                // Get only the newly added portion
                const addedText = newText.slice(processedTextRef.current.length).trim();

                if (addedText) {
                    console.log('🔎 Scanning final text:', addedText);
                    const fillers = detectFillerWords(addedText);
                    if (fillers.length > 0) {
                        // Check if we just caught this in interim (Ghost Hunter)
                        // This prevents double counting the same "um"
                        const now = Date.now();
                        const timeSinceLastGhost = now - lastFillerTimeRef.current;

                        // If it's been less than 2 seconds since ghost hunter caught something,
                        // it's likely the same word becoming final. Ignore it.
                        if (timeSinceLastGhost > 2000) {
                            console.log('🎯 Final filler detected:', fillers);
                            onFillerDetected?.(fillers);
                        } else {
                            console.log("🚫 Deduplicated filler (already caught by Ghost Hunter)");
                        }
                    }
                }
                processedTextRef.current = newText;
            }

            // 3. THE "GHOST HUNTER" (Interim Detection for Um/Uh)
            // Check interim results specifically for short sounds that Chrome deletes
            if (currentInterim.length > 0) {
                const now = Date.now();
                // Only run this check if we haven't caught a filler in the last 1.5 seconds
                // This prevents counting the same "um" 50 times as it flickers
                if (now - lastFillerTimeRef.current > 1500) {
                    console.log('👻 Ghost Hunter scanning interim:', currentInterim);
                    const interimFillers = detectFillerWords(currentInterim);

                    // We only care about "short" fillers here (um, uh, ah)
                    // Long ones (actually, basically) usually survive to the final transcript
                    const shortFillers = interimFillers.filter(f =>
                        ['um', 'umm', 'ummm', 'ummmm', 'uh', 'uhh', 'uhhh', 'uhhhh', 'hmm', 'hmmm', 'er', 'err', 'ah', 'ahh', 'eh', 'ehh'].includes(f.word)
                    );

                    if (shortFillers.length > 0) {
                        console.log("👻 Caught Ghost Filler:", shortFillers[0].word);
                        onFillerDetected?.(shortFillers);
                        lastFillerTimeRef.current = now; // Reset timer
                    }
                }
            }
        };

        recognitionRef.current = recognition;
    }, [language, enabled, transcript, onTranscript, onFillerDetected]);

    const start = useCallback(() => {
        if (!recognitionRef.current) {
            initializeRecognition();
        }

        if (recognitionRef.current && !isListening) {
            isIntentionalStop.current = false;
            try {
                recognitionRef.current.start();
            } catch (err) {
                console.log("Start called but already active");
            }
        }
    }, [initializeRecognition, isListening]);

    const stop = useCallback(() => {
        isIntentionalStop.current = true;
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    }, []);

    const resetTranscript = useCallback(() => {
        setTranscript('');
        setInterimTranscript('');
        processedTextRef.current = '';
    }, []);

    useEffect(() => {
        if (enabled && isSupported) {
            initializeRecognition();
        }
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
                recognitionRef.current = null;
            }
        };
    }, [enabled, isSupported, initializeRecognition]);

    return {
        isSupported,
        isListening,
        error,
        transcript,
        interimTranscript,
        start,
        stop,
        resetTranscript,
    };
}