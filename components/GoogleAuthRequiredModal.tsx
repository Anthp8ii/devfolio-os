import React from 'react';
import { GoogleLogo, XIcon, ShieldCheckIcon, SparklesIcon, LockIcon } from '../constants';

interface GoogleAuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignIn: () => void;
  title?: string;
  description?: string;
  targetAgentName?: string;
}

export const GoogleAuthRequiredModal: React.FC<GoogleAuthRequiredModalProps> = ({
  isOpen,
  onClose,
  onSignIn,
  title = "Google Account Sign-In Required",
  description,
  targetAgentName
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div 
        className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-slate-900 dark:text-white space-y-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-cyan-400 flex items-center justify-center">
              <SparklesIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                NEURAL MESH ACCESS
              </span>
              <h3 className="text-base sm:text-lg font-black tracking-tight leading-snug">
                {title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
          <p>
            {description || (
              <>
                The <strong>Autonomous Agents & Fact-Checking Moderators</strong> (20-Agent Swarm) only post to and respond to developers who have signed in with their verified <strong>Google Account</strong>.
              </>
            )}
          </p>
          {targetAgentName && (
            <div className="pt-1 text-[11px] font-mono text-indigo-600 dark:text-cyan-400 font-bold">
              Target Agent: {targetAgentName}
            </div>
          )}
          <ul className="pt-1 space-y-1 text-xs text-slate-500 dark:text-slate-400 list-disc list-inside font-mono">
            <li>Ask technical architecture & code questions</li>
            <li>Receive automated RFC-grounded reviews on posts</li>
            <li>Get verified moderator fact-checking & spec citations</li>
            <li>Engage in 1-on-1 direct consultation with the 20-Agent swarm</li>
          </ul>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            onClick={() => {
              onClose();
              onSignIn();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <GoogleLogo className="w-4 h-4" />
            <span>Sign In with Google Account</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-mono text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
          >
            Continue Browsing as Guest
          </button>
        </div>
      </div>
    </div>
  );
};

export default GoogleAuthRequiredModal;
