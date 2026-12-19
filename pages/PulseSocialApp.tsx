import React, { useContext, useEffect } from 'react';
import { 
  RotateCcw, 
  Sparkles, 
  Radio, 
  Layers, 
  ArrowLeft, 
  ExternalLink, 
  ShieldCheck, 
  Activity, 
  Flame, 
  TrendingUp,
  Volume2,
  VolumeX,
  User,
  Compass
} from 'lucide-react';
import PulseSocialFeedPage from './PulseSocialFeedPage';
import { AuthContext, NavigationContext } from '../App';
import { JincxLogo } from '../components/JincxLogo';

interface PulseSocialAppProps {
  onFlipBack: () => void;
  isFlipping?: boolean;
}

export const PulseSocialApp: React.FC<PulseSocialAppProps> = ({ onFlipBack, isFlipping = false }) => {
  const authContext = useContext(AuthContext);
  const navContext = useContext(NavigationContext);
  const user = authContext?.user;

  // Global ESC key listener to flip back
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable ||
        target.getAttribute('role') === 'textbox'
      );

      if (e.key === 'Escape' && !isInput) {
        e.preventDefault();
        onFlipBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onFlipBack]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50/40 via-white to-slate-50 text-slate-800 flex flex-col relative overflow-x-hidden selection:bg-cyan-500 selection:text-white">
      
      {/* Dynamic Ambient Background Glows */}
      <div className="fixed top-0 left-1/4 w-[36rem] h-[36rem] bg-cyan-400/15 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-[32rem] h-[32rem] bg-teal-400/10 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-[radial-gradient(rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none -z-10 opacity-70" />

      {/* ==================================================================== */}
      {/* STANDALONE APP TOP NAVIGATION BAR (DEVFOLIO WHITE STYLE)              */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-2xl border-b border-slate-200/80 px-4 sm:px-6 py-3 transition-all shadow-xs shadow-slate-200/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Left Brand & App Title */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Quick Flip Back Button */}
            <button
              onClick={onFlipBack}
              disabled={isFlipping}
              className="p-2 sm:px-3.5 sm:py-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 text-slate-700 hover:text-indigo-600 transition-all flex items-center gap-2 group shadow-xs active:scale-95 shrink-0"
              title="Flip back to JINCX DevFolio OS (Esc)"
            >
              <RotateCcw className="w-4 h-4 text-indigo-600 group-hover:-rotate-90 transition-transform duration-300" />
              <span className="hidden sm:inline font-mono text-xs font-bold uppercase tracking-wider">
                Flip to OS
              </span>
            </button>

            {/* Separator */}
            <div className="h-6 w-px bg-slate-200 hidden sm:block shrink-0" />

            {/* Pulse Social Holographic Brand */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex items-center justify-center p-2 rounded-2xl bg-white border border-cyan-200 shadow-xs shrink-0">
                <Radio className="w-5 h-5 text-cyan-600 animate-pulse" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              </div>
              
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black tracking-tight font-mono text-slate-900 truncate">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 via-teal-600 to-indigo-600">
                      PULSE SOCIAL
                    </span>
                  </h1>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-[9px] font-mono font-bold text-cyan-700 tracking-wider shrink-0">
                    HUMAN MESH 4.0
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-500 hidden sm:flex items-center gap-2 truncate">
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    100% HUMAN BUILDERS
                  </span>
                  <span>•</span>
                  <span>Zero Bots</span>
                  <span>•</span>
                  <span className="text-slate-400">Ship Rooms Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Action Controls: Return Flip & User Info */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* White Theme Personality Badge */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/90 text-[10px] font-mono text-slate-600 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
              <span className="font-semibold">Proof-of-Craft Network</span>
            </div>

            {/* User Profile Pill */}
            {user ? (
              <div className="hidden md:flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3 py-1.5 shadow-2xs">
                <img 
                  src={user.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'} 
                  alt={user.name} 
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-cyan-500/50" 
                />
                <span className="text-xs font-mono font-bold text-slate-700 truncate max-w-[120px]">
                  {user.name.split(' ')[0]}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
                  VERIFIED HUMAN
                </span>
              </div>
            ) : null}

            {/* PRIMARY PROMINENT DEVFOLIO-STYLE ACTION BUTTON */}
            <button
              onClick={onFlipBack}
              disabled={isFlipping}
              className="group/btn relative overflow-hidden flex flex-col items-center justify-center rounded-full border border-white/20 transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] py-2 px-5 sm:py-2.5 sm:px-6 min-w-[140px] bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 shadow-md shadow-cyan-600/20 hover:shadow-lg"
              title="Return to JINCX DevFolio OS (Esc)"
            >
              {/* Gloss Sheen Sweep */}
              <div className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700 pointer-events-none" />

              <div className="relative z-10 flex items-center gap-2">
                <div className="p-1 rounded-full bg-white/20 group-hover/btn:scale-105 transition-transform duration-300">
                  <RotateCcw className="w-3.5 h-3.5 text-white group-hover/btn:-rotate-180 transition-transform duration-500" />
                </div>
                <div className="text-left">
                  <span className="block font-black uppercase tracking-wider text-white text-[10.5px]">
                    Return to JINCX OS
                  </span>
                  <span className="block text-[8px] font-medium text-white/80 uppercase tracking-wide">
                    Esc // DevFolio_Hub
                  </span>
                </div>
              </div>
            </button>
          </div>

        </div>
      </header>

      {/* ==================================================================== */}
      {/* STANDALONE PULSE SOCIAL FEED PAGE CONTAINER                         */}
      {/* ==================================================================== */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 pb-24">
        
        {/* Devfolio-style Command Directory Header */}
        <div className="bg-white/85 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-4 sm:p-5 shadow-lg shadow-slate-200/40 mb-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-32 bg-cyan-400/15 rounded-full blur-2xl pointer-events-none -z-10" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 px-1">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[9.5px] font-mono font-black uppercase tracking-[0.25em]">
                  <ShieldCheck className="w-3 h-3" />
                  100% HUMAN BUILDER MESH
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-mono font-bold text-emerald-700 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ZERO BOTS · ZERO SYNTHETIC SLOP
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 via-teal-600 to-indigo-600">
                  PULSE SOCIAL · CREATOR & SHIP STREAM
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Interactive Ship Logs, Generative Audio Wave Capsules, Architecture Duels, Collab Seats, and Peer Co-Signing
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-600 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Human Craft: <strong className="text-emerald-600">100%</strong></span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">v4.0</span>
              </div>

              <button
                onClick={onFlipBack}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 text-white font-mono font-bold text-xs shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Back to OS</span>
              </button>
            </div>
          </div>
        </div>

        <PulseSocialFeedPage isCompact={false} />
      </main>

      {/* ==================================================================== */}
      {/* FLOATING ACTION PILL TO FLIP BACK TO MAIN OS (DEVFOLIO WHITE STYLE)  */}
      {/* ==================================================================== */}
      <aside className="fixed bottom-6 right-6 z-50 animate-bounce-subtle pointer-events-auto">
        <button
          onClick={onFlipBack}
          disabled={isFlipping}
          className="group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 hover:bg-white border border-slate-200/90 hover:border-cyan-400 text-slate-900 shadow-xl shadow-slate-300/40 backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95"
          title="Flip back to JINCX DevFolio OS (Esc)"
          aria-label="Flip back to JINCX DevFolio OS"
        >
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 opacity-20 group-hover:opacity-40 blur-xs transition duration-300 pointer-events-none" />
          
          <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-cyan-50 text-cyan-600 group-hover:-rotate-180 transition-transform duration-500">
            <RotateCcw className="w-4 h-4" />
          </div>

          <div className="relative flex flex-col text-left">
            <span className="font-mono text-xs font-black uppercase tracking-wider text-slate-900">
              Flip to JINCX OS
            </span>
            <span className="font-mono text-[9px] text-slate-500 -mt-0.5">
              Press Esc anytime
            </span>
          </div>

          <div className="relative hidden sm:flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-cyan-700 font-bold border border-slate-200">
            ⟲ 3D
          </div>
        </button>
      </aside>

    </div>
  );
};

export default PulseSocialApp;
