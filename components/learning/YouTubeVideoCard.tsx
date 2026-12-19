import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  MoreVertical, 
  Clock, 
  Share2, 
  Bookmark, 
  Trash2, 
  Edit3, 
  Check, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

interface YouTubeVideoCardProps {
  video: LearningVideo;
  onPlay: (video: LearningVideo) => void;
  onOpenDetails?: (video: LearningVideo) => void;
  isAuthorAdmin?: boolean;
  onDelete?: (videoId: string) => void;
  onEdit?: (video: LearningVideo) => void;
  progressPercent?: number;
}

export const YouTubeVideoCard: React.FC<YouTubeVideoCardProps> = ({
  video,
  onPlay,
  onOpenDetails,
  isAuthorAdmin = false,
  onDelete,
  onEdit,
  progressPercent
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Format views in YouTube style (e.g. 14K views, 2.3M views)
  const formatViews = (views: number) => {
    if (!views) return '1.2K views';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
  };

  // Format relative time (e.g. "2 weeks ago")
  const getRelativeTime = (dateStr?: string) => {
    if (!dateStr) return '3 weeks ago';
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 1) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  return (
    <div 
      className="group flex flex-col cursor-pointer select-none relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowMenu(false);
      }}
    >
      {/* 16:9 Thumbnail Container */}
      <div 
        onClick={() => onPlay(video)}
        className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all duration-300 group-hover:rounded-xl shadow-xs group-hover:shadow-xl group-hover:shadow-indigo-500/10"
      >
        <img 
          src={video.thumbnailUrl} 
          alt={video.title}
          referrerPolicy="no-referrer"
          onError={(e) => {
            // High-fidelity CSS/SVG fallback container if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Fallback pattern underneath if image fails */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-4 text-center pointer-events-none -z-10">
          <Play className="w-8 h-8 text-red-500 mb-1" />
          <span className="text-xs font-mono font-bold text-white line-clamp-1">{video.category}</span>
        </div>

        {/* Ambient Dark Overlay on Hover */}
        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-all duration-300">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
        </div>

        {/* Duration Badge (Bottom-Right, YouTube style) */}
        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-xs text-white text-[11px] font-mono font-bold tracking-wider shadow-md pointer-events-none">
          {video.duration || '24:10'}
        </div>

        {/* Quality / Resolution Badge (Top-Left) */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none">
          {video.isFeatured && (
            <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[9px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              FEATURED
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded bg-black/70 text-slate-200 text-[9px] font-mono font-bold">
            HD 4K
          </span>
        </div>

        {/* Watch Progress Red Bar (YouTube style) */}
        {progressPercent !== undefined && progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
            <div 
              className="h-full bg-red-600" 
              style={{ width: `${Math.min(100, progressPercent)}%` }} 
            />
          </div>
        )}
      </div>

      {/* Video Information Row (YouTube Layout: Avatar Left + Details Right) */}
      <div className="flex items-start gap-3 mt-3 px-0.5">
        
        {/* Creator Channel Avatar */}
        <div 
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails ? onOpenDetails(video) : onPlay(video);
          }}
          className="relative shrink-0 mt-0.5"
          title="Anthony Pate II (Architect Channel)"
        >
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop" 
            alt="Anthony Pate II" 
            className="w-9 h-9 rounded-full object-cover ring-1.5 ring-slate-200 dark:ring-slate-700/80 hover:ring-indigo-500 transition-all shadow-xs"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 flex items-center justify-center" title="Verified Creator">
            <Check className="w-2 h-2 text-white stroke-[3]" />
          </span>
        </div>

        {/* Title, Channel Name, Views & Timestamp */}
        <div className="flex-1 min-w-0 pr-1">
          {/* Video Title (2 lines max) */}
          <h4 
            onClick={() => onPlay(video)}
            className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug tracking-tight mb-1"
            title={video.title}
          >
            {video.title}
          </h4>

          {/* Channel Name with Verified Checkmark */}
          <div className="flex items-center gap-1 text-[12px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
            <span className="truncate">{video.authorName || 'Anthony Pate II'}</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 fill-slate-400 dark:text-slate-500 dark:fill-slate-500 shrink-0" />
          </div>

          {/* YouTube Views & Time Ago */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
            <span>{formatViews(video.viewsCount || 3400)}</span>
            <span>•</span>
            <span>{getRelativeTime(video.createdAt)}</span>
          </div>

          {/* Category Chip Badge */}
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-medium text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/60">
              {video.category}
            </span>
            {video.level && (
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60">
                {video.level}
              </span>
            )}
          </div>
        </div>

        {/* YouTube 3-Dots Action Button */}
        <div className="relative shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(prev => !prev);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-40 space-y-1 font-mono text-xs text-slate-700 dark:text-slate-200 animate-in fade-in zoom-in-95 duration-150"
            >
              <button
                onClick={() => {
                  setIsSaved(prev => !prev);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isSaved ? 'Remove from Saved' : 'Save to Watch Later'}</span>
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(video.videoUrl || window.location.href);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-cyan-500" />
                <span>Share Video</span>
              </button>

              {isAuthorAdmin && (
                <>
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  {onEdit && (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onEdit(video);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors text-amber-500"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Video Specs</span>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onDelete(video.id);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-left transition-colors text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Masterclass</span>
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default YouTubeVideoCard;
