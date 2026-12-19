import React from 'react';
import ProjectPitchGenerator from '../components/simulators/apps/ProjectPitchGenerator';
import { ProjectPitchIcon, SparklesIcon, ZapIcon } from '../constants';

const ProjectPitchPage: React.FC = () => {
  return (
    <section id="pitch-generator-page" className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto w-full flex-grow flex flex-col">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-amber-500">
              <ProjectPitchIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  AI Pitch <span className="text-amber-500">Generator</span>
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                  VENTURE_STRATEGY_v2
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Transform startup concepts into comprehensive investor pitches, feature roadmaps, target personas, and tech stacks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-amber-500 font-bold shadow-sm">
              <ZapIcon className="w-3.5 h-3.5" />
              <span>+100 XP per Venture Pitch</span>
            </div>
          </div>
        </div>

        {/* Generator Container */}
        <div className="flex-grow flex flex-col bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <ProjectPitchGenerator />
        </div>
      </div>
    </section>
  );
};

export default ProjectPitchPage;
