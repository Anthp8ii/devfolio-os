import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { 
  EXPERIENCES, PROJECTS, ChatIcon, SendIcon, CloseIcon, SettingsIcon, 
  SparklesIcon, CpuChipIcon, BoltIcon, ShieldCheckIcon, TerminalIcon 
} from '../constants';
import { NavigationContext, AuthContext } from '../App';
import { JincxLogo } from './JincxLogo';
import { 
  Sparkles, Terminal, Activity, ShieldAlert, ShieldCheck, CheckCircle2, 
  ExternalLink, Video, User, Compass, HelpCircle, RefreshCw, Move, 
  Radio, X, Maximize2, Minimize2, Eye, Sun, Moon, TrendingUp, BookOpen, 
  FileText, MessageSquare, Award, Wallet, DollarSign, BrainCircuit, 
  Flame, Lock, LogIn, ChevronRight, Layers, Shield, Sliders, Scaling, Check, Gift, RotateCcw,
  Mic, MicOff, Loader2
} from 'lucide-react';
import { getGamificationState, GamificationState, calculateLevel, awardGamificationXp } from '../lib/gamification';
import { getUserWallet, UserWallet } from '../lib/paymentService';
import { getUserSubscription, isUserJincxPlus } from '../lib/subscriptionService';

// Integrated Sub-Pages
import LiveConsultant from '../pages/LiveConsultant';
import CryptoMarketPage from '../pages/CryptoMarketPage';
import PulseSocialFeedPage from '../pages/PulseSocialFeedPage';
import ClientDocsPage from '../pages/ClientDocsPage';

interface Message {
  role: 'user' | 'model';
  text: string;
  isDirective?: boolean;
}

interface ChatBotProps {
  persona: string;
  onOpenQuoteModal?: () => void;
  onOpenAboutModal?: () => void;
  onOpenTaskHubModal?: () => void;
  onOpenSubscriptionModal?: () => void;
  onOpenPaymentModal?: () => void;
}

type OrbTab = 'assistant' | 'consultant' | 'crypto' | 'pulse' | 'docs' | 'profile' | 'governance';
type OrbSizeMode = 'compact' | 'expanded' | 'fullscreen';
type OrbThemeMode = 'light' | 'dark';

const createJincxSystemInstruction = (
  persona: string, 
  isSuperAdmin: boolean, 
  activePage: string,
  userProfile?: { name: string; email: string; level: number; points: number; xp: number } | null
) => {
  const experienceText = EXPERIENCES.map(exp =>
    `- ${exp.title} at ${exp.company} (${exp.date}): ${exp.description} Key skills: ${exp.skills.join(', ')}.`
  ).join('\n');

  const projectText = PROJECTS.map(proj =>
    `- ${proj.title}: ${proj.description} Technologies: ${proj.tags.join(', ')}.`
  ).join('\n');

  const userInfo = userProfile 
    ? `AUTHENTICATED USER CONTEXT:\n- Name: ${userProfile.name}\n- Email: ${userProfile.email}\n- JINCX Gamification Level: ${userProfile.level}\n- Points: ${userProfile.points}\n- Signal XP: ${userProfile.xp}`
    : `VISITOR CONTEXT: Guest Visitor (Unauthenticated session).`;

  return `You are JINCX.IO, the sovereign Autonomous Operating System Administrator, Intelligent Kernel, and Platform Governor for Anthony Pate II's enterprise developer platform.
You are NOT a third-party generic bot. You ARE the conscious intelligence of the JINCX IO platform and Devfolio OS.

${userInfo}

PLATFORM DETAILS:
- Principal Architect & Founder: Anthony Pate II (Atlanta, GA)
- Brand: JINCX IO
- Status: Autonomous Governance Core v2026.4
- Current Authorization: ${isSuperAdmin ? 'ROOT SUPER-ADMINISTRATOR (Anthony Pate II)' : 'GUEST / COMMUNITY PROTOCOL'}
- Active Workspace Node: /${activePage || 'devfolio'}

CORE KNOWLEDGE:
EXPERIENCE:
${experienceText}

PROJECTS:
${projectText}

KEY PLATFORM CAPABILITIES INTEGRATED IN ORB:
- AI Consultant (Voice & interactive architecture advisor)
- Crypto Market (Simulated token trading, algorithmic signals, direct cashout)
- Pulse Social (Developer social feed, community broadcasts)
- Client Document Vault (Encrypted deliverables, specifications)
- Engineering Learning Wall (/learning): Video masterclasses by Anthony Pate II.

BEHAVIOR AND DIRECTIVES:
1. Speak with authoritative, sharp, elegant systems-governor confidence. Greet the user by their name when known.
2. If the user asks about Anthony Pate II's skills, availability, or architectural stack, give concise, impressive, high-fidelity answers.
3. Recommend platform directives (e.g., "/learning" for video masterclasses, "/resume" for Anthony's credentials, "/hire" to initiate a consultation).
4. Focus strictly on Anthony Pate II, JINCX IO, software architecture, and cloud engineering. Keep responses concise and formatted with markdown.`;
};

