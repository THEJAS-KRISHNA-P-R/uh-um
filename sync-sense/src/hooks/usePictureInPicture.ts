import { useState, useCallback, useRef, useEffect } from 'react';
import { useSyncStore } from '../store/useSyncStore';
import { getFillerWordStats } from '../utils/fillerDetector';
interface DocumentPictureInPictureOptions {
    width?: number;
    height?: number;
}
interface DocumentPictureInPicture {
    requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
}
declare global {
    interface Window {
        documentPictureInPicture?: DocumentPictureInPicture;
    }
}
interface UsePictureInPictureReturn {
    isSupported: boolean;
    isActive: boolean;
    pipWindow: Window | null;
    openPip: (content: HTMLElement, styles?: string) => Promise<void>;
    closePip: () => void;
}
export function usePictureInPicture(): UsePictureInPictureReturn {
    const [isSupported] = useState(() => 'documentPictureInPicture' in window);
    const [isActive, setIsActive] = useState(false);
    const [pipWindow, setPipWindow] = useState<Window | null>(null);

    const pipWindowRef = useRef<Window | null>(null);
    const unsubscribeRef = useRef<(() => void) | null>(null);
    const copyTailwindStyles = useCallback((targetDocument: Document) => {
        const styleSheets = Array.from(document.styleSheets);

        styleSheets.forEach(sheet => {
            try {
                if (sheet.cssRules) {
                    const style = targetDocument.createElement('style');
                    const rules = Array.from(sheet.cssRules)
                        .map(rule => rule.cssText)
                        .join('\n');
                    style.textContent = rules;
                    targetDocument.head.appendChild(style);
                }
            } catch {
                if (sheet.href) {
                    const link = targetDocument.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = sheet.href;
                    targetDocument.head.appendChild(link);
                }
            }
        });
    }, []);
    const openPip = useCallback(async (_content: HTMLElement, additionalStyles?: string) => {
        if (!isSupported || !window.documentPictureInPicture) {
            throw new Error('Document Picture-in-Picture is not supported');
        }

        if (pipWindowRef.current) {
            pipWindowRef.current.close();
        }

        try {
            const newWindow = await window.documentPictureInPicture.requestWindow({
                width: 320,
                height: 240,
            });

            copyTailwindStyles(newWindow.document);

            if (additionalStyles) {
                const style = newWindow.document.createElement('style');
                style.textContent = additionalStyles;
                newWindow.document.head.appendChild(style);
            }

            const baseStyles = newWindow.document.createElement('style');
            baseStyles.textContent = `
        body {
          margin: 0;
          padding: 0;
          overflow: hidden;
          background: #0f172a;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes scale-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 1.5s infinite;
        }
        .animate-scale-pulse {
          animation: scale-pulse 1s infinite ease-in-out;
        }
      `;
            newWindow.document.head.appendChild(baseStyles);

            const container = newWindow.document.createElement('div');
            container.id = 'pip-container';
            container.className = 'bg-slate-900 p-4 rounded-lg flex items-center gap-6';
            newWindow.document.body.appendChild(container);

            container.innerHTML = `
        <div id="gaze-container" class="flex flex-col items-center gap-2">
          <div class="relative">
            <div id="gaze-light" class="w-16 h-16 rounded-full bg-slate-600 flex items-center justify-center transition-colors duration-300">
              <div id="gaze-inner" class="w-8 h-8 rounded-full bg-white/30"></div>
            </div>
          </div>
          <p id="gaze-text" class="text-sm font-medium text-white">Inactive</p>
          <p id="gaze-confidence" class="text-xs text-slate-400"></p>
        </div>
        <div id="filler-container" class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-slate-300">Filler Words</span>
            <div class="flex items-center gap-2">
              <div id="speech-indicator" class="w-2 h-2 rounded-full bg-transparent"></div>
            </div>
          </div>
          <div class="flex items-baseline gap-1">
            <span id="filler-count" class="text-4xl font-bold text-green-400">0</span>
            <span class="text-slate-400 text-sm">detected</span>
          </div>
          <div id="top-fillers" class="flex flex-wrap gap-1"></div>
          <div id="interim-transcript" class="mt-2 p-2 bg-slate-800/50 rounded text-xs text-slate-400 italic max-h-16 overflow-hidden"></div>
        </div>
      `;

            pipWindowRef.current = newWindow;
            setPipWindow(newWindow);
            setIsActive(true);

            newWindow.addEventListener('pagehide', () => {
                pipWindowRef.current = null;
                setPipWindow(null);
                setIsActive(false);
            });

            // Subscribe to store changes
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
            unsubscribeRef.current = useSyncStore.subscribe(
                (state) => ({
                    isLookingAtCamera: state.isLookingAtCamera,
                    gazeConfidence: state.gazeConfidence,
                    isFaceMeshRunning: state.isFaceMeshRunning,
                    totalFillerCount: state.totalFillerCount,
                    fillerWords: state.fillerWords,
                    interimTranscript: state.interimTranscript,
                    isSpeechListening: state.isSpeechListening,
                }),
                (selected) => {
                    if (!pipWindowRef.current) return;
                    const doc = pipWindowRef.current.document;
                    // Update gaze
                    const gazeLight = doc.getElementById('gaze-light') as HTMLDivElement;
                    const gazeInner = doc.getElementById('gaze-inner') as HTMLDivElement;
                    const gazeText = doc.getElementById('gaze-text') as HTMLParagraphElement;
                    const gazeConfidence = doc.getElementById('gaze-confidence') as HTMLParagraphElement;
                    let statusColor = 'bg-slate-600';
                    let glowColor = '';
                    let statusText = 'Inactive';
                    let confidenceText = '';
                    gazeInner.classList.remove('animate-scale-pulse');
                    if (selected.isFaceMeshRunning) {
                        statusColor = selected.isLookingAtCamera ? 'bg-green-500' : 'bg-red-500';
                        glowColor = selected.isLookingAtCamera ? 'shadow-green-500/50' : 'shadow-red-500/50';
                        statusText = selected.isLookingAtCamera ? 'Eye Contact' : 'Look at Camera';
                        confidenceText = `Confidence: ${Math.round(selected.gazeConfidence * 100)}%`;
                        if (selected.isLookingAtCamera) {
                            gazeInner.classList.add('animate-scale-pulse');
                        }
                    }
                    gazeLight.className = `w-16 h-16 rounded-full ${statusColor} flex items-center justify-center transition-colors duration-300 shadow-lg ${glowColor}`;
                    gazeText.textContent = statusText;
                    gazeConfidence.textContent = confidenceText;
                    // Update filler
                    const fillerCount = doc.getElementById('filler-count') as HTMLSpanElement;
                    let countColor = 'text-green-400';
                    if (selected.totalFillerCount > 0) countColor = 'text-yellow-400';
                    if (selected.totalFillerCount > 5) countColor = 'text-red-400';
                    fillerCount.className = `text-4xl font-bold ${countColor}`;
                    fillerCount.textContent = selected.totalFillerCount.toString();
                    // Top fillers
                    const stats = getFillerWordStats(selected.fillerWords);
                    const topFillers = Object.entries(stats).sort(([, a], [, b]) => b - a).slice(0, 3);
                    const topFillersDiv = doc.getElementById('top-fillers') as HTMLDivElement;
                    topFillersDiv.innerHTML = topFillers
                        .map(
                            ([word, count]) =>
                                `<span class="px-2 py-1 text-xs bg-slate-700 rounded-full text-slate-300">"${word}" × ${count}</span>`
                        )
                        .join('');
                    // Interim transcript
                    const interim = doc.getElementById('interim-transcript') as HTMLDivElement;
                    interim.textContent = selected.interimTranscript;
                    // Speech indicator
                    const speechIndicator = doc.getElementById('speech-indicator') as HTMLDivElement;
                    speechIndicator.className = `w-2 h-2 rounded-full ${selected.isSpeechListening ? 'bg-blue-400 animate-pulse-slow' : 'bg-transparent'
                        }`;
                }
            );
        } catch (err) {
            console.error('Failed to open PiP window:', err);
            throw err;
        }
    }, [isSupported, copyTailwindStyles]);
    const closePip = useCallback(() => {
        if (pipWindowRef.current) {
            pipWindowRef.current.close();
            pipWindowRef.current = null;
            setPipWindow(null);
            setIsActive(false);
        }
        if (unsubscribeRef.current) {
            unsubscribeRef.current();
            unsubscribeRef.current = null;
        }
    }, []);
    useEffect(() => {
        return () => {
            if (pipWindowRef.current) {
                pipWindowRef.current.close();
            }
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
        };
    }, []);
    return {
        isSupported,
        isActive,
        pipWindow,
        openPip,
        closePip,
    };
}
