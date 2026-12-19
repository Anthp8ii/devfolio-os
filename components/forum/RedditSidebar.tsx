import React from 'react';
import { SUBREDDITS, SubredditInfo } from './redditData';
import { MODERATOR_PROFILES } from '../../lib/socialProfiles';
import JincxBotAvatar from '../JincxBotAvatar';
import { 
  ShieldCheck, 
  Award, 
  TrendingUp, 
  Calendar,
  Zap,
  Layers,
  ChevronRight
} from 'lucide-react';

interface RedditSidebarProps {
  currentSubreddit: SubredditInfo;
  currentUserId?: string;
  userKarma?: number;
  onSelectSubreddit: (subredditId: string) => void;
  onCreatePostClick: () => void;
}

export const RedditSidebar: React.FC<RedditSidebarProps> = ({
  currentSubreddit,
  currentUserId,
  userKarma = 1420,
  onSelectSubreddit,
  onCreatePostClick
}) => {
  return (
    <div className="space-y-6">
      {/* 1. About Chamber Widget */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 overflow-hidden shadow-xl backdrop-blur-md">
        {/* Banner strip */}
        <div className={`h-12 bg-gradient-to-r ${currentSubreddit.bgGradient} p-3.5 flex items-center justify-between`}>
          <span className="text-xs font-mono font-black text-white uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Chamber Protocol
          </span>
          <span className="text-base">{currentSubreddit.icon}</span>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-950 border border-slate-700 flex items-center justify-center text-xl shrink-0 shadow-md">
              {currentSubreddit.icon}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white font-mono">
                {currentSubreddit.name}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {currentSubreddit.displayName}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            {currentSubreddit.description}
          </p>

          {/* Creation Date & Stats */}
          <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-100 dark:border-slate-800 text-xs font-mono">
            <div>
              <div className="text-base font-black text-slate-900 dark:text-white">
                {currentSubreddit.membersCount.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400">Engineers</div>
            </div>
            <div>
              <div className="text-base font-black text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {currentSubreddit.onlineCount.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400">Active Nodes</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Active Since 2025 • JINCX IO Protocol</span>
          </div>

          <button
            onClick={onCreatePostClick}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-indigo-600/25 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Transmit Post</span>
          </button>
        </div>
      </div>

      {/* 2. User Karma & Reputation Card */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 p-5 space-y-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">JINCX Signal Rep</h4>
              <p className="text-[10px] text-slate-400 font-mono">Senior Architect Tier</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-400 font-mono text-xs font-extrabold border border-indigo-500/30">
            {userKarma.toLocaleString()} XP
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80">
            <span className="text-slate-400 block text-[10px]">Transmission XP</span>
            <span className="font-bold text-slate-900 dark:text-white">980</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80">
            <span className="text-slate-400 block text-[10px]">Response XP</span>
            <span className="font-bold text-slate-900 dark:text-white">440</span>
          </div>
        </div>
      </div>

      {/* 3. Community Moderator Sentinel Team */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">Moderator Sentinels</h4>
              <p className="text-[10px] text-slate-400 font-mono">10 Safety Enforcers</p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-indigo-400 font-bold">
            24/7 ENFORCING
          </span>
        </div>

        <div className="space-y-2.5">
          {MODERATOR_PROFILES.slice(0, 4).map((mod) => (
            <div key={mod.id} className="flex items-center gap-2.5 text-xs">
              <JincxBotAvatar profileId={mod.id} size={24} />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {mod.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono truncate">
                  {mod.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Active Protocol Chambers */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 p-5 space-y-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-mono font-black text-slate-900 dark:text-white uppercase tracking-wider">
          <TrendingUp className="w-4 h-4 text-indigo-500" />
          <span>Active Protocol Chambers</span>
        </div>

        <div className="space-y-1">
          {SUBREDDITS.filter(s => s.id !== 'all').map((sub, idx) => (
            <button
              key={sub.id}
              onClick={() => onSelectSubreddit(sub.id)}
              className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition-all text-xs font-medium text-left ${
                currentSubreddit.id === sub.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/30'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <span className="font-mono text-slate-400 text-[11px]">0{idx + 1}</span>
                <span className="text-base">{sub.icon}</span>
                <div className="truncate">
                  <div className="font-bold truncate font-mono">{sub.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">{sub.membersCount.toLocaleString()} engineers</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RedditSidebar;
