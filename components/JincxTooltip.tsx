import React, { useState } from 'react';
import { JincxLogo } from './JincxLogo';
import { AIProfile, getGroup2Assistants } from '../lib/socialProfiles';
import JincxBotAvatar from './JincxBotAvatar';

export interface JincxTooltipProps {
  content: React.ReactNode;
  description?: string;
  badge?: string;
  shortcut?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactNode;
  disabled?: boolean;
  logoSize?: number;
  className?: string;
  inline?: boolean;
  // Group 2 Assistant association (optional)
  assistantId?: string;
  assistantAction?: 'safety' | 'navigation' | 'syntax' | 'secret_leak' | 'quest' | 'tag' | 'cloud' | 'a11y' | 'cli' | 'qa';
}

export const JincxTooltip: React.FC<JincxTooltipProps> = ({
  content,
  description,
  badge,
  shortcut,
  position = 'right',
  children,
  disabled = false,
  logoSize = 20,
  className = '',
  inline = false,
  assistantId,
  assistantAction
}) => {
  const [isVisible, setIsVisible] = useState(false);

  if (disabled) {
    return <>{children}</>;
  }

  // Resolve assistant profile from Group 2 if requested
  let assistantProfile: AIProfile | undefined = undefined;
  if (assistantId || assistantAction) {
    const assistants = getGroup2Assistants();
    if (assistantId) {
      assistantProfile = assistants.find(a => a.id === assistantId);
    } else if (assistantAction) {
      const actionMap: Record<string, number> = {
        safety: 0,
        navigation: 1,
        syntax: 2,
        secret_leak: 3,
        quest: 4,
        tag: 5,
        cloud: 6,
        a11y: 7,
        cli: 8,
        qa: 9
      };
      const idx = actionMap[assistantAction] ?? 0;
      assistantProfile = assistants[idx];
    }
  }

  // Positioning classes
  const getPositionClasses = () => {
    switch (position) {
      case 'top':
        return 'bottom-full left-1/2 -translate-x-1/2 mb-2.5';
      case 'bottom':
        return 'top-full left-1/2 -translate-x-1/2 mt-2.5';
      case 'left':
        return 'right-full top-1/2 -translate-y-1/2 mr-2.5';
      case 'right':
      default:
        return 'left-full top-1/2 -translate-y-1/2 ml-2.5';
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case 'top':
        return 'top-full left-1/2 -translate-x-1/2 border-t-slate-900 border-x-transparent border-b-transparent';
      case 'bottom':
        return 'bottom-full left-1/2 -translate-x-1/2 border-b-slate-900 border-x-transparent border-t-transparent';
      case 'left':
        return 'left-full top-1/2 -translate-y-1/2 border-l-slate-900 border-y-transparent border-r-transparent';
      case 'right':
      default:
        return 'right-full top-1/2 -translate-y-1/2 border-r-slate-900 border-y-transparent border-l-transparent';
    }
  };

  return (
    <div
      className={`relative ${inline ? 'inline-flex' : 'flex'} ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}

      {isVisible && (
        <div
          role="tooltip"
          className={`absolute ${getPositionClasses()} z-[9999] pointer-events-none transition-all duration-150 transform animate-in fade-in zoom-in-95`}
        >
          <div className="relative flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-900/98 dark:bg-slate-950/98 border border-indigo-500/30 text-white shadow-2xl backdrop-blur-xl max-w-sm">
            {/* Mascot Avatar: either specific Group 2 Assistant or general Jincx Logo */}
            <div className="flex-shrink-0 mt-0.5">
              {assistantProfile ? (
                <JincxBotAvatar profileId={assistantProfile.id} size={24} showStatusIndicator={false} />
              ) : (
                <div className="p-1 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center">
                  <JincxLogo size={logoSize} />
                </div>
              )}
            </div>

            {/* Content & Metadata */}
            <div className="flex flex-col text-left min-w-0">
              {/* Group 2 Assistant Header (Private Tooltip Mode) */}
              {assistantProfile && (
                <div className="flex items-center gap-1.5 mb-1 pb-1 border-b border-white/10">
                  <span className="text-[9px] font-mono font-black text-indigo-400 uppercase tracking-wider">
                    {assistantProfile.name}
                  </span>
                  <span className="text-[8px] font-mono text-emerald-400 font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/20">
                    MOD ASSIST // PRIVATE
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono font-bold tracking-tight text-white">
                  {content}
                </span>
                {badge && (
                  <span className="text-[8px] font-mono font-black px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 uppercase">
                    {badge}
                  </span>
                )}
                {shortcut && (
                  <span className="text-[8px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                    {shortcut}
                  </span>
                )}
              </div>

              {description && (
                <span className="text-[10px] text-slate-300 font-sans leading-relaxed mt-1">
                  {description}
                </span>
              )}
            </div>

            {/* Pointer Arrow */}
            <div
              className={`absolute w-0 h-0 border-4 ${getArrowClasses()}`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default JincxTooltip;
