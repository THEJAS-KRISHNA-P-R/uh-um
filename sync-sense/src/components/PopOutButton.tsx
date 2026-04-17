import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { usePictureInPicture } from '../hooks/usePictureInPicture';

interface PopOutButtonProps {
    hudRef: { current: HTMLDivElement | null };
}

export function PopOutButton({ hudRef }: PopOutButtonProps) {
    const { isSupported, isActive, openPip, closePip } = usePictureInPicture();

    const handleToggle = useCallback(async () => {
        if (isActive) {
            closePip();
        } else if (hudRef.current) {
            try {
                await openPip(hudRef.current);
            } catch (err) {
                console.error('Failed to open PiP:', err);
            }
        }
    }, [isActive, hudRef, openPip, closePip]);

    if (!isSupported) {
        return null;
    }

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggle}
            className={`
        flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm
        transition-colors
        ${isActive
                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                }
      `}
            title={isActive ? 'Close floating HUD' : 'Pop out HUD for Zoom/Meet'}
        >
            {isActive ? (
                <>
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                    Close PiP
                </>
            ) : (
                <>
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                    </svg>
                    Pop Out HUD
                </>
            )}
        </motion.button>
    );
}
