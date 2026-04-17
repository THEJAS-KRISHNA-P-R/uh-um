import { useEffect, useRef, useCallback, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { MEDIAPIPE_WASM_PATH, FACE_LANDMARKER_MODEL_PATH } from '../../constants';
import { analyzeGaze } from '../../utils/gazeCalculator';
import type { GazeAnalysis } from '../../types';
interface UseFaceMeshOptions {
    videoElement: HTMLVideoElement | null;
    enabled: boolean;
    onGazeUpdate?: (analysis: GazeAnalysis | null) => void;
    onLandmarksUpdate?: (landmarks: NormalizedLandmark[] | null) => void;
    onExpressionUpdate?: (smileScore: number) => void;
}

interface UseFaceMeshReturn {
    isLoading: boolean;
    isRunning: boolean;
    error: string | null;
    landmarks: NormalizedLandmark[] | null;
    gazeAnalysis: GazeAnalysis | null;
    start: () => void;
    stop: () => void;
}

export function useFaceMesh({
    videoElement,
    enabled,
    onGazeUpdate,
    onLandmarksUpdate,
    onExpressionUpdate,
}: UseFaceMeshOptions): UseFaceMeshReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [landmarks, setLandmarks] = useState<NormalizedLandmark[] | null>(null);
    const [gazeAnalysis, setGazeAnalysis] = useState<GazeAnalysis | null>(null);

    const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const lastVideoTimeRef = useRef<number>(-1);

    const initializeFaceLandmarker = useCallback(async () => {
        if (faceLandmarkerRef.current) return;

        setIsLoading(true);
        setError(null);

        try {
            const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_PATH);

            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: FACE_LANDMARKER_MODEL_PATH,
                    delegate: 'GPU',
                },
                runningMode: 'VIDEO',
                numFaces: 1,
                outputFaceBlendshapes: true,
                outputFacialTransformationMatrixes: false,
            });

            setIsLoading(false);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to initialize Face Landmarker';
            setError(errorMessage);
            setIsLoading(false);
        }
    }, []);

    const processFrame = useCallback(() => {
        if (!faceLandmarkerRef.current || !videoElement || !isRunning) {
            return;
        }

        if (videoElement.readyState < 2) {
            animationFrameRef.current = requestAnimationFrame(processFrame);
            return;
        }

        const currentTime = videoElement.currentTime;
        if (currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = currentTime;

            try {
                const results = faceLandmarkerRef.current.detectForVideo(
                    videoElement,
                    performance.now()
                );

                if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                    const faceLandmarks = results.faceLandmarks[0];
                    setLandmarks(faceLandmarks);
                    onLandmarksUpdate?.(faceLandmarks);

                    const gaze = analyzeGaze(faceLandmarks);
                    setGazeAnalysis(gaze);
                    onGazeUpdate?.(gaze);

                    // Extract Smile Score
                    if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
                        const shapes = results.faceBlendshapes[0].categories;
                        // MediaPipe blendshapes indices/names used to be mapped, but now we have categories.
                        const smileLeft = shapes.find(s => s.categoryName === 'mouthSmileLeft')?.score ?? 0;
                        const smileRight = shapes.find(s => s.categoryName === 'mouthSmileRight')?.score ?? 0;
                        const smileScore = (smileLeft + smileRight) / 2;
                        onExpressionUpdate?.(smileScore);
                    }

                } else {
                    setLandmarks(null);
                    setGazeAnalysis(null);
                    onLandmarksUpdate?.(null);
                    onGazeUpdate?.(null);
                    onExpressionUpdate?.(0);
                }
            } catch (err) {
                console.error('Face detection error:', err);
            }
        }

        animationFrameRef.current = requestAnimationFrame(processFrame);
    }, [videoElement, isRunning, onGazeUpdate, onLandmarksUpdate, onExpressionUpdate]);
    const start = useCallback(() => {
        if (!faceLandmarkerRef.current || !videoElement) return;
        setIsRunning(true);
    }, [videoElement]);
    const stop = useCallback(() => {
        setIsRunning(false);
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        setLandmarks(null);
        setGazeAnalysis(null);
    }, []);
    useEffect(() => {
        if (enabled) {
            initializeFaceLandmarker();
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [enabled, initializeFaceLandmarker]);
    useEffect(() => {
        if (isRunning && videoElement && faceLandmarkerRef.current) {
            animationFrameRef.current = requestAnimationFrame(processFrame);
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }
        };
    }, [isRunning, videoElement, processFrame]);
    useEffect(() => {
        return () => {
            if (faceLandmarkerRef.current) {
                faceLandmarkerRef.current.close();
                faceLandmarkerRef.current = null;
            }
        };
    }, []);
    return {
        isLoading,
        isRunning,
        error,
        landmarks,
        gazeAnalysis,
        start,
        stop,
    };
}
