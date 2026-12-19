import React, { useState } from 'react';
import { RedditPost, RedditAward, REDDIT_AWARDS } from './redditData';
import JincxBotAvatar from '../JincxBotAvatar';
import { 
  ArrowBigUp, 
  ArrowBigDown, 
  MessageSquare, 
  Share2, 
  Bookmark, 
  Gift, 
  Flag, 
  ExternalLink, 
  Copy, 
  Check, 
  Pin, 
  Edit3, 
  Trash2, 
  Eye, 
  Code2, 
  BarChart2, 
  Image as ImageIcon,
  Sparkles,
  ShieldCheck,
  MoreHorizontal
} from 'lucide-react';

interface RedditPostCardProps {
  post: RedditPost;
  viewMode?: 'card' | 'classic' | 'compact';
  currentUserId?: string;
  onUpvote: (post: RedditPost) => void;
  onDownvote: (post: RedditPost) => void;
  onOpenThread: (post: RedditPost) => void;
  onSelectSubreddit?: (subId: string) => void;
  onOpenAwardModal: (post: RedditPost) => void;
  onEditPost?: (post: RedditPost) => void;
  onDeletePost?: (post: RedditPost) => void;
  onVotePoll?: (post: RedditPost, optionId: string) => void;
  onToggleSave?: (post: RedditPost) => void;
  onShare?: (post: RedditPost) => void;
  onAuthorClick?: (uid: string, name: string, photo: string) => void;
}

