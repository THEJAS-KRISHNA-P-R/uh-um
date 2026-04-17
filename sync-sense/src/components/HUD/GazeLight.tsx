import { motion, AnimatePresence } from 'framer-motion';
import { useSyncStore } from '../../store/useSyncStore';

export function GazeLight() {
    const isLookingAtCamera = useSyncStore(state => state.isLookingAtCamera);
    const gazeConfidence = useSyncStore(state => state.gazeConfidence);
    const isFaceMeshRunning = useSyncStore(state => state.isFaceMeshRunning);

    const statusColor = isLookingAtCamera ? 'bg-green-500' : 'bg-red-500';
    const glowColor = isLookingAtCamera
        ? 'shadow-green-500/50'
        : 'shadow-red-500/50';
    const statusText = isLookingAtCamera ? 'Eye Contact' : 'Look at Camera';

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative">
                <AnimatePresence mode="wait">
                    {isFaceMeshRunning ? (
                        <motion.div
                            key="active"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className={`
                w-16 h-16 rounded-full ${statusColor}
                shadow-lg ${glowColor}
                flex items-center justify-center
                transition-colors duration-300
              `}
                        >
                            <motion.div
                                animate={{
                                    scale: isLookingAtCamera ? [1, 1.1, 1] : 1,
                                }}
                                transition={{
                                    duration: 1,
                                    repeat: isLookingAtCamera ? Infinity : 0,
                                    ease: 'easeInOut',
                                }}
                                className="w-8 h-8 rounded-full bg-white/30"
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="inactive"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="w-16 h-16 rounded-full bg-slate-600 flex items-center justify-center"
                        >
                            <div className="w-8 h-8 rounded-full bg-slate-500" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="text-center">
                <p className="text-sm font-medium text-white">
                    {isFaceMeshRunning ? statusText : 'Inactive'}
                </p>
                {isFaceMeshRunning && (
                    <p className="text-xs text-slate-400">
                        Confidence: {Math.round(gazeConfidence * 100)}%
                    </p>
                )}
            </div>
        </div>
    );
}
