import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  Plus, 
  Check, 
  ThumbsUp, 
  ChevronDown, 
  Sparkles, 
  Clock, 
  Trash2, 
  Edit3,
  Volume2,
  ShieldCheck
} from 'lucide-react';

interface NetflixVideoCardProps {
  video: LearningVideo;
  onPlay: (video: LearningVideo) => void;
  onOpenDetails: (video: LearningVideo) => void;
  isAuthorAdmin?: boolean;
  onDelete?: (videoId: string) => void;
  onEdit?: (video: LearningVideo) => void;
}

export const NetflixVideoCard: React.FC<NetflixVideoCardProps> = ({
  video,
  onPlay,
  onOpenDetails,
  isAuthorAdmin = false,
  onDelete,
  onEdit
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const getLevelColor = (lvl: string) => {
    switch (lvl) {
      case 'Beginner': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Intermediate': return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
      case 'Advanced': return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';
      case 'Architect':
      default: return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col bg-[#181818] rounded-2xl overflow-visible border border-white/10 transition-all duration-300 ease-out hover:scale-105 hover:z-30 hover:border-white/30 hover:shadow-[0_16px_40px_rgba(0,0,0,0.85)] cursor-pointer"
    >
      {/* Media Poster Section */}
      <div 
        onClick={() => onPlay(video)}
        className="relative aspect-video w-full overflow-hidden rounded-t-2xl bg-black"
      >
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        {/* Dynamic Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-black/20 to-black/50 opacity-70 group-hover:opacity-40 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
          <span className="px-2 py-0.5 rounded-md bg-red-600/90 text-white font-black text-[9px] font-mono uppercase tracking-widest shadow-md">
            JINCX MASTERCLASS
          </span>
          <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-emerald-400 font-bold border border-white/15">
            {video.matchScore || 98}% MATCH
          </span>
        </div>

        {/* Floating Quick Play Indicator Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-transform">
            <Play className="w-6 h-6 ml-0.5 fill-current" />
          </div>
        </div>

        {/* Bottom Duration & Level on Poster */}
        <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-sm text-[10px] font-mono text-slate-300 flex items-center gap-1 border border-white/10">
          <Clock className="w-3 h-3 text-cyan-400" />
          <span>{video.duration}</span>
        </div>
      </div>

      {/* Card Content & Action Bar */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 bg-[#181818] rounded-b-2xl">
        {/* Netflix Quick Action Row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {/* Play Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPlay(video);
              }}
              title="Play Masterclass"
              className="w-9 h-9 rounded-full bg-white text-black hover:bg-slate-200 flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
            >
              <Play className="w-4 h-4 ml-0.5 fill-current" />
            </button>

            {/* Add to List (+) */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsAdded(!isAdded);
              }}
              title={isAdded ? "Remove from List" : "Add to My List"}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-110 ${
                isAdded 
                  ? 'bg-indigo-600 border-indigo-500 text-white' 
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
            >
              {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>

            {/* Like (Thumbs Up) */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsLiked(!isLiked);
              }}
              title="I like this"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-110 ${
                isLiked 
                  ? 'bg-rose-600 border-rose-500 text-white' 
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Details Chevron (v) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(video);
            }}
            title="More Info"
            className="w-9 h-9 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-transform hover:scale-110"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        {/* Video Metadata Row */}
        <div className="flex items-center gap-2 text-xs font-mono mb-2">
          <span className="text-emerald-400 font-black">
            {video.matchScore || 98}% Match
          </span>
          <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${getLevelColor(video.level)}`}>
            {video.level || 'Architect'}
          </span>
          <span className="px-1.5 py-0.5 rounded border border-white/20 text-[9px] text-slate-400">
            4K UHD
          </span>
        </div>

        {/* Video Title */}
        <h3 
          onClick={() => onPlay(video)}
          className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2 mb-2 group-hover:text-cyan-300 transition-colors"
        >
          {video.title}
        </h3>

        {/* Description snippet */}
        <p className="text-slate-400 text-xs line-clamp-2 mb-3 leading-relaxed">
          {video.description}
        </p>

        {/* Category & Tags Row */}
        <div className="mt-auto pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="text-indigo-400 font-bold uppercase tracking-wider truncate">
            {video.category}
          </span>

          <span className="flex items-center gap-1 text-slate-500 flex-shrink-0">
            <ShieldCheck className="w-3 h-3 text-cyan-500" />
            <span>Anthony Pate II</span>
          </span>
        </div>

        {/* Admin Quick Edit/Delete Bar (Only for Anthony) */}
        {isAuthorAdmin && (
          <div className="mt-3 pt-2 border-t border-red-500/30 flex items-center justify-between text-xs font-mono">
            <span className="text-red-400 text-[10px] font-bold uppercase tracking-widest">
              Author Controls
            </span>
            <div className="flex items-center gap-2">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(video);
                  }}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors"
                  title="Edit Masterclass"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete masterclass "${video.title}"?`)) {
                      onDelete(video.id);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition-colors"
                  title="Delete Masterclass"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
