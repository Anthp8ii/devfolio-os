import React, { useState } from 'react';
import { RedditComment } from './redditData';
import JincxBotAvatar from '../JincxBotAvatar';
import { 
  ArrowBigUp, 
  ArrowBigDown, 
  MessageSquare, 
  CornerDownRight, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Pin, 
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';

interface RedditCommentTreeProps {
  comments: RedditComment[];
  currentUserId?: string;
  postAuthorUid?: string;
  onAddComment: (content: string, parentId?: string | null) => Promise<void>;
  onEditComment?: (comment: RedditComment, newContent: string) => Promise<void>;
  onDeleteComment?: (comment: RedditComment) => Promise<void>;
  onVoteComment?: (comment: RedditComment, delta: number) => void;
  onAuthorClick?: (uid: string, name: string, photo: string) => void;
}

export const RedditCommentTree: React.FC<RedditCommentTreeProps> = ({
  comments,
  currentUserId,
  postAuthorUid,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onVoteComment,
  onAuthorClick
}) => {
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [collapsedCommentIds, setCollapsedCommentIds] = useState<string[]>([]);
  const [commentSort, setCommentSort] = useState<'top' | 'new' | 'old'>('top');

  // Top level comment input
  const [rootCommentText, setRootCommentText] = useState('');
  const [isSubmittingRoot, setIsSubmittingRoot] = useState(false);

  // Group comments into hierarchical tree
  const rootComments = comments.filter(c => !c.parentId);
  const repliesByParentId: { [parentId: string]: RedditComment[] } = {};
  comments.forEach(c => {
    if (c.parentId) {
      if (!repliesByParentId[c.parentId]) repliesByParentId[c.parentId] = [];
      repliesByParentId[c.parentId].push(c);
    }
  });

  // Sort helper
  const sortFn = (a: RedditComment, b: RedditComment) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    if (commentSort === 'top') return (b.score || 0) - (a.score || 0);
    if (commentSort === 'new') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  };

  const sortedRootComments = [...rootComments].sort(sortFn);

  const toggleCollapse = (commentId: string) => {
    setCollapsedCommentIds(prev => 
      prev.includes(commentId) ? prev.filter(id => id !== commentId) : [...prev, commentId]
    );
  };

  const handleSendReply = async (parentId: string) => {
    if (!replyText.trim() || isSubmittingReply) return;
    setIsSubmittingReply(true);
    try {
      await onAddComment(replyText.trim(), parentId);
      setReplyText('');
      setReplyingToId(null);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleSendRootComment = async () => {
    if (!rootCommentText.trim() || isSubmittingRoot) return;
    setIsSubmittingRoot(true);
    try {
      await onAddComment(rootCommentText.trim(), null);
      setRootCommentText('');
    } finally {
      setIsSubmittingRoot(false);
    }
  };

  const handleSaveEdit = async (comment: RedditComment) => {
    if (!editingText.trim() || !onEditComment) return;
    await onEditComment(comment, editingText.trim());
    setEditingCommentId(null);
    setEditingText('');
  };

  const renderCommentNode = (comment: RedditComment, depth: number = 0) => {
    const isCollapsed = collapsedCommentIds.includes(comment.id);
    const replies = (repliesByParentId[comment.id] || []).sort(sortFn);
    const isUpvoted = currentUserId && comment.upvotedBy?.includes(currentUserId);
    const isDownvoted = currentUserId && comment.downvotedBy?.includes(currentUserId);
    const isOwner = currentUserId && comment.authorUid === currentUserId;
    const isOp = postAuthorUid && comment.authorUid === postAuthorUid;
    const isAiBot = comment.isBot || comment.authorUid?.startsWith('ai-');
    const isEditing = editingCommentId === comment.id;

    return (
      <div key={comment.id} className={`relative ${depth > 0 ? 'ml-4 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-slate-200 dark:border-slate-800' : ''}`}>
        <div className={`p-4 rounded-2xl transition-all ${
          comment.isPinned 
            ? 'bg-emerald-500/10 border border-emerald-500/30' 
            : 'bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
        }`}>
          {/* Header Bar */}
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-2">
              {/* Collapse Button [-] */}
              <button
                onClick={() => toggleCollapse(comment.id)}
                className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-800 hover:bg-indigo-500 hover:text-white text-slate-500 flex items-center justify-center font-mono font-bold text-[10px] transition-colors"
                title={isCollapsed ? 'Expand thread' : 'Collapse thread'}
              >
                {isCollapsed ? '+' : '–'}
              </button>

              <div 
                className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAuthorClick) onAuthorClick(comment.authorUid, comment.authorName, comment.authorPhoto || '');
                }}
              >
                {/* Author Avatar */}
                {isAiBot ? (
                  <JincxBotAvatar profileId={comment.authorUid} size={22} />
                ) : (
                  <img
                    src={comment.authorPhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&h=60&fit=crop'}
                    alt={comment.authorName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                )}

                {/* Author Name & Badges */}
                <span className={`font-bold ${isOp ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' : 'text-slate-900 dark:text-white'}`}>
                  u/{comment.authorName.split(' ')[0]}
                </span>

                {isOp && (
                  <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-400 font-mono text-[8px] font-black uppercase border border-indigo-500/30">
                    OP
                  </span>
                )}
              </div>

              {comment.isMod && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[8px] font-black uppercase border border-emerald-500/30">
                  MOD
                </span>
              )}
              {isAiBot && (
                <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-400 font-mono text-[8px] font-black uppercase border border-purple-500/30">
                  AI BOT
                </span>
              )}
              {comment.isPinned && (
                <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-mono text-[8px] font-black uppercase border border-amber-500/30 flex items-center gap-0.5">
                  <Pin className="w-2.5 h-2.5" /> PINNED
                </span>
              )}

              {comment.authorFlair && (
                <span className="hidden sm:inline text-[10px] text-slate-400 font-mono">
                  • {comment.authorFlair}
                </span>
              )}

              <span className="text-[10px] font-mono text-slate-400">
                • {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* Score in header */}
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <span className={`font-bold ${isUpvoted ? 'text-[#FF4500]' : isDownvoted ? 'text-[#7193FF]' : 'text-slate-500'}`}>
                {comment.score || 0} points
              </span>
            </div>
          </div>

          {/* Body Content (if not collapsed) */}
          {!isCollapsed && (
            <div className="space-y-3">
              {isEditing ? (
                <div className="space-y-2 pt-1">
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    rows={2}
                    className="w-full bg-white dark:bg-slate-900 border border-indigo-500/50 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingCommentId(null)}
                      className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveEdit(comment)}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Save
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed whitespace-pre-line font-sans">
                  {comment.content}
                </p>
              )}

              {/* Action Bar */}
              <div className="flex items-center gap-3 pt-1 text-xs font-mono text-slate-400">
                {/* Upvote / Downvote Buttons */}
                <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg">
                  <button
                    onClick={() => onVoteComment && onVoteComment(comment, 1)}
                    className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 ${isUpvoted ? 'text-[#FF4500]' : 'text-slate-400'}`}
                    title="Upvote"
                  >
                    <ArrowBigUp className="w-4 h-4 fill-current" />
                  </button>
                  <span className={`text-[11px] font-bold px-1 ${isUpvoted ? 'text-[#FF4500]' : isDownvoted ? 'text-[#7193FF]' : ''}`}>
                    {comment.score || 0}
                  </span>
                  <button
                    onClick={() => onVoteComment && onVoteComment(comment, -1)}
                    className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 ${isDownvoted ? 'text-[#7193FF]' : 'text-slate-400'}`}
                    title="Downvote"
                  >
                    <ArrowBigDown className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Reply Button */}
                <button
                  onClick={() => {
                    setReplyingToId(replyingToId === comment.id ? null : comment.id);
                    setReplyText('');
                  }}
                  className="flex items-center gap-1 hover:text-indigo-400 transition-colors font-bold"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Reply
                </button>

                {/* Author Controls */}
                {isOwner && !isEditing && (
                  <>
                    <button
                      onClick={() => {
                        setEditingCommentId(comment.id);
                        setEditingText(comment.content);
                      }}
                      className="hover:text-indigo-400 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteComment && (
                      <button
                        onClick={() => onDeleteComment(comment)}
                        className="hover:text-rose-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Nested Reply Composer */}
              {replyingToId === comment.id && (
                <div className="pt-3 space-y-2 animate-fade-in">
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      placeholder={`Reply to u/${comment.authorName.split(' ')[0]}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 bg-white dark:bg-slate-900 border border-indigo-500/50 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setReplyingToId(null)}
                      className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSendReply(comment.id)}
                      disabled={isSubmittingReply || !replyText.trim()}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                    >
                      {isSubmittingReply ? 'Replying...' : 'Comment'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Child Replies */}
        {!isCollapsed && replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {replies.map(reply => renderCommentNode(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Pinned AutoModerator Sticky Comment */}
      <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-mono font-bold text-emerald-400 uppercase tracking-wider">
            AutoModerator Sentinel [MOD] (Stickied Comment)
          </span>
        </div>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          Welcome to the discussion thread. Please ensure all code snippets are syntax-highlighted, respect responsible vulnerability disclosure guidelines, and avoid posting private API tokens.
        </p>
      </div>

      {/* Root Comment Composer */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Comment as <strong className="text-slate-900 dark:text-white">Community Member</strong></span>
          <span className="flex items-center gap-1 text-indigo-400">
            <Sparkles className="w-3 h-3" /> Markdown supported
          </span>
        </div>
        <textarea
          rows={3}
          placeholder="What are your thoughts on this architecture or technical question?"
          value={rootCommentText}
          onChange={(e) => setRootCommentText(e.target.value)}
          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
        />
        <div className="flex justify-end">
          <button
            onClick={handleSendRootComment}
            disabled={isSubmittingRoot || !rootCommentText.trim()}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-indigo-600/20 disabled:opacity-50 active:scale-95 transition-all"
          >
            {isSubmittingRoot ? 'Submitting...' : 'Comment'}
          </button>
        </div>
      </div>

      {/* Comments Sort Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {comments.length} Comments & Replies
        </h3>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Sort by:</span>
          <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            <button
              onClick={() => setCommentSort('top')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                commentSort === 'top' ? 'bg-white dark:bg-slate-900 text-indigo-500 shadow-sm' : 'text-slate-500'
              }`}
            >
              Top
            </button>
            <button
              onClick={() => setCommentSort('new')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                commentSort === 'new' ? 'bg-white dark:bg-slate-900 text-indigo-500 shadow-sm' : 'text-slate-500'
              }`}
            >
              New
            </button>
            <button
              onClick={() => setCommentSort('old')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                commentSort === 'old' ? 'bg-white dark:bg-slate-900 text-indigo-500 shadow-sm' : 'text-slate-500'
              }`}
            >
              Old
            </button>
          </div>
        </div>
      </div>

      {/* Comment Tree Nodes */}
      <div className="space-y-3">
        {sortedRootComments.length === 0 ? (
          <div className="text-center py-8 text-slate-500 font-medium text-xs italic">
            No comments yet. Be the first to share your perspective!
          </div>
        ) : (
          sortedRootComments.map(comment => renderCommentNode(comment, 0))
        )}
      </div>
    </div>
  );
};

export default RedditCommentTree;
