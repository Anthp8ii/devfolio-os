import React from 'react';
import Toolkit from './Toolkit';
import { DeveloperToolkitIcon, SparklesIcon, ZapIcon, CpuChipIcon } from '../constants';

const ToolkitApp: React.FC = () => {
  return (
    <section id="toolkit-page" className="min-h-full py-8 sm:py-12 px-4 sm:px-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
      <div className="max-w-7xl mx-auto flex flex-col">
        {/* Header Title Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/30 rounded-full mb-4 text-indigo-600 dark:text-indigo-400 text-xs font-mono font-black uppercase tracking-widest">
            <CpuChipIcon className="w-3.5 h-3.5" /> JINCX Developer Workbench
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-tight mb-4">
            Interactive <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">Toolkit</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            A comprehensive suite of interactive emulators, AI code analyzers, image generators, neural cost estimators, and CSS playgrounds ready for experimentation.
          </p>
        </div>

        {/* Toolkit Body */}
        <div className="flex-grow min-h-0 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <Toolkit />
        </div>
      </div>
    </section>
  );
};

export default ToolkitApp;
