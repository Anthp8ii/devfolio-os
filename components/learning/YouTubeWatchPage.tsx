import React, { useState } from 'react';
import { LearningVideo } from '../../types';
import { 
  Play, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  Bookmark, 
  Check, 
  Bell, 
  CheckCircle2, 
  Download, 
  MessageSquare, 
  Send, 
  ChevronDown, 
  ChevronUp,
  FileText,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  FolderPlus,
  Radio
} from 'lucide-react';

interface YouTubeWatchPageProps {
  video: LearningVideo;
  onBack: () => void;
  onSelectVideo: (video: LearningVideo) => void;
  allVideos: LearningVideo[];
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

export const YouTubeWatchPage: React.FC<YouTubeWatchPageProps> = ({
  video,
  onBack,
  onSelectVideo,
  allVideos
}) => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likesCount, setLikesCount] = useState(video.viewsCount ? Math.floor(video.viewsCount * 0.12) : 1420);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [newCommentText, setNewCommentText] = useState('');
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [relatedFilter, setRelatedFilter] = useState<'all' | 'channel' | 'category'>('all');

  // Format video URL for YouTube iframe autoplay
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
      author: 'You (Verified Architect)',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop',
      timeAgo: 'Just now',
      text: newCommentText.trim(),
      likes: 0
    };
    setComments(prev => [newComment, ...prev]);
    setNewCommentText('');
  };

  // Filter related videos for up-next sidebar
  const relatedVideos = allVideos
    .filter(v => v.id !== video.id)
    .filter(v => {
      if (relatedFilter === 'channel') return v.authorName === video.authorName;
      if (relatedFilter === 'category') return v.category === video.category;
      return true;
    });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Back to YouTube Feed Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to YouTube Feed</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTheaterMode(prev => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Cinema / Theater Mode"
          >
            {isTheaterMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isTheaterMode ? 'Default View' : 'Theater Mode'}</span>
          </button>
        </div>
      </div>

      {/* Main YouTube Watch Layout Grid */}
      <div className={`grid grid-cols-1 ${isTheaterMode ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} gap-8`}>
        
        {/* Left Column (Video Player + Info + Comments) */}
        <div className={isTheaterMode ? 'w-full' : 'lg:col-span-8 space-y-5'}>
          
          {/* 16:9 Video Player Frame */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-slate-900">
            {video.videoUrl ? (
              <iframe
                src={getEmbedUrl(video.videoUrl)}
                title={video.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-white bg-slate-950 p-6 text-center">
                <Play className="w-16 h-16 text-red-600 mb-3" />
                <p className="text-sm font-mono font-bold">{video.title}</p>
                <p className="text-xs text-slate-400 mt-1 font-mono">Stream preview ready</p>
              </div>
            )}
          </div>

          {/* Video Title */}
          <div className="pt-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              {video.title}
            </h1>
          </div>

          {/* Channel Row & Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-slate-800">
            
            {/* Channel Avatar & Info */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop"
                  alt={video.authorName || 'Anthony Pate II'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {video.authorName || 'Anthony Pate II'}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-slate-400 fill-slate-400 dark:text-slate-500 dark:fill-slate-500" />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  18.4K subscribers
                </span>
              </div>

              {/* YouTube Subscribe Button */}
              <button
                onClick={() => setIsSubscribed(prev => !prev)}
                className={`ml-3 px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                  isSubscribed
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
                }`}
              >
                {isSubscribed ? (
                  <>
                    <Bell className="w-3.5 h-3.5" />
                    <span>Subscribed</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </div>

            {/* Right Interactive Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              
              {/* Segmented Like / Dislike Control */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 rounded-full p-1 border border-slate-200 dark:border-slate-700/60">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    userVote === 'like'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${userVote === 'like' ? 'fill-current' : ''}`} />
                  <span className="font-mono">{likesCount.toLocaleString()}</span>
                </button>
                <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5" />
                <button
                  onClick={handleDislike}
                  className={`p-1.5 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${
                    userVote === 'dislike' ? 'text-red-600' : ''
                  }`}
                  title="Dislike"
                >
                  <ThumbsDown className={`w-4 h-4 ${userVote === 'dislike' ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700/60"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Copied Link!' : 'Share'}</span>
              </button>

              {/* Save / Watch Later Button */}
              <button
                onClick={() => setIsSaved(prev => !prev)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors border border-slate-200 dark:border-slate-700/60 ${
                  isSaved
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border-indigo-500/30'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

            </div>

          </div>

          {/* YouTube Description Box */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-3 border border-slate-200/80 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-3 font-mono font-bold text-slate-900 dark:text-white text-xs">
              <span>{(video.viewsCount || 3840).toLocaleString()} views</span>
              <span>•</span>
              <span>Premiered Mar 2026</span>
              <span className="text-red-600 dark:text-red-400">#{video.category.replace(/\s+/g, '')}</span>
              <span className="text-indigo-600 dark:text-cyan-400">#JINCXMediaHub</span>
            </div>

            <p className={`leading-relaxed ${!isDescExpanded ? 'line-clamp-2' : ''}`}>
              {video.description}
            </p>

            {isDescExpanded && (
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800 font-mono text-xs">
                
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase mb-2">
                    ⏱️ Chapter Timestamps:
                  </h4>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                    <li><strong className="text-red-600 dark:text-red-400">00:00</strong> — Architectural Overview & Problem Context</li>
                    <li><strong className="text-red-600 dark:text-red-400">05:12</strong> — Production Topology Design & Ingress Routing</li>
                    <li><strong className="text-red-600 dark:text-red-400">14:30</strong> — Zero-Trust ABAC Verification & Live Chaos Drill</li>
                    <li><strong className="text-red-600 dark:text-red-400">28:45</strong> — Automated Terraform Verification & Conclusion</li>
                  </ul>
                </div>

                {video.resources && video.resources.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white uppercase mb-2">
                      📁 Downloadable Lab Resources:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {video.resources.map((res, i) => (
                        <a
                          key={i}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-cyan-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{res.title}</span>
                          <ExternalLink className="w-3 h-3 ml-0.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 pt-2 text-slate-500">
                  <span>Category:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{video.category}</span>
                  <span>•</span>
                  <span>Level:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{video.level || 'Advanced'}</span>
                </div>

              </div>
            )}

            <button
              onClick={() => setIsDescExpanded(prev => !prev)}
              className="text-xs font-bold text-slate-900 dark:text-white hover:underline flex items-center gap-1 pt-1"
            >
              <span>{isDescExpanded ? 'Show less' : '...more'}</span>
            </button>
          </div>

          {/* YouTube Comments Section */}
          <div className="space-y-6 pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {comments.length} Comments
                </h3>
                <span className="text-xs font-mono text-slate-400">Sort by: Top comments</span>
              </div>
            </div>

            {/* Add Comment Input Form */}
            <form onSubmit={handleAddComment} className="flex items-start gap-3">
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop"
                alt="Your Avatar"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover shrink-0 mt-0.5"
              />
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Add a comment on this masterclass..."
                  className="w-full bg-transparent border-b border-slate-300 dark:border-slate-700 py-1.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-600 transition-colors"
                />
                {newCommentText.trim() && (
                  <div className="flex items-center justify-end gap-2 pt-1 animate-in fade-in duration-150">
                    <button
                      type="button"
                      onClick={() => setNewCommentText('')}
                      className="px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
                    >
                      Comment
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4 pt-2">
              {comments.map(c => (
                <div key={c.id} className="flex items-start gap-3">
                  <img
                    src={c.avatar}
                    alt={c.author}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover shrink-0 mt-0.5"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {c.author}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {c.timeAgo}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {c.text}
                    </p>
                    <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400">
                      <button
                        onClick={() => {
                          setComments(prev => prev.map(item => {
                            if (item.id === c.id) {
                              return {
                                ...item,
                                likes: item.isLiked ? item.likes - 1 : item.likes + 1,
                                isLiked: !item.isLiked
                              };
                            }
                            return item;
                          }));
                        }}
                        className={`flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ${
                          c.isLiked ? 'text-red-600 dark:text-red-400' : ''
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${c.isLiked ? 'fill-current' : ''}`} />
                        <span className="font-mono text-[11px]">{c.likes}</span>
                      </button>
                      <button className="hover:text-slate-900 dark:hover:text-white" title="Dislike">
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                      <button className="font-bold hover:text-slate-900 dark:hover:text-white">
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Right Column: Up Next / Related Videos Sidebar */}
        <div className={isTheaterMode ? 'w-full pt-8' : 'lg:col-span-4 space-y-4'}>
          
          <div className="flex items-center justify-between pb-2">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-600" />
              <span>Up Next</span>
            </h3>

            {/* Up Next Filter Chips */}
            <div className="flex items-center gap-1">
              {(['all', 'channel', 'category'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setRelatedFilter(tab)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold capitalize transition-colors ${
                    relatedFilter === tab
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab === 'channel' ? 'Creator' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Compact YouTube Cards List */}
          <div className="space-y-3">
            {relatedVideos.map(relVideo => (
              <div
                key={relVideo.id}
                onClick={() => onSelectVideo(relVideo)}
                className="group flex gap-3 cursor-pointer p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-all"
              >
                {/* 168px Thumbnail */}
                <div className="relative w-36 sm:w-40 aspect-video rounded-xl overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={relVideo.thumbnailUrl}
                    alt={relVideo.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center -z-10 pointer-events-none">
                    <Play className="w-5 h-5 text-red-500" />
                  </div>
                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono font-bold">
                    {relVideo.duration || '24:10'}
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 py-0.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
                    {relVideo.title}
                  </h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    <span className="truncate">{relVideo.authorName || 'Anthony Pate II'}</span>
                    <CheckCircle2 className="w-3 h-3 text-slate-400 fill-slate-400 shrink-0" />
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                    {(relVideo.viewsCount || 2800).toLocaleString()} views • 2 weeks ago
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
