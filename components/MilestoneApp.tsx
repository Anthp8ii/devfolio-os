
import React, { useState, useEffect, useContext } from 'react';
import { 
    CloseIcon, LightbulbIcon, CpuChipIcon, GlobeIcon, TrendingUpIcon, 
    CheckCircleIcon, PlayIcon, PauseIcon, ShieldCheckIcon, LockIcon, 
    UsersIcon, BoltIcon, SearchIcon, ServerIcon, LayoutTemplateIcon,
    HomeIcon, LearningCenterIcon, DeveloperToolkitIcon, BookOpenIcon,
    LiveArchitectIcon, TerminalQuestIcon, VirtualOSHubIcon, TrashIcon, UserIcon,
    PaymentIcon, StripeIcon
} from '../constants';
import { AuthContext } from '../App';

const PHASES = [
    {
        id: 1,
        title: 'Discovery & Strategy',
        subtitle: '"The Intelligence"',
        system_code: 'SYS_INTEL_v1.0',
        icon: <LightbulbIcon className="w-12 h-12 text-yellow-600 dark:text-yellow-400" />,
        description: "We map your 'Digital Intelligence.' We don't just ask who you are; we identify the gaps in your market and define a brand voice that resonates across the entire ecosystem.",
        details: ['Landscape Survey', 'Brand Voice Definition', 'USP Establishment', 'Competitor Analysis'],
        deliverables: ['Brand Strategy PDF', 'Competitor Matrix', 'Project Roadmap', 'User Personas'],
        payment: {
            percent: 30,
            label: "Initiation Deposit",
            desc: "Secures the development slot and funds initial research & strategy resources.",
            trigger: "Contract Signing",
            protection: "100% Refundable within 7 days if strategy alignment fails."
        },
        marketing: {
            title: "Audit & Strategy Vectoring",
            description: "Deep-dive analysis of market position. We define high-yield channels and craft the AI-enhanced narrative to ensure product-market fit before development begins.",
            icon: <SearchIcon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
        },
        color: 'yellow',
        text_color: 'text-yellow-700 dark:text-yellow-400',
        bg_color: 'bg-yellow-500',
        border_color: 'border-yellow-500/50'
    },
    {
        id: 2,
        title: 'Digital Foundation',
        subtitle: 'Visual & Technical Setup',
        system_code: 'CORE_BUILD_v2.0',
        icon: <CpuChipIcon className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />,
        description: "We develop your core infrastructure—high-quality web assets and integrated AI frameworks—ensuring your tech stack is 'AI-ready' from day one.",
        details: ['Visual Identity Creation', 'AI Chat Integration', 'Asset Development', 'Framework Setup'],
        deliverables: ['High-Fidelity Mockups', 'Interactive Prototype', 'Dev Environment', 'Core Assets'],
        payment: {
            percent: 30,
            label: "Design Approval",
            desc: "Due upon approval of visual direction, prior to heavy code implementation.",
            trigger: "Visual Mockup Sign-off",
            protection: "Development halts until visuals are approved. You don't pay for code you haven't seen designed."
        },
        marketing: {
            title: "Technical Signal Infrastructure",
            description: "Embedding conversion pixels, advanced schema markup, and analytics foundations. The architecture is deployed 'marketing-ready' to track every interaction.",
            icon: <LayoutTemplateIcon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
        },
        color: 'indigo',
        text_color: 'text-indigo-700 dark:text-indigo-400',
        bg_color: 'bg-indigo-500',
        border_color: 'border-indigo-500/50'
    },
    {
        id: 3,
        title: 'Content & Visibility',
        subtitle: '"The Public View"',
        system_code: 'NET_BROADCAST_v3.0',
        icon: <GlobeIcon className="w-12 h-12 text-pink-600 dark:text-pink-400" />,
        description: "We launch using an omnichannel approach. Most importantly, we optimize your content for AI Answer Engines (like Perplexity and Gemini) so your brand is the first one cited.",
        details: ['Omnichannel Execution', 'UGC & Authenticity', 'AI Answer Optimization', 'Public Engagement'],
        deliverables: ['Live Website/App', 'SEO/Meta Setup', 'Social Content Pack', 'Analytics Integration'],
        payment: {
            percent: 30,
            label: "Pre-Launch Check",
            desc: "Due prior to public deployment to production servers and domain propagation.",
            trigger: "Staging Server Demo",
            protection: "Final payment is held until the site is live and functional on the staging environment."
        },
        marketing: {
            title: "Campaign Activation",
            description: "Deploying assets across social, search, and neural networks. We execute the content strategy for maximum visibility immediately upon launch.",
            icon: <BoltIcon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
        },
        color: 'pink',
        text_color: 'text-pink-700 dark:text-pink-400',
        bg_color: 'bg-pink-500',
        border_color: 'border-pink-500/50'
    },
    {
        id: 4,
        title: 'Optimization & Scaling',
        subtitle: 'Continuous Improvement',
        system_code: 'SYS_SCALE_v4.0',
        icon: <TrendingUpIcon className="w-12 h-12 text-green-600 dark:text-green-400" />,
        description: "We turn data into a competitive advantage. With real-time dashboards, we don't guess your next move; we let the ecosystem’s performance data dictate your growth.",
        details: ['Real-time Analytics', 'Data-Driven Adjustments', 'Performance Reporting', 'Measurable Growth'],
        deliverables: ['Performance Report', 'Handover Documentation', 'Source Code', 'Training Session'],
        payment: {
            percent: 10,
            label: "Final Handover",
            desc: "Balance due upon final sign-off. Transition to monthly Optimization Retainer.",
            trigger: "Source Code Transfer",
            protection: "30-Day 'Bug-Free' Logic Warranty begins immediately upon transfer."
        },
        marketing: {
            title: "Live Algorithmic Optimization",
            description: "Real-time adjustments to maximize conversion efficiency. We use data telemetry to refine the user journey and scale what works.",
            icon: <TrendingUpIcon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
        },
        color: 'green',
        text_color: 'text-green-700 dark:text-green-400',
        bg_color: 'bg-green-500',
        border_color: 'border-green-500/50'
    }
];

