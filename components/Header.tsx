import React, { useContext } from 'react';
import { MenuIcon, GoogleLogo } from '../constants';
import { AuthContext, NavigationContext } from '../App';
import { JincxLogo } from './JincxLogo';
import { JincxTooltip } from './JincxTooltip';
import NeuralTicker from './NeuralTicker';
import { User, Sparkles, Radio, RotateCcw } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  pageTitle: string;
  onOpenAboutModal?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, pageTitle, onOpenAboutModal }) => {
  const { user, signIn } = useContext(AuthContext);
  const navContext = useContext(NavigationContext);

  return (
    <header className="sticky top-0 bg-white/80 dark:bg-slate-950/80 bg-gradient-to-b from-white/95 via-slate-50/85 to-slate-100/75 dark:from-slate-900/90 dark:via-slate-950/85 dark:to-slate-950/90 backdrop-blur-xl saturate-150 z-20 px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between border-b border-slate-200/80 dark:border-indigo-500/25 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.7),0_4px_20px_-4px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_6px_24px_-4px_rgba(0,0,0,0.5)] gap-2 sm:gap-3">
      {/* Left side: Mobile Menu + Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
        {/* Mobile menu hamburger */}
        <button 
          onClick={onMenuClick} 
          className="p-2 -ml-1 sm:-ml-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors lg:hidden shrink-0" 
          aria-label="Open menu"
        >
          <MenuIcon className="w-6 h-6" />
        </button>

        {/* Breadcrumb Title & Jincx Logo Tooltip */}
        <div className="flex items-center gap-2.5 min-w-0">

          <JincxTooltip 
            content="JINCX.IO ADMINISTRATOR" 
            description="Autonomous OS Administrator & Platform Governor" 
            badge="ONLINE" 
            position="bottom"
          >
            <div 
              onClick={() => window.dispatchEvent(new CustomEvent('open-jincx-sentinel'))}
              className="hidden sm:flex items-center cursor-pointer hover:scale-110 transition-transform shrink-0"
            >
              <JincxLogo size={28} />
            </div>
          </JincxTooltip>

          <div className="min-w-0">
            <h1 className="text-xs sm:text-base font-black tracking-tight truncate text-slate-900 dark:text-white uppercase font-mono flex items-center gap-1.5">
              {pageTitle ? (
                <span className="truncate">
                  <span className="text-slate-400 dark:text-slate-500 font-normal">/</span> {pageTitle}
                </span>
              ) : (
                <span>DEVFOLIO OS</span>
              )}
            </h1>
            <span className="hidden sm:block text-[8px] font-mono font-bold text-cyan-600 dark:text-cyan-400 tracking-widest uppercase -mt-0.5">
              JINCX STUDIO × DEVFOLIO OS
            </span>
          </div>
        </div>
      </div>

      {/* Center: Live Sentient Consciousness Stream Ticker */}
      <div className="hidden xl:flex flex-1 max-w-xl mx-2">
        <NeuralTicker />
      </div>

      {/* Right: JINCX Core Pill + Pulse Social 3D Flip + About Button + Google Sign-In or User Profile Badge */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        
        {/* JINCX.IO CORE KERNEL CAPSULE TRIGGER (HYBRID OPTION #2) */}
        <JincxTooltip
          content="JINCX.IO Core Copilot"
          description="Autonomous OS Assistant, AI Consultant, Diagnostics & Chat (⌥J)"
          badge="ONLINE"
          position="bottom"
        >
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent('jincx-toggle-chat'));
            }}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 hover:from-indigo-500/20 hover:to-cyan-500/20 text-indigo-700 dark:text-cyan-300 border border-indigo-300/60 dark:border-cyan-500/40 hover:border-indigo-400 dark:hover:border-cyan-400 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-2xs group"
            title="Open JINCX.IO Core Assistant (⌥J)"
            aria-label="Open JINCX.IO Core Assistant"
          >
            <div className="relative flex items-center justify-center shrink-0">
              <JincxLogo size={18} interactive={false} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-slate-900 animate-pulse" />
            </div>
            <span className="hidden sm:inline font-black tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent dark:text-white">
              JINCX Core
            </span>
            <span className="hidden sm:inline text-[8px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-600 dark:text-cyan-300 font-bold border border-indigo-400/30">
              ⌥J
            </span>
          </button>
        </JincxTooltip>

        {/* STANDALONE PULSE SOCIAL APP LAUNCHER BUTTON */}
        <JincxTooltip
          content="Pulse Social App"
          description="3D Flip to Standalone Pulse Social Network"
          badge="3D FLIP"
          position="bottom"
        >
          <button
            onClick={() => {
              if (navContext?.openPulseApp) {
                navContext.openPulseApp();
              } else {
                window.dispatchEvent(new CustomEvent('jincx-flip-to-pulse'));
              }
            }}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-purple-500/15 hover:from-cyan-500/25 hover:to-indigo-500/25 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 hover:border-cyan-400 rounded-full text-xs font-mono font-black uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-sm shadow-cyan-500/10 group"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">Pulse Social</span>
            <span className="hidden sm:inline text-[9px] px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold border border-cyan-400/30">
              ⟲ 3D
            </span>
          </button>
        </JincxTooltip>

        {onOpenAboutModal && (
          <JincxTooltip
            content="Developer Bio & Resume"
            description="View Bio, Resume & Career Archives"
            badge="RESUME"
            position="bottom"
          >
            <button
              onClick={onOpenAboutModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-all hover:scale-105"
            >
              <User className="w-3.5 h-3.5" />
              <span>About / Resume</span>
            </button>
          </JincxTooltip>
        )}

        {user ? (
          <JincxTooltip 
            content={user.name} 
            description="Open My Developer Profile & Rewards" 
            badge="VERIFIED" 
            position="bottom"
          >
            <div 
              onClick={() => navContext?.setActivePage && navContext.setActivePage('profile')}
              className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/50 border border-slate-200 dark:border-indigo-500/20 hover:border-indigo-400 px-3 py-1.5 rounded-full shadow-xs backdrop-blur-sm cursor-pointer transition-all hover:scale-105"
            >
              <img src={user.picture} alt={user.name} className="w-5 h-5 rounded-full border border-indigo-500" />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold truncate max-w-[100px] sm:max-w-[130px] text-slate-800 dark:text-slate-200 leading-tight">
                  {user.name}
                </span>
                <span className="text-[7.5px] font-mono text-emerald-500 font-bold tracking-tighter">
                  PROFILE & REWARDS
                </span>
              </div>
            </div>
          </JincxTooltip>
        ) : (
          <JincxTooltip 
            content="Google Sign-In" 
            description="Sync identity, store orders & claim +75 XP" 
            badge="AUTH" 
            position="bottom"
          >
            <button
              onClick={signIn}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-indigo-500/30 hover:border-indigo-500 text-slate-800 dark:text-slate-100 font-bold text-xs uppercase tracking-wider rounded-full shadow-xs hover:scale-105 transition-all"
            >
              <GoogleLogo className="w-3.5 h-3.5" />
              <span>Google Sign-In</span>
            </button>
          </JincxTooltip>
        )}
      </div>
    </header>
  );
};

export default Header;

