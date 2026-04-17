export const MEDIAPIPE_WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';
export const FACE_LANDMARKER_MODEL_PATH = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// MediaPipe Face Mesh Landmark Indices
export const LANDMARK_INDICES = {
    LEFT_EYE_INNER: 133,
    LEFT_EYE_OUTER: 33,
    LEFT_IRIS_CENTER: 468,
    RIGHT_EYE_INNER: 362,
    RIGHT_EYE_OUTER: 263,
    RIGHT_IRIS_CENTER: 473,
} as const;

// Gaze detection thresholds
export const GAZE_THRESHOLDS = {
    MIN_RATIO: 0.35,
    MAX_RATIO: 0.65,
    CONFIDENCE_THRESHOLD: 0.7,
} as const;

// UPDATED: More aggressive filler word list including variations
export const FILLER_WORDS = [
    'um', 'umm', 'ummm', 'ummmm',
    'uh', 'uhh', 'uhhh', 'uhhhh',
    'er', 'err', 'errr',
    'ah', 'ahh', 'ahhh',
    'hmm', 'hmmm', 'hmmmm',
    'eh', 'ehh',
    'like',
    'basically',
    'you know',
    'i mean',
    'sort of',
    'kind of'
] as const;

export const FILLER_REGEX = new RegExp(
    `\\b(${FILLER_WORDS.join('|')})\\b`,
    'gi'
);
