import { motion, AnimatePresence } from 'framer-motion';
import { useSyncStore } from '../../store/useSyncStore';
import { getFillerWordStats } from '../../utils/fillerDetector';

export function FillerCounter() {
    const totalFillerCount = useSyncStore(state => state.totalFillerCount);
    const fillerWords = useSyncStore(state => state.fillerWords);
    const isSpeechListening = useSyncStore(state => state.isSpeechListening);
    const interimTranscript = useSyncStore(state => state.interimTranscript);

    const stats = getFillerWordStats(fillerWords);
    const topFillers = Object.entries(stats)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3);

    const getCountColor = () => {
        if (totalFillerCount === 0) return 'text-green-400';
        if (totalFillerCount <= 5) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">Filler Words</span>
                <div className="flex items-center gap-2">
                    {isSpeechListening && (
                        <motion.div
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-2 h-2 rounded-full bg-blue-400"
                        />
                    )}
                </div>
            </div>

            <div className="flex items-baseline gap-1">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={totalFillerCount}
                        initial={{ scale: 1.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        className={`text-4xl font-bold ${getCountColor()}`}
                    >
                        {totalFillerCount}
                    </motion.span>
                </AnimatePresence>
                <span className="text-slate-400 text-sm">detected</span>
            </div>

            {topFillers.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {topFillers.map(([word, count]) => (
                        <span
                            key={word}
                            className="px-2 py-1 text-xs bg-slate-700 rounded-full text-slate-300"
                        >
                            "{word}" × {count}
                        </span>
                    ))}
                </div>
            )}

            {interimTranscript && (
                <div className="mt-2 p-2 bg-slate-800/50 rounded text-xs text-slate-400 italic max-h-16 overflow-hidden">
                    {interimTranscript}
                </div>
            )}
        </div>
    );
}