export const RedditPostCard: React.FC<RedditPostCardProps> = ({
  post,
  viewMode = 'card',
  currentUserId,
  onUpvote,
  onDownvote,
  onOpenThread,
  onSelectSubreddit,
  onOpenAwardModal,
  onEditPost,
  onDeletePost,
  onVotePoll,
  onToggleSave,
  onShare,
  onAuthorClick
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSaved, setIsSaved] = useState(post.savedBy?.includes(currentUserId || '') || false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  const isUpvoted = currentUserId && post.upvotedBy?.includes(currentUserId);
  const isDownvoted = currentUserId && post.downvotedBy?.includes(currentUserId);
  const isAuthor = currentUserId && post.authorUid === currentUserId;
  const isAiBot = post.isBot || post.authorUid?.startsWith('ai-') || post.authorUid?.startsWith('forum-auto-');

  // Format relative timestamp
  const getRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 30) return `${diffDay}d ago`;
    return new Date(isoString).toLocaleDateString();
  };

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (post.codeSnippet) {
      navigator.clipboard.writeText(post.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) {
      onShare(post);
    } else {
      const url = `${window.location.origin}/#/forum?post=${post.id}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
    if (onToggleSave) onToggleSave(post);
  };

  const handlePollVote = (e: React.MouseEvent, optionId: string) => {
    e.stopPropagation();
    if (onVotePoll) onVotePoll(post, optionId);
  };

  // -------------------------------------------------------------
  // COMPACT VIEW RENDERER
  // -------------------------------------------------------------
  if (viewMode === 'compact') {
    return (
      <div 
        onClick={() => onOpenThread(post)}
        className="flex items-center gap-3 p-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl cursor-pointer transition-all text-xs"
      >
        {/* Score */}
        <div className="flex items-center gap-1 font-mono font-bold w-16 shrink-0">
          <button 
            onClick={(e) => { e.stopPropagation(); onUpvote(post); }}
            className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${isUpvoted ? 'text-indigo-500' : 'text-slate-400'}`}
          >
            <ArrowBigUp className="w-4 h-4 fill-current" />
          </button>
          <span className={`${isUpvoted ? 'text-indigo-500 font-extrabold' : isDownvoted ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>
            {post.score}
          </span>
        </div>

        {/* Thumbnail / Icon */}
        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
          {post.postType === 'link' && <ExternalLink className="w-4 h-4 text-cyan-400" />}
          {post.postType === 'code' && <Code2 className="w-4 h-4 text-purple-400" />}
          {post.postType === 'poll' && <BarChart2 className="w-4 h-4 text-amber-400" />}
          {post.postType === 'image' && <ImageIcon className="w-4 h-4 text-emerald-400" />}
          {post.postType === 'text' && <MessageSquare className="w-4 h-4 text-indigo-400" />}
        </div>

        {/* Title and Subreddit */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <span className="font-bold text-slate-900 dark:text-white truncate">
            {post.title}
          </span>
          {post.flair && (
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${post.flair.bg} ${post.flair.text} ${post.flair.border}`}>
              {post.flair.label}
            </span>
          )}
        </div>

        {/* Meta & Comments */}
        <div className="flex items-center gap-3 shrink-0 text-[11px] font-mono text-slate-400">
          <span className="font-bold text-indigo-400">j/{post.subreddit}</span>
          <span>{getRelativeTime(post.createdAt)}</span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {post.replyCount || 0}
          </span>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // CLASSIC VIEW RENDERER
  // -------------------------------------------------------------
  if (viewMode === 'classic') {
    return (
      <div 
        onClick={() => onOpenThread(post)}
        className="flex gap-4 p-4 bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 border border-slate-200 dark:border-slate-800/80 rounded-2xl cursor-pointer transition-all shadow-sm"
      >
        {/* Left Voting Column */}
        <div className="flex flex-col items-center justify-start gap-0.5 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shrink-0 self-start">
          <button
            onClick={(e) => { e.stopPropagation(); onUpvote(post); }}
            className={`p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ${
              isUpvoted ? 'text-indigo-500 fill-indigo-500' : 'text-slate-400 hover:text-indigo-500'
            }`}
          >
            <ArrowBigUp className="w-5 h-5 fill-current" />
          </button>
          <span className={`text-xs font-mono font-black ${
            isUpvoted ? 'text-indigo-500' : isDownvoted ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'
          }`}>
            {post.score}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onDownvote(post); }}
            className={`p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ${
              isDownvoted ? 'text-rose-500 fill-rose-500' : 'text-slate-400 hover:text-rose-500'
            }`}
          >
            <ArrowBigDown className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* Thumbnail / Link Icon */}
        {post.imageUrl ? (
          <img 
            src={post.imageUrl} 
            alt={post.title} 
            className="w-20 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0" 
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-xl">
            {post.postType === 'link' ? '🔗' : post.postType === 'code' ? '💻' : post.postType === 'poll' ? '📊' : '💬'}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span 
              onClick={(e) => { e.stopPropagation(); onSelectSubreddit && onSelectSubreddit(post.subreddit); }}
              className="font-black text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              j/{post.subreddit}
            </span>
            <span className="text-slate-400">•</span>
            <span 
              className="text-slate-500 dark:text-slate-400 font-medium hover:underline cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                if (onAuthorClick) onAuthorClick(post.authorUid, post.authorName, post.authorPhoto || '');
              }}
            >
              Transmitted by @{post.authorName.split(' ')[0]} {getRelativeTime(post.createdAt)}
            </span>
            {post.flair && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${post.flair.bg} ${post.flair.text} ${post.flair.border}`}>
                {post.flair.label}
              </span>
            )}
          </div>

          <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
            {post.title}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
            {post.content}
          </p>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-500 pt-1">
            <span className="flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              {post.replyCount || 0} Responses
            </span>
            <button onClick={handleShareClick} className="flex items-center gap-1 hover:text-white">
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
            <button onClick={handleSaveClick} className="flex items-center gap-1 hover:text-white">
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'text-amber-400 fill-amber-400' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // FULL CARD VIEW RENDERER (JINCX IO FORUM CARD)
  // -------------------------------------------------------------
  return (
    <div 
      className={`rounded-3xl border transition-all duration-200 overflow-hidden ${
        post.isPinned 
          ? 'bg-gradient-to-br from-indigo-950/20 via-white dark:via-slate-900 to-white dark:to-slate-900 border-indigo-500/50 shadow-lg shadow-indigo-500/5' 
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/40 shadow-sm'
      }`}
    >
      <div className="flex">
        {/* Left Voting Column (Desktop) */}
        <div className="hidden sm:flex flex-col items-center justify-start p-3 bg-slate-50/70 dark:bg-slate-950/40 border-r border-slate-100 dark:border-slate-800/60 w-14 shrink-0 space-y-1">
          <button
            onClick={() => onUpvote(post)}
            className={`p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all ${
              isUpvoted 
                ? 'text-indigo-500 bg-indigo-500/15 scale-110' 
                : 'text-slate-400 hover:text-indigo-500'
            }`}
            title="Endorse (+1 Signal XP)"
          >
            <ArrowBigUp className="w-6 h-6 fill-current" />
          </button>

          <span className={`text-xs font-mono font-black py-0.5 ${
            isUpvoted 
              ? 'text-indigo-500' 
              : isDownvoted 
                ? 'text-rose-500' 
                : 'text-slate-700 dark:text-slate-200'
          }`}>
            {post.score}
          </span>

          <button
            onClick={() => onDownvote(post)}
            className={`p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all ${
              isDownvoted 
                ? 'text-rose-500 bg-rose-500/15 scale-110' 
                : 'text-slate-400 hover:text-rose-500'
            }`}
            title="Downvote"
          >
            <ArrowBigDown className="w-6 h-6 fill-current" />
          </button>
        </div>

        {/* Main Card Content */}
        <div className="flex-1 p-5 sm:p-6 space-y-4">
          {/* Header Metadata Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Subreddit Badge */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSubreddit && onSelectSubreddit(post.subreddit);
                }}
                className="font-black text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-mono"
              >
                <span>j/{post.subreddit}</span>
              </button>

              <span className="text-slate-300 dark:text-slate-700">•</span>

              {/* Author Info */}
              <div 
                className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAuthorClick) onAuthorClick(post.authorUid, post.authorName, post.authorPhoto || '');
                }}
              >
                {isAiBot ? (
                  <JincxBotAvatar profileId={post.authorUid} size={20} />
                ) : (
                  <img
                    src={post.authorPhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&h=60&fit=crop'}
                    alt={post.authorName}
                    className="w-5 h-5 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                  />
                )}
                <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">
                  @{post.authorName.split(' ')[0]}
                </span>
                {isAiBot && (
                  <span className="px-1.5 py-0.2 bg-indigo-500/20 text-indigo-400 font-mono text-[8px] rounded font-black uppercase border border-indigo-500/30">
                    AI AGENT
                  </span>
                )}
                {post.authorFlair && (
                  <span className="hidden md:inline text-[10px] text-slate-400 font-mono font-semibold">
                    • {post.authorFlair}
                  </span>
                )}
              </div>

              <span className="text-slate-300 dark:text-slate-700">•</span>

              {/* Timestamp */}
              <span className="text-[11px] font-mono text-slate-400">
                {getRelativeTime(post.createdAt)}
              </span>

              {/* Badges: Pinned / OC */}
              {post.isPinned && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-black uppercase flex items-center gap-1">
                  <Pin className="w-2.5 h-2.5" /> Pinned
                </span>
              )}
              {post.isOc && (
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-[9px] font-mono font-bold uppercase">
                  VERIFIED
                </span>
              )}

              {/* Post Flair */}
              {post.flair && (
                <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border ${post.flair.bg} ${post.flair.text} ${post.flair.border}`}>
                  {post.flair.label}
                </span>
              )}
            </div>

            {/* Post Owner Controls */}
            {isAuthor && (
              <div className="flex items-center gap-1">
                {onEditPost && (
                  <button
                    onClick={() => onEditPost(post)}
                    className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Edit Post"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDeletePost && (
                  <button
                    onClick={() => onDeletePost(post)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Delete Post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Title */}
          <h2 
            onClick={() => onOpenThread(post)}
            className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight cursor-pointer hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors leading-snug"
          >
            {post.title}
          </h2>

          {/* Text Content */}
          {post.content && (
            <div 
              onClick={() => onOpenThread(post)}
              className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed font-sans cursor-pointer whitespace-pre-line"
            >
              {post.content}
            </div>
          )}

          {/* Link Preview Embed */}
          {post.linkUrl && (
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-all group"
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-400 truncate">
                    {post.linkUrl}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {post.linkDomain || 'External Documentation / RFC'}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-indigo-600/20 text-indigo-400 text-[10px] font-mono font-bold rounded-lg shrink-0">
                OPEN ↗
              </span>
            </a>
          )}

          {/* Image Embed */}
          {post.imageUrl && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black/40">
              <img
                src={post.imageUrl}
                alt={post.title}
                onClick={() => setIsImageLightboxOpen(true)}
                className="w-full max-h-96 object-cover cursor-zoom-in hover:opacity-95 transition-opacity"
              />
            </div>
          )}

          {/* Code Snippet Embed */}
          {post.codeSnippet && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200 font-mono text-xs shadow-inner">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-bold text-slate-400 uppercase tracking-wider">
                    {post.codeLanguage || 'typescript'}
                  </span>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-[11px] leading-relaxed">
                <code>{post.codeSnippet}</code>
              </pre>
            </div>
          )}

          {/* Interactive Reddit Poll Embed */}
          {post.poll && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                  <BarChart2 className="w-4 h-4 text-indigo-500" />
                  <span>{post.poll.question}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {post.poll.totalVotes} total votes
                </span>
              </div>

              <div className="space-y-2">
                {post.poll.options.map((opt) => {
                  const percent = post.poll!.totalVotes > 0 
                    ? Math.round((opt.votes / post.poll!.totalVotes) * 100) 
                    : 0;
                  const hasVotedThis = currentUserId && opt.votedUids?.includes(currentUserId);

                  return (
                    <button
                      key={opt.id}
                      onClick={(e) => handlePollVote(e, opt.id)}
                      className={`w-full text-left p-3 rounded-xl border relative overflow-hidden transition-all group ${
                        hasVotedThis 
                          ? 'border-indigo-500 bg-indigo-500/10' 
                          : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400/60 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {/* Animated Percentage Fill Bar */}
                      <div 
                        className="absolute inset-y-0 left-0 bg-indigo-500/20 transition-all duration-500 rounded-xl"
                        style={{ width: `${percent}%` }}
                      />
                      
                      <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-2 text-slate-900 dark:text-white">
                          {hasVotedThis && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                          <span>{opt.text}</span>
                        </span>
                        <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                          <span className="text-slate-400">({opt.votes})</span>
                          <span className="font-bold text-indigo-500 dark:text-indigo-400">{percent}%</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tags & Awards Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {/* Awards Badges */}
            {post.awards && post.awards.length > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl">
                {post.awards.map((aw) => {
                  const awardMeta = REDDIT_AWARDS.find(a => a.id === aw.awardId);
                  return (
                    <span key={aw.awardId} className="flex items-center gap-1 text-xs" title={awardMeta?.name}>
                      <span>{awardMeta?.icon || '🏆'}</span>
                      <span className="font-mono text-[10px] font-bold text-amber-400">x{aw.count}</span>
                    </span>
                  );
                })}
              </div>
            )}

            {/* Tags */}
            {post.tags && post.tags.map(tag => (
              <span key={tag} className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                #{tag}
              </span>
            ))}
          </div>

          {/* Footer Action Bar (JINCX Protocol Standard) */}
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
            {/* Mobile Score Bar */}
            <div className="flex sm:hidden items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button 
                onClick={() => onUpvote(post)}
                className={`p-1 rounded-lg ${isUpvoted ? 'text-indigo-500' : 'text-slate-400'}`}
              >
                <ArrowBigUp className="w-4 h-4 fill-current" />
              </button>
              <span className="font-bold px-1 text-slate-800 dark:text-slate-200">{post.score}</span>
              <button 
                onClick={() => onDownvote(post)}
                className={`p-1 rounded-lg ${isDownvoted ? 'text-rose-500' : 'text-slate-400'}`}
              >
                <ArrowBigDown className="w-4 h-4 fill-current" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => onOpenThread(post)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{post.replyCount || 0} Responses</span>
              </button>

              <button
                onClick={handleShareClick}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied Link' : 'Share'}</span>
              </button>

              <button
                onClick={handleSaveClick}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors"
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'text-amber-400 fill-amber-400' : ''}`} />
                <span>{isSaved ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button
                onClick={() => onOpenAwardModal(post)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-amber-500/10 text-amber-400 font-bold transition-colors"
              >
                <Gift className="w-4 h-4" />
                <span>Award Node</span>
              </button>
            </div>

            <div className="text-[10px] font-mono text-slate-400">
              TRANSMISSION #{post.id.slice(-5).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isImageLightboxOpen && post.imageUrl && (
        <div 
          onClick={() => setIsImageLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
        >
          <img 
            src={post.imageUrl} 
            alt={post.title} 
            className="max-w-full max-h-[90vh] rounded-2xl object-contain shadow-2xl" 
          />
        </div>
      )}
    </div>
  );
};

export default RedditPostCard;