const SLIDE_DURATION = 8000; // 8 seconds

const SentientNavButton: React.FC<{ 
    onClick: () => void; 
    icon: React.ReactNode; 
    label: string; 
    subLabel: string; 
    color: string;
}> = ({ onClick, icon, label, subLabel, color }) => (
    <button
        onClick={onClick}
        className={`group relative flex items-center gap-4 p-4 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${color}`}
    >
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-[radial-gradient(circle_at_center,white_0%,transparent_100%)]"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-white/5 to-black/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        
        <div className="relative z-10 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
        
        <div className="relative z-10 text-left">
            <span className="block text-[10px] font-black text-white uppercase tracking-widest group-hover:text-amber-300 transition-colors">
                {label}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
                <div className="w-1 h-1 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-[7px] font-mono text-white/60 uppercase tracking-wider">
                    {subLabel}
                </span>
            </div>
        </div>
    </button>
);

const SecurityModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const { signOut, user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('status');

    if (!isOpen) return null;

    const handlePurge = () => {
        if(confirm("WARNING: This will obliterate all local cache vectors and reset system state. Proceed?")) {
            localStorage.clear();
            window.location.reload();
        }
    };

    const handleResetIdentity = () => {
        if(confirm("WARNING: Disconnecting neural link. Your session data will be terminated.")) {
            signOut();
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" onClick={onClose}>
            <div className="bg-slate-900 border border-red-500/30 rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.2)]" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="p-6 border-b border-red-500/20 bg-red-900/10 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <ShieldCheckIcon className="w-6 h-6 text-red-500" />
                        <h3 className="text-xl font-black text-white uppercase tracking-widest">Security Protocols</h3>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex flex-col md:flex-row md:h-[400px]">
                    {/* Sidebar */}
                    <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-white/5 bg-black/20 p-4 space-y-2 flex md:flex-col gap-2 overflow-x-auto">
                        <button onClick={() => setActiveTab('status')} className={`w-full text-left p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'status' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-slate-500 hover:bg-white/5'}`}>
                            System Status
                        </button>
                        <button onClick={() => setActiveTab('data')} className={`w-full text-left p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'data' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-slate-500 hover:bg-white/5'}`}>
                            Data Usage
                        </button>
                        <button onClick={() => setActiveTab('controls')} className={`w-full text-left p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'controls' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'text-slate-500 hover:bg-white/5'}`}>
                            Admin Controls
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-8 overflow-y-auto">
                        {activeTab === 'status' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                                    <h4 className="text-green-400 font-bold mb-2 flex items-center gap-2 text-sm"><LockIcon className="w-4 h-4"/> Connection Secure</h4>
                                    <p className="text-xs text-green-300/70">End-to-end encryption active. No anomalies detected in current session stream.</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-widest">
                                        <span>Firewall Integrity</span>
                                        <span>100%</span>
                                    </div>
                                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full w-full bg-green-500"></div>
                                    </div>
                                </div>
                                 <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-widest">
                                        <span>Neural Uplink</span>
                                        <span className="text-indigo-400">STABLE</span>
                                    </div>
                                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full w-full bg-indigo-500 animate-pulse"></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'data' && (
                            <div className="space-y-4 animate-fade-in">
                                <h4 className="text-sm font-bold text-white uppercase tracking-wide">Data Telemetry</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    We utilize local storage heuristics to maintain your session state (Persona, Theme, Navigation History).
                                </p>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    External signals (Google Auth, Gemini AI) are processed via secure ephemeral tokens. We do not persist sensitive biometrics or raw audio streams.
                                </p>
                                <div className="p-3 bg-slate-800 rounded-lg border border-white/5 mt-4">
                                    <code className="text-[10px] text-indigo-400 font-mono block">
                                        LocalStorage: {Object.keys(localStorage).length} Keys Found<br/>
                                        SessionStorage: Clean
                                    </code>
                                </div>
                            </div>
                        )}

                        {activeTab === 'controls' && (
                            <div className="space-y-4 animate-fade-in">
                                <button onClick={handlePurge} className="w-full p-4 bg-red-900/20 hover:bg-red-900/40 border border-red-500/30 rounded-xl group transition-all text-left">
                                    <h5 className="text-red-400 font-bold flex items-center gap-2 mb-1 text-sm"><TrashIcon className="w-4 h-4" /> Purge Local Cache</h5>
                                    <p className="text-[10px] text-red-300/60">Obliterate all local data and reload the matrix.</p>
                                </button>
                                
                                {user ? (
                                    <button onClick={handleResetIdentity} className="w-full p-4 bg-orange-900/20 hover:bg-orange-900/40 border border-orange-500/30 rounded-xl group transition-all text-left">
                                        <h5 className="text-orange-400 font-bold flex items-center gap-2 mb-1 text-sm"><UserIcon className="w-4 h-4" /> Reset Identity</h5>
                                        <p className="text-[10px] text-orange-300/60">Disconnect current user session and return to guest mode.</p>
                                    </button>
                                ) : (
                                    <div className="p-4 bg-slate-800 border border-slate-700 rounded-xl">
                                        <h5 className="text-slate-400 font-bold text-sm mb-1">Identity: GUEST</h5>
                                        <p className="text-[10px] text-slate-500">No active identity session to reset.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

interface MilestoneAppProps {
    onExit: () => void;
    onNavigate: (page: string) => void;
    onOpenSubscriptionModal: () => void;
    onOpenPaymentModal: () => void;
    onOpenCustomerPortalModal: () => void;
}

const MilestoneApp: React.FC<MilestoneAppProps> = ({ 
    onExit, 
    onNavigate,
    onOpenSubscriptionModal, 
    onOpenPaymentModal, 
    onOpenCustomerPortalModal 
}) => {
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
    const [animationKey, setAnimationKey] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [terminalText, setTerminalText] = useState('');
    const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);

    const currentPhase = PHASES[currentPhaseIndex];

    useEffect(() => {
        let i = 0;
        const txt = `> ACCESSING ${currentPhase.system_code}... LOAD COMPLETE.`;
        setTerminalText('');
        
        const typeWriter = setInterval(() => {
            if (i < txt.length) {
                setTerminalText(prev => prev + txt.charAt(i));
                i++;
            } else {
                clearInterval(typeWriter);
            }
        }, 30);

        return () => clearInterval(typeWriter);
    }, [currentPhaseIndex]);

    const handleAnimationEnd = () => {
        if (isPlaying) {
            setCurrentPhaseIndex(prev => (prev + 1) % PHASES.length);
            setAnimationKey(key => key + 1);
        }
    };

    const handlePhaseSelect = (index: number) => {
        if (index === currentPhaseIndex) {
            setIsPlaying(prev => !prev);
            return;
        }
        setIsPlaying(false);
        setCurrentPhaseIndex(index);
        setAnimationKey(key => key + 1);
    };

    const togglePlayPause = () => {
        setIsPlaying(prev => !prev);
    };

    return (
        <div className="relative flex flex-col h-full w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden font-sans transition-colors duration-500">
            {/* Sentient Background */}
            <div className="absolute inset-0 pointer-events-none opacity-5 dark:opacity-20">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,0,0,0.06),rgba(0,0,0,0.02),rgba(0,0,0,0.06))] dark:bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_2px,3px_100%]"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1)_0%,transparent_50%)]"></div>
            </div>

            <style>
                {`
                @keyframes progress-fill {
                  from { width: 0%; }
                  to { width: 100%; }
                }
                .progress-bar-inner {
                  animation: progress-fill ${SLIDE_DURATION}ms linear forwards;
                }
                .progress-bar-inner.is-paused {
                    animation-play-state: paused;
                }
                @keyframes scan-amber {
                    0% { transform: translateY(-100%); }
                    100% { transform: translateY(500%); }
                }
                `}
            </style>
            
            <button onClick={onExit} className="absolute top-6 right-6 z-30 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-slate-300 dark:hover:border-white/20">
                <CloseIcon className="w-6 h-6" />
            </button>

            <header className="flex-shrink-0 pt-8 pb-4 px-6 relative z-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                    <CpuChipIcon className="w-3 h-3 text-indigo-600 dark:text-indigo-500 animate-pulse" />
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Delivery_Process_Matrix</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-white dark:via-slate-200 dark:to-slate-500">
                    Project <span className="text-indigo-600 dark:text-indigo-500">Trajectory</span>
                </h2>
                
                {/* Navigation Nodes */}
                <div className="flex justify-center gap-2 md:gap-4 py-6 mt-4 max-w-4xl mx-auto w-full px-4 overflow-x-auto hide-scrollbar">
                    {PHASES.map((phase, index) => (
                        <button
                            key={phase.id}
                            onClick={() => handlePhaseSelect(index)}
                            className={`relative flex-1 min-w-[120px] group p-3 rounded-xl border transition-all duration-300 ${
                                index === currentPhaseIndex 
                                    ? `bg-white dark:bg-slate-900 ${phase.border_color} shadow-lg dark:shadow-[0_0_20px_rgba(0,0,0,0.5)]` 
                                    : 'bg-slate-100 dark:bg-slate-900/50 border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 hover:bg-slate-200 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <div className="flex flex-col items-start gap-1">
                                <span className={`text-[9px] font-black uppercase tracking-widest ${index === currentPhaseIndex ? phase.text_color : 'text-slate-500'}`}>
                                    0{phase.id}: {phase.title.split(' ')[0]}
                                </span>
                                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1 overflow-hidden">
                                    {index < currentPhaseIndex && <div className={`h-full w-full ${phase.bg_color}`}></div>}
                                    {index === currentPhaseIndex &&
                                        <div
                                            key={animationKey}
                                            onAnimationEnd={handleAnimationEnd}
                                            className={`h-full ${phase.bg_color} progress-bar-inner ${!isPlaying ? 'is-paused' : ''}`}
                                        ></div>
                                    }
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </header>

            <main key={currentPhaseIndex} className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 overflow-y-auto relative z-10 animate-fade-in custom-scrollbar">
                <div className="w-full max-w-5xl space-y-20 pb-20">
                    
                    {/* SECTION 1: Future-Proofing (The Context) */}
                    <div className="py-8">
                        <div className="text-center mb-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full mb-4">
                                <GlobeIcon className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">Ecosystem_Philosophy</span>
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Future-Proofing Your Brand</h3>
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="p-8 rounded-[2.5rem] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <h4 className="text-lg font-black text-red-500 uppercase tracking-widest mb-4">The Challenge</h4>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-medium">
                                    In today’s market, a standalone website isn't enough. Information is fragmented, and customers are increasingly asking AI—not just Google—for recommendations. If your brand’s data isn't unified, you're invisible to the next generation of consumers.
                                </p>
                            </div>
                            <div className="p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-50"></div>
                                <div className="relative z-10">
                                    <h4 className="text-lg font-black text-white uppercase tracking-widest mb-4">Our Solution</h4>
                                    <p className="text-indigo-100 text-sm leading-relaxed font-medium">
                                        We don't just build apps; we build <span className="font-bold text-white">ecosystems</span>. Our 4-phase delivery process transforms your business into a digital powerhouse where every platform—from your CRM to your public content—works in perfect harmony.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: Project Trajectory (The Process) */}
                    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-[3rem] p-8 md:p-10 shadow-2xl relative overflow-hidden group transition-colors duration-500">
                        {/* Inner Glow */}
                        <div className={`absolute -inset-[1px] bg-gradient-to-r from-transparent via-${currentPhase.color}-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 blur-xl pointer-events-none`}></div>
                        
                        <div className="flex flex-col md:flex-row items-start gap-10 md:gap-16 relative z-10">
                            {/* Icon Visualization */}
                            <div className="relative flex-shrink-0 self-center md:self-start">
                                <div className={`absolute inset-0 bg-${currentPhase.color}-500/20 blur-[60px] rounded-full animate-pulse`}></div>
                                <div className={`relative w-32 h-32 md:w-40 md:h-40 rounded-[2rem] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center shadow-2xl ring-1 ring-${currentPhase.color}-500/30`}>
                                    {currentPhase.icon}
                                    <div className="absolute inset-0 bg-gradient-to-tr from-white/40 dark:from-white/5 to-transparent rounded-[2rem] pointer-events-none"></div>
                                </div>
                                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-full border border-slate-200 dark:border-white/10 whitespace-nowrap shadow-lg">
                                    <span className={`text-[9px] font-mono font-bold ${currentPhase.text_color}`}>{currentPhase.system_code}</span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 w-full text-center md:text-left">
                                <div className="mb-6">
                                    <h3 className={`text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none mb-2 ${currentPhase.text_color}`}>
                                        {currentPhase.title}
                                    </h3>
                                    <p className="text-sm font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest">{currentPhase.subtitle}</p>
                                </div>
                                
                                <p className="text-base md:text-lg text-slate-700 dark:text-slate-300 font-medium leading-relaxed mb-8 max-w-2xl mx-auto md:mx-0">
                                    {currentPhase.description}
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-200 dark:border-white/10 pb-1 mb-2">Key Activities</h4>
                                        {currentPhase.details.map((detail, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <CheckCircleIcon className={`w-4 h-4 ${currentPhase.text_color} opacity-70`} />
                                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">{detail}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-200 dark:border-white/10 pb-1 mb-2">Tangible Deliverables</h4>
                                        {currentPhase.deliverables.map((del, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full bg-${currentPhase.color}-500`}></div>
                                                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{del}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Integrated Digital Marketing Process */}
                                <div className="mt-8 p-6 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-2xl relative overflow-hidden text-left">
                                    <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
                                        <TrendingUpIcon className="w-16 h-16 text-cyan-500" />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
                                                {currentPhase.marketing.icon}
                                            </div>
                                            <h4 className="text-sm font-black uppercase tracking-wide text-cyan-800 dark:text-cyan-400">Digital Marketing Interlock</h4>
                                        </div>
                                        <h5 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{currentPhase.marketing.title}</h5>
                                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                            {currentPhase.marketing.description}
                                        </p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: Pricing & Packages (The Investment) */}
                    <div>
                        <h3 className="text-3xl font-black text-center text-slate-900 dark:text-white uppercase tracking-tighter mb-12">Investment Models</h3>
                        
                        {/* Essential Starter Special */}
                        <div className="relative group/starter overflow-hidden rounded-[2.5rem] bg-slate-950 border border-amber-500/30 hover:border-amber-500/60 transition-all duration-500 p-8 md:p-12 shadow-2xl mb-12">
                            {/* Scanning Laser Effect */}
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-amber-500 shadow-[0_0_15px_#f59e0b] animate-[scan-amber_4s_linear_infinite] opacity-50"></div>
                            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#f59e0b05_3px)] pointer-events-none"></div>
                            
                            {/* Background Ambience */}
                            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-amber-600/10 blur-[100px] rounded-full pointer-events-none group-hover/starter:bg-amber-600/20 transition-colors"></div>
                            
                            <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-start">
                                <div className="lg:w-2/5 space-y-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full animate-pulse">
                                        <BoltIcon className="w-3 h-3 text-amber-500" />
                                        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-amber-500">System_Override_Active</span>
                                    </div>
                                    
                                    <div>
                                        <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter leading-none mb-2">
                                            Essential Starter <span className="text-amber-500">Special</span>
                                        </h3>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-2xl font-mono font-bold text-white">$250.00</span>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">One-Time Investment</span>
                                        </div>
                                    </div>

                                    <p className="text-slate-400 text-sm font-medium leading-relaxed font-mono text-justify border-l-2 border-amber-500/30 pl-4">
                                        &gt;&gt; INITIATING SUB-BASIC PROTOCOL. <br/>
                                        This package prioritizes deployment speed and core brand visibility. Essential "Digital Foundation" assets are generated for immediate market entry.
                                    </p>
                                </div>

                                <div className="lg:w-3/5 grid gap-4">
                                    {[
                                        {
                                            title: "Single-Page Professional Landing Page",
                                            desc: "High-impact, mobile-responsive layout designed for conversions."
                                        },
                                        {
                                            title: "Template-Based Design",
                                            desc: "Branded with company logo and color palette for immediate recognition."
                                        },
                                        {
                                            title: "Core Integrations",
                                            desc: "Functional contact form + Social media direct links."
                                        },
                                        {
                                            title: "Basic SEO Setup",
                                            desc: "Initial page title & description optimization for discoverability."
                                        },
                                        {
                                            title: "30-Day Launch Support",
                                            desc: "Dedicated assistance for seamless transition into digital space."
                                        }
                                    ].map((item, idx) => (
                                        <div key={idx} className="flex gap-4 group/item items-start p-3 hover:bg-white/5 rounded-xl transition-colors border border-transparent hover:border-amber-500/20">
                                            <div className="mt-1 flex-shrink-0 text-[10px] font-mono text-amber-500 opacity-70 group-hover/item:opacity-100">
                                                [EXEC_0{idx+1}]
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-200 group-hover/item:text-amber-400 transition-colors uppercase tracking-tight">{item.title}</h4>
                                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Design Package Comparison */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 overflow-hidden relative mb-12">
                            <div className="text-center mb-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Commercial_Matrix</span>
                                </div>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Design Package Comparison</h3>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr>
                                            <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Feature</th>
                                            <th className="p-4 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Basic Design</th>
                                            <th className="p-4 text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Advance Design</th>
                                            <th className="p-4 text-xs font-black text-green-600 dark:text-green-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700 bg-green-50 dark:bg-green-900/10 rounded-t-xl">Premium Web Design</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-medium">
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">One-Time Investment</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">$2,500.00</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">$5,000.00</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10 font-bold">$1,000.00*</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Website</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Custom / Unlimited Pages</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Custom / Unlimited Pages</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10">Custom / Unlimited Pages</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Hosting & Domain</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">3 Years</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">3 Years</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10">5 Years</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Consultancy</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Web Master Consultant</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Web Master Consultant</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10">Web Master Consultant</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Compliance</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Policy & Consent Mgmt.</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Policy & Consent Mgmt.</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10">Policy & Consent Mgmt.</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Marketing Plan</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Beginner (2 Months)</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Beginner (2 Months)</td>
                                            <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10">Advance (3 Months)</td>
                                        </tr>
                                        <tr>
                                            <td className="p-4 text-slate-700 dark:text-slate-300">Business Profiles</td>
                                            <td className="p-4 text-slate-500">N/A (Coming Soon)</td>
                                            <td className="p-4 text-slate-500">StarAme Business Profiles</td>
                                            <td className="p-4 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/10 rounded-b-xl">Multiple Business Profiles</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-4 italic">*Note: The Premium package lists a lower price point ($1,000.00) despite offering higher-tier features like 5-year hosting and an advanced marketing plan.</p>
                        </div>

                        {/* Resource Allocation Matrix */}
                        <div>
                            <h3 className="text-2xl font-black text-center text-slate-900 dark:text-white uppercase tracking-tighter mb-10">Resource Allocation Matrix</h3>
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 overflow-hidden shadow-2xl relative">
                                {/* Header Bar */}
                                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4 px-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live_Data_Feed</span>
                                    </div>
                                    <span className="text-[8px] font-mono text-slate-400">SECURE_CHANNEL_ESTABLISHED</span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr>
                                                <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Feature Node</th>
                                                <th className="p-4 text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Core Visibility</th>
                                                <th className="p-4 text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">Growth Accelerator</th>
                                                <th className="p-4 text-xs font-black text-purple-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700 bg-purple-50 dark:bg-purple-900/10 rounded-t-xl relative overflow-hidden">
                                                    <span className="relative z-10">Market Dominance</span>
                                                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-purple-500 animate-pulse"></div>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-medium">
                                            <tr>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs">RETAINER_INVESTMENT</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-mono">$1,500/mo</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-mono">$3,000/mo</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-white bg-purple-50 dark:bg-purple-900/10 font-black font-mono border-l border-r border-purple-500/20 shadow-[inset_0_0_20px_rgba(168,85,247,0.1)]">$5,000/mo</td>
                                            </tr>
                                            <tr>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Social Posts</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">8 / month</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">16 / month</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-purple-400 bg-purple-50 dark:bg-purple-900/10 border-l border-r border-purple-500/20 font-bold">Daily Posts</td>
                                            </tr>
                                            <tr>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Blog Content</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">2 Articles</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">4 Articles</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-purple-400 bg-purple-50 dark:bg-purple-900/10 border-l border-r border-purple-500/20 font-bold">8 Articles + Syndication</td>
                                            </tr>
                                            <tr>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">SEO & Backlinks</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Local Focus</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Regional Growth</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-purple-400 bg-purple-50 dark:bg-purple-900/10 border-l border-r border-purple-500/20 font-bold">National Dominance</td>
                                            </tr>
                                            <tr>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Ad Management</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">$500 Spend Limit</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">$2k Spend Limit</td>
                                                <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-purple-400 bg-purple-50 dark:bg-purple-900/10 border-l border-r border-purple-500/20 font-bold">Unlimited Spend Mgmt.</td>
                                            </tr>
                                            <tr>
                                                <td className="p-4 text-slate-700 dark:text-slate-300">Reporting</td>
                                                <td className="p-4 text-slate-500">Monthly PDF</td>
                                                <td className="p-4 text-slate-500">Bi-Weekly Video</td>
                                                <td className="p-4 text-purple-400 bg-purple-50 dark:bg-purple-900/10 rounded-b-xl border-l border-r border-b border-purple-500/20 font-bold">Live Dashboard Access</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 4: Financial Trust Protocol (The Safety) - NEW REDESIGN */}
                    <div className="bg-slate-950 rounded-[3rem] p-8 md:p-12 relative overflow-hidden shadow-2xl border border-white/5">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.05),transparent)]"></div>
                        
                        <div className="relative z-10 mb-10 flex flex-col items-center">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full mb-4">
                                <LockIcon className="w-3 h-3 text-green-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-green-500">Escrow_Logic_Secure</span>
                            </div>
                            <h3 className="text-3xl font-black text-white uppercase tracking-tighter text-center">Financial Trust Protocol</h3>
                            <p className="text-slate-400 text-sm mt-2 max-w-lg text-center font-medium">
                                A sequenced, milestone-based release system designed to protect both the client asset and the development resource.
                            </p>
                        </div>

                        {/* Secure Transaction Chain */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
                            {/* Connecting Line (Desktop) */}
                            <div className="hidden lg:block absolute top-12 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-green-900 to-transparent pointer-events-none z-0"></div>

                            {PHASES.map((phase, idx) => (
                                <div key={idx} className="relative z-10 group bg-slate-900 border border-white/10 p-6 rounded-2xl hover:border-green-500/40 transition-all hover:-translate-y-1 shadow-lg">
                                    {/* Phase Status Icon */}
                                    <div className="w-10 h-10 rounded-full bg-slate-950 border border-white/10 flex items-center justify-center mb-4 mx-auto relative group-hover:border-green-500/50 transition-colors">
                                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-slate-800 rounded-full flex items-center justify-center text-[8px] font-bold text-slate-300 border border-black">
                                            {idx + 1}
                                        </div>
                                        <LockIcon className={`w-4 h-4 ${idx === 3 ? 'text-yellow-500' : 'text-green-500'} opacity-70 group-hover:opacity-100`} />
                                    </div>

                                    <div className="text-center mb-6">
                                        <div className="text-2xl font-black text-white mb-1">{phase.payment.percent}%</div>
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{phase.payment.label}</div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                            <div className="text-[8px] font-mono text-green-400 uppercase mb-1 flex items-center gap-1">
                                                <BoltIcon className="w-2.5 h-2.5" /> Trigger
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-300 leading-tight">
                                                {phase.payment.trigger}
                                            </p>
                                        </div>
                                        
                                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                            <div className="text-[8px] font-mono text-yellow-500 uppercase mb-1 flex items-center gap-1">
                                                <ShieldCheckIcon className="w-2.5 h-2.5" /> Protection
                                            </div>
                                            <p className="text-[10px] font-medium text-slate-400 leading-tight">
                                                {phase.payment.protection}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 pt-10 border-t border-white/10 flex flex-col items-center text-center relative z-10">
                            <div className="flex items-center gap-2 mb-4 text-slate-400">
                                <StripeIcon className="w-6 h-6 text-[#635BFF]" />
                                <span className="text-xs font-bold uppercase tracking-widest">Secured by Stripe</span>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-8 font-medium leading-relaxed">
                                We utilize Stripe's encrypted global infrastructure for all financial interactions. 
                                Whether it's a one-time milestone payment, a recurring subscription, or accessing your client portal, 
                                every transaction is ISO-certified and fully secured.
                            </p>
                            
                            <div className="flex flex-wrap justify-center gap-4">
                                <button onClick={onOpenPaymentModal} className="group relative flex items-center gap-3 px-6 py-3 bg-gradient-to-br from-orange-500 to-yellow-600 rounded-full shadow-lg shadow-orange-500/20 hover:scale-105 transition-all">
                                    <div className="p-1.5 bg-white/20 rounded-full">
                                        <PaymentIcon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-[10px] font-black text-white uppercase tracking-widest">Payment</span>
                                        <span className="block text-[7px] font-mono text-white/60">Node</span>
                                    </div>
                                </button>

                                <button onClick={onOpenSubscriptionModal} className="group relative flex items-center gap-3 px-6 py-3 bg-gradient-to-br from-red-500 to-purple-700 rounded-full shadow-lg shadow-red-500/20 hover:scale-105 transition-all">
                                    <div className="p-1.5 bg-white/20 rounded-full">
                                        <UsersIcon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-[10px] font-black text-white uppercase tracking-widest">Subscribe</span>
                                        <span className="block text-[7px] font-mono text-white/60">Sync</span>
                                    </div>
                                </button>

                                <button onClick={onOpenCustomerPortalModal} className="group relative flex items-center gap-3 px-6 py-3 bg-gradient-to-br from-slate-700 to-slate-900 rounded-full shadow-lg shadow-slate-900/20 hover:scale-105 transition-all">
                                    <div className="p-1.5 bg-white/20 rounded-full">
                                        <UserIcon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-[10px] font-black text-white uppercase tracking-widest">Portal</span>
                                        <span className="block text-[7px] font-mono text-white/60">Secure_Link</span>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 5: Operational Guarantees */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[2rem] p-6 group hover:border-indigo-500/20 transition-all">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                                <UsersIcon className="w-6 h-6" />
                            </div>
                            <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wide mb-2">Neural Sync</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                We don't go dark. You receive weekly 'pulse' updates and direct access to the staging environment for real-time feedback loops.
                            </p>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[2rem] p-6 group hover:border-purple-500/20 transition-all">
                            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                                <BoltIcon className="w-6 h-6" />
                            </div>
                            <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wide mb-2">Performance Grade</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                Optimized for speed. We guarantee Google Lighthouse scores of 90+ for Performance, Accessibility, and SEO on launch day.
                            </p>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-[2rem] p-6 group hover:border-green-500/20 transition-all">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-4 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                                <ShieldCheckIcon className="w-6 h-6" />
                            </div>
                            <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wide mb-2">Logic Warranty</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                30-day bug-fix warranty on all deployed code. If a logic cluster fails within the first month, we patch it at no cost.
                            </p>
                        </div>
                    </div>

                    {/* SECTION 6: Technical Validation (AI Neural Integration) */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter border-l-4 border-indigo-500 pl-4">AI Integration: The Neural Network</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-indigo-500/30 transition-all group">
                                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                    <SearchIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-2">Content for AI Answers (AIO)</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    Traditional SEO targets keywords. AIO targets LLMs. We implement advanced schema markup and citation engineering so AI crawlers instantly understand your USP.
                                </p>
                            </div>
                            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-purple-500/30 transition-all group">
                                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                                    <CheckCircleIcon className="w-5 h-5" /> {/* Reusing icon for chat/expert */}
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-2">Chat Intelligence (RAG)</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    Not a simple bot. We integrate Retrieval-Augmented Generation. Your AI is trained on your brand voice and real-time inventory, acting as a 24/7 expert sales agent.
                                </p>
                            </div>
                            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-green-500/30 transition-all group">
                                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                                    <TrendingUpIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-2">Predictive Ecosystem Analytics</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    AI analyzes the customer journey across touchpoints. It identifies patterns and triggers personalized offers designed to close individual users.
                                </p>
                            </div>
                            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-blue-500/30 transition-all group">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                                    <LayoutTemplateIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-2">Automated Asset Generation</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    Visual Identity Scaling. AI-driven tools take your core identity and generate hundreds of on-brand assets, ensuring your presence is always evolving.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Comparison Matrix */}
                    <div className="bg-slate-50 dark:bg-slate-900/30 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 overflow-hidden">
                        <h3 className="text-xl font-black text-center text-slate-900 dark:text-white uppercase tracking-tighter mb-8">Ecosystem Advantage</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr>
                                        <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700 w-1/3">Feature</th>
                                        <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700 w-1/3">Standalone App</th>
                                        <th className="p-4 text-xs font-black text-indigo-500 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700 w-1/3 bg-indigo-500/5 rounded-t-xl">JINCX IO Ecosystem</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm font-medium">
                                    <tr>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Data</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Isolated in one database</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 bg-indigo-500/5">Flows between web, CRM, and AI</td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">Search</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Relies on Google SEO</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 bg-indigo-500/5">Optimized for AI Answer Engines</td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">UX</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-slate-500">Static pages</td>
                                        <td className="p-4 border-b border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 bg-indigo-500/5">AI-personalized user journeys</td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 text-slate-700 dark:text-slate-300">Growth</td>
                                        <td className="p-4 text-slate-500">Linear (manual effort)</td>
                                        <td className="p-4 text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 rounded-b-xl">Exponential (AI-automated scaling)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* SECTION 7: Sentient Navigation Hub */}
                    <div className="pt-16 border-t border-slate-200 dark:border-slate-800 w-full">
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                                <LayoutTemplateIcon className="w-3 h-3 text-slate-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">System_Navigation</span>
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                                Explore The <span className="text-indigo-500">Network</span>
                            </h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <SentientNavButton 
                                onClick={() => onNavigate('portfolio')}
                                icon={<HomeIcon className="w-6 h-6 text-white" />}
                                label="Command Center"
                                subLabel="Return_Home"
                                color="bg-slate-900 dark:bg-slate-800 border border-slate-700"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('learning')}
                                icon={<LearningCenterIcon className="w-6 h-6 text-white" />}
                                label="Learning Hub"
                                subLabel="Neural_Upload"
                                color="bg-blue-600 border border-blue-500"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('toolkit')}
                                icon={<DeveloperToolkitIcon className="w-6 h-6 text-white" />}
                                label="Dev Toolkit"
                                subLabel="Execute_Tools"
                                color="bg-indigo-600 border border-indigo-500"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('insights')}
                                icon={<BookOpenIcon className="w-6 h-6 text-white" />}
                                label="Intel Archives"
                                subLabel="Access_Data"
                                color="bg-purple-600 border border-purple-500"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('consultant')}
                                icon={<LiveArchitectIcon className="w-6 h-6 text-white" />}
                                label="Live Uplink"
                                subLabel="Consultant"
                                color="bg-teal-600 border border-teal-500"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('quest')}
                                icon={<TerminalQuestIcon className="w-6 h-6 text-white" />}
                                label="Terminal Access"
                                subLabel="Quest_Mode"
                                color="bg-gray-800 border border-gray-600"
                            />
                            <SentientNavButton 
                                onClick={() => onNavigate('virtualos')}
                                icon={<VirtualOSHubIcon className="w-6 h-6 text-white" />}
                                label="Visual OS"
                                subLabel="Emulation"
                                color="bg-pink-600 border border-pink-500"
                            />
                            <SentientNavButton 
                                onClick={() => setIsSecurityModalOpen(true)}
                                icon={<LockIcon className="w-6 h-6 text-white" />}
                                label="Security Protocol"
                                subLabel="System_Admin"
                                color="bg-red-600 border border-red-500"
                            />
                        </div>
                    </div>

                </div>
            </main>
            
            <footer className="flex-shrink-0 flex flex-col items-center justify-center pb-4 pt-2 relative z-10 gap-3 bg-gradient-to-t from-slate-50 dark:from-slate-950 to-transparent">
                 <div className="flex items-center gap-4 px-6 py-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur border border-slate-200 dark:border-white/5 rounded-full shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <p className="text-[10px] font-mono text-slate-600 dark:text-slate-400 min-w-[200px] text-center">
                        {terminalText}<span className="animate-blink">_</span>
                    </p>
                 </div>

                 <button 
                    onClick={togglePlayPause} 
                    className="group relative px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white dark:hover:text-white transition-all shadow-lg hover:shadow-indigo-500/50 flex items-center gap-3"
                >
                    {isPlaying ? (
                        <>
                            <PauseIcon className="w-4 h-4" />
                            <span>Halt Sequence</span>
                        </>
                    ) : (
                        <>
                            <PlayIcon className="w-4 h-4" />
                            <span>Resume Sequence</span>
                        </>
                    )}
                </button>
            </footer>
            
            <SecurityModal isOpen={isSecurityModalOpen} onClose={() => setIsSecurityModalOpen(false)} />
        </div>
    );
};

export default MilestoneApp;
