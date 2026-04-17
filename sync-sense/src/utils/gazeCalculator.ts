import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { GazeAnalysis, EyeLandmarks, FaceLandmarkPoint } from '../types';
import { LANDMARK_INDICES, GAZE_THRESHOLDS } from '../constants';
function landmarkToPoint(landmark: NormalizedLandmark): FaceLandmarkPoint {
    return {
        x: landmark.x,
        y: landmark.y,
        z: landmark.z ?? 0,
    };
}
function calculateDistance(p1: FaceLandmarkPoint, p2: FaceLandmarkPoint): number {
    return Math.sqrt(
        Math.pow(p2.x - p1.x, 2) +
        Math.pow(p2.y - p1.y, 2)
    );
}
function calculateIrisRatio(
    iris: FaceLandmarkPoint,
    innerCorner: FaceLandmarkPoint,
    outerCorner: FaceLandmarkPoint
): number {
    const eyeWidth = calculateDistance(innerCorner, outerCorner);
    if (eyeWidth === 0) return 0.5;

    const irisToInner = calculateDistance(iris, innerCorner);
    const ratio = irisToInner / eyeWidth;

    return Math.max(0, Math.min(1, ratio));
}
export function extractEyeLandmarks(landmarks: NormalizedLandmark[]): EyeLandmarks | null {
    if (landmarks.length < 478) {
        return null;
    }

    try {
        return {
            leftIris: landmarkToPoint(landmarks[LANDMARK_INDICES.LEFT_IRIS_CENTER]),
            rightIris: landmarkToPoint(landmarks[LANDMARK_INDICES.RIGHT_IRIS_CENTER]),
            leftEyeInner: landmarkToPoint(landmarks[LANDMARK_INDICES.LEFT_EYE_INNER]),
            leftEyeOuter: landmarkToPoint(landmarks[LANDMARK_INDICES.LEFT_EYE_OUTER]),
            rightEyeInner: landmarkToPoint(landmarks[LANDMARK_INDICES.RIGHT_EYE_INNER]),
            rightEyeOuter: landmarkToPoint(landmarks[LANDMARK_INDICES.RIGHT_EYE_OUTER]),
        };
    } catch {
        return null;
    }
}
export function analyzeGaze(landmarks: NormalizedLandmark[]): GazeAnalysis | null {
    const eyeLandmarks = extractEyeLandmarks(landmarks);

    if (!eyeLandmarks) {
        return null;
    }

    const leftEyeRatio = calculateIrisRatio(
        eyeLandmarks.leftIris,
        eyeLandmarks.leftEyeInner,
        eyeLandmarks.leftEyeOuter
    );

    const rightEyeRatio = calculateIrisRatio(
        eyeLandmarks.rightIris,
        eyeLandmarks.rightEyeInner,
        eyeLandmarks.rightEyeOuter
    );

    const isLeftCentered =
        leftEyeRatio >= GAZE_THRESHOLDS.MIN_RATIO &&
        leftEyeRatio <= GAZE_THRESHOLDS.MAX_RATIO;

    const isRightCentered =
        rightEyeRatio >= GAZE_THRESHOLDS.MIN_RATIO &&
        rightEyeRatio <= GAZE_THRESHOLDS.MAX_RATIO;

    const isLookingAtCamera = isLeftCentered && isRightCentered;

    const leftConfidence = 1 - Math.abs(leftEyeRatio - 0.5) * 2;
    const rightConfidence = 1 - Math.abs(rightEyeRatio - 0.5) * 2;
    const confidence = (leftConfidence + rightConfidence) / 2;

    return {
        isLookingAtCamera,
        leftEyeRatio,
        rightEyeRatio,
        confidence,
    };
}
