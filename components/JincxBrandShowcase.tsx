import React, { useRef, useState, useContext } from 'react';
import { 
  Sparkles, 
  Layers, 
  Cpu, 
  Terminal, 
  ShieldCheck, 
  RefreshCw, 
  ArrowRight, 
  Zap, 
  Bot, 
  Globe, 
  Workflow, 
  ExternalLink 
} from 'lucide-react';
import { NavigationContext } from '../App';
import { JINCX_BRAND_LOGO } from './JincxLogo';

interface JincxBrandShowcaseProps {
  onOpenQuoteModal?: (options?: { selectedLayout?: string }) => void;
  onOpenAboutModal?: () => void;
}

export const JincxBrandShowcase: React.FC<JincxBrandShowcaseProps> = ({
  onOpenQuoteModal,
  onOpenAboutModal
}) => {
  const brandWrapperRef = useRef<HTMLDivElement>(null);
  const navContext = useContext(NavigationContext);

  const [frameShape, setFrameShape] = useState<'fluid' | 'ripple' | 'blob' | 'lotus'>('fluid');
  const [isWaving, setIsWaving] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'pillars' | 'telemetry'>('overview');

  const handleBrandMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (brandWrapperRef.current) {
      const { offsetWidth: width, offsetHeight: height } = brandWrapperRef.current;
      const rect = brandWrapperRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const rotateY = ((x / width) - 0.5) * 20;
      const rotateX = -1 * (((y / height) - 0.5) * 20);

      brandWrapperRef.current.style.transition = 'transform 0.1s ease-out';
      brandWrapperRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
    }
  };
  
  const handleBrandMouseLeave = () => {
    if (brandWrapperRef.current) {
      brandWrapperRef.current.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
      brandWrapperRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
  };

  const architecturalPillars = [
    {
      title: "Dev_OS & Cloud Runtime",
      desc: "Containerized microservices running on GCP Cloud Run with automated CI/CD pipelines, Docker virtualization, and edge load balancing.",
      icon: <Cpu className="w-5 h-5 text-cyan-400" />,
      badge: "INFRASTRUCTURE"
    },
    {
      title: "Full-Stack Web Engineering",
      desc: "Type-safe TypeScript architectures, responsive Tailwind CSS layouts, and modular state machines built for high scale.",
      icon: <Layers className="w-5 h-5 text-indigo-400" />,
      badge: "FRONTEND / BACKEND"
    },
    {
      title: "Autonomous AI & Telemetry",
      desc: "Multimodal Gemini intelligence, live system monitoring, context-aware assistants, and interactive data visualizers.",
      icon: <Bot className="w-5 h-5 text-purple-400" />,
      badge: "SENTIENT CORE"
    },
    {
      title: "Zero-Trust Security & RBAC",
      desc: "Granular Firestore security rules, authenticated identity verification, TLS encryption, and secure API gateways.",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      badge: "DEFENSE"
    }
  ];

  return (
    <section id="jincx-brand" className="py-20 bg-gradient-to-b from-slate-100/90 via-indigo-50/40 to-slate-100/90 dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-900/90 text-slate-900 dark:text-white relative overflow-hidden border-y border-indigo-200/60 dark:border-indigo-500/20 transition-colors">
      
      {/* Background Grid & Light Ambient Lights */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f110_1px,transparent_1px),linear-gradient(to_bottom,#6366f110_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-400/15 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-400/15 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-600/10 dark:bg-indigo-500/10 border border-indigo-500/30 mb-4 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-700 dark:text-cyan-300">
              CORE BRANDING &amp; ARCHITECTURE
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-slate-900 dark:text-white mb-3 font-mono">
            JINCX<span className="text-indigo-600 dark:text-indigo-400">.IO</span> <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 dark:from-cyan-400 dark:via-indigo-300 dark:to-purple-400">NEXUS</span>
          </h2>
          
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans max-w-2xl mx-auto">
            The unified developer brand and interactive OS framework powering Anthony Pate II's enterprise cloud systems, full-stack applications, and autonomous AI agents.
          </p>
        </div>

        {/* Central Dual-Column Interactive Showcase */}
        <div className="grid lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
          
          {/* Left Column: Holographic Morphing Wavy JINCX IO Logo */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            
            {/* Morph Wave Shape Selector Pill */}
            <div className="flex items-center justify-center gap-1.5 mb-5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/30 p-1.5 rounded-full shadow-lg z-20">
              <span className="text-[9px] font-mono text-indigo-600 dark:text-cyan-400 font-bold uppercase pl-2 pr-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-600 dark:text-cyan-400 animate-pulse" />
                Wave:
              </span>
              {(
                [
                  { id: 'fluid', label: 'Flowing Wave' },
                  { id: 'ripple', label: 'Deep Ripple' },
                  { id: 'blob', label: 'Organic Blob' },
                  { id: 'lotus', label: 'Lotus Wave' },
                ] as const
              ).map((shape) => (
                <button
                  key={shape.id}
                  onClick={() => setFrameShape(shape.id)}
                  className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider transition-all ${
                    frameShape === shape.id
                      ? 'bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-indigo-500/20 scale-105'
                      : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {shape.label}
                </button>
              ))}
              <button
                onClick={() => setIsWaving(!isWaving)}
                title={isWaving ? "Pause morphing wave motion" : "Play morphing wave motion"}
                className={`p-1 rounded-full transition-all text-[9px] font-mono ${
                  isWaving ? 'bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 border border-indigo-500/40' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                <RefreshCw className={`w-3 h-3 ${isWaving ? 'animate-spin-slow' : ''}`} />
              </button>
            </div>

            {/* Morphing Wavy Container with Orbiting Rings & Parallax */}
            <div className="relative w-full aspect-square max-w-[340px] sm:max-w-[380px] flex items-center justify-center p-3">
              
              {/* Layer 1: Large Glowing Morphing Wave Aura */}
              <div 
                className={`absolute inset-[-14px] bg-gradient-to-br from-cyan-400/25 via-indigo-500/25 to-purple-500/25 dark:from-cyan-500/35 dark:via-indigo-600/30 dark:to-purple-600/35 blur-xl pointer-events-none transition-all duration-700 ${
                  isWaving ? 'animate-morph-wave-aura' : ''
                }`}
                style={{
                  borderRadius: 
                    frameShape === 'fluid' ? '60% 40% 65% 35% / 45% 55% 45% 55%'
                    : frameShape === 'ripple' ? '40% 60% 70% 30% / 60% 30% 70% 40%'
                    : frameShape === 'blob' ? '65% 35% 50% 50% / 50% 60% 40% 50%'
                    : '50% 50% 35% 65% / 65% 35% 50% 50%'
                }}
              />

              {/* Layer 2: Orbiting Concentric Dashed Ring */}
              <div 
                className="absolute inset-[-8px] border-2 border-dashed border-indigo-400/50 dark:border-cyan-400/40 pointer-events-none transition-all duration-700 animate-[spin_40s_linear_infinite]"
                style={{
                  borderRadius: 
                    frameShape === 'fluid' ? '58% 42% 63% 37% / 43% 57% 43% 57%'
                    : frameShape === 'ripple' ? '38% 62% 68% 32% / 58% 32% 68% 42%'
                    : frameShape === 'blob' ? '63% 37% 52% 48% / 52% 58% 42% 48%'
                    : '52% 48% 37% 63% / 63% 37% 52% 48%'
                }}
              />

              {/* Layer 3: Main 3D Interactive Wavy Image Container */}
              <div 
                ref={brandWrapperRef}
                onMouseMove={handleBrandMouseMove}
                onMouseLeave={handleBrandMouseLeave}
                className={`relative w-full h-full p-[3.5px] bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 shadow-2xl shadow-indigo-500/15 dark:shadow-cyan-950/80 group/brand transition-all duration-700 cursor-pointer ${
                  isWaving ? 'animate-morph-wave' : ''
                }`}
                style={{ 
                  transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)', 
                  willChange: 'transform',
                  borderRadius: 
                    frameShape === 'fluid' ? '60% 40% 65% 35% / 45% 55% 45% 55%'
                    : frameShape === 'ripple' ? '40% 60% 70% 30% / 60% 30% 70% 40%'
                    : frameShape === 'blob' ? '65% 35% 50% 50% / 50% 60% 40% 50%'
                    : '50% 50% 35% 65% / 65% 35% 50% 50%'
                }}
              >
                {/* Inner Clipped Wavy Viewport - Light & Dark Adaptive */}
                <div 
                  className={`relative w-full h-full bg-white/95 dark:bg-slate-950/90 overflow-hidden flex items-center justify-center p-6 transition-all duration-700 backdrop-blur-xl ${
                    isWaving ? 'animate-morph-wave' : ''
                  }`}
                  style={{
                    borderRadius: 
                      frameShape === 'fluid' ? '60% 40% 65% 35% / 45% 55% 45% 55%'
                      : frameShape === 'ripple' ? '40% 60% 70% 30% / 60% 30% 70% 40%'
                      : frameShape === 'blob' ? '65% 35% 50% 50% / 50% 60% 40% 50%'
                      : '50% 50% 35% 65% / 65% 35% 50% 50%'
                  }}
                >
                  {/* Subtle Background Circuit Mesh */}
                  <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] dark:bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:16px_16px] opacity-10 dark:opacity-15 pointer-events-none" />
                  
                  {/* The Official JINCX IO Brand Logo Image */}
                  <img 
                    src={JINCX_BRAND_LOGO}
                    alt="JINCX IO Mascot & Core Brand"
                    className="w-4/5 h-4/5 object-contain scale-100 group-hover/brand:scale-110 transition-transform duration-700 ease-out drop-shadow-[0_8px_24px_rgba(99,102,241,0.25)] dark:drop-shadow-[0_8px_24px_rgba(6,182,212,0.35)]"
                    referrerPolicy="no-referrer"
                  />

                  {/* Organic Ambient Light Sweep Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-indigo-50/40 dark:from-slate-950/70 via-transparent to-cyan-50/20 dark:to-cyan-950/20 pointer-events-none" />

                  {/* Top Floating Badge */}
                  <div className="absolute top-4 inset-x-0 flex justify-center pointer-events-none">
                    <div className="px-3 py-1 rounded-full bg-white/90 dark:bg-slate-950/90 border border-indigo-200 dark:border-cyan-500/40 backdrop-blur-md flex items-center gap-2 shadow-md">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-cyan-400 animate-pulse" />
                      <span className="text-[8.5px] font-mono font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                        JINCX IO • DEV_OS CORE
                      </span>
                    </div>
                  </div>

                  {/* Bottom Floating Quick Link */}
                  <div className="absolute bottom-4 inset-x-0 flex justify-center z-20">
                    <button
                      onClick={() => navContext?.setActivePage('ecosystem')}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900 hover:bg-indigo-600 dark:bg-slate-900/90 dark:hover:bg-indigo-600 text-white border border-indigo-500/40 hover:border-indigo-400 text-[10px] font-mono font-bold uppercase tracking-wider shadow-lg backdrop-blur-md hover:scale-105 transition-all"
                    >
                      <Workflow className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Explore Ecosystem</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating Mascot Badge on Wavy Periphery */}
              <div className="absolute -top-1 -left-2 sm:-left-3 bg-white/95 dark:bg-slate-900/95 border-2 border-indigo-500/40 dark:border-cyan-400/60 px-3 py-2 rounded-2xl shadow-xl z-30 flex items-center gap-2.5 backdrop-blur-md hover:scale-110 transition-transform">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black text-slate-900 dark:text-white tracking-widest leading-none uppercase font-mono">NODE 0x01</span>
                  <span className="text-[7.5px] font-mono text-indigo-600 dark:text-cyan-400 font-bold tracking-tighter uppercase">SYNCHRONIZED</span>
                </div>
              </div>

              {/* Floating Status Badge on Bottom Right */}
              <div className="absolute -bottom-1 -right-2 sm:-right-3 bg-white/95 dark:bg-slate-900/95 border border-indigo-300 dark:border-indigo-500/50 px-3 py-2 rounded-2xl shadow-xl z-30 flex items-center gap-2 backdrop-blur-md">
                <div className="flex flex-col text-left">
                  <div className="text-[8px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest leading-none font-mono">AUTONOMOUS CORE</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[7.5px] font-mono text-slate-600 dark:text-slate-300 font-bold">100% OPERATIONAL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Narrative & Quick Actions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Interactive Architecture Pillars Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {architecturalPillars.map((pillar) => (
                <div 
                  key={pillar.title}
                  className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-500/50 hover:bg-white dark:hover:bg-slate-900/90 transition-all group/card shadow-sm hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover/card:scale-110 group-hover/card:bg-indigo-500/20 transition-all">
                        {pillar.icon}
                      </div>
                      <span className="text-[8px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {pillar.badge}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight mb-1 font-mono">
                      {pillar.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Action Matrix */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  if (onOpenQuoteModal) onOpenQuoteModal();
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/20 flex items-center gap-2 hover:scale-105 transition-all"
              >
                <Zap className="w-4 h-4 text-cyan-300" />
                <span>Request Project Proposal</span>
              </button>

              <button
                onClick={() => navContext?.setActivePage('ecosystem')}
                className="px-5 py-3 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:scale-105 transition-all shadow-sm"
              >
                <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Agent Ecosystem</span>
              </button>

              {onOpenAboutModal && (
                <button
                  onClick={onOpenAboutModal}
                  className="px-5 py-3 rounded-xl bg-indigo-50 dark:bg-cyan-500/10 hover:bg-indigo-100 dark:hover:bg-cyan-500/20 text-indigo-700 dark:text-cyan-300 border border-indigo-200 dark:border-cyan-500/30 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:scale-105 transition-all"
                >
                  <Workflow className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                  <span>Blueprints &amp; Resume</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default JincxBrandShowcase;
