import React, { useState } from 'react';
import { SubredditInfo } from './redditData';
import { JincxLogo } from '../JincxLogo';
import { JincxTooltip } from '../JincxTooltip';
import { 
  Users, 
  Activity, 
  Plus, 
  Check, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  Info, 
  Sparkles,
  BookOpen,
  Zap,
  Radio,
  Send
} from 'lucide-react';

interface RedditSubredditHeaderProps {
  currentSubreddit: SubredditInfo;
  isJoined: boolean;
  onToggleJoin: () => void;
  onCreatePostClick: () => void;
  onSelectSubreddit: (subredditId: string) => void;
}

export const RedditSubredditHeader: React.FC<RedditSubredditHeaderProps> = ({
  currentSubreddit,
  isJoined,
  onToggleJoin,
  onCreatePostClick,
  onSelectSubreddit
}) => {
  const [isRulesExpanded, setIsRulesExpanded] = useState(false);

  return (
    <div className="rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 shadow-xl transition-all backdrop-blur-md">
      {/* Banner Image / JINCX Gradient */}
      <div className={`relative h-32 sm:h-40 w-full bg-gradient-to-r ${currentSubreddit.bgGradient} overflow-hidden`}>
        {currentSubreddit.bannerImg && (
          <img 
            src={currentSubreddit.bannerImg} 
            alt={currentSubreddit.displayName}
            className="w-full h-full object-cover opacity-25 mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        
        {/* JINCX Protocol Tag */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <span className="px-3 py-1 bg-black/60 backdrop-blur-md border border-white/15 rounded-full text-[11px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            JINCX // {currentSubreddit.category} CHAMBER
          </span>
        </div>
      </div>

      {/* Header Info Strip */}
      <div className="px-6 sm:px-8 pb-6 pt-0 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 mb-4">
          {/* Avatar & Title */}
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-slate-950 border-4 border-white dark:border-slate-900 shadow-2xl flex items-center justify-center text-4xl shrink-0 relative z-10">
              <span>{currentSubreddit.icon}</span>
            </div>
            <div className="pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
                  {currentSubreddit.name}
                </h1>
                <span className="px-2.5 py-0.5 bg-indigo-500/15 border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 text-[10px] font-mono font-black rounded-lg uppercase tracking-wider">
                  JINCX IO PROTOCOL
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                {currentSubreddit.displayName}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {currentSubreddit.id !== 'all' && (
              <button
                onClick={onToggleJoin}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-md active:scale-95 ${
                  isJoined
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white'
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-indigo-500 dark:hover:text-white'
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Subscribed</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Subscribe Chamber</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={onCreatePostClick}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-2 active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>Transmit Post</span>
            </button>
          </div>
        </div>

        {/* Description & Metrics */}
        <div className="space-y-4 pt-2">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-4xl leading-relaxed">
            {currentSubreddit.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <div className="flex items-center gap-1.5 font-bold">
              <Users className="w-4 h-4 text-indigo-500" />
              <span className="text-slate-900 dark:text-white font-extrabold">{currentSubreddit.membersCount.toLocaleString()}</span> Engineers Connected
            </div>

            <div className="flex items-center gap-1.5 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-900 dark:text-white font-extrabold">{currentSubreddit.onlineCount.toLocaleString()}</span> Active Nodes
            </div>

            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>JINCX AI Sentinel Moderated</span>
            </div>

            <button
              onClick={() => setIsRulesExpanded(!isRulesExpanded)}
              className="ml-auto flex items-center gap-1 text-[11px] font-bold text-indigo-500 dark:text-indigo-400 hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isRulesExpanded ? 'Hide Protocol Guidelines' : 'Protocol Guidelines (3)'}</span>
              {isRulesExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Rules Accordion */}
          {isRulesExpanded && (
            <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                <Info className="w-4 h-4" />
                <span>{currentSubreddit.name} Chamber Protocol Rules</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {currentSubreddit.rules.map((rule, idx) => (
                  <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800/60 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white mb-1 font-mono">{rule.title}</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{rule.desc}</p>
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

export default RedditSubredditHeader;
