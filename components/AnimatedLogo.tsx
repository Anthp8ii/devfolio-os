
import React from 'react';
import { JincxLogo } from './JincxLogo';

const AnimatedLogo = () => {
  return (
    <div className="flex flex-col items-center justify-center p-5 text-center border-b border-slate-100 dark:border-white/5 flex-shrink-0 h-[196px] bg-transparent">
      <div className="relative mb-2">
        {/* External Neural Aura */}
        <div className="absolute inset-0 rounded-full bg-cyan-500/10 dark:bg-indigo-500/20 blur-2xl animate-pulse"></div>
        <JincxLogo size={90} className="relative z-10" />
      </div>
      
      <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter font-mono">
        JINCX<span className="text-indigo-500">.IO</span>
      </h2>
      <div className="flex items-center gap-2 mt-1 opacity-80">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
        <p className="text-[8px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em]">
          DEV_OS & CORE TECH
        </p>
      </div>
    </div>
  );
};

export default AnimatedLogo;
