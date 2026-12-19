import React, { useState } from 'react';
import { IntelNews, User } from '../types';
import { ExternalLinkIcon, HeartIcon, BookmarkIcon, SparklesIcon, MessageSquareIcon, CheckIcon, ShareIcon, GlobeIcon, EditIcon, TrashIcon, RepeatIcon } from '../constants';

interface IntelNewsCardProps {
  news: IntelNews;
  currentUser: User | null;
  onLike: (newsId: string) => void;
  onBookmark: (news: IntelNews) => void;
  isBookmarked: boolean;
  onSelectCategory?: (category: string) => void;
  onShareNewsAsPost?: (news: IntelNews) => void;
  onEditNews?: (news: IntelNews) => void;
  onDeleteNews?: (newsId: string) => void;
}

export const IntelNewsCard: React.FC<IntelNewsCardProps> = ({
  news,
  currentUser,
  onLike,
  onBookmark,
  isBookmarked,
  onSelectCategory,
  onShareNewsAsPost,
  onEditNews,
  onDeleteNews
}) => {
  const [showFullModal, setShowFullModal] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const isLikedByMe = currentUser ? (news.likedBy || []).includes(currentUser.sub) : false;
  const isOwner = !!(currentUser && news.authorUid && news.authorUid === currentUser.sub);

  const handleShare = () => {
    navigator.clipboard.writeText(news.url || window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <>
      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
        {/* Top Header Tag & Source & Owner Controls */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectCategory && onSelectCategory(news.category)}
                className="px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-[10px] font-mono font-black uppercase rounded-full hover:bg-indigo-500 hover:text-white transition-all"
              >
                {news.category || 'Tech Horizon'}
              </button>
              {news.authorName && (
                <span className="text-[10px] text-slate-400 font-mono">
                  by {news.authorName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono">
                <GlobeIcon className="w-3.5 h-3.5 text-indigo-500" />
                <span>{news.source || 'AI Intelligence'}</span>
              </div>

              {/* Owner Edit & Delete Buttons */}
              {isOwner && (
                <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2 ml-1">
                  {onEditNews && (
                    <button
                      onClick={() => onEditNews(news)}
                      className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                      title="Edit News"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDeleteNews && (
                    <button
                      onClick={() => {
                        if (window.confirm("Are you sure you want to delete this news briefing?")) {
                          onDeleteNews(news.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                      title="Delete News"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Banner Graphic Image if Available */}
          {news.imageUrl && (
            <div className="mb-4 h-44 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 relative">
              <img 
                src={news.imageUrl} 
                alt={news.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-indigo-600/90 text-white text-[9px] font-mono font-bold uppercase rounded-md backdrop-blur-md">
                  AI_VERIFIED_NEWS
                </span>
              </div>
            </div>
          )}

          {/* News Title */}
          <h3 
            onClick={() => setShowFullModal(true)}
            className="text-lg font-black text-slate-900 dark:text-white hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer leading-snug mb-3"
          >
            {news.title}
          </h3>

          {/* News Summary */}
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed line-clamp-3 mb-4 font-normal">
            {news.summary}
          </p>

          {/* Key Takeaways Pills if present */}
          {news.keyTakeaways && news.keyTakeaways.length > 0 && (
            <div className="space-y-1.5 mb-5 p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-[9px] font-mono font-black text-indigo-500 uppercase tracking-wider flex items-center gap-1">
                <SparklesIcon className="w-3 h-3 text-indigo-400" />
                KEY_IMPACT_HIGHLIGHTS
              </div>
              {news.keyTakeaways.slice(0, 2).map((point, idx) => (
                <div key={idx} className="text-[11px] text-slate-700 dark:text-slate-300 font-mono flex items-start gap-1.5">
                  <span className="text-indigo-500">•</span>
                  <span className="line-clamp-1">{point}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Interaction Bar */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-4">
            {/* Like Button */}
            <button
              onClick={() => onLike(news.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                isLikedByMe 
                  ? 'bg-rose-500/10 text-rose-500 font-bold border border-rose-500/30' 
                  : 'text-slate-500 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <HeartIcon className={`w-4 h-4 ${isLikedByMe ? 'fill-current text-rose-500' : ''}`} />
              <span>{news.likesCount || 0}</span>
            </button>

            {/* Read Full AI Brief */}
            <button
              onClick={() => setShowFullModal(true)}
              className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold hover:underline text-[11px]"
            >
              <span>FULL_BRIEF</span>
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Share to Social Stream */}
            {onShareNewsAsPost && (
              <button
                onClick={() => onShareNewsAsPost(news)}
                className="px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-xl transition-all flex items-center gap-1 text-[10px] font-mono font-bold"
                title="Share news briefing to Social Stream"
              >
                <RepeatIcon className="w-3.5 h-3.5" />
                <span>RESHARE</span>
              </button>
            )}

            {/* Share Link */}
            <button
              onClick={handleShare}
              className="p-2 text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"
              title="Copy news link"
            >
              {copiedShare ? <CheckIcon className="w-4 h-4 text-emerald-500" /> : <ShareIcon className="w-4 h-4" />}
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onBookmark(news)}
              className={`p-2 rounded-full transition-all ${
                isBookmarked 
                  ? 'text-amber-500 bg-amber-500/10 border border-amber-500/30' 
                  : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Bookmark article"
            >
              <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? 'fill-current text-amber-500' : ''}`} />
            </button>
          </div>
        </div>
      </article>

      {/* Full Article Briefing Modal */}
      {showFullModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8 shadow-2xl relative">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-indigo-500/10 text-indigo-500 text-xs font-mono font-black uppercase rounded-full">
                  {news.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(news.publishedAt).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => setShowFullModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-white flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight mb-4">
              {news.title}
            </h2>

            <div className="flex items-center gap-3 mb-6">
              <div className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-md text-xs font-mono font-bold flex items-center gap-1">
                <SparklesIcon className="w-3.5 h-3.5" />
                AI SYNTHESIZED BRIEFING
              </div>
              <span className="text-xs text-slate-500 font-mono">Source: {news.source}</span>
            </div>

            {news.imageUrl && (
              <img 
                src={news.imageUrl} 
                alt={news.title} 
                className="w-full h-56 object-cover rounded-2xl mb-6 border border-slate-200 dark:border-slate-800"
              />
            )}

            <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed space-y-4 mb-6 font-normal">
              <p>{news.summary}</p>
            </div>

            {news.keyTakeaways && news.keyTakeaways.length > 0 && (
              <div className="p-5 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl mb-6 space-y-2">
                <h4 className="text-xs font-mono font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2">
                  <SparklesIcon className="w-4 h-4 text-indigo-400" />
                  Key Strategic Implications
                </h4>
                <ul className="space-y-1.5 pl-2">
                  {news.keyTakeaways.map((point, i) => (
                    <li key={i} className="text-xs text-slate-800 dark:text-slate-200 font-mono flex items-start gap-2">
                      <span className="text-indigo-500">▶</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => onLike(news.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  isLikedByMe ? 'bg-rose-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <HeartIcon className="w-4 h-4" />
                <span>{news.likesCount || 0} REACTION{news.likesCount !== 1 ? 'S' : ''}</span>
              </button>

              {news.url && (
                <a
                  href={news.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all"
                >
                  <span>ORIGINAL SOURCE</span>
                  <ExternalLinkIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IntelNewsCard;
