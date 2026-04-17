import type {
    GazeAnalysis,
    FillerWordMatch,
    CameraPermissionState
} from '../types';
export interface GazeSlice {
    isLookingAtCamera: boolean;
    gazeConfidence: number;
    leftEyeRatio: number;
    rightEyeRatio: number;
    setGazeAnalysis: (analysis: GazeAnalysis | null) => void;
}
export interface FillerSlice {
    fillerWords: FillerWordMatch[];
    totalFillerCount: number;
    currentTranscript: string;
    interimTranscript: string;
    addFillerWord: (word: FillerWordMatch) => void;
    setTranscript: (transcript: string, interim: string) => void;
    resetFillerCount: () => void;
}
export interface CameraSlice {
    permissionState: CameraPermissionState;
    cameraError: string | null;
    isInitializing: boolean;
    setPermissionState: (state: CameraPermissionState) => void;
    setCameraError: (error: string | null) => void;
    setIsInitializing: (isInitializing: boolean) => void;
}
export interface SessionSlice {
    isSessionActive: boolean;
    sessionStartTime: number | null;
    currentWPM: number; // Words Per Minute
    smileScore: number; // 0.0 to 1.0
    startSession: () => void;
    endSession: () => void;
    updateMetrics: (wpm: number, smile: number) => void;
}
export interface AIStatusSlice {
    isFaceMeshLoading: boolean;
    isFaceMeshRunning: boolean;
    faceMeshError: string | null;
    isSpeechListening: boolean;
    speechError: string | null;
    setFaceMeshStatus: (loading: boolean, running: boolean, error: string | null) => void;
    setSpeechStatus: (listening: boolean, error: string | null) => void;
}
export type SyncStore = GazeSlice & FillerSlice & CameraSlice & SessionSlice & AIStatusSlice;
