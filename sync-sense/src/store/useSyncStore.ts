import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { SyncStore } from './types';
import type { GazeAnalysis, FillerWordMatch, CameraPermissionState } from '../types';
export const useSyncStore = create<SyncStore>()(
    devtools(
        subscribeWithSelector((set, get) => ({
            // Gaze Slice
            isLookingAtCamera: false,
            gazeConfidence: 0,
            leftEyeRatio: 0.5,
            rightEyeRatio: 0.5,
            setGazeAnalysis: (analysis: GazeAnalysis | null) => {
                if (analysis === null) {
                    set({
                        isLookingAtCamera: false,
                        gazeConfidence: 0,
                        leftEyeRatio: 0.5,
                        rightEyeRatio: 0.5,
                    });
                } else {
                    set({
                        isLookingAtCamera: analysis.isLookingAtCamera,
                        gazeConfidence: analysis.confidence,
                        leftEyeRatio: analysis.leftEyeRatio,
                        rightEyeRatio: analysis.rightEyeRatio,
                    });
                }
            },
            // Filler Slice
            fillerWords: [],
            totalFillerCount: 0,
            currentTranscript: '',
            interimTranscript: '',
            addFillerWord: (word: FillerWordMatch) => {
                set((state) => ({
                    fillerWords: [...state.fillerWords, word],
                    totalFillerCount: state.totalFillerCount + 1,
                }));
            },
            setTranscript: (transcript: string, interim: string) => {
                set({
                    currentTranscript: transcript,
                    interimTranscript: interim,
                });
            },
            resetFillerCount: () => {
                set({
                    fillerWords: [],
                    totalFillerCount: 0,
                    currentTranscript: '',
                    interimTranscript: '',
                });
            },
            // Camera Slice
            permissionState: 'prompt' as CameraPermissionState,
            cameraError: null,
            isInitializing: false,
            setPermissionState: (state: CameraPermissionState) => {
                set({ permissionState: state });
            },
            setCameraError: (error: string | null) => {
                set({ cameraError: error });
            },
            setIsInitializing: (isInitializing: boolean) => {
                set({ isInitializing });
            },
            // Session Slice
            isSessionActive: false,
            sessionStartTime: null,
            currentWPM: 0,
            smileScore: 0,
            startSession: () => {
                const currentState = get();
                currentState.resetFillerCount();
                set({
                    isSessionActive: true,
                    sessionStartTime: Date.now(),
                    currentWPM: 0,
                    smileScore: 0,
                });
            },
            endSession: () => {
                set({
                    isSessionActive: false,
                    sessionStartTime: null,
                });
            },
            updateMetrics: (wpm: number, smile: number) => {
                set({ currentWPM: wpm, smileScore: smile });
            },
            // AI Status Slice
            isFaceMeshLoading: false,
            isFaceMeshRunning: false,
            faceMeshError: null,
            isSpeechListening: false,
            speechError: null,
            setFaceMeshStatus: (loading: boolean, running: boolean, error: string | null) => {
                set({
                    isFaceMeshLoading: loading,
                    isFaceMeshRunning: running,
                    faceMeshError: error,
                });
            },
            setSpeechStatus: (listening: boolean, error: string | null) => {
                set({
                    isSpeechListening: listening,
                    speechError: error,
                });
            },
        })),
        { name: 'sync-sense-store' }
    )
);
export type { SyncStore };
