
import React, { useRef, useState, useEffect } from 'react';
import { CERTIFICATIONS, ExternalLinkIcon, ShieldCheckIcon } from '../constants';
import { Certification } from '../types';
import { useOnScreen } from '../hooks/useOnScreen';

const CertificationCard: React.FC<{ certification: Certification; index: number }> = ({ certification, index }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useOnScreen(ref);

  return (
    <div
      ref={ref}
      className={`group relative bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-[2rem] p-6 h-full transition-all duration-300 ease-out hover:scale-105 hover:z-20 hover:border-indigo-500/60 hover:shadow-[0_16px_40px_rgba(0,0,0,0.8)] overflow-hidden ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      {/* Sentient Glow */}
      <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
          <ShieldCheckIcon className="w-32 h-32 text-indigo-500" />
      </div>
      
      {/* ID Badge */}
      <div className="flex justify-between items-start mb-6 relative z-10">
          <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform duration-500">
            {typeof certification.icon === 'string'
                ? <img src={certification.icon} alt={`${certification.title} logo`} className="w-8 h-8 object-contain" />
                : certification.icon
            }
          </div>
          <div className="text-right">
              <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest">Auth_ID</span>
              <span className="block text-[10px] font-black text-indigo-500 font-mono">0x{index.toString(16).padStart(2, '0').toUpperCase()}_CERT</span>
          </div>
      </div>

      <div className="relative z-10 mb-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase leading-tight mb-2 tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {certification.title}
          </h3>
          <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Issuer: {certification.issuer}
              </p>
          </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 relative z-10">
          {certification.skills?.map((skill, i) => (
              <span key={i} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[8px] font-black uppercase tracking-wider rounded-md border border-slate-200 dark:border-slate-700">
                  {skill}
              </span>
          ))}
      </div>

      <div className="mt-auto relative z-10 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[9px] font-mono text-slate-400">{certification.date ? `ISSUED: ${certification.date}` : 'LIFETIME_VALIDITY'}</span>
          {certification.url ? (
            <a href={certification.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 hover:underline">
                Verify
                <ExternalLinkIcon className="w-3 h-3" />
            </a>
          ) : (
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 cursor-not-allowed">Local_Only</span>
          )}
      </div>
    </div>
  );
};

const Certifications: React.FC = () => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [isHovering, setIsHovering] = useState(false);
    const direction = useRef(1);

    useEffect(() => {
        let animationFrameId: number;
        const scrollStep = () => {
            if (scrollContainerRef.current && !isHovering) {
                const el = scrollContainerRef.current;
                if (el.scrollWidth > el.clientWidth) {
                    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) {
                        direction.current = -1;
                    } else if (el.scrollLeft <= 0) {
                        direction.current = 1;
                    }
                    el.scrollLeft += direction.current * 0.5;
                }
            }
            animationFrameId = requestAnimationFrame(scrollStep);
        };
        animationFrameId = requestAnimationFrame(scrollStep);
        return () => cancelAnimationFrame(animationFrameId);
    }, [isHovering]);

    return (
        <section id="certifications" className="py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full mb-4">
                        <ShieldCheckIcon className="w-3 h-3 text-green-500" />
                        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-green-600 dark:text-green-400">Verified Credentials</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-4">
                        Certifications & <span className="text-green-500">Training</span>
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 font-medium max-w-xl mx-auto italic">
                        Industry-recognized certifications and verified training in IT Support, Cybersecurity, Cloud Infrastructure, and Kubernetes.
                    </p>
                </div>

                <div 
                    className="relative"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <div
                        ref={scrollContainerRef}
                        className="flex overflow-x-auto gap-8 pb-12 hide-scrollbar -mx-6 px-6"
                    >
                        {CERTIFICATIONS.map((cert, index) => (
                            <div key={index} className="w-[300px] sm:w-[350px] flex-shrink-0">
                                <CertificationCard certification={cert} index={index} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Certifications;