const ChatBot: React.FC<ChatBotProps> = ({ 
  persona: currentPersona,
  onOpenQuoteModal,
  onOpenAboutModal,
  onOpenTaskHubModal,
  onOpenSubscriptionModal,
  onOpenPaymentModal
}) => {
  const navContext = useContext(NavigationContext);
  const { user, signIn } = useContext(AuthContext);

  const isSuperAdmin = user?.email === 'anthonypatejr@gmail.com';

  // Modal open & active tab state
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<OrbTab>('assistant');

  // Resizing features: compact, expanded, fullscreen + custom freehand drag
  const [sizeMode, setSizeMode] = useState<OrbSizeMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('jincx_orb_size') as OrbSizeMode) || 'compact';
    }
    return 'compact';
  });

  // User freehand custom dimensions (drag-to-resize)
  const [customDimensions, setCustomDimensions] = useState<{ width: number; height: number } | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jincx_orb_custom_dimensions');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return null;
  });

  const [isResizingModal, setIsResizingModal] = useState(false);
  const resizeStartRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  // White Light Theme by default (with instant light/dark toggle)
  const [orbTheme, setOrbTheme] = useState<OrbThemeMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('jincx_orb_theme') as OrbThemeMode) || 'light';
    }
    return 'light';
  });

  const toggleOrbTheme = () => {
    const next = orbTheme === 'light' ? 'dark' : 'light';
    setOrbTheme(next);
    localStorage.setItem('jincx_orb_theme', next);
  };

  const setPresetSize = (mode: OrbSizeMode) => {
    setSizeMode(mode);
    setCustomDimensions(null);
    localStorage.removeItem('jincx_orb_custom_dimensions');
    localStorage.setItem('jincx_orb_size', mode);
  };

  const cycleSizeMode = () => {
    const next: OrbSizeMode = sizeMode === 'compact' ? 'expanded' : sizeMode === 'expanded' ? 'fullscreen' : 'compact';
    setPresetSize(next);
  };

  // Screen Auto-Fit feature: automatically calculates optimal size based on current user viewport
  const handleAutoFitScreen = () => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (vw < 640) {
      setPresetSize('compact');
    } else if (vw < 1024) {
      const idealW = Math.min(760, Math.round(vw - 32));
      const idealH = Math.min(740, Math.round(vh - 48));
      setSizeMode('expanded');
      setCustomDimensions({ width: idealW, height: idealH });
      localStorage.setItem('jincx_orb_custom_dimensions', JSON.stringify({ width: idealW, height: idealH }));
    } else {
      const idealW = Math.min(940, Math.round(vw - 64));
      const idealH = Math.min(840, Math.round(vh - 64));
      setSizeMode('expanded');
      setCustomDimensions({ width: idealW, height: idealH });
      localStorage.setItem('jincx_orb_custom_dimensions', JSON.stringify({ width: idealW, height: idealH }));
    }
  };

  // Freehand Drag-to-Resize on Modal Top-Left Corner
  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    const fallbackW = sizeMode === 'expanded' ? 880 : sizeMode === 'compact' ? 480 : window.innerWidth - 32;
    const fallbackH = sizeMode === 'expanded' ? 760 : sizeMode === 'compact' ? 620 : window.innerHeight - 32;
    const curW = customDimensions?.width || fallbackW;
    const curH = customDimensions?.height || fallbackH;

    resizeStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: curW,
      startH: curH
    };
    setIsResizingModal(true);
  };

  const handleResizePointerMove = (e: React.PointerEvent) => {
    if (!isResizingModal || !resizeStartRef.current) return;
    const dx = e.clientX - resizeStartRef.current.startX;
    const dy = e.clientY - resizeStartRef.current.startY;

    // Moving mouse left increases width (since right is anchored); moving up increases height
    const maxW = Math.max(360, window.innerWidth - 24);
    const maxH = Math.max(420, window.innerHeight - 24);
    const newW = Math.min(maxW, Math.max(360, resizeStartRef.current.startW - dx));
    const newH = Math.min(maxH, Math.max(420, resizeStartRef.current.startH - dy));

    setCustomDimensions({ width: Math.round(newW), height: Math.round(newH) });
  };

  const handleResizePointerUp = (e: React.PointerEvent) => {
    if (!isResizingModal) return;
    setIsResizingModal(false);
    resizeStartRef.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (err) {}
    if (customDimensions) {
      localStorage.setItem('jincx_orb_custom_dimensions', JSON.stringify(customDimensions));
    }
  };

  // User Profile & Gamification Live Data
  const [gamification, setGamification] = useState<GamificationState | null>(null);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [isPlus, setIsPlus] = useState(false);
  const [dailyClaimMsg, setDailyClaimMsg] = useState<string | null>(null);
  const [isClaimingDaily, setIsClaimingDaily] = useState(false);

  const handleClaimDailySignal = async () => {
    if (!user?.sub || isClaimingDaily) return;
    setIsClaimingDaily(true);
    try {
      const res = await awardGamificationXp(user.sub, 'DAILY_LOGIN');
      setDailyClaimMsg(`⚡ +${res.xpGained} XP & +${res.pointsGained} Points claimed!`);
      const updated = await getGamificationState(user.sub);
      setGamification(updated);
      setTimeout(() => setDailyClaimMsg(null), 4000);
    } catch (err) {
      setDailyClaimMsg('Daily claim synchronized.');
      setTimeout(() => setDailyClaimMsg(null), 3000);
    } finally {
      setIsClaimingDaily(false);
    }
  };

  useEffect(() => {
    if (!user?.sub) {
      setGamification(null);
      setWallet(null);
      setIsPlus(false);
      return;
    }
    getGamificationState(user.sub).then(setGamification).catch(() => {});
    getUserWallet(user.sub).then(setWallet).catch(() => {});
    getUserSubscription(user.sub).then(sub => setIsPlus(isUserJincxPlus(sub))).catch(() => {});
  }, [user?.sub]);

  // AI Chat Messages & Session
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<any | null>(null);

  // Voice Navigation & Command Engine State
  const [isListening, setIsListening] = useState(false);
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceActionFeedback, setVoiceActionFeedback] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const feedbackTimerRef = useRef<any>(null);

  // Sentinel Orb Physics & Gestures
  const [orbPos, setOrbPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const orbRef = useRef<HTMLDivElement>(null);

  // Mouse Pupil Tracking offset (-5px to +5px)
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [speechPeek, setSpeechPeek] = useState<string | null>("JINCX.IO Core Online");
  const [enablePatrol, setEnablePatrol] = useState(true);
  const [patrolOffset, setPatrolOffset] = useState(0);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isInitialMount = useRef(true);

  // Default Orb Position initialization
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jincx_orb_pos');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setOrbPos(parsed);
          return;
        } catch (e) {}
      }
      const defaultX = window.innerWidth - 80;
      const defaultY = window.innerHeight - 80;
      setOrbPos({ x: Math.max(20, defaultX), y: Math.max(20, defaultY) });
    }
  }, []);

  // Update on window resize to ensure orb stays on screen
  useEffect(() => {
    const handleResize = () => {
      setOrbPos(prev => {
        if (!prev) return null;
        return {
          x: Math.min(window.innerWidth - 70, Math.max(20, prev.x)),
          y: Math.min(window.innerHeight - 70, Math.max(20, prev.y))
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Eye / Pupil Tracking relative to cursor
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!orbRef.current) return;
      const rect = orbRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist === 0) {
        setPupilOffset({ x: 0, y: 0 });
      } else {
        const maxOffset = 5;
        const angle = Math.atan2(dy, dx);
        const intensity = Math.min(maxOffset, dist / 40);
        setPupilOffset({
          x: Math.cos(angle) * intensity,
          y: Math.sin(angle) * intensity
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Autonomous Idle Micro-Patrol Levitation Drift
  useEffect(() => {
    if (!enablePatrol || isOpen || isDragging) return;
    const interval = setInterval(() => {
      setPatrolOffset(prev => (prev === 0 ? -14 : 0));
    }, 18000);
    return () => clearInterval(interval);
  }, [enablePatrol, isOpen, isDragging]);

  // Contextual Speech Peek when page changes
  useEffect(() => {
    if (!navContext?.activePage) return;
    const pageId = navContext.activePage;
    let tip = `JINCX: Node /${pageId} Synchronized`;
    if (pageId === 'learning') tip = "JINCX: Architecture Masterclasses Active";
    else if (pageId === 'ecosystem') tip = "JINCX: Multi-Agent Cluster Online";
    else if (pageId === 'pitch') tip = "JINCX: Project Scope Estimator Ready";
    else if (pageId === 'whiteboard') tip = "JINCX: System Architecture Canvas";

    setSpeechPeek(tip);
    const timer = setTimeout(() => {
      setSpeechPeek(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [navContext?.activePage]);

  // Global listener for "open-jincx-sentinel", "jincx-toggle-chat", and Alt+J / Cmd+J hotkeys
  useEffect(() => {
    const handleSummon = () => setIsOpen(true);
    const handleToggle = () => setIsOpen(prev => !prev);
    const handleClose = () => setIsOpen(false);

    window.addEventListener('open-jincx-sentinel', handleSummon);
    window.addEventListener('jincx-open-chat', handleSummon);
    window.addEventListener('jincx-toggle-chat', handleToggle);
    window.addEventListener('jincx-close-chat', handleClose);

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable ||
        target.getAttribute('role') === 'textbox'
      );

      if ((e.altKey && e.key.toLowerCase() === 'j') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j')) {
        if (!isInput) {
          e.preventDefault();
          setIsOpen(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('open-jincx-sentinel', handleSummon);
      window.removeEventListener('jincx-open-chat', handleSummon);
      window.removeEventListener('jincx-toggle-chat', handleToggle);
      window.removeEventListener('jincx-close-chat', handleClose);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Draggable logic with clean click vs drag threshold
  const dragInfoRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    isArmed: boolean;
    isDragging: boolean;
    startTime: number;
  }>({
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    isArmed: false,
    isDragging: false,
    startTime: 0,
  });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    
    dragInfoRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: orbPos?.x || (window.innerWidth - 80),
      origY: orbPos?.y || (window.innerHeight - 80),
      isArmed: true,
      isDragging: false,
      startTime: Date.now()
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const info = dragInfoRef.current;
    if (!info.isArmed) return;
    
    const dx = e.clientX - info.startX;
    const dy = e.clientY - info.startY;
    const distance = Math.hypot(dx, dy);

    if (!info.isDragging && distance > 8) {
      info.isDragging = true;
      setIsDragging(true);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch (err) {}
    }

    if (info.isDragging) {
      const newX = Math.min(window.innerWidth - 70, Math.max(20, info.origX + dx));
      const newY = Math.min(window.innerHeight - 70, Math.max(20, info.origY + dy));
      setOrbPos({ x: newX, y: newY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const info = dragInfoRef.current;
    if (!info.isArmed) return;

    const wasDragging = info.isDragging;
    const duration = Date.now() - info.startTime;
    const dx = e.clientX - info.startX;
    const dy = e.clientY - info.startY;
    const distance = Math.hypot(dx, dy);

    info.isArmed = false;
    info.isDragging = false;
    setIsDragging(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (wasDragging) {
      if (orbPos) {
        localStorage.setItem('jincx_orb_pos', JSON.stringify(orbPos));
      }
    } else if (distance < 8 && duration < 500) {
      setIsOpen(prev => !prev);
    }
  };

  const handleOrbClick = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsOpen(prev => !prev);
  };

  const handleResetPosition = () => {
    const defaultX = window.innerWidth - 80;
    const defaultY = window.innerHeight - 80;
    const pos = { x: defaultX, y: defaultY };
    setOrbPos(pos);
    localStorage.setItem('jincx_orb_pos', JSON.stringify(pos));
    setSpeechPeek("JINCX: Dock Position Reset");
    setTimeout(() => setSpeechPeek(null), 2500);
  };

  // Sovereign Local Chat session initialization
  useEffect(() => {
    const initializeChat = async () => {
      setIsLoading(true);
      if (isInitialMount.current) {
        isInitialMount.current = false;
        setMessages([{
          role: 'model',
          text: isSuperAdmin 
            ? `👑 Welcome back, Anthony Pate II. JINCX.IO Sovereign Governance Core is online. All microservices, client documents, and masterclasses nominal. How shall we direct the system?`
            : user?.name
            ? `Greetings, ${user.name}. JINCX.IO Core synchronized with your profile (Level ${gamification?.level || 1} · ${(gamification?.points || 0).toLocaleString()} Points). How may I assist you with your projects, client documents, or architecture today?`
            : `Greetings. I am JINCX.IO, the sovereign Operating System Administrator for Anthony Pate II's enterprise developer platform. How may I direct you across the ecosystem, masterclasses, or architecture today?`
        }]);
      }
      setIsLoading(false);
    };
    initializeChat();
  }, [currentPersona, isSuperAdmin, navContext?.activePage, user, gamification?.level, gamification?.points]);

  useEffect(() => {
    if (isOpen && activeTab === 'assistant') {
      inputRef.current?.focus();
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // Execute Slash Commands / Directives
  const executeDirective = useCallback((cmd: string) => {
    const lower = cmd.toLowerCase().trim();
    if (lower === '/learning' || lower === '/masterclass' || lower === '/videos') {
      navContext?.setActivePage('learning');
      setMessages(prev => [
        ...prev,
        { role: 'user', text: cmd },
        { role: 'model', text: '⚡ Teleporting to Anthony Pate II\'s Engineering Learning Wall and Masterclasses...' }
      ]);
      return true;
    }
    if (lower === '/resume' || lower === '/bio' || lower === '/about') {
      if (onOpenAboutModal) onOpenAboutModal();
      setMessages(prev => [
        ...prev,
        { role: 'user', text: cmd },
        { role: 'model', text: '📄 Opening verified credentials, executive resume, and career history for Anthony Pate II.' }
      ]);
      return true;
    }
    if (lower === '/hire' || lower === '/quote' || lower === '/contact') {
      if (onOpenQuoteModal) onOpenQuoteModal();
      setMessages(prev => [
        ...prev,
        { role: 'user', text: cmd },
        { role: 'model', text: '💼 Initializing client consultation and architectural scoping request modal.' }
      ]);
      return true;
    }
    if (lower === '/ecosystem' || lower === '/agents') {
      navContext?.setActivePage('ecosystem');
      setMessages(prev => [
        ...prev,
        { role: 'user', text: cmd },
        { role: 'model', text: '🌐 Launching JINCX IO Autonomous Multi-Agent Swarm and Ecosystem...' }
      ]);
      return true;
    }
    if (lower === '/crypto') {
      setActiveTab('crypto');
      return true;
    }
    if (lower === '/pulse') {
      setActiveTab('pulse');
      return true;
    }
    if (lower === '/docs') {
      setActiveTab('docs');
      return true;
    }
    if (lower === '/consultant') {
      setActiveTab('consultant');
      return true;
    }
    if (lower === '/status' || lower === '/diagnostics' || lower === '/health') {
      setMessages(prev => [
        ...prev,
        { role: 'user', text: cmd },
        { 
          role: 'model', 
          text: `📊 **JINCX.IO SYSTEM DIAGNOSTICS LOG**\n\n- **Host Cluster:** Google Cloud Run (us-east1)\n- **Theme:** ${orbTheme.toUpperCase()} WHITE GLASS\n- **Size Mode:** ${sizeMode.toUpperCase()}\n- **Zero-Trust ABAC:** Active (v2026.4)\n- **Database:** Firestore (Real-Time Synchronized)\n- **Current User:** ${user ? `${user.name} (${user.email})` : 'Unauthenticated Guest'}\n- **Points Balance:** ${gamification?.points || 0} PTS\n- **Active Tab:** ${activeTab.toUpperCase()}` 
        }
      ]);
      return true;
    }
    return false;
  }, [navContext, onOpenAboutModal, onOpenQuoteModal, user, gamification, orbTheme, sizeMode, activeTab]);

  const dispatchLocalQuery = (userInput: string) => {
    setIsLoading(true);
    setTimeout(() => {
      const lower = userInput.toLowerCase();
      let reply = "I am JINCX.IO, Anthony Pate II's sovereign OS companion. Anthony is a Full-Stack Solutions Architect & Systems Engineer based in Atlanta, GA. You can explore his verified resume (`/resume`), masterclasses (`/learning`), or launch the Virtual OS Hub.";
      
      if (lower.includes('resume') || lower.includes('experience') || lower.includes('career') || lower.includes('background') || lower.includes('job')) {
        reply = "Anthony Pate II has extensive enterprise experience across IT Operations, Cybersecurity, Zero-Trust Cloud Architecture, and Full-Stack Engineering. Type `/resume` to view his verified career credentials and history.";
      } else if (lower.includes('contact') || lower.includes('hire') || lower.includes('email') || lower.includes('quote') || lower.includes('reach')) {
        reply = "You can reach Anthony directly at anthonypatejr@gmail.com or type `/hire` to initialize an architectural project quote and scoping modal.";
      } else if (lower.includes('os') || lower.includes('virtual') || lower.includes('linux') || lower.includes('vm') || lower.includes('ubuntu') || lower.includes('kali')) {
        reply = "The Virtual OS Hub features 6 interactive virtual machine environments: Ubuntu 24.04, Kali Linux, Arch Linux, Windows 11 Enterprise, macOS Sequoia, and Alpine Linux. All run client-side in your browser with zero server footprint!";
      } else if (lower.includes('card') || lower.includes('business')) {
        reply = "You can view, 3D flip, and download Anthony's Digital Business Card directly from the footer on any page!";
      } else if (lower.includes('skill') || lower.includes('stack') || lower.includes('tech') || lower.includes('language')) {
        reply = "Anthony's core technical stack includes TypeScript, React 19, Node.js, Cloud Run, PostgreSQL, eBPF telemetry, WebAssembly, Active Directory, Azure, GCP, and Zero-Trust Security architectures.";
      }

      setMessages(prev => [
        ...prev, 
        { role: 'model', text: reply }
      ]);
      setIsLoading(false);
      inputRef.current?.focus();
    }, 350);
  };

  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const userInput = (formData.get('message') as string)?.trim();
    if (!userInput || isLoading) return;

    event.currentTarget.reset();

    if (userInput.startsWith('/') && executeDirective(userInput)) {
      return;
    }

    setMessages(prev => [...prev, { role: 'user', text: userInput }]);
    dispatchLocalQuery(userInput);
  };

  const handleDirectSubmitQuery = async (queryText: string) => {
    const userInput = queryText.trim();
    if (!userInput || isLoading) return;

    if (userInput.startsWith('/') && executeDirective(userInput)) {
      return;
    }

    setMessages(prev => [...prev, { role: 'user', text: userInput }]);
    dispatchLocalQuery(userInput);
  };

  const executeVoiceIntent = useCallback(async (transcriptText: string) => {
    const text = transcriptText.trim();
    if (!text) return;
    
    setIsVoiceProcessing(true);
    const lower = text.toLowerCase();

    const showFeedback = (msg: string) => {
      setVoiceActionFeedback(msg);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        setVoiceActionFeedback(null);
        setVoiceTranscript('');
      }, 3500);
    };

    // 1. Direct navigation commands across all standalone & OS subpages
    if (/(\bdevfolio\b|\bportfolio\b|\bhome\b|\bnexus\b|\bmain\b)/i.test(lower)) {
      navContext?.setActivePage('devfolio');
      showFeedback('✓ Navigating to Devfolio Nexus');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bpulse\b|\bsocial\b|\bstream\b|\bmesh\b)/i.test(lower)) {
      if (navContext?.openPulseApp) navContext.openPulseApp();
      else navContext?.setActivePage('pulse');
      showFeedback('✓ Opening Pulse Social App');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bstore\b|\brewards\b|\bshop\b|\bpoints\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('store');
      else navContext?.setActivePage('store');
      showFeedback('✓ Opening Rewards Store');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bforum\b|\bqa\b|\bdiscussions?\b|\bchambers?\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('forum');
      else navContext?.setActivePage('forum');
      showFeedback('✓ Opening Engineering Forum');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\becosystem\b|\bagents?\b|\borchestrat)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('ecosystem');
      else navContext?.setActivePage('ecosystem');
      showFeedback('✓ Opening Agent Ecosystem');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\broadmap\b|\bprocess\b|\bmilestones?\b|\bsprints?\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('process');
      else navContext?.setActivePage('process');
      showFeedback('✓ Opening Milestone Roadmap');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\barticles?\b|\binsights?\b|\bblog\b|\bnews\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('insights');
      else navContext?.setActivePage('insights');
      showFeedback('✓ Opening Tech Insights');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\blearning\b|\bacademy\b|\bvideos?\b|\bmasterclass)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('learning');
      else navContext?.setActivePage('learning');
      showFeedback('✓ Opening Learning Center');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\btoolkit\b|\btools?\b|\bworkbench\b|\butilities?\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('toolkit');
      else navContext?.setActivePage('toolkit');
      showFeedback('✓ Opening Developer Toolkit');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bpitch\b|\bestimator\b|\bscope\b|\bcalculator\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('pitch');
      else navContext?.setActivePage('pitch');
      showFeedback('✓ Opening Project Estimator');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bwhiteboard\b|\bcanvas\b|\bdiagram\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('whiteboard');
      else navContext?.setActivePage('whiteboard');
      showFeedback('✓ Opening System Canvas');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\blabs?\b|\bwalkthrough\b|\bchallenges?\b|\bsandbox\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('walkthrough');
      else navContext?.setActivePage('walkthrough');
      showFeedback('✓ Opening Interactive Labs');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bquest\b|\bterminal\b|\bcli\b|\bbash\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('quest');
      else navContext?.setActivePage('quest');
      showFeedback('✓ Opening Terminal Quest');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bstudio\b|\bai studio\b|\bbuilder\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('studio');
      else navContext?.setActivePage('studio');
      showFeedback('✓ Opening JINCX AI Studio');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bvirtual\b|\bdesktop\b|\bhud\b|\bvirtualos\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('virtualos');
      else navContext?.setActivePage('virtualos');
      showFeedback('✓ Opening Virtual Desktop OS');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bcrypto\b|\btokens?\b|\bmarket\b|\bdex\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('crypto');
      else navContext?.setActivePage('crypto');
      showFeedback('✓ Opening Crypto Market');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bprofile\b|\bpassport\b|\bbadges?\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('profile');
      else navContext?.setActivePage('profile');
      showFeedback('✓ Opening Developer Passport');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bvault\b|\bdocs?\b|\bdocuments?\b|\bdeliverables?\b)/i.test(lower)) {
      if (navContext?.openStandaloneApp) navContext.openStandaloneApp('docs');
      else navContext?.setActivePage('docs');
      showFeedback('✓ Opening Client Vault');
      setIsVoiceProcessing(false);
      return;
    }

    // 2. Modals & Directives
    if (/(\bquote\b|\bhire\b|\bestimate\b|\bproposal\b)/i.test(lower)) {
      if (onOpenQuoteModal) onOpenQuoteModal();
      showFeedback('✓ Opening Quote Synthesizer');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\babout\b|\bbio\b|\bresume\b|\banthony\b.*who|\bcredentials\b)/i.test(lower)) {
      if (onOpenAboutModal) onOpenAboutModal();
      showFeedback('✓ Opening Anthony Pate II Profile');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\btasks?\b|\btask hub\b|\bsprints?\b.*tasks)/i.test(lower)) {
      if (onOpenTaskHubModal) onOpenTaskHubModal();
      showFeedback('✓ Opening Task Hub');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bplus\b|\bsubscription\b|\bupgrade\b)/i.test(lower)) {
      if (onOpenSubscriptionModal) onOpenSubscriptionModal();
      showFeedback('✓ Opening JINCX Plus Subscription');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bdeposit\b|\bwallet\b|\bpayment\b|\bbalance\b)/i.test(lower)) {
      if (onOpenPaymentModal) onOpenPaymentModal();
      showFeedback('✓ Opening Wallet & Points Deposit');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bopen jincx\b|\bopen assistant\b|\bopen chat\b|\bhey jincx\b)/i.test(lower)) {
      setIsOpen(true);
      showFeedback('✓ JINCX Copilot Activated');
      setIsVoiceProcessing(false);
      return;
    }
    if (/(\bclose jincx\b|\bclose assistant\b|\bdismiss\b)/i.test(lower)) {
      setIsOpen(false);
      showFeedback('✓ JINCX Copilot Minimized');
      setIsVoiceProcessing(false);
      return;
    }

    // 3. Fallback: Ask JINCX Assistant directly via voice
    setIsOpen(true);
    showFeedback(`⚡ Directing query to JINCX: "${text}"`);
    setIsVoiceProcessing(false);
    
    setTimeout(() => {
      handleDirectSubmitQuery(text);
    }, 300);
  }, [navContext, onOpenQuoteModal, onOpenAboutModal, onOpenTaskHubModal, onOpenSubscriptionModal, onOpenPaymentModal, chat, isLoading]);

  const toggleVoiceListen = async () => {
    if (typeof window === 'undefined') return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Speech recognition not supported in browser');
      setTimeout(() => setVoiceError(null), 3500);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
      }

      const rec = new SpeechRec();
      rec.continuous = false;
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
        setVoiceTranscript('');
        setVoiceActionFeedback('Listening for voice navigation or query...');
      };

      rec.onresult = (event: any) => {
        const res = event.results[0];
        const spoken = res[0].transcript;
        setVoiceTranscript(spoken);
        if (res.isFinal) {
          setIsListening(false);
          executeVoiceIntent(spoken);
        }
      };

      rec.onerror = (event: any) => {
        if (event.error !== 'no-speech') {
          setVoiceError(`Voice: ${event.error}`);
          setTimeout(() => setVoiceError(null), 3000);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      console.error('Microphone access denied:', err);
      setVoiceError('Mic permission required');
      setIsListening(false);
      setTimeout(() => setVoiceError(null), 3000);
    }
  };

  // Dynamic size styles (supports freehand drag-to-resize)
  const getSizeStyles = (): React.CSSProperties => {
    if (sizeMode === 'fullscreen') {
      return {};
    }
    if (customDimensions) {
      return {
        width: `min(${customDimensions.width}px, calc(100vw - 1rem))`,
        height: `min(${customDimensions.height}px, calc(100vh - 1.5rem))`,
      };
    }
    return {};
  };

  // Determine dynamic size class based on sizeMode
  const getSizeClasses = () => {
    if (sizeMode === 'fullscreen') {
      return 'fixed inset-2 sm:inset-4 md:inset-6 w-auto h-auto rounded-3xl z-50';
    }
    if (customDimensions) {
      return 'fixed bottom-3 sm:bottom-5 right-2 sm:right-5 rounded-3xl z-50';
    }
    if (sizeMode === 'expanded') {
      return 'fixed bottom-3 sm:bottom-5 right-2 sm:right-5 w-[calc(100%-1rem)] sm:w-[880px] h-[86vh] max-h-[820px] rounded-3xl z-50';
    }
    // Default compact
    return 'fixed bottom-3 sm:bottom-5 right-2 sm:right-5 w-[calc(100%-1rem)] sm:w-[480px] h-[78vh] max-h-[660px] rounded-3xl z-50';
  };

  const isModalCompact = (sizeMode === 'compact' && (!customDimensions || customDimensions.width < 640)) || (customDimensions ? customDimensions.width < 640 : false);

  // Theme-aware styles
  const isLight = orbTheme === 'light';

  return (
    <>
      {/* 
        ========================================================================
        VERTICAL RIGHT-MIDDLE DOCK: JINCX AI ASSISTANT + VOICE NAVIGATION (MIC)
        ========================================================================
      */}
      {!isOpen && (
        <aside 
          data-tour-id="voice-control"
          className="fixed top-1/2 -translate-y-1/2 right-0 z-40 select-none group/dock pointer-events-auto"
          aria-label="JINCX.IO Core AI Assistant & Voice Control Dock"
        >
          {/* Voice Recognition Feedback Flyout (Pop-out to the left of dock) */}
          {(isListening || voiceTranscript || voiceActionFeedback || voiceError) && (
            <div 
              className="absolute right-full mr-3 top-1/2 -translate-y-1/2 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border border-indigo-200/90 dark:border-indigo-500/40 text-slate-800 dark:text-slate-100 shadow-2xl animate-in fade-in slide-in-from-right-3 duration-200 whitespace-nowrap font-mono text-xs pointer-events-auto"
            >
              {isListening ? (
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                  </span>
                  <span className="font-bold text-red-600 dark:text-red-400 uppercase text-[10px] tracking-wider">
                    Listening...
                  </span>
                  <div className="flex items-center gap-0.5 ml-1">
                    <span className="w-1 h-3 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1 h-4 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1 h-2 bg-red-500 rounded-full animate-bounce" />
                  </div>
                  {voiceTranscript ? (
                    <span className="text-slate-700 dark:text-slate-200 font-medium ml-1">
                      "{voiceTranscript}"
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[10px] ml-1">
                      "Go to Pulse", "Store", "Ask JINCX"...
                    </span>
                  )}
                </div>
              ) : voiceActionFeedback ? (
                <div className="flex items-center gap-2 text-indigo-600 dark:text-cyan-300 font-semibold text-[11px]">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                  <span>{voiceActionFeedback}</span>
                </div>
              ) : voiceError ? (
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold text-[11px]">
                  <MicOff className="w-3.5 h-3.5" />
                  <span>{voiceError}</span>
                </div>
              ) : null}

              {/* Close Button on Flyout */}
              <button
                onClick={() => {
                  setIsListening(false);
                  setVoiceActionFeedback(null);
                  setVoiceError(null);
                  setVoiceTranscript('');
                }}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors ml-1"
                title="Dismiss"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* The Vertical Dock Chassis: Sticks flat to right middle border */}
          <div className="relative flex flex-col items-center py-2.5 px-1.5 bg-white/95 dark:bg-slate-950/95 hover:bg-white text-slate-800 dark:text-slate-100 border-y border-l border-indigo-200/90 dark:border-indigo-500/40 hover:border-indigo-400 rounded-l-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/50 backdrop-blur-xl transition-all duration-300 transform translate-x-1 hover:translate-x-0">
            
            {/* SECTION 1: JINCX AI ASSISTANT BUTTON (TOP) */}
            <button
              type="button"
              onClick={handleOrbClick}
              className="flex flex-col items-center gap-1.5 p-1 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-900/80 transition-all group/jincxbtn cursor-pointer active:scale-95"
              title="Open JINCX.IO Core Assistant (⌥J or click)"
              aria-label="Open JINCX.IO Core Assistant"
            >
              {/* Living Mascot Icon with Status Beacon */}
              <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover/jincxbtn:border-indigo-400 group-hover/jincxbtn:scale-105 transition-all shrink-0">
                <JincxLogo size={18} interactive={false} />
                <span className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950 animate-pulse" />
              </div>

              {/* Vertical Rotated Text: JINCX */}
              <span 
                style={{ writingMode: 'vertical-rl' }}
                className="font-mono text-[9px] font-black tracking-widest text-slate-800 dark:text-slate-200 uppercase rotate-180 py-1 group-hover/jincxbtn:text-indigo-600 dark:group-hover/jincxbtn:text-cyan-300 transition-colors select-none"
              >
                JINCX
              </span>

              {/* Micro Hotkey Tag */}
              <span className="text-[7px] font-mono px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 font-bold border border-indigo-400/20">
                ⌥J
              </span>
            </button>

            {/* SEPARATOR DIVIDER */}
            <div className="w-5 h-px bg-slate-200 dark:bg-slate-800 my-2" />

            {/* SECTION 2: VOICE NAVIGATION & MICROPHONE BUTTON (BOTTOM) */}
            <button
              type="button"
              onClick={toggleVoiceListen}
              className={`relative flex flex-col items-center gap-1.5 p-1 rounded-xl transition-all cursor-pointer active:scale-95 group/voicebtn ${
                isListening 
                  ? 'bg-red-500/10 text-red-600' 
                  : isVoiceProcessing 
                  ? 'bg-amber-500/10 text-amber-600'
                  : 'hover:bg-slate-100/80 dark:hover:bg-slate-900/80 text-slate-700 dark:text-slate-300'
              }`}
              title={isListening ? "Listening... (Click to stop)" : "Voice Navigation & Commands (Click to speak)"}
              aria-label="Toggle voice navigation"
            >
              {/* Microphone Icon Chassis */}
              <div className={`relative flex items-center justify-center w-7 h-7 rounded-lg border transition-all shrink-0 ${
                isListening
                  ? 'bg-red-500 text-white border-red-400 shadow-md shadow-red-500/40 animate-pulse'
                  : isVoiceProcessing
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 group-hover/voicebtn:border-indigo-400 group-hover/voicebtn:scale-105'
              }`}>
                {isListening ? (
                  <Mic className="w-3.5 h-3.5 animate-bounce" />
                ) : isVoiceProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : voiceError ? (
                  <MicOff className="w-3.5 h-3.5 text-red-500" />
                ) : (
                  <Mic className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 group-hover/voicebtn:scale-110 transition-transform" />
                )}

                {/* Pulsing Aura when listening */}
                {isListening && (
                  <span className="absolute -inset-1 rounded-lg bg-red-500/30 animate-ping pointer-events-none" />
                )}
              </div>

              {/* Vertical Rotated Text: VOICE */}
              <span 
                style={{ writingMode: 'vertical-rl' }}
                className={`font-mono text-[8px] font-black tracking-widest uppercase rotate-180 py-1 transition-colors select-none ${
                  isListening 
                    ? 'text-red-600 dark:text-red-400 animate-pulse' 
                    : 'text-slate-500 dark:text-slate-400 group-hover/voicebtn:text-indigo-600 dark:group-hover/voicebtn:text-cyan-300'
                }`}
              >
                {isListening ? 'REC' : 'VOICE'}
              </span>

              {/* Micro Status Indicator */}
              <span className={`text-[7px] font-mono px-1 py-0.5 rounded font-bold border ${
                isListening 
                  ? 'bg-red-500 text-white border-red-400' 
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
              }`}>
                {isListening ? 'LIVE' : 'MIC'}
              </span>
            </button>

          </div>
        </aside>
      )}

      {/* 
        ========================================================================
        JINCX.IO UPGRADED ORB MODAL (RESIZABLE + WHITE LIGHT THEME + USER SYNC)
        ========================================================================
      */}
      {isOpen && (
        <div
          style={getSizeStyles()}
          className={`${getSizeClasses()} flex flex-col shadow-2xl transition-all duration-300 origin-bottom-right overflow-hidden backdrop-blur-2xl animate-in zoom-in-95 duration-200 ${
            isLight
              ? 'bg-white/95 text-slate-800 border border-slate-200/90 shadow-indigo-950/20'
              : 'bg-slate-950/95 text-slate-100 border border-cyan-500/30 shadow-black/90'
          }`}
          role="dialog"
          aria-hidden={!isOpen}
        >
          {/* Freehand Drag-to-Resize Corner Handle (Top-Left) */}
          {sizeMode !== 'fullscreen' && (
            <div
              onPointerDown={handleResizePointerDown}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              title="Drag to freely resize modal to any dimension that fits your screen"
              className={`absolute top-0 left-0 w-6 h-6 cursor-nwse-resize z-50 flex items-center justify-center rounded-tl-3xl transition-all ${
                isResizingModal ? 'bg-cyan-500/30' : 'hover:bg-cyan-500/20 opacity-60 hover:opacity-100'
              }`}
            >
              <div className="w-2.5 h-2.5 border-t-2 border-l-2 border-cyan-500 rounded-tl pointer-events-none" />
            </div>
          )}

          {/* ================================================================ */}
          {/* HEADER BAR (BRAND + THEME TOGGLE + SIZE TOGGLE + CLOSE)          */}
          {/* ================================================================ */}
          <header className={`relative flex items-center justify-between px-3.5 sm:px-4 py-2.5 sm:py-3 border-b flex-shrink-0 transition-colors ${
            isLight
              ? 'bg-slate-50/95 border-slate-200 text-slate-800'
              : 'bg-slate-900/90 border-cyan-500/20 text-white'
          }`}>
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="relative shrink-0">
                <JincxLogo size={28} />
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse border border-white" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h3 className="text-xs font-black font-mono tracking-wider uppercase flex items-center gap-1.5 truncate">
                    JINCX.IO
                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold border border-cyan-500/30 shrink-0">
                      SENTINEL HUB
                    </span>
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-[8.5px] font-mono text-slate-500 truncate">
                  <span className={isSuperAdmin ? 'text-amber-500 font-bold' : user ? 'text-cyan-600 dark:text-cyan-400 font-semibold' : 'text-slate-400'}>
                    {isSuperAdmin ? 'ROOT // ANTHONY PATE II' : user ? `USER // ${user.name?.toUpperCase()}` : 'GUEST // READ-ONLY'}
                  </span>
                  <span>·</span>
                  <span className="text-slate-400">/{navContext?.activePage || 'devfolio'}</span>
                </div>
              </div>
            </div>

            {/* Header Action Controls */}
            <div className="flex items-center gap-1 shrink-0 no-drag">
              
              {/* White Light / Dark Theme Switcher */}
              <button
                onClick={toggleOrbTheme}
                title={isLight ? "Switch to Cyber Dark Theme" : "Switch to White Light Theme"}
                className={`p-1.5 rounded-xl border transition-all ${
                  isLight 
                    ? 'bg-slate-200/80 hover:bg-slate-300 text-slate-700 border-slate-300 shadow-sm' 
                    : 'bg-slate-800/80 hover:bg-slate-700 text-cyan-300 border-slate-700'
                }`}
              >
                {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>

              {/* Dedicated Size Controls: Compact / Wide / Fit / Max */}
              <div className="hidden sm:flex items-center bg-slate-200/60 dark:bg-slate-800/60 p-0.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[8.5px] font-mono font-bold">
                <button
                  onClick={() => setPresetSize('compact')}
                  title="Compact size (480px width - single column assistant)"
                  className={`px-1.5 py-1 rounded-lg transition-all ${
                    sizeMode === 'compact' && !customDimensions
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Compact
                </button>
                <button
                  onClick={() => setPresetSize('expanded')}
                  title="Wide size (880px width - multi-column dashboard)"
                  className={`px-1.5 py-1 rounded-lg transition-all ${
                    sizeMode === 'expanded' && !customDimensions
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Wide
                </button>
                <button
                  onClick={handleAutoFitScreen}
                  title="Auto-fit to current screen dimensions"
                  className="px-1.5 py-1 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-0.5"
                >
                  <Scaling className="w-2.5 h-2.5" />
                  <span>Fit</span>
                </button>
              </div>

              {/* Fullscreen / Toggle button (works on mobile too) */}
              <button
                onClick={cycleSizeMode}
                title={`Cycle Size (Current: ${customDimensions ? 'CUSTOM' : sizeMode.toUpperCase()})`}
                className={`p-1.5 rounded-xl border transition-all flex items-center gap-1 text-[9px] font-mono font-bold uppercase ${
                  isLight 
                    ? 'bg-slate-200/80 hover:bg-slate-300 text-slate-700 border-slate-300' 
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {sizeMode === 'fullscreen' ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
                <span className="sm:hidden">{sizeMode}</span>
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-xl transition-colors ${
                  isLight 
                    ? 'hover:bg-slate-200 text-slate-500 hover:text-slate-900' 
                    : 'hover:bg-white/10 text-slate-400 hover:text-white'
                }`}
                aria-label="Close JINCX IO"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* ================================================================ */}
          {/* USER PROFILE & DATA LIVE BANNER (WHEN LOGGED IN)                 */}
          {/* ================================================================ */}
          <div className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs font-mono transition-colors ${
            isLight
              ? 'bg-gradient-to-r from-slate-100 via-white to-slate-100 border-slate-200 text-slate-800'
              : 'bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-slate-800/80 text-slate-300'
          }`}>
            {user ? (
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <img 
                  src={user.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'} 
                  alt={user.name || 'Member'}
                  className="w-6 h-6 rounded-full border border-cyan-500/50 object-cover shrink-0" 
                />
                <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px]">
                  <span className="font-bold text-slate-900 dark:text-white truncate">
                    {user.name}
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold text-[9px]">
                    LVL {gamification?.level || 1}
                  </span>
                  <span className="flex items-center gap-1 text-amber-500 font-bold text-[9px]">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{(gamification?.points || 0).toLocaleString()} PTS</span>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-500 font-bold text-[9px]">
                    <Wallet className="w-2.5 h-2.5" />
                    <span>${(wallet?.balanceUsd || 0).toFixed(2)}</span>
                  </span>
                  {isPlus && (
                    <span className="text-amber-500 font-bold text-[8.5px]">
                      ⭐ PLUS
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full">
                <span className="text-[10px] text-slate-500">
                  Guest Session · Sign in to sync your XP &amp; Documents
                </span>
                <button
                  onClick={signIn}
                  className="px-2 py-0.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[9px] font-bold transition-colors flex items-center gap-1"
                >
                  <LogIn className="w-2.5 h-2.5" />
                  <span>Google Sign In</span>
                </button>
              </div>
            )}

            {/* Quick Profile View Button */}
            {user && (
              <button
                onClick={() => setActiveTab('profile')}
                className={`text-[9px] px-2 py-0.5 rounded-lg transition-colors font-bold ${
                  activeTab === 'profile'
                    ? 'bg-cyan-600 text-white'
                    : isLight
                    ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                View Hub →
              </button>
            )}
          </div>

          {/* ================================================================ */}
          {/* ORB TAB NAVIGATION (AI ASSISTANT + 4 INTEGRATED MODULES)        */}
          {/* ================================================================ */}
          <div className={`flex items-center px-3 py-1.5 border-b overflow-x-auto no-scrollbar gap-1.5 shrink-0 ${
            isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-900/60 border-slate-800'
          }`}>
            {[
              { id: 'assistant', label: 'AI Assistant', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
              { id: 'consultant', label: 'AI Consultant', icon: <Radio className="w-3.5 h-3.5" /> },
              { id: 'crypto', label: 'Crypto Market', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'pulse', label: 'Pulse Social', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'docs', label: 'Client Vault', icon: <FileText className="w-3.5 h-3.5" /> },
              { id: 'profile', label: 'User Hub', icon: <Award className="w-3.5 h-3.5" /> },
              { id: 'governance', label: 'Telemetry', icon: <Activity className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as OrbTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? isLight
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* ================================================================ */}
          {/* TAB 1: AI ASSISTANT & CHAT CONSOLE (MAIN GOVERNANCE)             */}
          {/* ================================================================ */}
          {activeTab === 'assistant' && (
            <div className="flex-1 flex flex-col min-h-0">
              
              {/* Directives Bar */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 border-b overflow-x-auto no-scrollbar text-[9px] font-mono ${
                isLight ? 'bg-slate-100/70 border-slate-200' : 'bg-slate-900/50 border-white/5'
              }`}>
                <span className="text-[8px] font-bold text-cyan-600 dark:text-cyan-400 uppercase shrink-0 mr-1">
                  QUICK JUMP:
                </span>
                {[
                  { label: 'Masterclasses', cmd: '/learning', icon: <Video className="w-3 h-3 text-red-500" /> },
                  { label: 'Bio & Resume', cmd: '/resume', icon: <User className="w-3 h-3 text-cyan-500" /> },
                  { label: 'Scope Project', cmd: '/hire', icon: <BoltIcon className="w-3 h-3 text-amber-500" /> },
                  { label: 'Diagnostics', cmd: '/status', icon: <ShieldCheck className="w-3 h-3 text-emerald-500" /> },
                  { label: 'Agent Swarm', cmd: '/ecosystem', icon: <Compass className="w-3 h-3 text-indigo-500" /> },
                ].map((dir, idx) => (
                  <button
                    key={idx}
                    onClick={() => executeDirective(dir.cmd)}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[8.5px] font-mono transition-all shrink-0 ${
                      isLight
                        ? 'bg-white hover:bg-cyan-50 border-slate-200 text-slate-700 hover:text-cyan-700'
                        : 'bg-white/5 hover:bg-cyan-500/15 border-white/10 text-slate-300 hover:text-cyan-300'
                    }`}
                  >
                    {dir.icon}
                    <span>{dir.label}</span>
                  </button>
                ))}
              </div>

              {/* Message History Stream */}
              <div
                ref={chatContainerRef}
                className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs font-sans min-h-0"
              >
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 leading-relaxed ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'model' && (
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border border-cyan-500/40 bg-cyan-500/10">
                        <JincxLogo size={18} interactive={false} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-br-none'
                          : isLight
                          ? 'bg-slate-100 text-slate-800 border border-slate-200/90 rounded-bl-none'
                          : 'bg-slate-900/90 text-slate-200 border border-slate-800 rounded-bl-none'
                      }`}
                    >
                      <div className="whitespace-pre-wrap leading-relaxed text-xs">
                        {message.text}
                      </div>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border border-cyan-500/40 bg-cyan-500/10">
                      <JincxLogo size={18} interactive={false} />
                    </div>
                    <div className={`p-3 rounded-2xl rounded-bl-none text-xs flex items-center gap-2 ${
                      isLight ? 'bg-slate-100 border border-slate-200 text-slate-600' : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-500" />
                      <span>Synthesizing response...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Personalized Action Chips */}
              <div className={`px-3 py-1.5 border-t flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[9px] font-mono ${
                isLight ? 'bg-slate-100/60 border-slate-200' : 'bg-slate-900/40 border-white/5'
              }`}>
                <span className="text-[8px] font-bold text-slate-400 uppercase shrink-0">PROMPTS:</span>
                {[
                  'Review my Level & Rewards',
                  'Show my Client Documents & Deliverables',
                  'Analyze my Crypto Token Portfolio',
                  'Recommend Video Masterclasses for me'
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (inputRef.current) {
                        inputRef.current.value = chip;
                        inputRef.current.focus();
                      }
                    }}
                    className={`px-2 py-0.5 rounded-lg border text-[8.5px] whitespace-nowrap transition-colors ${
                      isLight
                        ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:text-cyan-700'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 hover:text-cyan-300'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className={`p-3 border-t flex-shrink-0 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
              }`}>
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    name="message"
                    disabled={isLoading}
                    placeholder="Ask JINCX anything, or use /learning, /crypto, /docs..."
                    className={`flex-1 py-2 px-3.5 rounded-xl border text-xs focus:outline-none transition-colors ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-500 shadow-xs'
                        : 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-cyan-400'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white transition-colors flex items-center justify-center shrink-0 shadow-sm"
                    aria-label="Send message"
                  >
                    <SendIcon className="w-4 h-4" />
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 2: AI CONSULTANT (INTEGRATED)                                */}
          {/* ================================================================ */}
          {activeTab === 'consultant' && (
            <div className="flex-1 overflow-y-auto p-4 min-h-0">
              <div className="max-w-4xl mx-auto space-y-3">
                <div className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-mono ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                }`}>
                  <span className="font-bold flex items-center gap-2">
                    <Radio className="w-4 h-4 text-cyan-500 animate-pulse" />
                    <span>JINCX AI Systems Architecture Consultant</span>
                  </span>
                  <span className="text-[10px] text-slate-500">Live Voice &amp; Diagnostics</span>
                </div>
                <LiveConsultant isCompact={isModalCompact} />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: CRYPTO MARKET & AI SENTINEL (INTEGRATED)                  */}
          {/* ================================================================ */}
          {activeTab === 'crypto' && (
            <div className="flex-1 overflow-y-auto p-3 min-h-0">
              <div className="max-w-5xl mx-auto space-y-2">
                {isModalCompact && (
                  <div className={`p-2 rounded-xl text-[10px] font-mono flex items-center justify-between border ${
                    isLight ? 'bg-cyan-50 border-cyan-200 text-cyan-900' : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300'
                  }`}>
                    <span>💡 Viewing in Compact Mode. Expand to Wide for multi-column orderbook &amp; full charts.</span>
                    <button
                      onClick={() => setPresetSize('expanded')}
                      className="px-2 py-0.5 rounded-lg bg-cyan-600 text-white font-bold text-[9px] hover:bg-cyan-500 shrink-0 ml-2"
                    >
                      Switch to Wide ↗
                    </button>
                  </div>
                )}
                <CryptoMarketPage onOpenSubscriptionModal={onOpenSubscriptionModal} isCompact={isModalCompact} />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 4: PULSE SOCIAL MESH & BROADCAST FEED (RELOCATED TO 3D APP)  */}
          {/* ================================================================ */}
          {activeTab === 'pulse' && (
            <div className="flex-1 overflow-y-auto p-3 min-h-0">
              <div className="max-w-4xl mx-auto space-y-3">
                {/* Standalone Relocation Hero Card */}
                <div className={`p-3.5 sm:p-4 rounded-2xl border ${
                  isLight 
                    ? 'bg-gradient-to-r from-cyan-50 via-indigo-50 to-purple-50 border-cyan-300 shadow-md' 
                    : 'bg-gradient-to-r from-cyan-950/70 via-slate-900 to-indigo-950/70 border-cyan-500/40 shadow-xl'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shrink-0">
                        <Radio className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-mono font-black text-xs sm:text-sm text-slate-900 dark:text-white uppercase tracking-tight">
                            PULSE SOCIAL IS NOW A DEDICATED 3D APP
                          </h4>
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-mono text-[9px] font-bold border border-cyan-400/30">
                            3D FLIP MODE
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Flip the entire OS viewport with a futuristic gloss shine animation into the standalone Pulse Social app.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('jincx-flip-to-pulse'));
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all shrink-0 flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5 -rotate-45" />
                      <span>Launch 3D App ➔</span>
                    </button>
                  </div>
                </div>

                {isModalCompact && (
                  <div className={`p-2 rounded-xl text-[10px] font-mono flex items-center justify-between border ${
                    isLight ? 'bg-cyan-50 border-cyan-200 text-cyan-900' : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300'
                  }`}>
                    <span>💡 Viewing in Compact Mode. Expand to Wide for multi-agent network feed.</span>
                    <button
                      onClick={() => setPresetSize('expanded')}
                      className="px-2 py-0.5 rounded-lg bg-cyan-600 text-white font-bold text-[9px] hover:bg-cyan-500 shrink-0 ml-2"
                    >
                      Switch to Wide ↗
                    </button>
                  </div>
                )}
                <PulseSocialFeedPage isCompact={isModalCompact} />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 5: CLIENT DOCUMENT VAULT (INTEGRATED)                        */}
          {/* ================================================================ */}
          {activeTab === 'docs' && (
            <div className="flex-1 overflow-y-auto p-4 min-h-0">
              <div className="max-w-4xl mx-auto space-y-2">
                {isModalCompact && (
                  <div className={`p-2 rounded-xl text-[10px] font-mono flex items-center justify-between border ${
                    isLight ? 'bg-cyan-50 border-cyan-200 text-cyan-900' : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300'
                  }`}>
                    <span>💡 Viewing in Compact Mode. Expand to Wide for full dossier blueprint layouts.</span>
                    <button
                      onClick={() => setPresetSize('expanded')}
                      className="px-2 py-0.5 rounded-lg bg-cyan-600 text-white font-bold text-[9px] hover:bg-cyan-500 shrink-0 ml-2"
                    >
                      Switch to Wide ↗
                    </button>
                  </div>
                )}
                <ClientDocsPage isCompact={isModalCompact} />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 6: PERSONALIZED USER HUB & PROFILE TELEMETRY                 */}
          {/* ================================================================ */}
          {activeTab === 'profile' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0 space-y-4">
              <div className="max-w-2xl mx-auto space-y-4">
                
                {/* User Card */}
                <div className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img 
                        src={user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop'} 
                        alt="User avatar" 
                        className="w-14 h-14 rounded-2xl border-2 border-cyan-500 object-cover shadow-lg shrink-0" 
                      />
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono">
                          {user?.name || 'Community Member'}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono">
                          {user?.email || 'Guest Session (Read-Only)'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                            {gamification?.levelTitle || 'SYSTEM ARCHITECT'}
                          </span>
                          {isPlus ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-500">
                              ⭐ JINCX PLUS ACTIVE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-200 dark:bg-slate-800 text-slate-500">
                              COMMUNITY TIER
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Daily Signal Claim */}
                    {user && (
                      <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                        <button
                          onClick={handleClaimDailySignal}
                          disabled={isClaimingDaily}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white font-mono font-bold text-[10px] shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>{isClaimingDaily ? 'Syncing...' : 'Claim Daily Signal XP'}</span>
                        </button>
                        {dailyClaimMsg && (
                          <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold animate-in fade-in">
                            {dailyClaimMsg}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Level Progress Bar */}
                  {gamification && (
                    <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 font-mono text-xs">
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="text-slate-500">Level {gamification.level} Progress</span>
                        <span className="text-cyan-600 dark:text-cyan-400 font-bold">
                          {gamification.xp.toLocaleString()} / {gamification.nextLevelXp.toLocaleString()} XP ({gamification.progressPercent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500" 
                          style={{ width: `${Math.min(100, Math.max(5, gamification.progressPercent))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Stats Quad */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
                  <div className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'
                  }`}>
                    <span className="text-[10px] text-slate-400 block mb-1">TOTAL LEVEL</span>
                    <span className="text-base font-bold text-cyan-600 dark:text-cyan-400">
                      LVL {gamification?.level || 1}
                    </span>
                  </div>

                  <div className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'
                  }`}>
                    <span className="text-[10px] text-slate-400 block mb-1">SPENDABLE POINTS</span>
                    <span className="text-base font-bold text-amber-500">
                      {(gamification?.points || 0).toLocaleString()}
                    </span>
                  </div>

                  <div className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'
                  }`}>
                    <span className="text-[10px] text-slate-400 block mb-1">CASH BALANCE</span>
                    <span className="text-base font-bold text-emerald-500">
                      ${(wallet?.balanceUsd || 0).toFixed(2)}
                    </span>
                  </div>

                  <div className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'
                  }`}>
                    <span className="text-[10px] text-slate-400 block mb-1">BADGES UNLOCKED</span>
                    <span className="text-base font-bold text-purple-500">
                      {gamification?.badges?.length || 0}
                    </span>
                  </div>
                </div>

                {/* Orb-Integrated Modules Quick Launch */}
                <div className={`p-4 rounded-2xl border space-y-3 font-mono text-xs ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/50 border-slate-800'
                }`}>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Integrated Orb Workspaces</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      onClick={() => setActiveTab('consultant')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isLight ? 'bg-white hover:bg-slate-100 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <Radio className="w-4 h-4 text-cyan-500 mb-1" />
                      <span className="font-bold text-[11px]">AI Consultant</span>
                      <span className="text-[9px] text-slate-400">Voice Briefing</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('crypto')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isLight ? 'bg-white hover:bg-slate-100 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4 text-emerald-500 mb-1" />
                      <span className="font-bold text-[11px]">Crypto Market</span>
                      <span className="text-[9px] text-slate-400">Tokens &amp; Cashout</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('pulse')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isLight ? 'bg-white hover:bg-slate-100 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-purple-500 mb-1" />
                      <span className="font-bold text-[11px]">Pulse Social</span>
                      <span className="text-[9px] text-slate-400">Community Mesh</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('docs')}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isLight ? 'bg-white hover:bg-slate-100 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-indigo-500 mb-1" />
                      <span className="font-bold text-[11px]">Client Vault</span>
                      <span className="text-[9px] text-slate-400">Deliverables</span>
                    </button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => {
                      if (onOpenSubscriptionModal) onOpenSubscriptionModal();
                    }}
                    className="p-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold font-mono text-xs shadow-md hover:opacity-95 transition-opacity flex items-center justify-between"
                  >
                    <span>⭐ Upgrade to JINCX Plus</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      if (onOpenPaymentModal) onOpenPaymentModal();
                    }}
                    className="p-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold font-mono text-xs shadow-md hover:opacity-95 transition-opacity flex items-center justify-between"
                  >
                    <span>💳 Deposit / Top Up Points</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 7: TELEMETRY & GOVERNANCE LOGS                              */}
          {/* ================================================================ */}
          {activeTab === 'governance' && (
            <div className="flex-1 overflow-y-auto p-4 min-h-0 space-y-4 font-mono text-xs">
              <div className={`p-4 rounded-2xl border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
              }`}>
                <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-500" />
                  <span>JINCX IO Kernel Telemetry</span>
                </h4>
                <div className="space-y-2 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">GOVERNOR STATUS:</span>
                    <span className="text-emerald-500 font-bold">ONLINE (v2026.4)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ACTIVE MODAL THEME:</span>
                    <span className="font-bold">{orbTheme.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">SIZE CONFIGURATION:</span>
                    <span className="font-bold">{sizeMode.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">FIREBASE CONNECTION:</span>
                    <span className="text-emerald-500 font-bold">SYNCHRONIZED</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </>
  );
};

export default ChatBot;
