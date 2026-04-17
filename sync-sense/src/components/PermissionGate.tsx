import { motion } from 'framer-motion';
import type { CameraPermissionState } from '../types';
import { getUnsupportedFeatures } from '../utils/browserSupport';

interface PermissionGateProps {
    permissionState: CameraPermissionState;
    error: string | null;
    isInitializing: boolean;
    onRequestPermission: () => void;
}

export function PermissionGate({
    permissionState,
    error,
    isInitializing,
    onRequestPermission,
}: PermissionGateProps) {
    const unsupportedFeatures = getUnsupportedFeatures();

    if (unsupportedFeatures.length > 0) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center"
            >
                <div className="w-20 h-20 mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
                    <svg
                        className="w-10 h-10 text-red-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Browser Not Supported</h2>
                <p className="text-slate-400 mb-4">
                    Your browser doesn't support the following features:
                </p>
                <ul className="text-red-400 text-sm mb-6">
                    {unsupportedFeatures.map((feature) => (
                        <li key={feature}>• {feature}</li>
                    ))}
                </ul>
                <p className="text-slate-500 text-sm">
                    Please try using a modern browser like Chrome, Edge, or Firefox.
                </p>
            </motion.div>
        );
    }

    if (permissionState === 'denied') {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center"
            >
                <div className="w-20 h-20 mb-6 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <svg
                        className="w-10 h-10 text-orange-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                        />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Microphone Access Needed</h2>
                <p className="text-slate-400 mb-6 max-w-md">
                    Sync-Sense needs at least microphone access to analyze your speech.
                    Camera access is optional but recommended for eye contact analysis.
                </p>
                <div className="bg-slate-800 rounded-lg p-4 text-left text-sm text-slate-300">
                    <p className="font-medium mb-2">How to enable access:</p>
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                        <li>Click the lock/settings icon in your browser's address bar</li>
                        <li>Find "Microphone" (and optionally "Camera") permissions</li>
                        <li>Change the setting to "Allow"</li>
                        <li>Refresh this page</li>
                    </ol>
                </div>
            </motion.div>
        );
    }

    if (error) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center"
            >
                <div className="w-20 h-20 mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
                    <svg
                        className="w-10 h-10 text-red-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Permission Error</h2>
                <p className="text-slate-400 mb-6 max-w-md">{error}</p>
                <button
                    onClick={onRequestPermission}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                    Try Again
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center"
        >
            <div className="w-20 h-20 mb-6 rounded-full bg-blue-500/20 flex items-center justify-center">
                <svg
                    className="w-10 h-10 text-blue-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                </svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Enable Access</h2>
            <p className="text-slate-400 mb-6 max-w-md">
                Sync-Sense works best with both camera and microphone access.
                <br />
                If you prefer, you can deny camera access and continue with just the microphone for speech analysis.
            </p>
            <button
                onClick={onRequestPermission}
                disabled={isInitializing}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
                {isInitializing ? (
                    <>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                        />
                        Initializing...
                    </>
                ) : (
                    'Enable Access'
                )}
            </button>
        </motion.div>
    );
}

