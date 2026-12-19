import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  Bookmark, 
  Check, 
  X, 
  Sparkles, 
  Bell, 
  CheckCircle2, 
  Download, 
  MessageSquare, 
  Send, 
  ChevronDown, 
  ChevronUp,
  FileText,
  ExternalLink,
  Volume2
} from 'lucide-react';

interface YouTubeWatchModalProps {
  video: LearningVideo | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectVideo?: (video: LearningVideo) => void;
  allVideos?: LearningVideo[];
}

interface CommentItem {
  id: string;
  author: string;
  avatar: string;
  timeAgo: string;
  text: string;
  likes: number;
  isLiked?: boolean;
}

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 'c1',
    author: 'Sarah Chen, Principal SRE',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
    timeAgo: '2 days ago',
    text: 'The multi-region failover demonstration using Anycast IP and global backend services was incredible. Implementing this in our GCP stack tomorrow.',
    likes: 42
  },
  {
    id: 'c2',
    author: 'Marcus Vance, Cloud Architect',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
    timeAgo: '5 days ago',
    text: 'Anthony always goes straight into real production edge cases instead of surface-level hello-world tutorials. Best architectural series on the internet.',
    likes: 89
  },
  {
    id: 'c3',
    author: 'Elena Rostova, DevOps Lead',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop',
    timeAgo: '1 week ago',
    text: 'The zero-trust ABAC rule breakdown around 14:20 saved our team hours of security auditing. Highly recommend everyone study the Terraform specs in the description.',
    likes: 31
  }
];

