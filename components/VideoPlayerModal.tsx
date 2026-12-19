import React from 'react';
import { VideoTutorial } from '../types';
import { CloseIcon } from '../constants';

interface VideoPlayerModalProps {
    video: VideoTutorial;
    onClose: () => void;
}

const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ video, onClose }) => {
    return (
        <div
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all animate-slide-up"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 flex items-center justify-between border-b border-slate-700">
                    <h2 className="text-xl font-bold text-slate-100 truncate">{video.title}</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-200"
                        aria-label="Close modal"
                    >
                        <CloseIcon className="w-7 h-7" />
                    </button>
                </div>
                <div className="aspect-video">
                    <iframe
                        src={video.videoUrl}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                    ></iframe>
                </div>
            </div>
        </div>
    );
};

export default VideoPlayerModal;