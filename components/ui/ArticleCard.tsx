import React from 'react';
import { Article } from '../../types';
import { 
  PenToolIcon, 
  ShieldCheckIcon, 
  CalendarIcon, 
  CpuChipIcon, 
  BookmarkIcon, 
  SparklesIcon,
  TagIcon,
  TrashIcon
} from '../../constants';
import { DEVELOPER_AUTHOR_EMAIL, DEVELOPER_NAME, DEVELOPER_AVATAR } from '../../lib/articlesService';

interface ArticleCardProps {
  article: Article;
  onClick: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  isAdmin?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: (e: React.MouseEvent) => void;
}

const getDifficultyBadge = (difficulty?: string) => {
  switch (difficulty) {
    case 'Beginner':
      return {
        label: 'BEGINNER',
        classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      };
    case 'Intermediate':
      return {
        label: 'INTERMEDIATE',
        classes: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
      };
    case 'Deep Dive':
    default:
      return {
        label: 'DEEP DIVE',
        classes: 'bg-purple-500/15 text-purple-400 border-purple-500/30'
      };
  }
};

const ArticleCard: React.FC<ArticleCardProps> = ({ 
  article, 
  onClick, 
  onEdit, 
  onDelete,
  isAdmin = false,
  isBookmarked = false, 
  onToggleBookmark 
}) => {
  const bgImage = article.imageUrl || "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop";
  const diffBadge = getDifficultyBadge(article.difficulty);

  return (
    <article
      onClick={onClick}
      className="group relative flex flex-col h-full bg-white dark:bg-slate-900/90 rounded-[2rem] overflow-hidden border border-slate-200/90 dark:border-slate-800/90 transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/20 hover:border-indigo-400/50 dark:hover:border-indigo-500/40 hover:-translate-y-1.5 cursor-pointer backdrop-blur-sm"
    >
      {/* Sentient Ambient Glow Effect on Hover */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"></div>

      {/* Image Header Section */}
      <div className="relative h-52 sm:h-56 overflow-hidden flex-shrink-0">
        {/* Placeholder skeleton */}
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
        
        <img
          src={bgImage}
          alt={article.title}
          loading="lazy"
          className="relative w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Cinematic Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-85"></div>

        {/* Top Badges: Developer Verified + Bookmark Button */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black font-mono uppercase tracking-widest backdrop-blur-md border shadow-lg bg-indigo-600/60 text-cyan-200 border-cyan-400/40">
            <ShieldCheckIcon className="w-3.5 h-3.5 text-cyan-300" />
            <span>DEVELOPER_AUTHORED</span>
          </div>

          {/* Interactive Bookmark Button */}
          {onToggleBookmark && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(e);
              }}
              className={`p-2 rounded-xl backdrop-blur-md border transition-all pointer-events-auto ${
                isBookmarked
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/30 scale-110'
                  : 'bg-slate-900/60 text-white/70 hover:text-white border-white/15 hover:bg-slate-900/80 hover:border-white/30'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Save Protocol'}
            >
              <BookmarkIcon className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Bottom Image Floating Tags: Category & Difficulty */}
        <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between gap-2">
          <span className="px-3 py-1 bg-slate-900/80 backdrop-blur-md text-cyan-300 text-[9px] font-black font-mono uppercase tracking-wider rounded-lg border border-cyan-500/30 group-hover:border-cyan-400 shadow-md">
            {article.category || 'Architecture'}
          </span>

          <span className={`px-2.5 py-0.5 rounded-lg border text-[9px] font-mono font-bold uppercase backdrop-blur-md shadow-md ${diffBadge.classes}`}>
            {diffBadge.label}
          </span>
        </div>
      </div>

      {/* Main Content Section */}
      <div className="flex flex-col flex-grow p-6 relative z-10">
        {/* Title */}
        <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-2.5 leading-snug group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
          {article.title}
        </h3>

        {/* Read Metadata Row */}
        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-3.5">
          <div className="flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
            <span>{article.publishDate}</span>
          </div>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <div className="flex items-center gap-1 text-indigo-500 dark:text-indigo-400 font-bold">
            <SparklesIcon className="w-3 h-3" />
            <span>{article.readingTime || '5 min read'}</span>
          </div>
        </div>

        {/* Excerpt */}
        <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-6 flex-grow font-normal">
          {article.excerpt}
        </p>

        {/* Card Footer: Author Profile & Edit/Delete Action */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
          <div className="flex items-center gap-3">
            <img 
              src={article.author?.avatarUrl || DEVELOPER_AVATAR} 
              alt={article.author?.name || DEVELOPER_NAME} 
              className="w-8 h-8 rounded-full border-2 border-indigo-400/40 shadow-sm object-cover" 
            />
            <div className="leading-tight">
              <span className="block text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                {article.author?.name || DEVELOPER_NAME}
              </span>
              <span className="block text-[9px] font-mono text-cyan-500 dark:text-cyan-400 font-bold">
                DEVELOPER_VERIFIED
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isAdmin && onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all"
                title="Delete from Firestore"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={(e) => { 
                e.stopPropagation(); 
                onEdit(); 
              }}
              className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
              title="Edit Protocol"
            >
              <PenToolIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
