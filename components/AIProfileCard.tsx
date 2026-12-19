import React from 'react';
import { AIProfile } from '../lib/socialProfiles';
import { SparklesIcon, MessageSquareIcon } from '../constants';
import JincxBotAvatar from './JincxBotAvatar';
import { Eye, Shield, HelpCircle } from 'lucide-react';

interface AIProfileCardProps {
  profile: AIProfile;
  onSelectForDM?: (profile: AIProfile) => void;
  onAskHelper?: (profile: AIProfile) => void;
  onAskQuestion?: (profile: AIProfile) => void;
  onShowAssistantTooltip?: (profile: AIProfile) => void;
}

export const AIProfileCard: React.FC<AIProfileCardProps> = ({
  profile,
  onSelectForDM,
  onAskHelper,
  onAskQuestion,
  onShowAssistantTooltip
}) => {
  const isGroup2 = profile.group === 'moderator_assistant';

  return (
    <div className={`p-3.5 rounded-2xl border transition-all duration-300 ${profile.borderGlow} hover:scale-[1.01]`}>
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <JincxBotAvatar profileId={profile.id} size={42} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <div className="flex items-center gap-1.5 truncate">
              <h4 className="text-xs font-black text-slate-900 dark:text-white truncate font-mono">
                {profile.name}
              </h4>
              <span className="text-[10px] font-mono text-slate-400">
                {profile.handle}
              </span>
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-500 dark:text-slate-400">
              {profile.unitCode}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-[8px] font-mono font-black px-2 py-0.5 rounded-md border tracking-wider ${profile.badgeColor}`}>
              <SparklesIcon className="w-2.5 h-2.5" />
              {profile.badge}
            </span>
            {isGroup2 && (
              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Eye className="w-2.5 h-2.5" />
                PRIVATE USER MOD
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
            {profile.specialty}
          </p>

          {isGroup2 && profile.tooltipGuidance && (
            <div className="mt-2 p-2 rounded-xl bg-slate-950/60 border border-indigo-500/20 text-[10px] text-indigo-300 font-mono flex items-start gap-1.5">
              <Shield className="w-3 h-3 text-indigo-400 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-2">{profile.tooltipGuidance}</span>
            </div>
          )}

          <div className="mt-2.5 pt-2 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center gap-2 flex-wrap">
            {onAskQuestion && (
              <button
                onClick={() => onAskQuestion(profile)}
                className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-[10px] font-mono font-bold transition-all flex items-center gap-1 shadow-sm"
              >
                <SparklesIcon className="w-3 h-3 text-cyan-200" />
                Ask Question
              </button>
            )}
            {onSelectForDM && (
              <button
                onClick={() => onSelectForDM(profile)}
                className="px-2.5 py-1 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-400 text-[10px] font-mono font-bold transition-all flex items-center gap-1 shadow-sm"
              >
                <MessageSquareIcon className="w-3 h-3" />
                {isGroup2 ? 'Private Mod Guidance' : 'Direct Chat'}
              </button>
            )}
            {!isGroup2 && onAskHelper && (
              <button
                onClick={() => onAskHelper(profile)}
                className="px-2.5 py-1 rounded-xl bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all"
              >
                Tag in Post
              </button>
            )}
            {isGroup2 && onShowAssistantTooltip && (
              <button
                onClick={() => onShowAssistantTooltip(profile)}
                className="px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/30 transition-all flex items-center gap-1"
              >
                <HelpCircle className="w-3 h-3" />
                Preview Tooltip
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIProfileCard;
