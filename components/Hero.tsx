import React, { useRef, useEffect, useState, useContext } from 'react';
import { 
  GitHubIcon, LinkedInIcon, GoogleDriveIcon, MailIcon, PaymentIcon, 
  UsersIcon, BriefcaseIcon, UserIcon, SparklesIcon, TerminalIcon, 
  LayoutTemplateIcon, BoltIcon 
} from '../constants';
import { User, Sparkles, BookOpen, Layers, Laptop, Smartphone, Bot, Eye, RefreshCw } from 'lucide-react';
import MagneticButton from './ui/MagneticButton';
import { NavigationContext } from '../App';
import { JincxLogo } from './JincxLogo';

interface HeroProps {
  onOpenQuoteModal: () => void;
  onOpenDriveModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenTaskHubModal: () => void;
  onOpenPaymentModal: () => void;
  onOpenCustomerPortalModal: () => void;
  onOpenAboutModal?: () => void;
}

const SentientAction: React.FC<{ 
    onClick?: () => void; 
    href?: string;
    target?: string;
    icon: React.ReactNode; 
    label: string; 
    subLabel: string; 
    color: string;
    size?: 'sm' | 'md';
    isSentient?: boolean;
}> = ({ onClick, href, target, icon, label, subLabel, color, size = 'md', isSentient = false }) => {
    return (
        <MagneticButton
            onClick={onClick}
            href={href}
            target={target}
            rel={target === '_blank' ? "noopener noreferrer" : undefined}
            className={`group/btn relative flex flex-col items-center justify-center rounded-full border border-white/10 transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] ${
                size === 'md' ? 'py-3.5 px-7 min-w-[130px]' : 'py-2.5 px-5 min-w-[100px]'
            } ${color} shadow-lg hover:shadow-xl hover:border-white/25`}
        >
            <div className="relative z-10 flex items-center gap-2.5">
                <div className="p-1 rounded-full bg-white/10 group-hover/btn:scale-105 transition-transform duration-300">
                    {React.cloneElement(icon as React.ReactElement, { className: size === 'md' ? 'w-4 h-4 text-white' : 'w-3.5 h-3.5 text-white' })}
                </div>
                <div className="text-left">
                    <span className={`block font-bold uppercase tracking-wider text-white transition-all ${size === 'md' ? 'text-[11px]' : 'text-[10px]'}`}>{label}</span>
                    <span className="block text-[8px] font-medium text-white/70 uppercase tracking-wide">
                        {subLabel}
                    </span>
                </div>
            </div>
        </MagneticButton>
    );
};

