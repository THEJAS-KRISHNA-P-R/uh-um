import { useEffect, useCallback, useRef } from 'react';
import { useFaceMesh } from './ai/useFaceMesh';
import { useSpeechRec } from './ai/useSpeechRec';
import { useSyncStore } from '../store/useSyncStore';
import type { GazeAnalysis, FillerWordMatch } from '../types';
interface UseAnalysisEngineOptions {
    videoElement: HTMLVideoElement | null;
    enabled: boolean;
}
interface UseAnalysisEngineReturn {
    isReady: boolean;
    isRunning: boolean;
    start: () => void;
    stop: () => void;
    faceMesh: {
        isLoading: boolean;
        isRunning: boolean;
        error: string | null;
    };
    speech: {
        isSupported: boolean;
        isListening: boolean;
        error: string | null;
    };
}
export function useAnalysisEngine({
    videoElement,
    enabled,
}: UseAnalysisEngineOptions): UseAnalysisEngineReturn {
    const setGazeAnalysis = useSyncStore(state => state.setGazeAnalysis);
    const addFillerWord = useSyncStore(state => state.addFillerWord);
    const setTranscript = useSyncStore(state => state.setTranscript);
    const setFaceMeshStatus = useSyncStore(state => state.setFaceMeshStatus);
    const setSpeechStatus = useSyncStore(state => state.setSpeechStatus);

    const updateMetrics = useSyncStore(state => state.updateMetrics);
    const sessionStartTime = useSyncStore(state => state.sessionStartTime);
    const transcript = useSyncStore(state => state.currentTranscript);

    const isStartedRef = useRef(false);

    const handleGazeUpdate = useCallback((analysis: GazeAnalysis | null) => {
        setGazeAnalysis(analysis);
    }, [setGazeAnalysis]);

    const handleExpressionUpdate = useCallback((smile: number) => {
        // Calculate WPM on the fly
        let wpm = 0;
        if (sessionStartTime) {
            const minutes = (Date.now() - sessionStartTime) / 60000;
            // Wait a bit to stabilize, but also handle short durations gracefully
            if (minutes > 0.05) {
                const wordCount = transcript.trim().split(/\s+/).filter(w => w.length > 0).length;
                wpm = Math.round(wordCount / minutes);

                // Clamp WPM to realistic values (prevent initial spikes)
                // If it's the first 10 seconds (0.16 min), cap at 200 to allow settling
                if (minutes < 0.2) {
                    wpm = Math.min(wpm, 300);
                }
            }
        }
        updateMetrics(wpm, smile);
    }, [sessionStartTime, transcript, updateMetrics]);

    const handleTranscript = useCallback((transcript: string, interim: string) => {
        setTranscript(transcript, interim);
    }, [setTranscript]);

    const handleFillerDetected = useCallback((fillers: FillerWordMatch[]) => {
        fillers.forEach(filler => addFillerWord(filler));
    }, [addFillerWord]);

    const faceMesh = useFaceMesh({
        videoElement,
        enabled,
        onGazeUpdate: handleGazeUpdate,
        onExpressionUpdate: handleExpressionUpdate,
    });
    const speech = useSpeechRec({
        enabled,
        onTranscript: handleTranscript,
        onFillerDetected: handleFillerDetected,
    });
    useEffect(() => {
        setFaceMeshStatus(faceMesh.isLoading, faceMesh.isRunning, faceMesh.error);
    }, [faceMesh.isLoading, faceMesh.isRunning, faceMesh.error, setFaceMeshStatus]);
    useEffect(() => {
        setSpeechStatus(speech.isListening, speech.error);
    }, [speech.isListening, speech.error, setSpeechStatus]);
    const start = useCallback(() => {
        if (isStartedRef.current) return;
        isStartedRef.current = true;

        // Reset speech transcript for the new session to prevent history pollution affecting WPM
        speech.resetTranscript();

        faceMesh.start();
        speech.start();
    }, [faceMesh, speech]);
    const stop = useCallback(() => {
        isStartedRef.current = false;

        faceMesh.stop();
        speech.stop();
        setGazeAnalysis(null);
    }, [faceMesh, speech, setGazeAnalysis]);
    const isReady = !faceMesh.isLoading && videoElement !== null && speech.isSupported;
    const isRunning = faceMesh.isRunning || speech.isListening;
    return {
        isReady,
        isRunning,
        start,
        stop,
        faceMesh: {
            isLoading: faceMesh.isLoading,
            isRunning: faceMesh.isRunning,
            error: faceMesh.error,
        },
        speech: {
            isSupported: speech.isSupported,
            isListening: speech.isListening,
            error: speech.error,
        },
    };
}
