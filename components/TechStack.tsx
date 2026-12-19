
import React, { useRef } from 'react';
import { SKILLS } from '../constants';
import { useOnScreen } from '../hooks/useOnScreen';

const DiagnosticSkill: React.FC<{ skill: { name: string, icon: React.ReactNode }, index: number }> = ({ skill, index }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useOnScreen(ref);
  
  // Random level for aesthetic 'sentience'
  const level = 85 + (index % 15);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${index * 50}ms` }}
      className={`group relative p-5 bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-2xl transition-all duration-300 ease-out hover:scale-105 hover:z-20 hover:border-indigo-500/50 hover:shadow-[0_12px_30px_rgba(0,0,0,0.8)] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5 shadow-none'}`}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl shadow-inner group-hover:scale-110 transition-transform">
          {React.cloneElement(skill.icon as React.ReactElement<any>, { className: 'w-6 h-6 transition-all' })}
        </div>
        <div className="flex-1">
            <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">{skill.name}</h4>
            <div className="flex items-center gap-1 mt-1">
                <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[8px] font-mono text-slate-400 uppercase tracking-tighter">Verified_Skill</span>
            </div>
        </div>
      </div>

      <div className="space-y-1.5">
          <div className="flex justify-between text-[8px] font-mono text-slate-400 uppercase">
              <span>Proficiency_Level</span>
              <span>{level}%</span>
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-[1px]">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-[2000ms] ease-out" 
                style={{ width: isVisible ? `${level}%` : '0%' }}
              ></div>
          </div>
      </div>
      
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="text-[7px] font-mono text-indigo-500 leading-none">0x{index.toString(16).padStart(2, '0')}FE</div>
      </div>
    </div>
  );
};

const TechStack: React.FC = () => {
  return (
    <section id="tech-stack" className="relative py-24 bg-white dark:bg-slate-950 overflow-hidden border-b border-slate-100 dark:border-slate-800">
        {/* Radar Grid Background */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
            <svg width="100%" height="100%" className="text-slate-900 dark:text-white">
                <pattern id="radar-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                    <circle cx="30" cy="30" r="29" fill="none" stroke="currentColor" strokeWidth="1" />
                    <line x1="30" y1="0" x2="30" y2="60" stroke="currentColor" strokeWidth="0.5" />
                    <line x1="0" y1="30" x2="60" y2="30" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#radar-grid)" />
            </svg>
        </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-xl mx-auto text-center mb-16">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 mb-4 block">Core Capabilities</span>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-4 uppercase">Technical Skills & Expertise</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">A comprehensive breakdown of technical skills spanning IT operations, full-stack web development, cybersecurity, and cloud platforms.</p>
        </div>

        <div className="space-y-16">
          {SKILLS.map((category) => (
            <div key={category.title}>
              <div className="flex items-center gap-4 mb-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-600">{category.title}</h3>
                  <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {category.skills.map((skill, index) => (
                  <DiagnosticSkill key={skill.name} skill={skill} index={index} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-center gap-8">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-[9px] font-mono text-slate-500 uppercase">System_Stable</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                <span className="text-[9px] font-mono text-slate-500 uppercase">Learning_Active</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                <span className="text-[9px] font-mono text-slate-500 uppercase">Sync_Complete</span>
            </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