export const YouTubeWatchModal: React.FC<YouTubeWatchModalProps> = ({
  video,
  isOpen,
  onClose,
  onSelectVideo,
  allVideos = []
}) => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likesCount, setLikesCount] = useState(1420);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [newCommentText, setNewCommentText] = useState('');

  if (!isOpen || !video) return null;

  // Format video URL for autoplay in YouTube iframe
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
    
    if (finalUrl.includes('?')) {
      return `${finalUrl}&autoplay=1&rel=0`;
    }
    return `${finalUrl}?autoplay=1&rel=0`;
  };

  const handleLike = () => {
    if (userVote === 'like') {
      setUserVote(null);
      setLikesCount(prev => prev - 1);
    } else {
      if (userVote === 'dislike') setUserVote('like');
      else setUserVote('like');
      setLikesCount(prev => prev + 1);
    }
  };

  const handleDislike = () => {
    if (userVote === 'dislike') {
      setUserVote(null);
    } else {
      if (userVote === 'like') setLikesCount(prev => prev - 1);
      setUserVote('dislike');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(video.videoUrl || window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const newComment: CommentItem = {
      id: `comm-${Date.now()}`,
      author: 'You (Verified Engineer)',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop',
      timeAgo: 'Just now',
      text: newCommentText.trim(),
      likes: 0
    };
    setComments([newComment, ...comments]);
    setNewCommentText('');
  };

  const relatedVideos = allVideos.filter(v => v.id !== video.id).slice(0, 8);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/90 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-7xl mx-auto my-4 sm:my-8 px-3 sm:px-6 flex flex-col">
        
        {/* Floating Close Button */}
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 px-3.5 text-xs font-mono"
            title="Close Player (Esc)"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Academy</span>
          </button>
        </div>

        {/* Main Watch Page 2-Column Grid (YouTube Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl">
          
          {/* ============================================================== */}
          {/* LEFT / PRIMARY COLUMN: VIDEO PLAYER + METADATA + COMMENTS       */}
          {/* ============================================================== */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            
            {/* 16:9 Cinema Player Screen */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-slate-800">
              <iframe
                src={getEmbedUrl(video.videoUrl)}
                title={video.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Video Title */}
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              {video.title}
            </h1>

            {/* YouTube Channel Info Bar & Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800/80">
              
              {/* Creator Info + Subscribe Button */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img 
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop" 
                    alt="Anthony Pate II" 
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover ring-2 ring-indigo-500/40"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {video.authorName || 'Anthony Pate II'}
                    </h3>
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 fill-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    34.2K subscribers • Principal Architect
                  </p>
                </div>

                {/* YouTube Red Subscribe Button */}
                <button
                  onClick={() => setIsSubscribed(prev => !prev)}
                  className={`ml-2 px-4 py-2 rounded-full font-mono text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${
                    isSubscribed
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20 shadow-md'
                  }`}
                >
                  {isSubscribed ? (
                    <>
                      <Bell className="w-3.5 h-3.5 fill-current" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <span>Subscribe</span>
                  )}
                </button>
              </div>

              {/* YouTube Action Buttons (Likes, Share, Save) */}
              <div className="flex items-center gap-2 flex-wrap">
                
                {/* Like / Dislike Capsule */}
                <div className="flex items-center rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-mono overflow-hidden">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${
                      userVote === 'like' ? 'text-red-600 font-bold' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${userVote === 'like' ? 'fill-current' : ''}`} />
                    <span>{likesCount}</span>
                  </button>
                  <div className="w-px h-4 bg-slate-300 dark:bg-slate-700" />
                  <button
                    onClick={handleDislike}
                    className={`px-2.5 py-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${
                      userVote === 'dislike' ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <ThumbsDown className={`w-3.5 h-3.5 ${userVote === 'dislike' ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Share Button */}
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
                </button>

                {/* Save Button */}
                <button
                  onClick={() => setIsSaved(prev => !prev)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 transition-colors"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-indigo-600' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

              </div>
            </div>

            {/* Expandable YouTube Video Description Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs font-mono space-y-2">
              
              {/* Top Meta Line: Views, Date, Hashtags */}
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold flex-wrap">
                <span>{(video.viewsCount || 3400).toLocaleString()} views</span>
                <span>•</span>
                <span>Premiered Mar 2026</span>
                <span>•</span>
                <span className="text-red-600 dark:text-red-400 font-semibold">
                  #{video.category.replace(/\s+/g, '')} #CloudArchitecture #JincxAcademy
                </span>
              </div>

              {/* Main Description Text */}
              <p className={`text-slate-700 dark:text-slate-300 leading-relaxed font-sans ${isDescExpanded ? '' : 'line-clamp-2'}`}>
                {video.description}
              </p>

              {/* Expanded Details: Chapters & Resources */}
              {isDescExpanded && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 font-mono">
                  
                  {/* Chapters */}
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[11px] mb-1.5">
                      TIMESTAMPS & CHAPTERS:
                    </h5>
                    <div className="space-y-1 text-slate-600 dark:text-slate-400 text-[11px]">
                      <div><strong className="text-indigo-600 dark:text-cyan-400 cursor-pointer hover:underline">00:00</strong> - High-Availability Topology Blueprint</div>
                      <div><strong className="text-indigo-600 dark:text-cyan-400 cursor-pointer hover:underline">04:15</strong> - Global Anycast Ingress & Regional Health Checks</div>
                      <div><strong className="text-indigo-600 dark:text-cyan-400 cursor-pointer hover:underline">14:30</strong> - Live Chaos Engineering Drill & Automatic Failover</div>
                      <div><strong className="text-indigo-600 dark:text-cyan-400 cursor-pointer hover:underline">28:40</strong> - Zero-Downtime Infrastructure As Code (Terraform)</div>
                    </div>
                  </div>

                  {/* Downloadable Resources */}
                  {video.resources && video.resources.length > 0 && (
                    <div className="pt-2">
                      <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[11px] mb-1.5">
                        ARCHITECTURAL RESOURCES & CODE:
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {video.resources.map((res, idx) => (
                          <a
                            key={idx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-cyan-300 text-[11px] hover:border-indigo-400 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{res.title}</span>
                            <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skills / Tags */}
                  {video.tags && video.tags.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                      <span className="text-slate-400 text-[10px]">TAGS:</span>
                      {video.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Show More / Show Less Button */}
              <button
                onClick={() => setIsDescExpanded(prev => !prev)}
                className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1 text-[11px] pt-1"
              >
                <span>{isDescExpanded ? 'Show less' : '...more'}</span>
                {isDescExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            {/* ============================================================ */}
            {/* COMMENTS SECTION (YOUTUBE STYLE)                             */}
            {/* ============================================================ */}
            <div className="pt-4 space-y-4">
              <div className="flex items-center gap-4">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {comments.length} Comments
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  Sorted by Top Comments
                </span>
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handleAddComment} className="flex items-start gap-3">
                <img 
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop" 
                  alt="You" 
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 mt-1"
                />
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Add a comment or question about this architecture..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500"
                  />
                  {newCommentText.trim() && (
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setNewCommentText('')}
                        className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold uppercase tracking-wider"
                      >
                        Comment
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-4 pt-2">
                {comments.map((comm) => (
                  <div key={comm.id} className="flex items-start gap-3">
                    <img 
                      src={comm.avatar} 
                      alt={comm.author} 
                      className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5" 
                    />
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {comm.author}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {comm.timeAgo}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                        {comm.text}
                      </p>
                      <div className="flex items-center gap-3 pt-0.5 text-slate-400 text-xs font-mono">
                        <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                          <ThumbsUp className="w-3 h-3" />
                          <span className="text-[10px]">{comm.likes}</span>
                        </button>
                        <button className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                        <button className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-[10px]">
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>

          {/* ============================================================== */}
          {/* RIGHT / SECONDARY COLUMN: YOUTUBE RELATED / UP NEXT VIDEOS     */}
          {/* ============================================================== */}
          <div className="lg:col-span-4 flex flex-col space-y-3 pt-2 lg:pt-0">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Play className="w-3.5 h-3.5 text-red-600 fill-red-600" />
                <span>Up Next Masterclasses</span>
              </h4>
              <span className="text-[10px] font-mono text-slate-400">Autoplay ON</span>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[800px] pr-1">
              {relatedVideos.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectVideo && onSelectVideo(rel)}
                  className="group flex gap-2.5 p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all cursor-pointer"
                >
                  {/* Thumbnail with duration */}
                  <div className="relative aspect-video w-36 shrink-0 rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                    <img 
                      src={rel.thumbnailUrl} 
                      alt={rel.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/80 text-white text-[9px] font-mono font-bold">
                      {rel.duration || '24:10'}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1 flex flex-col justify-start">
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">
                      {rel.title}
                    </h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 truncate">
                      <span>{rel.authorName || 'Anthony Pate II'}</span>
                      <CheckCircle2 className="w-3 h-3 text-slate-400 shrink-0" />
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      {(rel.viewsCount || 3100).toLocaleString()} views
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default YouTubeWatchModal;
