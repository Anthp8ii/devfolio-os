import React, { useState } from 'react';
import { IntelPost, IntelComment, User } from '../types';
import { HeartIcon, MessageSquareIcon, ShareIcon, BookmarkIcon, FlameIcon, CodeIcon, TagIcon, SparklesIcon, SendIcon, CheckIcon, EditIcon, TrashIcon } from '../constants';

interface IntelPostCardProps {
  post: IntelPost;
  currentUser: User | null;
  onLike: (postId: string) => void;
  onBookmark: (post: IntelPost) => void;
  isBookmarked: boolean;
  onAddComment: (postId: string, commentText: string) => Promise<void>;
  comments: IntelComment[];
  onSelectTag?: (tag: string) => void;
  onOpenProfile?: (uid: string, name: string, photo: string, role?: string) => void;
  onEditPost?: (post: IntelPost) => void;
  onDeletePost?: (postId: string) => void;
  onTipAuthor?: (authorUid: string, authorName: string, contextTitle: string) => void;
}

const SENTIMENT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  HOT: { bg: 'bg-red-500/10 dark:bg-red-500/20', text: 'text-red-600 dark:text-red-400', border: 'border-red-500/30' },
  IDEA: { bg: 'bg-amber-500/10 dark:bg-amber-500/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/30' },
  LAUNCH: { bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/30' },
  ANALYSIS: { bg: 'bg-indigo-500/10 dark:bg-indigo-500/20', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-500/30' },
  BREAKING: { bg: 'bg-purple-500/10 dark:bg-purple-500/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/30' },
};

export const IntelPostCard: React.FC<IntelPostCardProps> = ({
  post,
  currentUser,
  onLike,
  onBookmark,
  isBookmarked,
  onAddComment,
  comments,
  onSelectTag,
  onOpenProfile,
  onEditPost,
  onDeletePost,
  onTipAuthor
}) => {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const isLikedByMe = currentUser ? (post.likedBy || []).includes(currentUser.sub) : false;
  const isOwner = !!(currentUser && post.authorUid === currentUser.sub);
  const sentimentStyle = post.sentiment ? (SENTIMENT_COLORS[post.sentiment] || SENTIMENT_COLORS.ANALYSIS) : SENTIMENT_COLORS.ANALYSIS;

  const handleCopyCode = () => {
    if (!post.codeSnippet) return;
    navigator.clipboard.writeText(post.codeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser || isSubmittingComment) return;
    setIsSubmittingComment(true);
    try {
      await onAddComment(post.id, newComment.trim());
      setNewComment('');
    } catch (err) {
      console.error("Failed to add comment:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const postComments = comments.filter(c => c.postId === post.id);

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onOpenProfile && onOpenProfile(post.authorUid, post.authorName, post.authorPhoto, post.authorRole)}
            className="relative focus:outline-none group/avatar"
          >
            <img 
              src={post.authorPhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop"} 
              alt={post.authorName} 
              className="w-11 h-11 rounded-2xl object-cover border-2 border-indigo-500/30 group-hover/avatar:border-indigo-500 transition-all shadow-sm"
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => onOpenProfile && onOpenProfile(post.authorUid, post.authorName, post.authorPhoto, post.authorRole)}
                className="font-black text-slate-900 dark:text-white text-sm hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
              >
                {post.authorName}
              </button>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 uppercase">
                VERIFIED
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {post.authorRole || 'Software Architect'} • {post.createdAt ? new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Just now'}
            </p>
          </div>
        </div>

        {/* Sentiment & Category Pills & Owner Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {post.sentiment && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-black uppercase border ${sentimentStyle.bg} ${sentimentStyle.text} ${sentimentStyle.border}`}>
              <FlameIcon className="w-3 h-3" />
              {post.sentiment}
            </span>
          )}
          <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono font-bold rounded-full uppercase border border-slate-200 dark:border-slate-700">
            {post.category || 'Engineering'}
          </span>

          {/* Owner Only Edit & Delete Actions */}
          {isOwner && (
            <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2 ml-1">
              {onEditPost && (
                <button
                  onClick={() => onEditPost(post)}
                  className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                  title="Edit Post"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                </button>
              )}
              {onDeletePost && (
                <button
                  onClick={() => {
                    if (window.confirm("Are you sure you want to delete your post?")) {
                      onDeletePost(post.id);
                    }
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                  title="Delete Post"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Post Body Content */}
      <div className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-line mb-4 font-normal">
        {post.content}
      </div>

      {/* Code Snippet Attachment */}
      {post.codeSnippet && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
            <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs font-bold">
              <CodeIcon className="w-4 h-4" />
              <span>CODE_SNIPPET</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyCode}
                className="text-[10px] font-mono font-bold text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                {copied ? <CheckIcon className="w-3.5 h-3.5 text-emerald-400" /> : <CodeIcon className="w-3.5 h-3.5" />}
                {copied ? 'COPIED!' : 'COPY'}
              </button>
              <button
                onClick={() => setShowCode(!showCode)}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300 uppercase"
              >
                {showCode ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>
          {showCode && (
            <pre className="p-4 text-xs font-mono text-indigo-300 overflow-x-auto leading-relaxed scrollbar-thin">
              <code>{post.codeSnippet}</code>
            </pre>
          )}
        </div>
      )}

      {/* Image Attachment */}
      {post.imageUrl && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-80">
          <img 
            src={post.imageUrl} 
            alt="Attachment" 
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}

      {/* Hashtags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {post.tags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => onSelectTag && onSelectTag(tag)}
              className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <TagIcon className="w-3 h-3" />
              #{tag.replace(/^#/, '')}
            </button>
          ))}
        </div>
      )}

      {/* Interactive Action Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-mono">
        <div className="flex items-center gap-6">
          {/* Like Button */}
          <button
            onClick={() => onLike(post.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${
              isLikedByMe 
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30' 
                : 'text-slate-500 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <HeartIcon className={`w-4 h-4 ${isLikedByMe ? 'fill-current text-rose-500' : ''}`} />
            <span>{post.likesCount || 0}</span>
          </button>

          {/* Comment Drawer Toggle */}
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <MessageSquareIcon className="w-4 h-4" />
            <span>{postComments.length || post.commentCount || 0}</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            title="Copy share link"
          >
            {copiedShare ? <CheckIcon className="w-4 h-4 text-emerald-500" /> : <ShareIcon className="w-4 h-4" />}
            <span className="hidden sm:inline">{copiedShare ? 'LINK_COPIED' : 'SHARE'}</span>
          </button>

          {/* Direct Peer Tip ($USD) Button */}
          {onTipAuthor && (
            <button
              onClick={() => onTipAuthor(post.authorUid, post.authorName, `Post: ${post.title}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-rose-500/90 hover:text-rose-500 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
              title="Tip author with real USD cash"
            >
              <span className="font-bold text-[11px]">$ TIP</span>
            </button>
          )}
        </div>

        {/* Bookmark Button */}
        <button
          onClick={() => onBookmark(post)}
          className={`p-2 rounded-full transition-all ${
            isBookmarked 
              ? 'text-amber-500 bg-amber-500/10 border border-amber-500/30' 
              : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Bookmark post"
        >
          <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? 'fill-current text-amber-500' : ''}`} />
        </button>
      </div>

      {/* Inline Comments Section */}
      {showComments && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-fade-in">
          {/* Add Comment Input */}
          {currentUser ? (
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <img 
                src={currentUser.picture} 
                alt={currentUser.name} 
                className="w-8 h-8 rounded-full border border-indigo-500/30 shrink-0 mt-1"
              />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  placeholder="Write a technical response..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSubmittingComment}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold disabled:opacity-40 transition-all flex items-center gap-1 shrink-0"
                >
                  <SendIcon className="w-3.5 h-3.5" />
                  <span>REPLY</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-center text-xs font-mono text-slate-500">
              Sign in with Google to join the technical discussion.
            </div>
          )}

          {/* Comment List */}
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {postComments.length > 0 ? (
              postComments.map((comment) => (
                <div key={comment.id} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
                  <img 
                    src={comment.authorPhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop"} 
                    alt={comment.authorName} 
                    className="w-7 h-7 rounded-full object-cover shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 dark:text-slate-200 font-mono">{comment.authorName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {comment.createdAt ? new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-normal">{comment.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 text-xs font-mono py-2 italic">No responses yet. Be the first to reply!</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
};

export default IntelPostCard;