const NeuralStatus: React.FC = () => {
    const [status, setStatus] = useState('');
    const [isPinging, setIsPinging] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const LOCAL_STATUSES = [
        'Cluster microservices synchronized. Low latency edge dispatch active.',
        'Zero-trust edge gateway verified. 99.99% uptime recorded.',
        'eBPF kernel telemetry pipelines streaming nominal.',
        'PostgreSQL connection pool healthy. Sub-millisecond latency.',
        'Distributed agent mesh nominal. Sovereign hypervisor active.'
    ];

    const pingCore = async () => {
        setIsPinging(true);
        setTimeout(() => {
            const nextStatus = LOCAL_STATUSES[Math.floor(Math.random() * LOCAL_STATUSES.length)];
            setStatus(nextStatus);
            setIsPinging(false);
        }, 300);
    };

    return (
        <div className="mt-6 max-w-sm mx-auto lg:mx-0">
            {/* Minimalist 1-line capsule with expandable telemetry */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-mono backdrop-blur-xs">
                <span className={`w-1.5 h-1.5 rounded-full ${isPinging ? 'bg-amber-400 animate-ping' : 'bg-emerald-500'}`} />
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                    Cloud Mesh: <span className="text-emerald-600 dark:text-emerald-400 font-bold">Nominal</span>
                </span>
                <span className="text-slate-400">·</span>
                <button
                    onClick={() => {
                        setIsExpanded(!isExpanded);
                        if (!status) pingCore();
                    }}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold uppercase text-[9px]"
                >
                    {isExpanded ? 'Hide' : 'Check Status'}
                </button>
            </div>

            {isExpanded && (
                <div className="mt-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-indigo-500/20 text-[10px] font-mono text-slate-600 dark:text-slate-300 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between mb-1 text-[9px] text-slate-400">
                        <span>WORKSPACE TELEMETRY</span>
                        <button
                            onClick={pingCore}
                            disabled={isPinging}
                            className="text-indigo-500 hover:text-indigo-400 uppercase font-bold"
                        >
                            {isPinging ? 'Pinging...' : '[Recheck]'}
                        </button>
                    </div>
                    <p className="leading-tight">
                        {isPinging ? 'Querying latency matrix...' : (status || 'All cloud microservices, edge nodes, and Firestore nominal.')}
                    </p>
                </div>
            )}
        </div>
    );
};

const Hero: React.FC<HeroProps> = ({ 
  onOpenQuoteModal, 
  onOpenDriveModal, 
  onOpenSubscriptionModal, 
  onOpenTaskHubModal, 
  onOpenPaymentModal, 
  onOpenCustomerPortalModal,
  onOpenAboutModal
}) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const profileWrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navContext = useContext(NavigationContext);
  
  const [typedText, setTypedText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [frameShape, setFrameShape] = useState<'fluid' | 'ripple' | 'blob' | 'lotus'>('fluid');
  const [isWaving, setIsWaving] = useState(true);

  const heroImage = "/hero_anthony_new.jpg";

  const textArray = [
    "Anthony Pate II",
    "IT Operations Specialist",
    "Full Stack Web Architect",
    "Cybersecurity & Cloud Engineer"
  ];

  useEffect(() => {
    const handleTyping = () => {
      const currentIndex = textIndex % textArray.length;
      const fullText = textArray[currentIndex];

      const updatedText = isDeleting
        ? fullText.substring(0, typedText.length - 1)
        : fullText.substring(0, typedText.length + 1);

      setTypedText(updatedText);

      if (!isDeleting && updatedText === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && updatedText === '') {
        setIsDeleting(false);
        setTextIndex(currentIndex + 1);
      }
    };
    
    const typingSpeed = isDeleting ? 75 : 150;
    const timer = setTimeout(handleTyping, typingSpeed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, textIndex]);

  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const setup = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.scale(dpr, dpr);
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;

      const fontSize = 14;
      const columns = Math.floor(parent.clientWidth / fontSize);
      const drops: number[] = [];
      const isDarkMode = document.documentElement.classList.contains('dark');
      const rainColor = isDarkMode ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.12)';
      const clearColor = isDarkMode ? 'rgba(2, 6, 23, 0.08)' : 'rgba(248, 250, 252, 0.12)';

      for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * -100;
      }

      const characters = '01JINCXIO</>{}[]=+*#~_';

      const draw = () => {
        ctx.fillStyle = clearColor;
        ctx.fillRect(0, 0, parent.clientWidth, parent.clientHeight);

        ctx.fillStyle = rainColor;
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
          const text = characters.charAt(Math.floor(Math.random() * characters.length));
          ctx.fillText(text, i * fontSize, drops[i] * fontSize);

          if (drops[i] * fontSize > parent.clientHeight && Math.random() > 0.985) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      };

      const animate = () => {
        draw();
        animationFrameId = window.requestAnimationFrame(animate);
      };
      animate();
    };

    setup();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleProfileMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (profileWrapperRef.current) {
      const { offsetWidth: width, offsetHeight: height } = profileWrapperRef.current;
      const rect = profileWrapperRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const rotateY = ((x / width) - 0.5) * 20;
      const rotateX = -1 * (((y / height) - 0.5) * 20);

      profileWrapperRef.current.style.transition = 'transform 0.1s ease-out';
      profileWrapperRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    }
  };
  
  const handleProfileMouseLeave = () => {
    if (profileWrapperRef.current) {
      profileWrapperRef.current.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
      profileWrapperRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    setActiveHotspot(null);
  };

  return (
    <section 
      ref={heroRef}
      className="relative overflow-hidden group/hero"
    >
      <div className="absolute inset-0 hero-gradient z-[-2]"></div>
      <canvas ref={canvasRef} id="digital-rain"></canvas>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-24 z-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Headlines & Action Buttons */}
          <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full max-w-full">
                <TerminalIcon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="text-[9px] sm:text-[9.5px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-indigo-600 dark:text-indigo-400">
                  Full Stack Engineer &amp; IT Specialist • Available For Hire
                </span>
            </div>
            
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black mb-4 tracking-tight min-h-[3.5rem] sm:min-h-[5.5rem] md:min-h-[6.5rem]">
              <span className="glitch bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400" data-glitch={typedText}>
                {typedText}
              </span>
              <span className="animate-pulse-slow text-indigo-500">_</span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-300 mb-4 sm:mb-6 font-medium">
              IT Operations Specialist &amp; Full Stack / Cybersecurity Architect
            </p>
            
            <p className="max-w-xl mx-auto lg:mx-0 text-sm md:text-base text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
              Atlanta-based engineer crafting enterprise-grade cloud systems, secure microservices, responsive web applications, and autonomous AI workspaces.
            </p>
            
            <NeuralStatus />

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3.5 mt-10">
               {/* About Modal Direct Trigger */}
               {onOpenAboutModal && (
                 <SentientAction 
                      onClick={onOpenAboutModal} 
                      icon={<BookOpen />} 
                      label="About & Resume" 
                      subLabel="Career_Profile" 
                      color="bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800"
                      isSentient={true}
                  />
               )}

               <SentientAction 
                    onClick={() => {
                      if (navContext?.openStandaloneApp) {
                        navContext.openStandaloneApp('pricing');
                      } else {
                        onOpenQuoteModal();
                      }
                    }} 
                    icon={<BoltIcon />} 
                    label="Get In Touch" 
                    subLabel="Start_Project" 
                    color="bg-gradient-to-br from-purple-600 to-indigo-700"
                />

               <SentientAction 
                    onClick={onOpenQuoteModal} 
                    icon={<SparklesIcon />} 
                    label="Quick Quote" 
                    subLabel="From_$300" 
                    color="bg-gradient-to-br from-emerald-600 to-teal-700"
                />

               <SentientAction 
                    onClick={() => navContext?.setActivePage('ecosystem')} 
                    icon={<LayoutTemplateIcon />} 
                    label="Explore Projects" 
                    subLabel="Showcase" 
                    color="bg-slate-800 dark:bg-slate-800/90"
                />
            </div>

            {/* Secondary Services Buttons */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 mt-4">
                <SentientAction 
                    onClick={onOpenPaymentModal} 
                    icon={<PaymentIcon />} 
                    label="Payment" 
                    subLabel="Invoicing" 
                    color="bg-gradient-to-br from-orange-500 to-yellow-600"
                    size="sm"
                />
                <SentientAction 
                    onClick={onOpenSubscriptionModal} 
                    icon={<UsersIcon />} 
                    label="Subscribe" 
                    subLabel="Updates" 
                    color="bg-gradient-to-br from-red-500 to-purple-700"
                    size="sm"
                />
                <SentientAction 
                    onClick={onOpenTaskHubModal} 
                    icon={<BriefcaseIcon />} 
                    label="Task Hub" 
                    subLabel="Projects" 
                    color="bg-gradient-to-br from-emerald-600 to-teal-800"
                    size="sm"
                />
                <SentientAction 
                    onClick={onOpenCustomerPortalModal} 
                    icon={<UserIcon />} 
                    label="Portal" 
                    subLabel="Client_Access" 
                    color="bg-gradient-to-br from-slate-700 to-slate-900"
                    size="sm"
                />
            </div>

            {/* External Uplinks */}
            <div className="mt-8 pt-5 pb-5 px-4 sm:px-6 bg-slate-50/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl backdrop-blur-sm w-full sm:w-auto max-w-full sm:max-w-fit mx-auto lg:mx-0">
                <div className="flex items-center gap-2 mb-3 justify-center lg:justify-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Verified_Uplinks</span>
                </div>
                <div className="flex flex-wrap justify-center lg:justify-start items-center gap-2.5 sm:gap-3">
                    <SentientAction
                        href="https://github.com/Anthp8ii"
                        target="_blank"
                        icon={<GitHubIcon />}
                        label="GitHub"
                        subLabel="Source_Code"
                        color="bg-gradient-to-br from-slate-800 to-black"
                        size="sm"
                    />
                    <SentientAction
                        href="https://www.linkedin.com/in/anthpateii/"
                        target="_blank"
                        icon={<LinkedInIcon />}
                        label="LinkedIn"
                        subLabel="Connect_Node"
                        color="bg-gradient-to-br from-blue-700 to-blue-900"
                        size="sm"
                    />
                    <SentientAction
                        href="https://share.google/HoHQPqqHwBiT8kVEE"
                        target="_blank"
                        icon={<BriefcaseIcon />}
                        label="Google Business"
                        subLabel="Reviews_&_Info"
                        color="bg-gradient-to-br from-emerald-600 to-teal-800"
                        size="sm"
                    />
                    {onOpenAboutModal && (
                      <button
                        onClick={onOpenAboutModal}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all"
                      >
                        <User className="w-3 h-3" />
                        <span>View Bio &amp; Resume</span>
                      </button>
                    )}
                </div>
            </div>
          </div>

          {/* Right Column: Holographic Interactive Round & Wavy Hero Frame */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-md flex flex-col items-center">
                
                {/* Wavy Shape Preset Selector Pill */}
                <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 mb-4 bg-slate-900/90 backdrop-blur-md border border-indigo-500/30 p-1.5 rounded-2xl sm:rounded-full shadow-xl z-30 relative max-w-full">
                  <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase pl-2 pr-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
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
                      className={`px-2 sm:px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider transition-all ${
                        frameShape === shape.id
                          ? 'bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-cyan-500/25 scale-105'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                      }`}
                    >
                      {shape.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setIsWaving(!isWaving)}
                    title={isWaving ? "Pause morphing wave motion" : "Play morphing wave motion"}
                    className={`p-1 rounded-full transition-all text-[9px] font-mono ${
                      isWaving ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <RefreshCw className={`w-3 h-3 ${isWaving ? 'animate-spin-slow' : ''}`} />
                  </button>
                </div>

                {/* Outer Rotating & Morphing Wavy Glow Auras */}
                <div className="relative w-full aspect-square max-w-[260px] sm:max-w-[360px] lg:max-w-[420px] flex items-center justify-center p-3">
                  
                  {/* Layer 1: Large Glowing Morphing Wave Aura */}
                  <div 
                    className={`absolute inset-[-12px] bg-gradient-to-br from-cyan-500/30 via-indigo-600/30 to-purple-600/30 blur-xl pointer-events-none transition-all duration-700 ${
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

                  {/* Layer 2: Orbiting Concentric Wavy Ring */}
                  <div 
                    className={`absolute inset-[-8px] border-2 border-dashed border-cyan-400/40 pointer-events-none transition-all duration-700 animate-[spin_40s_linear_infinite]`}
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
                      ref={profileWrapperRef}
                      onMouseMove={handleProfileMouseMove}
                      onMouseLeave={handleProfileMouseLeave}
                      className={`relative w-full h-full p-[3.5px] bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 shadow-2xl shadow-indigo-950/80 group/profile transition-all duration-700 cursor-pointer ${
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
                      {/* Inner Clipped Wavy Viewport */}
                      <div 
                        className={`relative w-full h-full bg-slate-950 overflow-hidden transition-all duration-700 ${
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
                          {/* The Real Hero Image */}
                          <img 
                              src={heroImage}
                              alt="Anthony Pate II - IT Operations Specialist & Full Stack Engineer"
                              className="w-full h-full object-cover object-top scale-105 group-hover/profile:scale-110 transition-transform duration-700 ease-out"
                              referrerPolicy="no-referrer"
                          />

                          {/* Organic Ambient Light Sweep Overlays */}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-cyan-950/20 opacity-60 pointer-events-none" />
                          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/30 via-transparent to-purple-900/20 pointer-events-none" />

                          {/* Top Floating Mini Header */}
                          <div className="absolute top-4 inset-x-0 flex justify-center pointer-events-none">
                            <div className="px-3 py-1 rounded-full bg-slate-950/85 border border-cyan-500/40 backdrop-blur-md flex items-center gap-2 shadow-lg">
                              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              <span className="text-[9px] font-mono font-bold text-white uppercase tracking-wider">
                                ANTHONY PATE II • 2026
                              </span>
                            </div>
                          </div>

                          {/* Bottom Floating Quick Link */}
                          <div className="absolute bottom-4 inset-x-0 flex justify-center z-20">
                            {onOpenAboutModal && (
                              <button
                                onClick={onOpenAboutModal}
                                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900/90 hover:bg-indigo-600 text-white border border-indigo-500/40 hover:border-indigo-400 text-[10px] font-mono font-bold uppercase tracking-wider shadow-xl shadow-black/60 backdrop-blur-md hover:scale-105 transition-all"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Bio &amp; Resume</span>
                              </button>
                            )}
                          </div>
                      </div>
                  </div>

                  {/* Floating Mascot Badge on Wavy Periphery */}
                  <div className="absolute -top-1 -left-1 sm:-left-3 bg-slate-900/95 border-2 border-cyan-400/60 p-2.5 rounded-2xl shadow-2xl z-30 flex items-center gap-2.5 backdrop-blur-md hover:scale-110 transition-transform">
                      <JincxLogo size={26} />
                      <div className="flex flex-col text-left">
                          <span className="text-[10px] font-black text-white tracking-widest leading-none uppercase">JINCX.IO</span>
                          <span className="text-[8px] font-mono text-cyan-400 font-bold tracking-tighter uppercase">OS CORE</span>
                      </div>
                  </div>

                  {/* Floating Location & Sync Badge */}
                  <div className="absolute -bottom-1 -right-1 sm:-right-3 bg-slate-900/95 border border-indigo-500/50 px-3 py-2 rounded-2xl shadow-2xl z-30 flex items-center gap-2.5 backdrop-blur-md">
                      <div className="flex flex-col text-left">
                          <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest leading-none">ATLANTA, GA</div>
                          <div className="flex items-center gap-1.5 mt-1">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                              <span className="text-[8px] font-mono text-slate-300 font-bold">ONLINE &amp; ACTIVE</span>
                          </div>
                      </div>
                  </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
