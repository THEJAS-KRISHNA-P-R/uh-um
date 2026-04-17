import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { GazeLight } from './GazeLight';
import { FillerCounter } from './FillerCounter';
import { useSyncStore } from '../../store/useSyncStore';

interface HUDPanelProps {
    compact?: boolean;
}

export const HUDPanel = forwardRef<HTMLDivElement, HUDPanelProps>(
    function HUDPanel({ compact = false }, ref) {
        const isSessionActive = useSyncStore(state => state.isSessionActive);
        const sessionStartTime = useSyncStore(state => state.sessionStartTime);
        const currentWPM = useSyncStore(state => state.currentWPM);
        const smileScore = useSyncStore(state => state.smileScore);

        const getWpmColor = (wpm: number) => {
            if (wpm === 0) return 'text-slate-500';
            if (wpm < 100) return 'text-blue-400'; // Too slow
            if (wpm > 160) return 'text-red-400'; // Too fast
            return 'text-green-400'; // Perfect
        };

        const getSessionDuration = () => {
            if (!sessionStartTime) return '00:00';
            const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            return `${minutes}:${seconds}`;
        };

        if (compact) {
            return (
                <div
                    ref={ref}
                    className="bg-slate-900 p-4 rounded-lg flex items-center gap-6"
                >
                    <GazeLight />
                    <div className="h-12 w-px bg-slate-700" />
                    <FillerCounter />
                </div>
            );
        }

        return (
            <motion.div
                ref={ref}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-2xl"
            >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-white">Analysis HUD</h2>
                    {isSessionActive && (
                        <div className="flex items-center gap-2">
                            <motion.div
                                animate={{ opacity: [1, 0.5, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="w-2 h-2 rounded-full bg-red-500"
                            />
                            <span className="text-sm font-mono text-slate-300">
                                {getSessionDuration()}
                            </span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex justify-center">
                        <GazeLight />
                    </div>
                    <div className="border-t md:border-t-0 md:border-l border-slate-700 pt-4 md:pt-0 md:pl-6">
                        <FillerCounter />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mt-6 border-t border-slate-700 pt-6">
                    {/* Expression Tracker */}
                    <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-400 mb-1">Expression</span>
                        <div className="text-2xl mb-1">{smileScore > 0.5 ? '😁' : '😐'}</div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-yellow-400 transition-all duration-300"
                                style={{ width: `${Math.min(smileScore * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Pace Tracker */}
                    <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-400 mb-1">Pace (WPM)</span>
                        <div className={`text-2xl font-bold ${getWpmColor(currentWPM)}`}>
                            {currentWPM}
                        </div>
                        <span className="text-[10px] text-slate-500">Target: 130-150</span>
                    </div>
                </div>
            </motion.div>
        );
    }
);
