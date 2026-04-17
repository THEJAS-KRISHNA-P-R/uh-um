import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { VideoMirror, VideoMirrorRef } from './VideoMirror';
import { HUDPanel } from './HUD';
import { PermissionGate } from './PermissionGate';
import { PopOutButton } from './PopOutButton';
import { ReportCard } from './ReportCard';
import { useCamera } from '../hooks/useCamera';
import { useAnalysisEngine } from '../hooks/useAnalysisEngine';
import { useSyncStore } from '../store/useSyncStore';

export function App() {
    const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
    const [showReport, setShowReport] = useState(false);
    const videoMirrorRef = useRef<VideoMirrorRef>(null);
    const hudRef = useRef<HTMLDivElement>(null);

    const {
        stream,
        permissionState,
        error: cameraError,
        isInitializing,
        requestPermission,
    } = useCamera();

    const {
        isReady,

        start,
        stop,
        faceMesh,
        speech,
    } = useAnalysisEngine({
        videoElement,
        enabled: permissionState === 'granted',
    });

    const isSessionActive = useSyncStore(state => state.isSessionActive);
    const startSession = useSyncStore(state => state.startSession);
    const endSession = useSyncStore(state => state.endSession);

    const handleVideoReady = useCallback((video: HTMLVideoElement) => {
        setVideoElement(video);
    }, []);

    const handleToggleSession = useCallback(() => {
        if (isSessionActive) {
            stop();
            endSession();
            setShowReport(true);
        } else {
            setShowReport(false);
            startSession();
            start();
        }
    }, [isSessionActive, start, stop, startSession, endSession]);

    // If permission is granted, we enter the app. 
    // Stream might be null if audio-only fallback happened (depending on implementation), 
    // or it might be an audio-only stream.
    // 'useCamera' sets 'granted' if it successfully gets ANY media.
    const showMainContent = permissionState === 'granted';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Report Card Overlay */}
            {showReport && <ReportCard onClose={() => setShowReport(false)} />}

            <header className="border-b border-slate-700/50">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <svg
                                className="w-6 h-6 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white">Sync-Sense</h1>
                            <p className="text-xs text-slate-400">Smart Mirror for Public Speaking</p>
                        </div>
                    </div>

                    {showMainContent && (
                        <div className="flex items-center gap-3">
                            <PopOutButton hudRef={hudRef} />
                        </div>
                    )}
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-8">
                {!showMainContent ? (
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50">
                        <PermissionGate
                            permissionState={permissionState}
                            error={cameraError}
                            isInitializing={isInitializing}
                            onRequestPermission={requestPermission}
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-4">
                            {stream && stream.getVideoTracks().length > 0 ? (
                                <VideoMirror
                                    ref={videoMirrorRef}
                                    stream={stream}
                                    onVideoReady={handleVideoReady}
                                />
                            ) : (
                                <div className="aspect-video bg-slate-900 rounded-2xl border border-slate-700 flex flex-col items-center justify-center p-8 text-center relative group">
                                    <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold text-white mb-2">Audio Only Mode</h3>
                                    <p className="text-slate-400 mb-6 max-w-sm">
                                        Camera access is disabled. Speech recognition matches fill words.
                                        Face analysis is unavailable.
                                    </p>
                                    <button
                                        onClick={() => requestPermission()}
                                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-600 flex items-center gap-2 text-sm"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                        Enable Camera
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 text-sm">
                                    <StatusIndicator
                                        label="Face Detection"
                                        isActive={faceMesh.isRunning}
                                        isLoading={faceMesh.isLoading}
                                        error={faceMesh.error}
                                        // If no video stream, face detection is effectively unsupported/disabled
                                        isSupported={!!stream && stream.getVideoTracks().length > 0}
                                    />
                                    <StatusIndicator
                                        label="Speech Recognition"
                                        isActive={speech.isListening}
                                        isLoading={false}
                                        error={speech.error}
                                        isSupported={speech.isSupported}
                                    />
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleToggleSession}
                                    disabled={!isReady}
                                    className={`
                    px-6 py-3 rounded-lg font-semibold text-white
                    transition-all disabled:opacity-50 disabled:cursor-not-allowed
                    ${isSessionActive
                                            ? 'bg-red-600 hover:bg-red-700'
                                            : 'bg-green-600 hover:bg-green-700'
                                        }
                  `}
                                >
                                    {isSessionActive ? 'Stop Session' : 'Start Session'}
                                </motion.button>
                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <HUDPanel ref={hudRef} />
                        </div>
                    </div>
                )}
            </main>

            <footer className="border-t border-slate-700/50 mt-auto">
                <div className="max-w-6xl mx-auto px-4 py-4 text-center text-sm text-slate-500">
                    All processing happens locally. Your video never leaves your device.
                </div>
            </footer>
        </div>
    );
}

interface StatusIndicatorProps {
    label: string;
    isActive: boolean;
    isLoading: boolean;
    error: string | null;
    isSupported?: boolean;
}

function StatusIndicator({
    label,
    isActive,
    isLoading,
    error,
    isSupported = true
}: StatusIndicatorProps) {
    let statusColor = 'bg-slate-500';
    let statusText = 'Idle';

    if (!isSupported) {
        statusColor = 'bg-orange-500';
        statusText = 'Unsupported';
    } else if (error) {
        statusColor = 'bg-red-500';
        statusText = 'Error';
    } else if (isLoading) {
        statusColor = 'bg-yellow-500';
        statusText = 'Loading';
    } else if (isActive) {
        statusColor = 'bg-green-500';
        statusText = 'Active';
    }

    return (
        <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${statusColor}`} />
            <span className="text-slate-400">{label}:</span>
            <span className="text-slate-300">{statusText}</span>
        </div>
    );
}
