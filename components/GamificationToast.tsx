import React, { useEffect, useState } from 'react';
import { SparklesIcon, TrophyIcon, ZapIcon, CheckCircleIcon } from '../constants';
import { BadgeDefinition } from '../lib/gamification';

interface ToastData {
  id: string;
  xpGained: number;
  pointsGained?: number;
  reason: string;
  newLevelTitle?: string;
  newBadge?: BadgeDefinition;
}

export const GamificationToast: React.FC = () => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    const handleXpEvent = (e: any) => {
      const detail = e.detail;
      if (!detail) return;

      const newToast: ToastData = {
        id: `toast-${Date.now()}-${Math.random()}`,
        xpGained: detail.xpGained || 10,
        pointsGained: detail.pointsGained,
        reason: detail.reason || 'Action Completed',
        newLevelTitle: detail.newLevelTitle,
        newBadge: detail.newBadge
      };

      setToasts(prev => [...prev.slice(-3), newToast]);

      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 4200);
    };

    window.addEventListener('devfolio_xp_gained', handleXpEvent);
    return () => window.removeEventListener('devfolio_xp_gained', handleXpEvent);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 pointer-events-none max-w-sm w-full">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="pointer-events-auto p-4 rounded-2xl bg-slate-900/95 dark:bg-slate-950/95 text-white border border-indigo-500/50 shadow-2xl shadow-indigo-500/30 backdrop-blur-xl animate-in slide-in-from-bottom-5 fade-in duration-300 transform transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg flex-shrink-0">
              {toast.newBadge ? (
                <span className="text-lg">{toast.newBadge.icon}</span>
              ) : toast.newLevelTitle ? (
                <TrophyIcon className="w-5 h-5 text-amber-300 animate-bounce" />
              ) : (
                <ZapIcon className="w-5 h-5 text-cyan-300" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-mono font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1">
                  <SparklesIcon className="w-3 h-3 text-cyan-400" />
                  {toast.newBadge ? 'BADGE UNLOCKED' : toast.newLevelTitle ? 'RANK PROMOTION' : 'TELEMETRY REWARD'}
                </span>
                <div className="flex items-center gap-1.5 font-mono font-black text-xs">
                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    +{toast.xpGained} XP
                  </span>
                  {toast.pointsGained !== undefined && toast.pointsGained > 0 && (
                    <span className="text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                      +{toast.pointsGained} PTS
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs font-bold text-slate-100 mt-1 truncate">
                {toast.reason}
              </p>

              {toast.newLevelTitle && (
                <div className="mt-2 pt-2 border-t border-slate-800 flex items-center gap-1.5 text-xs text-amber-300 font-bold">
                  <TrophyIcon className="w-3.5 h-3.5" />
                  <span>{toast.newLevelTitle}</span>
                </div>
              )}

              {toast.newBadge && (
                <div className="mt-2 pt-2 border-t border-slate-800 flex items-center gap-1.5 text-xs text-pink-300 font-bold">
                  <span>{toast.newBadge.icon}</span>
                  <span>Unlocked: {toast.newBadge.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GamificationToast;
