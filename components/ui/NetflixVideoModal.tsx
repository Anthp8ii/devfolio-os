import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  Plus, 
  Check, 
  ThumbsUp, 
  Share2, 
  X, 
  Sparkles, 
  Clock, 
  Award, 
  Eye, 
  ExternalLink,
  BookOpen,
  Layers,
  ShieldCheck
} from 'lucide-react';

interface NetflixVideoModalProps {
  video: LearningVideo | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectVideo?: (video: LearningVideo) => void;
  allVideos?: LearningVideo[];
}

export const NetflixVideoModal: React.FC<NetflixVideoModalProps> = ({
  video,
  isOpen,
  onClose,
  onSelectVideo,
  allVideos = []
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isAddedToList, setIsAddedToList] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'resources'>('overview');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !video) return null;

  // Format video URL for autoplay in iframe
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    let finalUrl = url;
    if (finalUrl.includes('youtube.com/watch?v=')) {
      const id = finalUrl.split('watch?v=')[1]?.split('&')[0];
      finalUrl = `https://www.youtube.com/embed/${id}`;
    } else if (finalUrl.includes('youtu.be/')) {
      const id = finalUrl.split('youtu.be/')[1]?.split('?')[0];
      finalUrl = `https://www.youtube.com/embed/${id}`;
    }
    
    // Append autoplay parameters
    if (finalUrl.includes('?')) {
      return `${finalUrl}&autoplay=1&rel=0`;
    }
    return `${finalUrl}?autoplay=1&rel=0`;
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const relatedVideos = allVideos
    .filter(v => v.id !== video.id && (v.category === video.category || v.level === video.level))
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-xl animate-fade-in overflow-y-auto">
      {/* Click outside to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div 
        className="relative w-full max-w-4xl bg-[#141414] text-white rounded-3xl overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.9)] border border-white/10 z-10 my-auto flex flex-col max-h-[92vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-black/70 hover:bg-white/20 text-white backdrop-blur-md transition-all hover:scale-110 border border-white/15"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Player / Cinema Banner */}
        <div className="relative w-full aspect-video bg-black flex-shrink-0">
          {isPlaying ? (
            <iframe
              src={getEmbedUrl(video.videoUrl)}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full">
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-black/40 to-transparent flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(true)}
                  className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-all"
                >
                  <Play className="w-8 h-8 ml-1 fill-current" />
                </button>
              </div>
            </div>
          )}

          {/* Vignette Overlay at bottom of player */}
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[#141414] to-transparent pointer-events-none" />
        </div>

        {/* Content Section */}
        <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          {/* Action Row & Match Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(prev => !prev)}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black font-black text-xs font-mono uppercase tracking-wider flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isPlaying ? 'Pause' : 'Resume Masterclass'}</span>
              </button>

              <button
                onClick={() => setIsAddedToList(!isAddedToList)}
                title="Add to My List"
                className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${
                  isAddedToList 
                    ? 'bg-indigo-600 border-indigo-500 text-white' 
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                {isAddedToList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </button>

              <button
                onClick={() => setIsLiked(!isLiked)}
                title="Like Video"
                className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${
                  isLiked 
                    ? 'bg-rose-600 border-rose-500 text-white' 
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={handleShare}
                title="Share Masterclass Link"
                className="p-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all hover:scale-105 flex items-center gap-1.5"
              >
                <Share2 className="w-5 h-5" />
                {copied && <span className="text-[10px] font-mono font-bold text-emerald-400">Copied!</span>}
              </button>
            </div>

            {/* Author Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono text-slate-300">
                Uploaded by <strong className="text-white">{video.authorName || 'Anthony Pate II'}</strong>
              </span>
            </div>
          </div>

          {/* Title & Metadata Row */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-emerald-400 font-black font-mono text-xs">
                {video.matchScore || 98}% Match
              </span>
              <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-200">
                {video.level || 'Architect'}
              </span>
              <span className="px-2 py-0.5 rounded border border-white/20 text-[10px] font-mono text-slate-400">
                4K ULTRA HD
              </span>
              <span className="text-slate-400 text-xs font-mono flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {video.duration}
              </span>
              {video.viewsCount && (
                <span className="text-slate-400 text-xs font-mono flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {video.viewsCount.toLocaleString()} views
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-3">
              {video.title}
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {video.description}
            </p>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 pt-2">
            {video.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-[11px] font-mono hover:border-indigo-400 hover:text-indigo-300 transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Downloadable Resources */}
          {video.resources && video.resources.length > 0 && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold">
                <BookOpen className="w-4 h-4" />
                <span>Architecture Specs &amp; Downloadable Labs</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {video.resources.map((res, i) => (
                  <a
                    key={i}
                    href={res.url}
                    onClick={e => { if (res.url === '#') e.preventDefault(); }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-mono text-slate-300 hover:text-white transition-all group"
                  >
                    <span className="truncate">{res.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 flex-shrink-0 ml-2" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* More Like This (Netflix Recommendations) */}
          {relatedVideos.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-4">
              <h3 className="text-base font-black uppercase tracking-wider font-mono text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>More Masterclasses Like This</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedVideos.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectVideo && onSelectVideo(rel)}
                    className="group/rel rounded-2xl bg-white/5 border border-white/10 overflow-hidden cursor-pointer hover:border-indigo-500/50 hover:bg-white/10 transition-all"
                  >
                    <div className="relative aspect-video bg-black overflow-hidden">
                      <img
                        src={rel.thumbnailUrl}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover/rel:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-mono text-emerald-400 font-bold">
                        {rel.duration}
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="text-xs font-bold text-white line-clamp-2 mb-1 group-hover/rel:text-cyan-300 transition-colors">
                        {rel.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {rel.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
