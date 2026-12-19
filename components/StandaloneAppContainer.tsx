import React, { useContext, useEffect, useState, useRef } from 'react';
import { 
  RotateCcw, 
  Sparkles, 
  Radio, 
  Layers, 
  ArrowLeft, 
  ExternalLink, 
  ShieldCheck, 
  Activity, 
  Flame, 
  TrendingUp,
  User,
  Compass,
  Trophy,
  BookOpen,
  LayoutTemplate,
  Milestone,
  FileText,
  GraduationCap,
  Wrench,
  Calculator,
  Layout,
  Code2,
  Terminal,
  Monitor,
  Cpu,
  ChevronDown,
  Lock,
  Zap,
  Globe,
  Wallet
} from 'lucide-react';
import { AuthContext, NavigationContext } from '../App';
import { JincxLogo } from './JincxLogo';

export interface StandaloneAppMeta {
  title: string;
  subtitle: string;
  version: string;
  statusText: string;
  badge: string;
  icon: React.ReactNode;
  themeName: string;
  bgGradient: string;
  ambientGlow1: string;
  ambientGlow2: string;
  accentGradient: string;
  accentColor: string;
  accentBorder: string;
  badgeBg: string;
  buttonGradient: string;
  buttonShadow: string;
  subLabel: string;
}

