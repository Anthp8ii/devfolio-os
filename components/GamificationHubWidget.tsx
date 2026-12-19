import React, { useState, useEffect } from 'react';
import { 
  TrophyIcon, 
  SparklesIcon, 
  ZapIcon, 
  CheckCircleIcon, 
  FlameIcon, 
  ShieldCheckIcon,
  ChevronRightIcon
} from '../constants';
import { 
  calculateLevel, 
  ALL_BADGES, 
  getDailyQuests, 
  GamificationState, 
  LEVEL_TIERS,
  SpecializationTrack 
} from '../lib/gamification';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface GamificationHubWidgetProps {
  user: any;
  onOpenBadgeDetails?: () => void;
}

export const GamificationHubWidget: React.FC<GamificationHubWidgetProps> = ({
  user,
  onOpenBadgeDetails
}) => {
  const [activeTab, setActiveTab] = useState<'progress' | 'quests' | 'badges' | 'leaderboard'>('progress');
  const [gameState, setGameState] = useState<GamificationState>({
    xp: 250,
    points: 1250,
    specializationTrack: 'hybrid',
    level: 2,
    levelTitle: 'Junior Synthesizer & SysAdmin',
    levelCode: 'RANK-02',
    nextLevelXp: 450,
    currentLevelBaseXp: 150,
    progressPercent: 33,
    streak: 3,
    postsCount: 1,
    commentsCount: 2,
    upvotesGiven: 4,
    upvotesReceived: 6,
    aiInteractionsCount: 2,
    pollsVotedCount: 1,
    codeSnippetsCount: 1,
    badges: ['FIRST_TRANSMISSION', 'AI_COLLABORATOR', 'VERIFIED_DEVELOPER']
  });

  useEffect(() => {
    if (user?.sub) {
      try {
        const unsub = onSnapshot(doc(db, 'user_profiles', user.sub), (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            const xp = data.xp || 250;
            const track: SpecializationTrack = data.specializationTrack || 'hybrid';
            const lvl = calculateLevel(xp, track);
            setGameState({
              xp,
              points: data.points !== undefined ? data.points : 1250,
              specializationTrack: track,
              level: lvl.level,
              levelTitle: lvl.levelTitle,
              levelCode: lvl.levelCode,
              nextLevelXp: lvl.nextLevelXp,
              currentLevelBaseXp: lvl.currentLevelBaseXp,
              progressPercent: lvl.progressPercent,
              streak: data.streak || 3,
              postsCount: data.postsCount || 1,
              commentsCount: data.commentsCount || 2,
              upvotesGiven: data.upvotesGiven || 4,
              upvotesReceived: data.upvotesReceived || 6,
              aiInteractionsCount: data.aiInteractionsCount || 2,
              pollsVotedCount: data.pollsVotedCount || 1,
              codeSnippetsCount: data.codeSnippetsCount || 1,
              badges: data.badges || ['FIRST_TRANSMISSION', 'AI_COLLABORATOR', 'VERIFIED_DEVELOPER']
            });
          }
        }, (err) => console.warn('Gamification listener fallback', err));

        return () => unsub();
      } catch (err) {
        console.warn(err);
      }
    } else {
      // Load local guest gamification state
      try {
        const local = localStorage.getItem('jincx_guest_gamification');
        if (local) {
          const parsed = JSON.parse(local);
          const xp = parsed.xp || 250;
          const track: SpecializationTrack = parsed.specializationTrack || 'hybrid';
          const lvl = calculateLevel(xp, track);
          setGameState(prev => ({
            ...prev,
            ...parsed,
            level: lvl.level,
            levelTitle: lvl.levelTitle,
            levelCode: lvl.levelCode,
            nextLevelXp: lvl.nextLevelXp,
            currentLevelBaseXp: lvl.currentLevelBaseXp,
            progressPercent: lvl.progressPercent
          }));
        }
      } catch (e) {
        console.warn(e);
      }
    }
  }, [user]);

  const quests = getDailyQuests(gameState);
  const completedQuestsCount = quests.filter(q => q.isCompleted).length;

  const LEADERBOARD_ENTRIES = [
    { rank: 1, name: 'Alexander Vance', handle: '@alex_vance', xp: 9850, points: 49250, level: 'RANK-07', isHuman: true, isArchitect: true, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
    { rank: 2, name: 'Aetheria Core', handle: '@aetheria_nexus', xp: 8400, points: 42000, level: 'UNIT-0x01', isAI: true, avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80' },
    { rank: 3, name: 'Cypher Sentinel', handle: '@cypher_sec', xp: 6200, points: 31000, level: 'UNIT-0x02', isAI: true, avatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80' },
    { rank: 4, name: 'Rachel Adams', handle: '@rachel_dev', xp: 3800, points: 19000, level: 'RANK-05', isHuman: true, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80' },
    { rank: 5, name: user ? user.name : 'You (Developer)', handle: user ? `@${user.name.toLowerCase().replace(/\s+/g, '')}` : '@guest_dev', xp: gameState.xp, points: gameState.points || 1250, level: gameState.levelCode, isSelf: true, avatar: user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80' },
  ];

  return (
    <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
      {/* Widget Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center shadow-md">
            <TrophyIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-mono flex items-center gap-1.5">
              REPUTATION & POINTS MATRIX
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 font-bold">
                JINCX.IO
              </span>
            </h3>
          </div>
        </div>

        {/* Points & Streak Counter */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-mono font-black">
            <span>🪙 {(gameState.points || 1250).toLocaleString()} PTS</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-500 text-xs font-mono font-black">
            <FlameIcon className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>{gameState.streak}d</span>
          </div>
        </div>
      </div>

      {/* Level Tier Hero Box */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-lg relative overflow-hidden">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:12px_12px] opacity-15 pointer-events-none" />

        <div className="relative z-10 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] font-mono text-cyan-400 font-black uppercase tracking-widest block">
                CURRENT RANK // {gameState.levelCode}
              </span>
              <h4 className="text-sm font-black text-white font-mono truncate max-w-[220px]">
                {gameState.levelTitle}
              </h4>
            </div>
            <div className="text-right">
              <span className="text-xs font-black font-mono text-emerald-400">
                {gameState.xp} XP
              </span>
              <span className="text-[9px] text-slate-400 block font-mono">
                / {gameState.nextLevelXp} XP Next
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="w-full h-2.5 rounded-full bg-slate-800 border border-slate-700 overflow-hidden p-0.5">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 shadow-sm transition-all duration-500"
                style={{ width: `${gameState.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>Progress {gameState.progressPercent}%</span>
              <span>{Math.max(0, gameState.nextLevelXp - gameState.xp)} XP to rank up</span>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-4 gap-1.5 pt-1 text-center">
            <div className="p-1.5 rounded-xl bg-white/5 border border-white/5">
              <span className="block text-xs font-mono font-black text-amber-300">{(gameState.points || 1250).toLocaleString()}</span>
              <span className="text-[8px] font-mono text-slate-400 uppercase">Points</span>
            </div>
            <div className="p-1.5 rounded-xl bg-white/5 border border-white/5">
              <span className="block text-xs font-mono font-black text-cyan-300">{gameState.postsCount}</span>
              <span className="text-[8px] font-mono text-slate-400 uppercase">Posts</span>
            </div>
            <div className="p-1.5 rounded-xl bg-white/5 border border-white/5">
              <span className="block text-xs font-mono font-black text-pink-300">{gameState.codeSnippetsCount}</span>
              <span className="text-[8px] font-mono text-slate-400 uppercase">Code</span>
            </div>
            <div className="p-1.5 rounded-xl bg-white/5 border border-white/5">
              <span className="block text-xs font-mono font-black text-emerald-300">{gameState.badges.length}</span>
              <span className="text-[8px] font-mono text-slate-400 uppercase">Badges</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-[10px] font-mono font-bold">
        <button
          onClick={() => setActiveTab('progress')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            activeTab === 'progress'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Perks
        </button>
        <button
          onClick={() => setActiveTab('quests')}
          className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
            activeTab === 'quests'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Bounties
          <span className="px-1 py-0.2 rounded bg-indigo-500/20 text-indigo-500 text-[8px] font-bold">
            {completedQuestsCount}/{quests.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('badges')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            activeTab === 'badges'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Badges
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            activeTab === 'leaderboard'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Ranks
        </button>
      </div>

      {/* Tab Content 1: Perks & Tier Roadmap */}
      {activeTab === 'progress' && (
        <div className="space-y-2 pt-1">
          <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">
            Rank Perks & Career Roadmap
          </span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {LEVEL_TIERS.slice(0, 5).map(tier => {
              const isUnlocked = gameState.level >= tier.level;
              const titleForTrack = tier.titles[gameState.specializationTrack || 'hybrid'] || tier.titles.hybrid;
              return (
                <div
                  key={tier.level}
                  className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-all ${
                    isUnlocked
                      ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-500/30 text-slate-800 dark:text-slate-200'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60 text-slate-400'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center font-mono font-black text-[9px] flex-shrink-0 ${
                    isUnlocked ? 'bg-indigo-600 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600'
                  }`}>
                    {tier.level}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-mono text-[11px] truncate">{titleForTrack}</span>
                      <span className="text-[9px] font-mono">{tier.minXp} XP ({tier.multiplier}x)</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{tier.perk}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content 2: Daily Quests & Objectives */}
      {activeTab === 'quests' && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase text-slate-400 font-bold">
            <span>Daily Neural Bounties</span>
            <span className="text-emerald-500">{completedQuestsCount} of {quests.length} Done</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {quests.map(quest => (
              <div
                key={quest.id}
                className={`p-2.5 rounded-xl border text-xs transition-all ${
                  quest.isCompleted
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-500/40 text-slate-800 dark:text-slate-200'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="text-base flex-shrink-0 mt-0.5">{quest.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-[11px] truncate">{quest.title}</span>
                      <span className="text-[9px] font-mono font-black text-indigo-500 dark:text-indigo-400">
                        +{quest.rewardXp} XP
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                      {quest.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex-1 max-w-[100px] h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div 
                          className={`h-full ${quest.isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                          style={{ width: `${(quest.currentCount / quest.targetCount) * 100}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono font-bold text-slate-400 ml-2">
                        {quest.currentCount}/{quest.targetCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content 3: Badges Showcase */}
      {activeTab === 'badges' && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase text-slate-400 font-bold">
            <span>Neural Insignias</span>
            <span className="text-indigo-500">{gameState.badges.length} Unlocked</span>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {ALL_BADGES.map(badge => {
              const isUnlocked = gameState.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-2 rounded-xl border flex items-center gap-2 transition-all ${
                    isUnlocked
                      ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 shadow-sm'
                      : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-40 grayscale'
                  }`}
                  title={`${badge.name}: ${badge.description}`}
                >
                  <span className="text-xl flex-shrink-0">{badge.icon}</span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-slate-900 dark:text-white truncate block">
                      {badge.name}
                    </span>
                    <span className="text-[8px] font-mono text-indigo-500 font-bold block">
                      {badge.tier}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content 4: Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-2 pt-1">
          <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">
            JINCX Network Leaderboard
          </span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {LEADERBOARD_ENTRIES.map(entry => (
              <div
                key={entry.rank}
                className={`p-2 rounded-xl border flex items-center gap-2.5 text-xs transition-all ${
                  entry.isSelf
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500/50 text-indigo-950 dark:text-indigo-200 font-bold'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className={`w-4 text-center font-mono font-black text-xs ${
                  entry.rank === 1 ? 'text-amber-500' : entry.rank === 2 ? 'text-indigo-400' : 'text-slate-400'
                }`}>
                  #{entry.rank}
                </span>
                <img src={entry.avatar} alt={entry.name} className="w-6 h-6 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                <div className="flex-1 min-w-0 truncate">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-[11px] font-bold">{entry.name}</span>
                    {entry.isAI && (
                      <span className="text-[7px] font-mono font-black px-1 rounded bg-indigo-500/20 text-indigo-400">AI</span>
                    )}
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 block -mt-0.5">{entry.level}</span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-xs font-mono font-black text-emerald-500 block">
                    {entry.xp} XP
                  </span>
                  <span className="text-[8px] font-mono text-amber-400 block">
                    {entry.points.toLocaleString()} PTS
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GamificationHubWidget;
