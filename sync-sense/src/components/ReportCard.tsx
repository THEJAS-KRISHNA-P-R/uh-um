
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSyncStore } from '../store/useSyncStore';

interface ReportCardProps {
    onClose: () => void;
}

export function ReportCard({ onClose }: ReportCardProps) {
    const totalFillerCount = useSyncStore(state => state.totalFillerCount);
    const fillerWords = useSyncStore(state => state.fillerWords);
    // Use ruleBasedTranscriptRef from store logic? 
    // Actually the store has 'currentTranscript' which we update.
    // Let's grab `currentTranscript`.
    // Wait, `currentTranscript` might be reset when session ends?
    // In `App.tsx`:
    // stop(); endSession(); setShowReport(true);
    // `endSession` just sets `isSessionActive` to false. 
    // `resetFillerCount` (which clears transcript) is called at `startSession`.
    // So the transcript should still be there!
    const currentTranscript = useSyncStore(state => state.currentTranscript);

    // UI State for toggling views
    const [showVocabulary, setShowVocabulary] = useState(false);

    // We need to pass the duration down or store it before reset?
    // sessionStartTime is nulled on endSession. 
    // Wait, in App.tsx: stop(); endSession(); setShowReport(true);
    // endSession sets sessionStartTime to null.
    // So we can't calculate duration here if we rely on store's sessionStartTime which is now null.
    // Fix: App.tsx should probably pass duration or we capture it before nulling?
    // OR we assume the report card uses the last known state? But React updates.

    // Actually, HUD uses `sessionStartTime`.
    // Let's approximate duration from word count and WPM if we had it, or just use transcript length?
    // Better: Allow ReportCard to calculate its own stats from the transcript for now, 
    // but total time is missing.
    // NOTE: For this iteration, I'll estimate specific feedback based on transcript length vs words.
    // But WPM is not stored in history.
    // `currentWPM` IS stored in the store! And `endSession` does NOT reset it!
    // `endSession` only sets isSessionActive and sessionStartTime.
    // `currentWPM` is only reset on `startSession`.
    // PERFECT.

    const finalWPM = useSyncStore(state => state.currentWPM);
    const smileScore = useSyncStore(state => state.smileScore);

    const hasSpeech = currentTranscript && currentTranscript.trim().length > 0;

    const calculateScore = () => {
        if (!hasSpeech) return 0;

        let score = 100;
        score -= (totalFillerCount * 2); // -2 points per filler

        // Penalize for bad pacing?
        if (finalWPM < 100 || finalWPM > 160) score -= 10;
        // Penalize for low smile?
        if (smileScore < 0.2) score -= 5;

        return Math.max(0, score);
    };

    const score = calculateScore();

    const getFeedback = () => {
        if (!hasSpeech) return "No speech detected. Please check your microphone.";

        if (score >= 90) return "Excellent! You sounded confident and engaged.";
        if (score >= 70) return "Good job. Watch filler words and pacing.";
        return "Keep practicing. Focus on speaking slowly and clearly.";
    };

    // Word Frequency Analysis
    const getTopWords = () => {
        if (!currentTranscript) return [];
        const words = currentTranscript.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
        const stopWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us']);

        const frequency: Record<string, number> = {};
        words.forEach(word => {
            if (word.length > 2 && !stopWords.has(word)) {
                frequency[word] = (frequency[word] || 0) + 1;
            }
        });

        return Object.entries(frequency)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);
    };

    // Filler Frequency Analysis
    const getTopFillers = () => {
        if (!fillerWords || fillerWords.length === 0) return [];

        const frequency: Record<string, number> = {};
        fillerWords.forEach(match => {
            // Trim and lowercase to group properly
            const word = match.word.toLowerCase().trim();
            frequency[word] = (frequency[word] || 0) + 1;
        });

        return Object.entries(frequency)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);
    };

    const getPacingFeedback = () => {
        if (finalWPM < 110) return { text: "Too Slow", color: "text-blue-400", advice: "Try to pick up the pace slightly to keep engagement." };
        if (finalWPM > 160) return { text: "Too Fast", color: "text-red-400", advice: "Slow down! Speaking too fast can make you hard to understand." };
        return { text: "Perfect Pace", color: "text-green-400", advice: "Your pacing was excellent. Keep it up!" };
    };

    const pacing = getPacingFeedback();
    const topWords = getTopWords();
    const topFillers = getTopFillers();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-2xl w-full shadow-2xl relative my-8"
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                    title="Close"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-3xl font-bold text-white text-center mb-2">Session Analysis</h2>
                <p className="text-slate-400 text-center mb-8">Detailed breakdown of your performance</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    {/* Score Circle - Centered on Mobile, Left on Desktop */}
                    <div className="flex flex-col items-center justify-center col-span-1">
                        <div className="relative w-40 h-40 flex items-center justify-center rounded-full border-4 border-slate-800 bg-slate-800/50">
                            <div className="text-center">
                                <span className="text-5xl font-bold text-white">{score}</span>
                                <span className="block text-xs text-slate-400 uppercase tracking-wider mt-1">Sync Score</span>
                            </div>
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                                <circle
                                    cx="78" cy="78" r="74"
                                    fill="none"
                                    stroke={score > 80 ? '#22c55e' : score > 50 ? '#eab308' : '#ef4444'}
                                    strokeWidth="6"
                                    strokeDasharray="465"
                                    strokeDashoffset={465 - (465 * score) / 100}
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>
                        <p className="text-sm text-slate-300 text-center mt-4 italic max-w-[200px]">
                            "{getFeedback()}"
                        </p>
                    </div>

                    {/* Stats Grid */}
                    <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                        {/* Filler Words */}
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">🙊</span>
                                <span className="text-slate-400 text-sm font-semibold uppercase">Fillers</span>
                            </div>
                            <span className="block text-3xl font-bold text-white mb-1">{totalFillerCount}</span>
                            <span className="text-xs text-slate-500">Detected "ums", "uhs", etc.</span>
                        </div>

                        {/* Pacing */}
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">⚡</span>
                                <span className="text-slate-400 text-sm font-semibold uppercase">Pacing</span>
                            </div>
                            <span className={`block text-3xl font-bold mb-1 ${pacing.color}`}>
                                {hasSpeech ? finalWPM : 0} <span className="text-sm text-slate-500">WPM</span>
                            </span>
                            <span className={`text-xs ${pacing.color}`}>{hasSpeech ? pacing.text : 'N/A'}</span>
                        </div>

                        {/* Expression */}
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">😊</span>
                                <span className="text-slate-400 text-sm font-semibold uppercase">Vibe</span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="h-2 flex-grow bg-slate-700 rounded-full overflow-hidden">
                                    <div style={{ width: `${smileScore * 100}%` }} className="h-full bg-yellow-400" />
                                </div>
                                <span className="text-white font-bold">{Math.round(smileScore * 100)}%</span>
                            </div>
                            <span className="text-xs text-slate-500">Positive Expression</span>
                        </div>

                        {/* Speech Clarity (Placeholder for now) */}
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">🎙️</span>
                                <span className="text-slate-400 text-sm font-semibold uppercase">Clarity</span>
                            </div>
                            {/* Simple ratio of Fillers to Total Words could act as clarity proxy */}
                            <span className="block text-3xl font-bold text-white mb-1">
                                {hasSpeech ? Math.max(0, 100 - (totalFillerCount * 5)) : 0}%
                            </span>
                            <span className="text-xs text-slate-500">Estimated Clarity</span>
                        </div>
                    </div>
                </div>

                {/* Extended Analysis Section */}
                {hasSpeech && (
                    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50 mb-8">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 0 00-2 2v6a2 0 002 2h2a2 0 002-2zm0 0V9a2 0 012-2h2a2 0 012 2v10m-6 0a2 0 002 2h2a2 0 002-2m0 0V5a2 0 012-2h2a2 0 012 2v14a2 0 01-2 2h-2a2 0 01-2-2z" />
                            </svg>
                            Deep Dive
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                                        {showVocabulary ? 'Top Frequent Vocabulary' : 'Top Detected Fillers'}
                                    </h4>
                                    <button
                                        onClick={() => setShowVocabulary(!showVocabulary)}
                                        className="text-xs text-blue-400 hover:text-blue-300 underline transition-colors"
                                    >
                                        {showVocabulary ? 'Show Fillers' : 'View Vocabulary'}
                                    </button>
                                </div>
                                <div className="space-y-2 min-h-[160px]">
                                    {showVocabulary ? (
                                        topWords.length > 0 ? topWords.map(([word, count], i) => (
                                            <div key={word} className="flex items-center justify-between group">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-slate-600 font-mono text-xs w-4">0{i + 1}</span>
                                                    <span className="text-slate-200 capitalize">{word}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-blue-500 rounded-full"
                                                            style={{ width: `${(count / topWords[0][1]) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-slate-500 w-6 text-right">{count}</span>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-slate-500 italic text-sm">Not enough data for word analysis.</p>
                                        )
                                    ) : (
                                        topFillers.length > 0 ? topFillers.map(([word, count], i) => (
                                            <div key={word} className="flex items-center justify-between group">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-slate-600 font-mono text-xs w-4">0{i + 1}</span>
                                                    <span className="text-slate-200 capitalize">{word}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-red-500 rounded-full"
                                                            style={{ width: `${(Math.min(count / topFillers[0][1], 1)) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-slate-500 w-6 text-right">{count}</span>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="text-center py-6 bg-slate-800/30 rounded-lg">
                                                <span className="text-3xl block mb-2">🎉</span>
                                                <p className="text-slate-400 text-sm">No filler words detected!</p>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-slate-400 mb-3 uppercase tracking-wider">Coach's Feedback</h4>
                                <div className="space-y-4">
                                    <div className="bg-slate-900/50 p-3 rounded-lg border-l-2 border-blue-500">
                                        <span className="block text-xs text-blue-400 font-bold mb-1">PACING</span>
                                        <p className="text-sm text-slate-300">{pacing.advice}</p>
                                    </div>
                                    {totalFillerCount > 5 && (
                                        <div className="bg-slate-900/50 p-3 rounded-lg border-l-2 border-yellow-500">
                                            <span className="block text-xs text-yellow-500 font-bold mb-1">FILLER WORDS</span>
                                            <p className="text-sm text-slate-300">
                                                You used <b>{totalFillerCount}</b> filler words. Try to pause silently instead of saying "um" when thinking.
                                            </p>
                                        </div>
                                    )}
                                    {smileScore < 0.3 && (
                                        <div className="bg-slate-900/50 p-3 rounded-lg border-l-2 border-purple-500">
                                            <span className="block text-xs text-purple-400 font-bold mb-1">ENGAGEMENT</span>
                                            <p className="text-sm text-slate-300">
                                                You seemed a bit serious. A smile can act as a "visual handshake" to connect with your audience.
                                            </p>
                                        </div>
                                    )}
                                    {smileScore >= 0.3 && totalFillerCount <= 5 && (
                                        <div className="bg-slate-900/50 p-3 rounded-lg border-l-2 border-green-500">
                                            <span className="block text-xs text-green-400 font-bold mb-1">OVERALL</span>
                                            <p className="text-sm text-slate-300">
                                                You're doing great! Good energy and clear speech.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <button
                    onClick={onClose}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-blue-900/20 active:scale-[0.98]"
                >
                    Start New Session
                </button>
            </motion.div>
        </div>
    );
}
