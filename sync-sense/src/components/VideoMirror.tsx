import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { motion } from 'framer-motion';

interface VideoMirrorProps {
    stream: MediaStream | null;
    onVideoReady?: (video: HTMLVideoElement) => void;
}

export interface VideoMirrorRef {
    videoElement: HTMLVideoElement | null;
}

export const VideoMirror = forwardRef<VideoMirrorRef, VideoMirrorProps>(
    function VideoMirror({ stream, onVideoReady }, ref) {
        const videoRef = useRef<HTMLVideoElement>(null);

        useImperativeHandle(ref, () => ({
            get videoElement() {
                return videoRef.current;
            },
        }));

        useEffect(() => {
            if (videoRef.current && stream) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current?.play();
                    if (videoRef.current) {
                        onVideoReady?.(videoRef.current);
                    }
                };
            }

            return () => {
                if (videoRef.current) {
                    videoRef.current.srcObject = null;
                }
            };
        }, [stream, onVideoReady]);

        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-2xl"
            >
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1]"
                />

                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-xs text-white/70 font-medium">LIVE</span>
                    </div>
                </div>

                <div className="absolute inset-0 border-2 border-slate-700/50 rounded-xl pointer-events-none" />
            </motion.div>
        );
    }
);
