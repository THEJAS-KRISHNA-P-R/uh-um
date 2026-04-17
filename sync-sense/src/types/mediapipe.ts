import type { FaceLandmarkerResult, NormalizedLandmark } from '@mediapipe/tasks-vision';
export interface FaceLandmarkPoint {
  x: number;
  y: number;
  z: number;
}
export interface EyeLandmarks {
  leftIris: FaceLandmarkPoint;
  rightIris: FaceLandmarkPoint;
  leftEyeInner: FaceLandmarkPoint;
  leftEyeOuter: FaceLandmarkPoint;
  rightEyeInner: FaceLandmarkPoint;
  rightEyeOuter: FaceLandmarkPoint;
}
export interface GazeAnalysis {
  isLookingAtCamera: boolean;
  leftEyeRatio: number;
  rightEyeRatio: number;
  confidence: number;
}
export interface FaceMeshState {
  isLoading: boolean;
  isRunning: boolean;
  error: string | null;
  landmarks: NormalizedLandmark[] | null;
  gazeAnalysis: GazeAnalysis | null;
}
export type { FaceLandmarkerResult, NormalizedLandmark };