export const STANDALONE_APPS_META: Record<string, StandaloneAppMeta> = {
  pricing: {
    title: 'BUILT AROUND YOUR BUDGET',
    subtitle: 'Priced for Real Growth • $300 Starter Bridge, Pay Scale & 5-Channel Usage Meter',
    version: 'COMMERCE v3.0',
    statusText: 'Pay-As-You-Go, Weekly & Monthly Plans • Live 5-Channel Pay Meter',
    badge: 'PAY SCALE & METER',
    icon: <Wallet className="w-5 h-5 text-emerald-600" />,
    themeName: 'Emerald Growth & Slate White',
    bgGradient: 'from-emerald-50/40 via-white to-indigo-50/25',
    ambientGlow1: 'bg-emerald-400/15',
    ambientGlow2: 'bg-indigo-400/10',
    accentGradient: 'from-emerald-600 via-teal-600 to-indigo-600',
    accentColor: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    buttonGradient: 'from-emerald-600 via-teal-600 to-indigo-700',
    buttonShadow: 'shadow-emerald-600/20',
    subLabel: 'COMMERCIAL_PAY_SCALE_v3.0',
  },
  pulse: {
    title: 'PULSE SOCIAL',
    subtitle: 'Decentralized Developer Stream & Social Mesh',
    version: 'APP v2.8',
    statusText: '1,420 Active Peers • Latency: 12ms',
    badge: 'MESH NETWORK',
    icon: <Radio className="w-5 h-5 text-cyan-600 animate-pulse" />,
    themeName: 'Neo-Cyan & Mint White',
    bgGradient: 'from-cyan-50/40 via-white to-slate-50',
    ambientGlow1: 'bg-cyan-400/15',
    ambientGlow2: 'bg-teal-400/10',
    accentGradient: 'from-cyan-600 via-teal-600 to-indigo-600',
    accentColor: 'text-cyan-700',
    accentBorder: 'border-cyan-200',
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    buttonGradient: 'from-cyan-600 via-teal-600 to-blue-700',
    buttonShadow: 'shadow-cyan-600/20',
    subLabel: 'SOCIAL_MESH_v2.8',
  },
  store: {
    title: 'STORE & REWARDS',
    subtitle: 'Autonomous Points Redemption & Merchandise Vault',
    version: 'APP v3.1',
    statusText: 'Tier 1 Verified • Instant Delivery Protocol',
    badge: 'REWARDS VAULT',
    icon: <Trophy className="w-5 h-5 text-amber-600 animate-bounce-subtle" />,
    themeName: 'Champagne Gold & Amber White',
    bgGradient: 'from-amber-50/45 via-white to-orange-50/25',
    ambientGlow1: 'bg-amber-400/15',
    ambientGlow2: 'bg-yellow-400/10',
    accentGradient: 'from-amber-600 via-orange-600 to-yellow-600',
    accentColor: 'text-amber-800',
    accentBorder: 'border-amber-200',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    buttonGradient: 'from-amber-600 via-orange-600 to-yellow-600',
    buttonShadow: 'shadow-amber-600/20',
    subLabel: 'REWARDS_VAULT_v3.1',
  },
  forum: {
    title: 'ENGINEERING FORUM',
    subtitle: 'Decentralized Q&A Chambers & Architectural Protocols',
    version: 'APP v2.4',
    statusText: '48 Active Chambers • Verified Consensus',
    badge: 'FORUM PROTOCOL',
    icon: <BookOpen className="w-5 h-5 text-purple-600" />,
    themeName: 'Royal Violet & Lavender White',
    bgGradient: 'from-purple-50/40 via-white to-indigo-50/25',
    ambientGlow1: 'bg-purple-400/15',
    ambientGlow2: 'bg-fuchsia-400/10',
    accentGradient: 'from-purple-600 via-indigo-600 to-pink-600',
    accentColor: 'text-purple-700',
    accentBorder: 'border-purple-200',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    buttonGradient: 'from-purple-600 via-indigo-600 to-pink-700',
    buttonShadow: 'shadow-purple-600/20',
    subLabel: 'FORUM_CHAMBERS_v2.4',
  },
  ecosystem: {
    title: 'AGENT ECOSYSTEM',
    subtitle: 'Autonomous AI Tool Registry & Agent Orchestrator',
    version: 'APP v4.0',
    statusText: '18 Active Autonomous Agents • High Throughput',
    badge: 'AGENT MESH',
    icon: <LayoutTemplate className="w-5 h-5 text-blue-600" />,
    themeName: 'Electric Azure & Cobalt White',
    bgGradient: 'from-blue-50/40 via-white to-cyan-50/25',
    ambientGlow1: 'bg-blue-400/15',
    ambientGlow2: 'bg-cyan-400/10',
    accentGradient: 'from-blue-600 via-indigo-600 to-cyan-600',
    accentColor: 'text-blue-700',
    accentBorder: 'border-blue-200',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    buttonGradient: 'from-blue-600 via-indigo-600 to-cyan-700',
    buttonShadow: 'shadow-blue-600/20',
    subLabel: 'AGENT_ORCHESTRATOR_v4.0',
  },
  process: {
    title: 'MILESTONE ROADMAP',
    subtitle: 'Sprint Architecture, Deliverables & Timeline Engine',
    version: 'APP v2.2',
    statusText: 'Sprint 42 Live • 100% On-Time Delivery',
    badge: 'ROADMAP ENGINE',
    icon: <Milestone className="w-5 h-5 text-rose-600" />,
    themeName: 'Rose Quartz & Magenta White',
    bgGradient: 'from-rose-50/40 via-white to-pink-50/25',
    ambientGlow1: 'bg-rose-400/15',
    ambientGlow2: 'bg-pink-400/10',
    accentGradient: 'from-rose-600 via-pink-600 to-purple-600',
    accentColor: 'text-rose-700',
    accentBorder: 'border-rose-200',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    buttonGradient: 'from-rose-600 via-pink-600 to-purple-700',
    buttonShadow: 'shadow-rose-600/20',
    subLabel: 'SPRINT_TIMELINE_v2.2',
  },
  insights: {
    title: 'TECH INSIGHTS',
    subtitle: 'Engineering Articles, Deep Dives & Global News Wire',
    version: 'APP v3.6',
    statusText: '120 Architectural Guides • Real-Time Stream',
    badge: 'INTEL WIRE',
    icon: <FileText className="w-5 h-5 text-teal-600" />,
    themeName: 'Sage Mint & Teal White',
    bgGradient: 'from-teal-50/40 via-white to-emerald-50/25',
    ambientGlow1: 'bg-teal-400/15',
    ambientGlow2: 'bg-emerald-400/10',
    accentGradient: 'from-teal-600 via-cyan-600 to-indigo-600',
    accentColor: 'text-teal-700',
    accentBorder: 'border-teal-200',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    buttonGradient: 'from-teal-600 via-cyan-600 to-blue-700',
    buttonShadow: 'shadow-teal-600/20',
    subLabel: 'ARCHITECTURAL_WIRE_v3.6',
  },
  articles: {
    title: 'TECH INSIGHTS',
    subtitle: 'Engineering Articles, Deep Dives & Global News Wire',
    version: 'APP v3.6',
    statusText: '120 Architectural Guides • Real-Time Stream',
    badge: 'INTEL WIRE',
    icon: <FileText className="w-5 h-5 text-teal-600" />,
    themeName: 'Sage Mint & Teal White',
    bgGradient: 'from-teal-50/40 via-white to-emerald-50/25',
    ambientGlow1: 'bg-teal-400/15',
    ambientGlow2: 'bg-emerald-400/10',
    accentGradient: 'from-teal-600 via-cyan-600 to-indigo-600',
    accentColor: 'text-teal-700',
    accentBorder: 'border-teal-200',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    buttonGradient: 'from-teal-600 via-cyan-600 to-blue-700',
    buttonShadow: 'shadow-teal-600/20',
    subLabel: 'ARCHITECTURAL_WIRE_v3.6',
  },
  learning: {
    title: 'LEARNING CENTER',
    subtitle: 'Interactive Video Learning Wall & Full-Stack Labs',
    version: 'ACADEMY v4.0',
    statusText: '36 Masterclasses • 4 Core Engineering Tracks',
    badge: 'ACADEMY SUITE',
    icon: <GraduationCap className="w-5 h-5 text-orange-600" />,
    themeName: 'Solar Sunset & Peach White',
    bgGradient: 'from-orange-50/40 via-white to-amber-50/25',
    ambientGlow1: 'bg-orange-400/15',
    ambientGlow2: 'bg-amber-400/10',
    accentGradient: 'from-orange-600 via-red-600 to-amber-600',
    accentColor: 'text-orange-700',
    accentBorder: 'border-orange-200',
    badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
    buttonGradient: 'from-orange-600 via-red-600 to-amber-700',
    buttonShadow: 'shadow-orange-600/20',
    subLabel: 'ACADEMY_MASTERCLASS_v4.0',
  },
  toolkit: {
    title: 'DEVELOPER TOOLKIT',
    subtitle: 'Autonomous Code Generators, Regex Testers & Utilities',
    version: 'TOOLS v2.9',
    statusText: '14 Utilities Active • Zero External Dependencies',
    badge: 'WORKBENCH',
    icon: <Wrench className="w-5 h-5 text-amber-700" />,
    themeName: 'Technical Sand & Bronze White',
    bgGradient: 'from-amber-50/30 via-slate-50 to-stone-50',
    ambientGlow1: 'bg-amber-400/12',
    ambientGlow2: 'bg-slate-300/10',
    accentGradient: 'from-amber-600 via-orange-600 to-stone-700',
    accentColor: 'text-amber-800',
    accentBorder: 'border-amber-200',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    buttonGradient: 'from-amber-600 via-orange-600 to-stone-800',
    buttonShadow: 'shadow-amber-600/20',
    subLabel: 'DEVELOPER_UTILITIES_v2.9',
  },
  pitch: {
    title: 'PROJECT ESTIMATOR',
    subtitle: 'AI Scope Generator, Resource Budgeting & Timeline Engine',
    version: 'ESTIMATOR v2.5',
    statusText: 'Instant Pricing Model • Grounded Estimates',
    badge: 'SCOPING ENGINE',
    icon: <Calculator className="w-5 h-5 text-rose-600" />,
    themeName: 'Coral & Crimson White',
    bgGradient: 'from-rose-50/40 via-white to-red-50/25',
    ambientGlow1: 'bg-rose-400/15',
    ambientGlow2: 'bg-red-400/10',
    accentGradient: 'from-rose-600 via-red-600 to-pink-600',
    accentColor: 'text-rose-700',
    accentBorder: 'border-rose-200',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    buttonGradient: 'from-rose-600 via-red-600 to-pink-700',
    buttonShadow: 'shadow-rose-600/20',
    subLabel: 'SCOPE_ESTIMATOR_v2.5',
  },
  whiteboard: {
    title: 'SYSTEM CANVAS',
    subtitle: 'Collaborative Architectural Diagrams & Flowcharts',
    version: 'CANVAS v2.0',
    statusText: 'Vector Acceleration • Multi-Node Canvas',
    badge: 'DIAGRAM HUB',
    icon: <Layout className="w-5 h-5 text-purple-600" />,
    themeName: 'Amethyst & Blueprint White',
    bgGradient: 'from-purple-50/35 via-white to-blue-50/20',
    ambientGlow1: 'bg-purple-400/15',
    ambientGlow2: 'bg-indigo-400/10',
    accentGradient: 'from-purple-600 via-indigo-600 to-fuchsia-600',
    accentColor: 'text-purple-700',
    accentBorder: 'border-purple-200',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    buttonGradient: 'from-purple-600 via-indigo-600 to-fuchsia-700',
    buttonShadow: 'shadow-purple-600/20',
    subLabel: 'SYSTEM_CANVAS_v2.0',
  },
  walkthrough: {
    title: 'INTERACTIVE LABS',
    subtitle: 'Hands-On Guided Programming Challenges & Sandboxes',
    version: 'LABS v3.2',
    statusText: 'Browser Runtime Sandboxed • Step Verification Active',
    badge: 'CODE LABS',
    icon: <Code2 className="w-5 h-5 text-orange-600" />,
    themeName: 'Honey & Copper White',
    bgGradient: 'from-orange-50/40 via-white to-amber-50/25',
    ambientGlow1: 'bg-orange-400/15',
    ambientGlow2: 'bg-yellow-400/10',
    accentGradient: 'from-orange-600 via-amber-600 to-yellow-600',
    accentColor: 'text-orange-700',
    accentBorder: 'border-orange-200',
    badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
    buttonGradient: 'from-orange-600 via-amber-600 to-yellow-700',
    buttonShadow: 'shadow-orange-600/20',
    subLabel: 'INTERACTIVE_LABS_v3.2',
  },
  quest: {
    title: 'TERMINAL QUEST',
    subtitle: 'Gamified Command-Line Quest & Cybernetic Challenge',
    version: 'CLI QUEST v1.6',
    statusText: 'POSIX Subsystem Ready • Level 1-10 Active',
    badge: 'CYBER QUEST',
    icon: <Terminal className="w-5 h-5 text-emerald-600" />,
    themeName: 'Matrix Jade & Mint White',
    bgGradient: 'from-emerald-50/40 via-white to-teal-50/25',
    ambientGlow1: 'bg-emerald-400/15',
    ambientGlow2: 'bg-teal-400/10',
    accentGradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    accentColor: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    buttonGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    buttonShadow: 'shadow-emerald-600/20',
    subLabel: 'CLI_QUEST_v1.6',
  },
  'ai-studio': {
    title: 'JINCX AI STUDIO',
    subtitle: 'Autonomous Full-Stack App Builder & Code Testing Lab',
    version: 'STUDIO v4.5',
    statusText: 'Gemini 3.6 Flash Active • Sandboxed Live Runner',
    badge: 'AUTONOMOUS STUDIO',
    icon: <Zap className="w-5 h-5 text-indigo-600 animate-pulse" />,
    themeName: 'Spectrum Polar & Iris White',
    bgGradient: 'from-indigo-50/40 via-white to-cyan-50/30',
    ambientGlow1: 'bg-cyan-400/15',
    ambientGlow2: 'bg-purple-400/12',
    accentGradient: 'from-cyan-600 via-indigo-600 to-purple-600',
    accentColor: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    buttonGradient: 'from-cyan-600 via-indigo-600 to-purple-700',
    buttonShadow: 'shadow-indigo-600/20',
    subLabel: 'AUTONOMOUS_STUDIO_v4.5',
  },
  studio: {
    title: 'JINCX AI STUDIO',
    subtitle: 'Autonomous Full-Stack App Builder & Code Testing Lab',
    version: 'STUDIO v4.5',
    statusText: 'Gemini 3.6 Flash Active • Sandboxed Live Runner',
    badge: 'AUTONOMOUS STUDIO',
    icon: <Zap className="w-5 h-5 text-indigo-600 animate-pulse" />,
    themeName: 'Spectrum Polar & Iris White',
    bgGradient: 'from-indigo-50/40 via-white to-cyan-50/30',
    ambientGlow1: 'bg-cyan-400/15',
    ambientGlow2: 'bg-purple-400/12',
    accentGradient: 'from-cyan-600 via-indigo-600 to-purple-600',
    accentColor: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    buttonGradient: 'from-cyan-600 via-indigo-600 to-purple-700',
    buttonShadow: 'shadow-indigo-600/20',
    subLabel: 'AUTONOMOUS_STUDIO_v4.5',
  },
  virtualos: {
    title: 'VIRTUAL DESKTOP',
    subtitle: 'Multi-Window Cybernetic HUD & Operating System Simulator',
    version: 'HUD v5.0',
    statusText: 'X11 Compositor Emulation • 60 FPS Smooth HUD',
    badge: 'DESKTOP HUD',
    icon: <Monitor className="w-5 h-5 text-pink-600" />,
    themeName: 'Cyber Pink & Lilac White',
    bgGradient: 'from-pink-50/40 via-white to-purple-50/25',
    ambientGlow1: 'bg-pink-400/15',
    ambientGlow2: 'bg-purple-400/10',
    accentGradient: 'from-pink-600 via-purple-600 to-indigo-600',
    accentColor: 'text-pink-700',
    accentBorder: 'border-pink-200',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    buttonGradient: 'from-pink-600 via-purple-600 to-indigo-700',
    buttonShadow: 'shadow-pink-600/20',
    subLabel: 'DESKTOP_HUD_v5.0',
  },
  crypto: {
    title: 'CRYPTO MARKET',
    subtitle: 'Real-Time Algorithmic Token Terminal & Staking Rewards',
    version: 'DEX v2.5',
    statusText: 'Chainlink Oracles Synced • Instant Liquidity',
    badge: 'CRYPTO TERMINAL',
    icon: <TrendingUp className="w-5 h-5 text-emerald-600" />,
    themeName: 'Neo-Mint & Financial White',
    bgGradient: 'from-emerald-50/40 via-white to-sky-50/25',
    ambientGlow1: 'bg-emerald-400/15',
    ambientGlow2: 'bg-cyan-400/10',
    accentGradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    accentColor: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    buttonGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    buttonShadow: 'shadow-emerald-600/20',
    subLabel: 'CRYPTO_TERMINAL_v2.5',
  },
  profile: {
    title: 'DEVELOPER PASSPORT',
    subtitle: 'Identity Telemetry, Experience Levels & Verified Badges',
    version: 'PASSPORT v3.0',
    statusText: 'Identity Verified • Cryptographic Signature Valid',
    badge: 'DEVELOPER PROFILE',
    icon: <User className="w-5 h-5 text-blue-600" />,
    themeName: 'Sapphire & Royal Navy White',
    bgGradient: 'from-blue-50/40 via-white to-indigo-50/25',
    ambientGlow1: 'bg-blue-400/15',
    ambientGlow2: 'bg-indigo-400/10',
    accentGradient: 'from-blue-600 via-indigo-600 to-purple-600',
    accentColor: 'text-blue-700',
    accentBorder: 'border-blue-200',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    buttonGradient: 'from-blue-600 via-indigo-600 to-purple-700',
    buttonShadow: 'shadow-blue-600/20',
    subLabel: 'DEVELOPER_PASSPORT_v3.0',
  },
  docs: {
    title: 'CLIENT VAULT & DOCS',
    subtitle: 'Secure Architectural Dossiers & Project Deliverables',
    version: 'VAULT v2.8',
    statusText: 'Zero-Knowledge Encrypted • Dual Authentication',
    badge: 'SECURE VAULT',
    icon: <Lock className="w-5 h-5 text-teal-600" />,
    themeName: 'Archival Slate & Cerulean White',
    bgGradient: 'from-teal-50/35 via-white to-slate-50',
    ambientGlow1: 'bg-teal-400/15',
    ambientGlow2: 'bg-slate-300/10',
    accentGradient: 'from-teal-600 via-cyan-600 to-slate-700',
    accentColor: 'text-teal-700',
    accentBorder: 'border-teal-200',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    buttonGradient: 'from-teal-600 via-cyan-600 to-slate-800',
    buttonShadow: 'shadow-teal-600/20',
    subLabel: 'CLIENT_VAULT_v2.8',
  }
};

