export interface FillerWordMatch {
    word: string;
    timestamp: number;
}
export interface SpeechAnalysis {
    transcript: string;
    interimTranscript: string;
    fillerWords: FillerWordMatch[];
    fillerCount: number;
    isListening: boolean;
}
export interface SpeechRecState {
    isSupported: boolean;
    isListening: boolean;
    error: string | null;
    transcript: string;
    interimTranscript: string;
    fillerWords: FillerWordMatch[];
    totalFillerCount: number;
}
export interface WebkitSpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    abort(): void;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onend: (() => void) | null;
    onstart: (() => void) | null;
}
declare global {
    interface Window {
        webkitSpeechRecognition: new () => WebkitSpeechRecognition;
        SpeechRecognition: new () => WebkitSpeechRecognition;
    }
}
