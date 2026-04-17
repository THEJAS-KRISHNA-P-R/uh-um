export * from './mediapipe';
export * from './speech';
export type CameraPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';
export interface CameraState {
    stream: MediaStream | null;
    permissionState: CameraPermissionState;
    error: string | null;
    isInitializing: boolean;
}
export interface AppState {
    isSessionActive: boolean;
    sessionStartTime: number | null;
    isPipSupported: boolean;
    isPipActive: boolean;
}