interface StandaloneAppContainerProps {
  pageId: string;
  onFlipBack: () => void;
  onSwitchApp: (targetPageId: string) => void;
  isFlipping?: boolean;
  children: React.ReactNode;
}

export const StandaloneAppContainer: React.FC<StandaloneAppContainerProps> = ({
  pageId,
  onFlipBack,
  onSwitchApp,
  isFlipping = false,
  children
}) => {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const meta = STANDALONE_APPS_META[pageId] || {
    title: pageId.toUpperCase(),
    subtitle: 'Autonomous Standalone Application',
    version: 'APP v2.0',
    statusText: 'Subsystem Online • Active Sync',
    badge: 'STANDALONE',
    icon: <Sparkles className="w-5 h-5 text-indigo-600" />,
    themeName: 'Slate & Indigo White',
    bgGradient: 'from-slate-50 via-white to-slate-50',
    ambientGlow1: 'bg-indigo-400/12',
    ambientGlow2: 'bg-purple-400/10',
    accentGradient: 'from-indigo-600 via-purple-600 to-blue-600',
    accentColor: 'text-indigo-700',
    accentBorder: 'border-slate-200',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    buttonGradient: 'from-indigo-600 to-purple-700',
    buttonShadow: 'shadow-indigo-600/20',
    subLabel: 'STANDALONE_v2.0',
  };

  // Close switcher on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setIsSwitcherOpen(false);
      }
    };
    if (isSwitcherOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isSwitcherOpen]);

  // Global ESC key listener to flip back to DevFolio OS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable ||
        target.getAttribute('role') === 'textbox'
      );

      if (e.key === 'Escape' && !isInput) {
        e.preventDefault();
        onFlipBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onFlipBack]);

  return (
    <div className={`min-h-screen bg-gradient-to-b ${meta.bgGradient} text-slate-800 flex flex-col relative overflow-x-hidden selection:bg-indigo-500 selection:text-white`}>
      
      {/* Dynamic Ambient Background Glows */}
      <div className={`fixed top-0 left-1/4 w-[36rem] h-[36rem] ${meta.ambientGlow1} rounded-full blur-[160px] pointer-events-none -z-10`} />
      <div className={`fixed bottom-0 right-1/4 w-[32rem] h-[32rem] ${meta.ambientGlow2} rounded-full blur-[150px] pointer-events-none -z-10`} />
      {/* Devfolio Style Subtle Dot Matrix Grid */}
      <div className="fixed inset-0 bg-[radial-gradient(rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none -z-10 opacity-70" />

      {/* ==================================================================== */}
      {/* STANDALONE APP TOP NAVIGATION BAR (DEVFOLIO WHITE STYLE)              */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-2xl border-b border-slate-200/80 px-4 sm:px-6 py-3 transition-all shadow-xs shadow-slate-200/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Left: Quick Flip Button + App Branding */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Quick Flip Back to OS Button */}
            <button
              onClick={onFlipBack}
              disabled={isFlipping}
              className="p-2 sm:px-3.5 sm:py-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 text-slate-700 hover:text-indigo-600 transition-all flex items-center gap-2 group shadow-xs active:scale-95 shrink-0"
              title="Flip back to JINCX DevFolio OS (Esc)"
            >
              <RotateCcw className="w-4 h-4 text-indigo-600 group-hover:-rotate-90 transition-transform duration-300" />
              <span className="hidden sm:inline font-mono text-xs font-bold uppercase tracking-wider">
                Flip to OS
              </span>
            </button>

            {/* Separator */}
            <div className="h-6 w-px bg-slate-200 hidden sm:block shrink-0" />

            {/* App Holographic Brand & Live Indicator */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`relative flex items-center justify-center p-2 rounded-2xl bg-white border ${meta.accentBorder} shadow-xs shrink-0`}>
                {meta.icon}
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              </div>
              
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black tracking-tight font-mono text-slate-900 truncate">
                    <span className={`bg-clip-text text-transparent bg-gradient-to-r ${meta.accentGradient}`}>
                      {meta.title}
                    </span>
                  </h1>
                  <span className={`hidden sm:inline-block px-2 py-0.5 rounded-full ${meta.badgeBg} text-[9px] font-mono font-bold tracking-wider shrink-0`}>
                    {meta.version}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-500 hidden sm:flex items-center gap-2 truncate">
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    ONLINE
                  </span>
                  <span>•</span>
                  <span className="truncate">{meta.statusText}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Theme Badge + App Switcher + User Pill + Devfolio SentientAction Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            
            {/* White Theme Personality Badge */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/90 text-[10px] font-mono text-slate-600 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span className="font-semibold">{meta.themeName}</span>
            </div>

            {/* Quick App Switcher Dropdown */}
            <div className="relative" ref={switcherRef}>
              <button
                onClick={() => setIsSwitcherOpen(prev => !prev)}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 text-xs font-mono font-bold transition-all shadow-xs"
                title="Switch to another standalone app"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Switch App</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSwitcherOpen && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-2xl p-2 shadow-2xl z-50 space-y-1 text-slate-800">
                  <div className="px-3 py-1.5 text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 flex items-center justify-between">
                    <span>Standalone Apps (3D Flip)</span>
                    <span className="text-indigo-600">White Themes</span>
                  </div>
                  {Object.entries(STANDALONE_APPS_META)
                    .filter(([id]) => id !== pageId && id !== 'studio' && id !== 'articles')
                    .map(([id, app]) => (
                      <button
                        key={id}
                        onClick={() => {
                          setIsSwitcherOpen(false);
                          onSwitchApp(id);
                        }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 text-left transition-colors group"
                      >
                        <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 group-hover:scale-105 transition-transform shrink-0">
                          {app.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-mono font-bold text-slate-900 truncate flex items-center justify-between">
                            <span>{app.title}</span>
                            <span className="text-[8px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-600 border border-indigo-200 font-bold">
                              ⟲ 3D
                            </span>
                          </div>
                          <div className="text-[9px] text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
                            <span className="text-indigo-600 font-semibold">{app.themeName}</span>
                            <span>•</span>
                            <span className="truncate">{app.subtitle}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>

            {/* Verified User Profile Pill */}
            {user ? (
              <div className="hidden lg:flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3 py-1.5 shadow-2xs">
                <img 
                  src={user.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'} 
                  alt={user.name} 
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-indigo-500/50" 
                />
                <span className="text-xs font-mono font-bold text-slate-700 truncate max-w-[120px]">
                  {user.name.split(' ')[0]}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  VERIFIED
                </span>
              </div>
            ) : null}

            {/* PRIMARY PROMINENT DEVFOLIO-STYLE SENTIENT ACTION BUTTON */}
            <button
              onClick={onFlipBack}
              disabled={isFlipping}
              className={`group/btn relative overflow-hidden flex flex-col items-center justify-center rounded-full border border-white/20 transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] py-2 px-5 sm:py-2.5 sm:px-6 min-w-[140px] bg-gradient-to-r ${meta.accentGradient} ${meta.buttonShadow} shadow-md hover:shadow-lg`}
              title="Return to JINCX DevFolio OS (Esc)"
            >
              {/* Devfolio Gloss Sheen Sweep */}
              <div className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700 pointer-events-none" />

              <div className="relative z-10 flex items-center gap-2">
                <div className="p-1 rounded-full bg-white/20 group-hover/btn:scale-105 transition-transform duration-300">
                  <RotateCcw className="w-3.5 h-3.5 text-white group-hover/btn:-rotate-180 transition-transform duration-500" />
                </div>
                <div className="text-left">
                  <span className="block font-black uppercase tracking-wider text-white text-[10.5px]">
                    Return to JINCX OS
                  </span>
                  <span className="block text-[8px] font-medium text-white/80 uppercase tracking-wide">
                    Esc // DevFolio_Hub
                  </span>
                </div>
              </div>
            </button>
          </div>

        </div>
      </header>

      {/* ==================================================================== */}
      {/* STANDALONE APP MAIN CONTENT CONTAINER                                */}
      {/* ==================================================================== */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 pb-24">
        
        {/* DEVFOLIO-STYLE WHITE THEME COMMAND DIRECTORY HUB CARD */}
        <div className="bg-white/85 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-4 sm:p-5 shadow-lg shadow-slate-200/40 mb-6 relative overflow-hidden group">
          <div className={`absolute top-0 right-0 w-64 h-32 ${meta.ambientGlow1} rounded-full blur-2xl pointer-events-none -z-10`} />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 px-1">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${meta.badgeBg} text-[9.5px] font-mono font-black uppercase tracking-[0.25em]`}>
                  <Sparkles className="w-3 h-3" />
                  {meta.badge}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[9px] font-mono text-slate-600 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {meta.themeName}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span className={`bg-clip-text text-transparent bg-gradient-to-r ${meta.accentGradient}`}>
                  {meta.title}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {meta.subtitle}
              </p>
            </div>

            {/* Devfolio Style Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {/* Telemetry Capsule */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-600 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Runtime: <strong className="text-emerald-600">Active</strong></span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">{meta.version}</span>
              </div>

              {/* App Switcher button */}
              <button
                onClick={() => setIsSwitcherOpen(prev => !prev)}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 text-slate-700 text-xs font-mono font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Switch App</span>
              </button>

              {/* Primary Action button */}
              <button
                onClick={onFlipBack}
                className={`px-4 py-1.5 rounded-full bg-gradient-to-r ${meta.accentGradient} text-white font-mono font-bold text-xs shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Back to OS</span>
              </button>
            </div>
          </div>
        </div>

        {/* Child Subpage Application */}
        {children}
      </main>

      {/* ==================================================================== */}
      {/* FLOATING ACTION PILL TO FLIP BACK TO MAIN OS (DEVFOLIO WHITE STYLE)  */}
      {/* ==================================================================== */}
      <aside className="fixed bottom-6 right-6 z-50 animate-bounce-subtle pointer-events-auto">
        <button
          onClick={onFlipBack}
          disabled={isFlipping}
          className="group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 hover:bg-white border border-slate-200/90 hover:border-indigo-400 text-slate-900 shadow-xl shadow-slate-300/40 backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95"
          title="Flip back to JINCX DevFolio OS (Esc)"
          aria-label="Flip back to JINCX DevFolio OS"
        >
          {/* Subtle Ambient Pulse Ring */}
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 opacity-20 group-hover:opacity-40 blur-xs transition duration-300 pointer-events-none" />
          
          <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 group-hover:-rotate-180 transition-transform duration-500">
            <RotateCcw className="w-4 h-4" />
          </div>

          <div className="relative flex flex-col text-left">
            <span className="font-mono text-xs font-black uppercase tracking-wider text-slate-900">
              Flip to JINCX OS
            </span>
            <span className="font-mono text-[9px] text-slate-500 -mt-0.5">
              Press Esc anytime
            </span>
          </div>

          <div className="relative hidden sm:flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-indigo-600 font-bold border border-slate-200">
            ⟲ 3D
          </div>
        </button>
      </aside>

    </div>
  );
};

export default StandaloneAppContainer;
