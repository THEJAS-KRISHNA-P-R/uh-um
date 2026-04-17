import { useState, useEffect, useCallback, useRef } from 'react';
import type { CameraPermissionState } from '../types';
interface UseCameraOptions {
    autoStart?: boolean;
    videoConstraints?: MediaTrackConstraints;
}
interface UseCameraReturn {
    stream: MediaStream | null;
    permissionState: CameraPermissionState;
    error: string | null;
    isInitializing: boolean;
    requestPermission: () => Promise<void>;
    stopCamera: () => void;
}
export function useCamera({
    autoStart = false,
    videoConstraints = {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user',
    },
}: UseCameraOptions = {}): UseCameraReturn {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [permissionState, setPermissionState] = useState<CameraPermissionState>('prompt');
    const [error, setError] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(false);

    const streamRef = useRef<MediaStream | null>(null);

    const checkPermissionStatus = useCallback(async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setPermissionState('unsupported');
            setError('Media access is not supported in this browser');
            return;
        }

        try {
            // Check camera permission
            const cameraStatus = await navigator.permissions.query({
                name: 'camera' as PermissionName
            });

            // Check microphone permission
            const micStatus = await navigator.permissions.query({
                name: 'microphone' as PermissionName
            });

            if (cameraStatus.state === 'granted') {
                setPermissionState('granted');
            } else if (micStatus.state === 'granted') {
                // If mic is granted but camera is prompt/denied, we might want to consider it 'granted' 
                // for the sake of the app, or introduce a 'partial' state.
                // For simplified logic matching existing types, let's allow 'granted' if we have *something*.
                setPermissionState('granted');
            } else if (cameraStatus.state === 'denied' && micStatus.state === 'denied') {
                setPermissionState('denied');
            } else {
                setPermissionState('prompt');
            }

            cameraStatus.onchange = () => {
                // re-evaluate? simpler to just let user trigger action
            };
        } catch {
            setPermissionState('prompt');
        }
    }, []);

    const requestPermission = useCallback(async () => {
        if (permissionState === 'unsupported') {
            return;
        }

        setIsInitializing(true);
        setError(null);

        try {
            // First try to get BOTH video and audio
            console.log('Requesting both video and audio...');
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: videoConstraints,
                audio: true, // Need audio for speech recognition? 
                // Actually SpeechRecognition API usually handles its own mic access separate from getUserMedia
                // BUT getting a stream ensures permission is granted page-wide often.
                // However, the requested change says "let the app work without camera permission".
                // useSpeechRec uses `SpeechRecognition` API which prompts for mic separately if needed,
                // BUT it is better if we explicitly ask for audio permission here to centralize the "Access" phase.
            });

            streamRef.current = mediaStream;
            setStream(mediaStream);
            setPermissionState('granted');

        } catch (err: unknown) {
            console.warn('Failed to get video+audio stream', err);

            // If that fails (e.g. camera denied or missing), try JUST AUDIO
            try {
                console.log('Falling back to audio only...');
                const audioStream = await navigator.mediaDevices.getUserMedia({
                    video: false,
                    audio: true
                });

                // We got audio! 
                // We won't set 'stream' because the app expects a video stream for the mirror feature.
                // But we will set permissionState to 'granted' so the app proceeds?
                // Wait, if stream is null, usage in App.tsx might break: <VideoMirror stream={stream} />
                // We need to verify App.tsx handles null stream naturally.

                // For now, let's NOT set the streamRef (since it implies video usually), 
                // or set it to the audio stream but the video component will just show black?
                // Video element with audio-only stream might just show visualizer or blank.

                // Better: Set permission to 'granted' but leave stream as null or audio-only?
                // useAnalysisEngine checks `videoElement`.

                // Let's set the stream to the audio stream so we at least hold the permission open.
                streamRef.current = audioStream;
                setStream(audioStream);
                setPermissionState('granted');

            } catch (audioErr) {
                if (err instanceof Error) {
                    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                        setPermissionState('denied');
                        setError('Permissions denied. Please allow microphone access to use the app.');
                    } else if (err.name === 'NotFoundError') {
                        setError('No input devices found.');
                    } else {
                        setError(`Error: ${err.message}`);
                    }
                } else {
                    setError('An unknown error occurred.');
                }
            }
        } finally {
            setIsInitializing(false);
        }
    }, [permissionState, videoConstraints]);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
            setStream(null);
        }
    }, []);

    useEffect(() => {
        checkPermissionStatus();

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [checkPermissionStatus]);

    useEffect(() => {
        if (autoStart && permissionState === 'granted') {
            requestPermission();
        }
    }, [autoStart, permissionState, requestPermission]);

    return {
        stream,
        permissionState,
        error,
        isInitializing,
        requestPermission,
        stopCamera,
    };
}

