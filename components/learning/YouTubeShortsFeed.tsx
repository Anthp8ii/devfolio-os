import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Share2, 
  Volume2, 
  VolumeX, 
  ChevronUp, 
  ChevronDown,
  CheckCircle2,
  Sparkles,
  Music2,
  ArrowLeft
} from 'lucide-react';

interface YouTubeShortsFeedProps {
  onBackToHome: () => void;
  onSelectVideo: (video: LearningVideo) => void;
}

interface ShortItem {
  id: string;
  title: string;
  views: string;
  thumbnailUrl: string;
  videoUrl: string;
  category: string;
  duration: string;
  author: string;
  likes: number;
  commentsCount: number;
}

const ALL_SHORTS: ShortItem[] = [
  {
    id: 'short-1',
    title: 'Kubernetes Ingress vs LoadBalancer in 45 Seconds ⚡',
    views: '142K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg',
    category: 'Cloud Architecture',
    duration: '0:45',
    author: 'Anthony Pate II',
    likes: 8420,
    commentsCount: 312
  },
  {
    id: 'short-2',
    title: 'Stop hardcoding Firestore rules! Use ABAC Instead 🛡️',
    views: '89K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ',
    category: 'Cybersecurity',
    duration: '0:58',
    author: 'Anthony Pate II',
    likes: 5120,
    commentsCount: 184
  },
  {
    id: 'short-3',
    title: 'Multi-Agent Gemini Swarm with Strict Schemas 🤖',
    views: '210K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/AkFi90lZ4L0',
    category: 'AI Agents',
    duration: '0:52',
    author: 'Anthony Pate II',
    likes: 12900,
    commentsCount: 520
  },
  {
    id: 'short-4',
    title: 'Windows Sysinternals: Catch Memory Leaks Fast 🚀',
    views: '67K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg',
    category: 'IT Operations',
    duration: '0:48',
    author: 'Anthony Pate II',
    likes: 3890,
    commentsCount: 96
  },
  {
    id: 'short-5',
    title: 'Terraform State Locking with Cloud Storage & DynamoDB ☁️',
    views: '95K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ',
    category: 'DevOps',
    duration: '0:55',
    author: 'Anthony Pate II',
    likes: 6710,
    commentsCount: 142
  }
];

export const YouTubeShortsFeed: React.FC<YouTubeShortsFeedProps> = ({
  onBackToHome,
  onSelectVideo
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedList, setLikedList] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const currentShort = ALL_SHORTS[currentIndex];

  const handleNext = () => {
    if (currentIndex < ALL_SHORTS.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const toggleLike = (id: string) => {
    setLikedList(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(currentShort.videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center py-4 space-y-4 animate-in fade-in duration-200">
      
      {/* Back button */}
      <div className="w-full max-w-md flex items-center justify-between px-2">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Shorts</span>
        </button>
        <span className="text-xs font-mono text-slate-400">
          Short {currentIndex + 1} of {ALL_SHORTS.length}
        </span>
      </div>

      {/* 9:16 Vertical Shorts Stage */}
      <div className="relative flex items-center gap-4">
        
        {/* Vertical Phone-like Card */}
        <div className="relative w-[340px] sm:w-[380px] h-[580px] sm:h-[640px] rounded-[2rem] overflow-hidden bg-black shadow-2xl border border-slate-800">
          
          <iframe
            src={`${currentShort.videoUrl}?autoplay=1&controls=0&loop=1&rel=0`}
            title={currentShort.title}
            className="w-full h-full border-0 object-cover pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />

          {/* Transparent click catcher to open in full cinema watch */}
          <div 
            onClick={() => onSelectVideo({
              id: currentShort.id,
              title: currentShort.title,
              description: currentShort.title,
              category: currentShort.category,
              videoUrl: currentShort.videoUrl,
              thumbnailUrl: currentShort.thumbnailUrl,
              duration: currentShort.duration,
              authorName: currentShort.author,
              authorEmail: 'anthonypatejr@gmail.com',
              level: 'Advanced',
              tags: ['Shorts', 'Architecture', currentShort.category],
              createdAt: '2026-03-20T10:00:00Z',
              viewsCount: parseInt(currentShort.views.replace(/\D/g, '')) * 1000 || 50000
            })}
            className="absolute inset-0 cursor-pointer"
          />

          {/* Bottom Gradient Scrim & Info Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-auto">
            
            {/* Channel Row */}
            <div className="flex items-center gap-3 mb-2.5">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop"
                alt={currentShort.author}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
              />
              <div className="flex items-center gap-1.5">
                <span className="text-white font-bold text-xs">{currentShort.author}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-white fill-white" />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSubscribed(prev => !prev);
                }}
                className={`ml-auto px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                  isSubscribed 
                    ? 'bg-slate-700 text-white' 
                    : 'bg-white text-black hover:bg-slate-200'
                }`}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            {/* Title & Tag */}
            <p className="text-white text-xs sm:text-sm font-semibold leading-snug line-clamp-2 mb-2">
              {currentShort.title}
            </p>

            {/* Audio Marquee */}
            <div className="flex items-center gap-2 text-[11px] text-slate-300 font-mono">
              <Music2 className="w-3.5 h-3.5 text-red-500 animate-spin" />
              <span className="truncate">Original Sound • Anthony Pate II • {currentShort.category}</span>
            </div>

          </div>

        </div>

        {/* Vertical Actions Rail on Right */}
        <div className="flex flex-col items-center gap-5">
          
          {/* Like */}
          <button
            onClick={() => toggleLike(currentShort.id)}
            className="flex flex-col items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-red-600 transition-colors"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90 ${
              likedList[currentShort.id] 
                ? 'bg-red-600 text-white' 
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}>
              <ThumbsUp className={`w-5 h-5 ${likedList[currentShort.id] ? 'fill-white' : ''}`} />
            </div>
            <span className="text-[11px] font-mono font-bold">
              {(currentShort.likes + (likedList[currentShort.id] ? 1 : 0)).toLocaleString()}
            </span>
          </button>

          {/* Dislike */}
          <button
            className="flex flex-col items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center shadow-lg transition-transform active:scale-90">
              <ThumbsDown className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-mono">Dislike</span>
          </button>

          {/* Comments */}
          <button
            className="flex flex-col items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center shadow-lg transition-transform active:scale-90">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-mono font-bold">
              {currentShort.commentsCount}
            </span>
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex flex-col items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center shadow-lg transition-transform active:scale-90">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-mono font-bold">
              {copied ? 'Copied' : 'Share'}
            </span>
          </button>

          {/* Navigation Arrows */}
          <div className="flex flex-col gap-1.5 pt-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors"
              title="Previous Short"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex === ALL_SHORTS.length - 1}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors"
              title="Next Short"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
