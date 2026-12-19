import React, { useState, useMemo } from 'react';
import { VIDEO_TUTORIALS, PlayIcon, ArrowLeftIcon } from '../constants';
import { VideoTutorial } from '../types';

// --- Components for the Grid View ---

interface VideoCardProps {
    video: VideoTutorial;
    onPlay: () => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onPlay }) => (
    <div className="futuristic-card group overflow-hidden flex flex-col">
        <div className="relative">
            <img src={video.thumbnailUrl} alt={video.title} className="w-full h-40 object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onPlay} className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm text-white transform scale-75 group-hover:scale-100 transition-transform">
                    <PlayIcon className="w-8 h-8 ml-1" />
                </button>
            </div>
        </div>
        <div className="p-4 flex flex-col flex-grow">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">{video.title}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 flex-grow">{video.description}</p>
        </div>
    </div>
);

const GridView: React.FC<{ onSelectVideo: (video: VideoTutorial) => void; searchQuery?: string }> = ({ onSelectVideo, searchQuery = '' }) => {
    const categories = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        let filtered = VIDEO_TUTORIALS;
        if (q) {
            filtered = filtered.filter(v => 
                v.title.toLowerCase().includes(q) ||
                v.description.toLowerCase().includes(q) ||
                v.category.toLowerCase().includes(q)
            );
        }
        const unique = Array.from(new Set(filtered.map(v => v.category)));
        return unique.map(category => ({
            category,
            videos: filtered.filter(v => v.category === category)
        }));
    }, [searchQuery]);
    
    if (categories.length === 0) {
        return (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                <p className="text-base font-mono font-bold text-slate-800 dark:text-slate-200 uppercase mb-1">
                    No matching tutorials
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Try adjusting your search query or switching tabs.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-16 animate-fade-in">
            {categories.map(({ category, videos }) => (
                <div key={category}>
                    <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200 mb-6 border-l-4 border-indigo-500 pl-4 font-mono uppercase">
                        {category} ({videos.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {videos.map(video => (
                            <VideoCard key={video.id} video={video} onPlay={() => onSelectVideo(video)} />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- Components for the Watch View ---

const UpNextCard: React.FC<{ video: VideoTutorial; onSelect: (video: VideoTutorial) => void; }> = ({ video, onSelect }) => (
    <button onClick={() => onSelect(video)} className="w-full flex gap-4 text-left hover:bg-slate-100 dark:hover:bg-slate-800/50 p-2 rounded-lg transition-colors">
        <img src={video.thumbnailUrl} alt={video.title} className="w-32 h-20 object-cover rounded-md flex-shrink-0 bg-slate-200 dark:bg-slate-700" />
        <div>
            <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200 leading-tight line-clamp-2">{video.title}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{video.category}</p>
        </div>
    </button>
);

const WatchView: React.FC<{ video: VideoTutorial; onBack: () => void; onSelectVideo: (video: VideoTutorial) => void }> = ({ video, onBack, onSelectVideo }) => {
    const upNextVideos = useMemo(() => {
        const sameCategory = VIDEO_TUTORIALS.filter(v => v.category === video.category && v.id !== video.id);
        const otherCategories = VIDEO_TUTORIALS.filter(v => v.category !== video.category);
        return [...sameCategory, ...otherCategories];
    }, [video]);

    return (
        <div className="animate-fade-in max-w-7xl mx-auto">
            <button onClick={onBack} className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline font-semibold">
                <ArrowLeftIcon className="w-5 h-5" />
                Back to All Tutorials
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
                {/* Main Content */}
                <div className="lg:col-span-8">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                        <iframe
                            src={video.videoUrl}
                            title={video.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                        ></iframe>
                    </div>
                    <div className="mt-4 p-4 bg-white dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700/50">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{video.title}</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-semibold">{video.category}</p>
                        <hr className="my-4 border-slate-200 dark:border-slate-700" />
                        <p className="text-slate-700 dark:text-slate-300">{video.description}</p>
                    </div>
                </div>

                {/* Up Next Sidebar */}
                <div className="lg:col-span-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">Up Next</h2>
                    <div className="space-y-2 max-h-[80vh] overflow-y-auto pr-2">
                        {upNextVideos.map(nextVideo => (
                            <UpNextCard key={nextVideo.id} video={nextVideo} onSelect={onSelectVideo} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Main Page Component ---

interface VideoTutorialsPageProps {
    searchQuery?: string;
}

const VideoTutorialsPage: React.FC<VideoTutorialsPageProps> = ({ searchQuery = '' }) => {
    const [selectedVideo, setSelectedVideo] = useState<VideoTutorial | null>(null);

    if (selectedVideo) {
        return <WatchView video={selectedVideo} onBack={() => setSelectedVideo(null)} onSelectVideo={setSelectedVideo} />
    }
    
    return <GridView onSelectVideo={setSelectedVideo} searchQuery={searchQuery} />;
};

export default VideoTutorialsPage;