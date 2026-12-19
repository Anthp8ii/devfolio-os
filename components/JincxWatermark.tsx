import React from 'react';
import { JincxLogo } from './JincxLogo';

export const JincxWatermark: React.FC<{ opacity?: number }> = ({ opacity = 0.03 }) => {
  return (
    <div 
      className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden select-none"
      style={{ opacity }}
    >
      <div className="flex flex-col items-center justify-center transform -rotate-12 scale-125 sm:scale-150">
        <JincxLogo size={320} className="filter grayscale blur-[1px] dark:invert" />
        <span className="font-mono font-black text-6xl sm:text-8xl tracking-[0.3em] uppercase text-slate-900 dark:text-white mt-4 opacity-50">
          JINCX<span className="text-indigo-500">.IO</span>
        </span>
        <span className="font-mono text-sm tracking-[0.5em] text-cyan-500 uppercase font-bold mt-2">
          ANTHONY PATE II • SOVEREIGN ECOSYSTEM
        </span>
      </div>
    </div>
  );
};

export default JincxWatermark;
