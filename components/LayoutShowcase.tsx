
import React from 'react';
import { LayoutTemplateIcon, SparklesIcon, BlueprintIcon } from '../constants';
import MagneticButton from './ui/MagneticButton';

const DashboardVisual: React.FC = () => (
    <div className="w-full h-40 bg-slate-950 rounded-2xl flex p-3 gap-3 border border-white/5 overflow-hidden group-hover:border-indigo-500/30 transition-all relative">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[length:20px_20px]"></div>
        <div className="w-1/4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg"></div>
        <div className="w-3/4 flex flex-col gap-3">
            <div className="h-8 bg-indigo-500/10 border border-indigo-500/20 rounded-lg"></div>
            <div className="flex-1 grid grid-cols-2 gap-3">
                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg animate-pulse"></div>
                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg"></div>
            </div>
        </div>
    </div>
);

const LandingPageVisual: React.FC = () => (
    <div className="w-full h-40 bg-slate-950 rounded-2xl flex flex-col p-3 gap-3 border border-white/5 overflow-hidden group-hover:border-indigo-500/30 transition-all relative">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[length:20px_20px]"></div>
        <div className="h-16 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex items-center justify-center">
            <div className="w-2/3 h-2 bg-indigo-500/20 rounded-full"></div>
        </div>
        <div className="flex-1 grid grid-cols-3 gap-3">
            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg"></div>
            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg animate-pulse [animation-delay:0.5s]"></div>
            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg"></div>
        </div>
    </div>
);

const ECommerceVisual: React.FC = () => (
     <div className="w-full h-40 bg-slate-950 rounded-2xl flex flex-col p-3 gap-3 border border-white/5 overflow-hidden group-hover:border-indigo-500/30 transition-all relative">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[length:20px_20px]"></div>
        <div className="h-8 bg-indigo-500/10 border border-indigo-500/20 rounded-lg"></div>
        <div className="flex-1 grid grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg"></div>
            ))}
        </div>
    </div>
);

const LAYOUTS = [
  {
    id: 'dashboard',
    name: 'SaaS Nexus',
    description: 'High-density information hub optimized for rapid heuristic evaluation and data synthesis.',
    visual: <DashboardVisual />,
  },
  {
    id: 'landing-page',
    name: 'Vector Landing',
    description: 'Single-node transmission interface designed for high conversion and clear directive broadcasting.',
    visual: <LandingPageVisual />,
  },
  {
    id: 'ecommerce',
    name: 'Supply Matrix',
    description: 'Dynamic product grid with atomic state management and optimized commercial protocols.',
    visual: <ECommerceVisual />,
  },
];

interface LayoutShowcaseProps {
    onSelectLayout: (layoutName: string) => void;
    embedded?: boolean;
}

const LayoutShowcase: React.FC<LayoutShowcaseProps> = ({ onSelectLayout, embedded = false }) => {
  if (embedded) {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider">
              <BlueprintIcon className="w-4 h-4" /> Structure Blueprints &amp; Architecture Registries
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20">
              3 Layout Nodes
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
            Foundational design patterns pre-synchronized for rapid full-stack application development, SaaS hubs, and high-conversion portals.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LAYOUTS.map((layout, idx) => (
              <div 
                key={layout.id} 
                className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-400 dark:hover:border-indigo-500/50 flex flex-col justify-between transition-all shadow-sm group"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider">Blueprint: 0x{idx + 1}FC</span>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase">READY</span>
                    </div>
                  </div>

                  <div className="mb-3 rounded-xl overflow-hidden">
                    {layout.visual}
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-tight mb-1.5">
                    {layout.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    {layout.description}
                  </p>
                </div>

                <button
                  onClick={() => onSelectLayout(layout.name)}
                  className="w-full py-2.5 px-3 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white dark:bg-indigo-950/50 dark:hover:bg-indigo-600 dark:text-indigo-300 dark:hover:text-white border border-indigo-200 dark:border-indigo-500/30 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-sm"
                >
                  Select Layout Primitive
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section id="layouts" className="py-32 bg-slate-100/50 dark:bg-slate-900/50 relative overflow-hidden">
       {/* Sentient Background grid */}
       <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border-2 border-indigo-500 rounded-full animate-pulse"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                <BlueprintIcon className="w-3 h-3 text-indigo-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Architectural_Registry</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-6 uppercase">
              Structure <span className="text-indigo-600">Blueprints</span>
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto italic">
              Select a foundational layout primitive. Each node is pre-synchronized for rapid architectural expansion.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {LAYOUTS.map((layout, idx) => (
                <div key={layout.id} className="futuristic-card flex flex-col p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 group relative overflow-hidden transition-all duration-500">
                    {/* Status Readout */}
                    <div className="flex justify-between items-center mb-6">
                        <div className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">Blueprint: 0x{idx + 1}FC</div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-green-500"></span>
                            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-tighter">PRIME_READY</span>
                        </div>
                    </div>

                    {layout.visual}

                    <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-8 mb-3 uppercase tracking-tighter leading-none">{layout.name}</h3>
                    <p className="text-slate-600 dark:text-slate-400 flex-grow mb-8 text-sm leading-relaxed font-medium italic">
                        {layout.description}
                    </p>

                    <button
                        onClick={() => onSelectLayout(layout.name)}
                        className="group/btn relative w-full py-4 bg-slate-50 dark:bg-white/5 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-slate-600 dark:text-slate-300 hover:text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-300 border border-slate-100 dark:border-white/5 hover:border-indigo-500 overflow-hidden shadow-xl"
                    >
                         <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-white/10 to-indigo-500/0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                         Inject Protocol
                    </button>
                </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default LayoutShowcase;
