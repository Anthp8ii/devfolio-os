
import React, { useRef, useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { EXPERIENCES, SparklesIcon, TerminalIcon, CpuChipIcon } from '../constants';
import { Experience } from '../types';
import { useOnScreen } from '../hooks/useOnScreen';

const DecryptButton: React.FC<{ experience: Experience }> = ({ experience }) => {
  const [intel, setIntel] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);

  const decryptIntel = async () => {
    if (!process.env.API_KEY) return;
    setIsDecrypting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Summarize the technical legacy of this role: ${experience.title} at ${experience.company}. Describe it as a 'Strategic Post-Mortem' in 2 sentences. Use cold, technical, high-performance language.`,
      });
      setIntel(response.text || 'DATA_RECOVERY_FAILED');
    } catch (e) {
      setIntel('ENCRYPTION_LAYER_IMPERVIOUS');
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <div className="mt-4">
      {intel ? (
        <div className="p-4 bg-slate-950 border border-indigo-500/20 rounded-2xl animate-fade-in relative overflow-hidden">
          <div className="absolute inset-0 scanline-effect opacity-10"></div>
          <p className="text-[10px] font-mono text-indigo-300 leading-relaxed italic relative z-10">
            <span className="font-black text-indigo-500 mr-2">[MEMORY_INTEL]:</span> {intel}
          </p>
        </div>
      ) : (
        <button 
          onClick={decryptIntel}
          disabled={isDecrypting}
          className="group/trace flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500 hover:text-indigo-400 transition-all"
        >
          <div className="p-1.5 rounded bg-indigo-500/10 group-hover/trace:bg-indigo-500/20 transition-colors">
            {isDecrypting ? (
               <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <TerminalIcon className="w-3 h-3" />
            )}
          </div>
          {isDecrypting ? 'Exfiltrating Archive...' : 'Access Neural Archive'}
        </button>
      )}
    </div>
  );
};

const AnimatedExperienceCard: React.FC<{ experience: Experience; index: number }> = ({ experience, index }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useOnScreen(ref);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      <div className="futuristic-card p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-500/30 group relative overflow-hidden">
        {/* Memory ID Tag */}
        <div className="absolute top-4 right-6 text-[10px] font-mono text-slate-400 dark:text-slate-600 font-bold">
           MEM_ADDR: 0x0{index + 1}
        </div>

        <div className="flex justify-between items-start mb-6">
            <div>
                <p className="text-[10px] font-black tracking-[0.3em] text-indigo-600 dark:text-indigo-400 uppercase mb-1">{experience.date}</p>
                <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tighter leading-none mb-1 uppercase">{experience.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">{experience.company} // SECURE_UPLINK</span>
                </div>
            </div>
        </div>

        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 font-medium border-l-2 border-slate-100 dark:border-slate-800 pl-4">
            {experience.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {experience.skills.map((skill, idx) => (
            <span key={idx} className="text-[8px] font-black px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-500 border border-slate-100 dark:border-slate-700/50 uppercase tracking-widest hover:text-indigo-500 hover:border-indigo-500/20 transition-colors">
              {skill}
            </span>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-slate-800/50">
            <DecryptButton experience={experience} />
        </div>
      </div>
    </div>
  );
};


const ExperienceTimeline: React.FC = () => {
  return (
    <section id="experience" className="py-32 bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
      {/* Sentient Background grid */}
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] pointer-events-none">
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)', backgroundSize: '100px 100px' }}></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                <CpuChipIcon className="w-3 h-3 text-indigo-500 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Professional Journey</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-6 uppercase">
              Work <span className="text-indigo-600">Experience</span> & History
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto italic">
              A comprehensive timeline of hands-on IT operations, systems administration, cybersecurity, customer enablement, and logistics leadership.
            </p>
        </div>
        
        <div className="relative max-w-5xl mx-auto">
          {/* Data Bus Spine */}
          <div className="absolute top-0 h-full w-px bg-slate-200 dark:bg-slate-800 left-1/2 -translate-x-1/2 opacity-50">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-indigo-500/0 via-indigo-500 to-indigo-500/0 animate-[scan-vertical_10s_linear_infinite]"></div>
          </div>
          
          <div className="space-y-32">
            {EXPERIENCES.map((exp, index) => (
              <div key={exp.id} className={`relative flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-12`}>
                {/* Synapse Node */}
                <div className="absolute top-10 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-slate-950 border-2 border-indigo-500 rounded-full z-10 shadow-[0_0_20px_rgba(99,102,241,0.6)]">
                    <div className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-20"></div>
                </div>
                
                <div className="w-full md:w-1/2">
                   <AnimatedExperienceCard experience={exp} index={index} />
                </div>
                <div className="hidden md:block w-1/2">
                    <div className={`flex ${index % 2 === 0 ? 'justify-start' : 'justify-end'} opacity-20 group`}>
                         <div className="p-4 rounded-[2rem] border-2 border-dashed border-slate-300 dark:border-slate-700 w-full max-w-[200px] aspect-square flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-1000">
                             <SparklesIcon className="w-12 h-12 text-indigo-500 animate-pulse-slow" />
                         </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scan-vertical {
            0% { transform: translateY(-100%); }
            100% { transform: translateY(100%); }
        }
      `}</style>
    </section>
  );
};

export default ExperienceTimeline;
