import React, { useState, useRef, MouseEvent } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  ShieldCheck, 
  QrCode, 
  Copy, 
  Check, 
  ExternalLink, 
  Key, 
  Award, 
  Flame, 
  Cpu, 
  Share2,
  Download,
  Fingerprint,
  CheckCircle2,
  Printer,
  Scan,
  Eye,
  RefreshCw,
  Palette,
  Shield,
  Radio,
  FileCheck,
  Zap,
  Lock,
  Globe
} from 'lucide-react';
import { SpecializationTrack, calculateLevel } from '../lib/gamification';

export type PassportCardTheme = 'obsidian' | 'cyber_cyan' | 'solar_gold' | 'emerald_sentinel' | 'titanium_prism';

interface DeveloperPassportCardProps {
  user: {
    name: string;
    email: string;
    picture: string;
    sub: string;
  } | null;
  xp: number;
  points: number;
  currentTrack: SpecializationTrack;
  clearanceLevel: string;
  title?: string;
  organization?: string;
  skills?: string[];
  badgesCount?: number;
  streak?: number;
  hourlyRate?: string;
  workAvailability?: string;
  pgpPublicKey?: string;
  avatarFrame?: string;
  onOpenEdit?: () => void;
  onExportJson?: () => void;
  onOpenQrModal?: () => void;
  onTrackChange?: (track: SpecializationTrack) => void;
}

interface PassportStamp {
  id: string;
  title: string;
  category: string;
  date: string;
  icon: string;
  code: string;
  color: string;
}

const PASSPORT_STAMPS: PassportStamp[] = [
  {
    id: 'mesh_verified',
    title: 'NEURAL MESH VERIFIED',
    category: 'IDENTITY',
    date: '2026-Q1',
    icon: '🛰️',
    code: 'JNCX-SEC-01',
    color: 'border-cyan-500/60 text-cyan-400 bg-cyan-500/10'
  },
  {
    id: 'google_auth',
    title: 'GOOGLE DEVELOPER ID',
    category: 'CONSENSUS',
    date: 'VERIFIED',
    icon: '🌐',
    code: 'AUTH-GDEV-2026',
    color: 'border-emerald-500/60 text-emerald-400 bg-emerald-500/10'
  },
  {
    id: 'cloud_secops',
    title: 'CYBER SENTINEL ALPHA',
    category: 'SECURITY',
    date: 'LEVEL 4',
    icon: '🛡️',
    code: 'SEC-ZERO-TRUST',
    color: 'border-purple-500/60 text-purple-400 bg-purple-500/10'
  },
  {
    id: 'autonomous_builder',
    title: 'SWARM ORCHESTRATOR',
    category: 'AI LABS',
    date: 'ACTIVE',
    icon: '⚡',
    code: 'SWARM-AUTONOMOUS',
    color: 'border-amber-500/60 text-amber-400 bg-amber-500/10'
  }
];

export const DeveloperPassportCard: React.FC<DeveloperPassportCardProps> = ({
  user,
  xp,
  points,
  currentTrack,
  clearanceLevel,
  title,
  organization,
  skills = [],
  badgesCount = 0,
  streak = 5,
  hourlyRate = '$95/hr',
  workAvailability = 'open_contract',
  pgpPublicKey,
  avatarFrame = 'quantum',
  onOpenEdit,
  onExportJson,
  onOpenQrModal,
  onTrackChange
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPgp, setCopiedPgp] = useState(false);
  const [activeTheme, setActiveTheme] = useState<PassportCardTheme>('obsidian');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<null | {
    timestamp: string;
    hash: string;
    consensus: string;
    signatureAlgorithm: string;
    status: 'AUTHENTIC' | 'RECHECKED';
  }>(null);

  // Parallax Tilt & Hologram Glare tracking
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50, rx: 0, ry: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const levelInfo = calculateLevel(xp, currentTrack);
  const userName = user?.name || 'Anthony Pate II';
  const userHandle = userName.toLowerCase().replace(/\s+/g, '_');
  const passportId = `JNCX-${(user?.sub || '8849-DEVFOLIO').slice(0, 10).toUpperCase()}`;

  const trackLabels: Record<SpecializationTrack, { name: string; icon: string; color: string }> = {
    it_support: { name: 'IT Support & Systems', icon: '🎧', color: 'from-amber-500 to-orange-600' },
    web_programming: { name: 'Full-Stack Web Dev', icon: '💻', color: 'from-cyan-500 to-blue-600' },
    cyber_security: { name: 'Cyber Defense & SecOps', icon: '🛡️', color: 'from-emerald-500 to-teal-600' },
    hybrid: { name: 'Tri-Stack Master Architect', icon: '🌌', color: 'from-purple-500 to-indigo-600' }
  };

  const trackData = trackLabels[currentTrack] || trackLabels.hybrid;

  // Theme palettes
  const THEME_STYLES: Record<PassportCardTheme, {
    name: string;
    frontBg: string;
    backBg: string;
    accentBorder: string;
    glow: string;
    highlight: string;
    chipGradient: string;
    pillBg: string;
  }> = {
    obsidian: {
      name: 'Cyber Obsidian',
      frontBg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
      backBg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950',
      accentBorder: 'border-indigo-500/30',
      glow: 'shadow-indigo-500/20',
      highlight: 'text-cyan-400',
      chipGradient: 'from-amber-200 via-amber-400 to-amber-600',
      pillBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
    },
    cyber_cyan: {
      name: 'Quantum Neon',
      frontBg: 'bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900',
      backBg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950',
      accentBorder: 'border-cyan-500/40',
      glow: 'shadow-cyan-500/25',
      highlight: 'text-cyan-300',
      chipGradient: 'from-cyan-200 via-cyan-400 to-blue-500',
      pillBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
    },
    solar_gold: {
      name: 'Solar Gold VIP',
      frontBg: 'bg-gradient-to-br from-stone-950 via-amber-950/80 to-slate-950',
      backBg: 'bg-gradient-to-br from-stone-950 via-slate-900 to-amber-950/80',
      accentBorder: 'border-amber-500/40',
      glow: 'shadow-amber-500/25',
      highlight: 'text-amber-300',
      chipGradient: 'from-yellow-200 via-amber-400 to-amber-600',
      pillBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    },
    emerald_sentinel: {
      name: 'Sentinel Matrix',
      frontBg: 'bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900',
      backBg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950',
      accentBorder: 'border-emerald-500/40',
      glow: 'shadow-emerald-500/25',
      highlight: 'text-emerald-300',
      chipGradient: 'from-emerald-200 via-emerald-400 to-teal-600',
      pillBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    },
    titanium_prism: {
      name: 'Titanium Prism',
      frontBg: 'bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950',
      backBg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950',
      accentBorder: 'border-purple-500/40',
      glow: 'shadow-purple-500/25',
      highlight: 'text-purple-300',
      chipGradient: 'from-pink-200 via-purple-400 to-indigo-600',
      pillBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
    }
  };

  const currentTheme = THEME_STYLES[activeTheme];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    
    // Tilt calculations (-8deg to +8deg)
    const rx = ((py - 50) / 50) * -8;
    const ry = ((px - 50) / 50) * 8;
    
    setMousePos({ x: px, y: py, rx, ry });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 50, y: 50, rx: 0, ry: 0 });
  };

  const handleCopyPassportLink = () => {
    const url = `https://jincx.io/passport/@${userHandle}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyPgpKey = () => {
    const key = pgpPublicKey || "4A89 2F10 99C3 B610 E302 JINCX-PASSPORT-PUBKEY-SHA256-SIGNATURE-VERIFIED";
    navigator.clipboard?.writeText(key);
    setCopiedPgp(true);
    setTimeout(() => setCopiedPgp(false), 2500);
  };

  const handlePrintCard = () => {
    window.print();
  };

  // Run Real-Time Cryptographic Mesh Verification simulation
  const handleRunVerificationScan = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const randomHash = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      setVerificationResult({
        timestamp: new Date().toISOString(),
        hash: `0x${randomHash}...${passportId.slice(-4)}`,
        consensus: 'Autonomous Swarm Consensus: 100% Validated',
        signatureAlgorithm: 'SHA256withRSA-4096-ECC',
        status: 'AUTHENTIC'
      });
    }, 1200);
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto space-y-4">
      
      {/* Top Interactive Controls & Customization Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs font-mono">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Official Developer Passport
          </span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 text-[10px] font-bold border border-indigo-500/20">
            Holographic ID • Ver. 3.2
          </span>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-1.5 flex-wrap">
          
          {/* Card Skin Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {(['obsidian', 'cyber_cyan', 'solar_gold', 'emerald_sentinel', 'titanium_prism'] as PassportCardTheme[]).map((themeKey) => {
              const bgColors: Record<PassportCardTheme, string> = {
                obsidian: 'bg-indigo-600',
                cyber_cyan: 'bg-cyan-500',
                solar_gold: 'bg-amber-500',
                emerald_sentinel: 'bg-emerald-500',
                titanium_prism: 'bg-purple-500'
              };
              return (
                <button
                  key={themeKey}
                  onClick={() => setActiveTheme(themeKey)}
                  className={`w-4 h-4 rounded-full transition-transform ${bgColors[themeKey]} ${
                    activeTheme === themeKey ? 'scale-125 ring-2 ring-white dark:ring-slate-900 shadow-sm' : 'opacity-60 hover:opacity-100'
                  }`}
                  title={`Switch to ${THEME_STYLES[themeKey].name} Edition`}
                />
              );
            })}
          </div>

          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-slate-950 text-slate-700 dark:text-slate-300 transition-all font-bold flex items-center gap-1.5 shadow-xs active:scale-95"
            title="Flip to view opposite side of passport"
          >
            <RotateCcw className={`w-3.5 h-3.5 transition-transform duration-500 ${isFlipped ? 'rotate-180' : ''}`} />
            <span>{isFlipped ? 'Show Front' : 'Flip Card'}</span>
          </button>

          <button
            onClick={handleRunVerificationScan}
            disabled={isVerifying}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all font-bold flex items-center gap-1.5 shadow-xs active:scale-95 disabled:opacity-50"
            title="Run Real-Time Cryptographic Verification Scan"
          >
            <Scan className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
            <span>{isVerifying ? 'Verifying...' : 'Verify Seal'}</span>
          </button>

          {onOpenQrModal && (
            <button
              onClick={onOpenQrModal}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Show Mobile QR Passport"
            >
              <QrCode className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleCopyPassportLink}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
            title="Copy Public Passport Link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>

          {onExportJson && (
            <button
              onClick={onExportJson}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Export Signed DID Passport JSON"
            >
              <Download className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handlePrintCard}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors hidden sm:flex"
            title="Print or Save as PDF"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Verification Scanner Live Result Banner */}
      {verificationResult && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-mono flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <span className="font-bold uppercase tracking-wider block">
                IMMUTABLE VALIDATION: {verificationResult.status} (100% CONSENSUS)
              </span>
              <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 font-mono">
                Mesh Hash: {verificationResult.hash} • Signed via {verificationResult.signatureAlgorithm}
              </span>
            </div>
          </div>
          <button 
            onClick={() => setVerificationResult(null)}
            className="text-[10px] font-bold uppercase underline hover:opacity-80 shrink-0 self-end sm:self-auto"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3D Parallax Perspective Wrapper */}
      <div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-full perspective-1000 group cursor-default"
        style={{ perspective: '1200px' }}
      >
        
        {/* The Passport Card Container with 3D Flip & Parallax Tilt */}
        <div 
          className={`relative w-full rounded-3xl transition-transform duration-700 transform-style-3d shadow-2xl border ${currentTheme.accentBorder} overflow-hidden ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{
            minHeight: '400px',
            transform: isFlipped
              ? 'rotateY(180deg)'
              : isHovered 
                ? `rotateX(${mousePos.rx}deg) rotateY(${mousePos.ry}deg)`
                : 'rotateX(0deg) rotateY(0deg)',
            boxShadow: isHovered 
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.2)' 
              : '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
          }}
        >

          {/* ============================================================ */}
          {/* FRONT OF PASSPORT CARD                                       */}
          {/* ============================================================ */}
          <div className={`w-full p-6 sm:p-7 ${currentTheme.frontBg} text-white relative flex flex-col justify-between backface-hidden ${isFlipped ? 'pointer-events-none' : ''}`}>
            
            {/* Dynamic Holographic Glare Shimmer that tracks the cursor */}
            <div 
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                opacity: isHovered ? 0.25 : 0.1,
                background: `radial-gradient(circle 350px at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,0.4), transparent 70%)`
              }}
            />

            {/* Guilloche Micro-security Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
            <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Holographic Security Ribbon Accent */}
            <div className="absolute top-0 right-16 w-16 h-full bg-gradient-to-b from-cyan-400/10 via-purple-500/10 to-transparent pointer-events-none -skew-x-12 opacity-50" />

            {/* Header Row: JINCX Crest, Issuer, Chip, Level */}
            <div className="relative z-10 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                    <Fingerprint className="w-6 h-6 text-cyan-400 animate-pulse" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-cyan-400 tracking-widest block leading-tight">
                      JINCX INTERACTIVE OS
                    </span>
                    <span className="text-[8px] px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 font-mono">
                      {currentTheme.name}
                    </span>
                  </div>
                  <h3 className="text-sm font-black font-mono tracking-tight text-white flex items-center gap-2 mt-0.5">
                    <span>GLOBAL DEVELOPER PASSPORT</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-bold">
                      <ShieldCheck className="w-3 h-3" /> VERIFIED
                    </span>
                  </h3>
                </div>
              </div>

              {/* Smart Microchip graphic + Level Badge */}
              <div className="flex items-center gap-3">
                <div className={`w-11 h-9 rounded-lg bg-gradient-to-br ${currentTheme.chipGradient} p-0.5 shadow-md hidden sm:block relative overflow-hidden group/chip`}>
                  <div className="w-full h-full bg-amber-400/90 rounded-[6px] border border-amber-600/40 flex items-center justify-center relative">
                    <Cpu className="w-4 h-4 text-amber-950" />
                    {/* Circuit lines */}
                    <div className="absolute inset-0 opacity-40 bg-[linear-gradient(90deg,transparent_45%,#000_50%,transparent_55%)]" />
                  </div>
                </div>
                <div className="text-right font-mono">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block">EXPERIENCE</span>
                  <span className="text-xs font-black text-cyan-300">
                    LVL {levelInfo.level} ({levelInfo.levelCode})
                  </span>
                </div>
              </div>
            </div>

            {/* Mid Section: Photo + Vital Telemetry */}
            <div className="relative z-10 py-5 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              
              {/* Biometric Portrait with Hologram Border */}
              <div className="relative group/photo shrink-0">
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl overflow-hidden p-0.5 bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-500 shadow-xl">
                  <div className="w-full h-full bg-slate-900 rounded-[14px] overflow-hidden relative">
                    <img
                      src={user?.picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop"}
                      alt={userName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <span className="absolute bottom-1 left-1 right-1 text-center text-[8px] font-mono font-bold uppercase text-cyan-300 tracking-wider truncate px-1">
                      {clearanceLevel.split(' ')[0]}
                    </span>
                  </div>
                </div>

                {/* Verified Holographic Seal Badge */}
                <div className="absolute -bottom-2 -right-2 p-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg border border-white/20">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>

              {/* Main Identity Information */}
              <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left font-mono">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
                      DEVELOPER FULL NAME / CODENAME
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight truncate">
                      {userName}
                    </h2>
                  </div>
                  <span className="text-[11px] font-bold text-cyan-400 tracking-wider">
                    @{userHandle}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[8px] text-slate-400 uppercase font-bold block">PASSPORT NO.</span>
                    <span className="text-[11px] font-bold text-white tracking-wide truncate block">{passportId}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[8px] text-slate-400 uppercase font-bold block">PRIMARY TRACK</span>
                    <span className="text-[11px] font-bold text-emerald-400 truncate block">
                      {trackData.icon} {trackData.name.split(' ')[0]}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10 col-span-2 sm:col-span-1">
                    <span className="text-[8px] text-slate-400 uppercase font-bold block">CLEARANCE</span>
                    <span className="text-[11px] font-bold text-amber-300 truncate block">
                      {clearanceLevel.replace('CLEARANCE', '')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-300">
                  <span className="truncate">
                    <strong className="text-white">Role:</strong> {title || levelInfo.levelTitle}
                  </span>
                  <span className="text-amber-400 font-bold shrink-0">
                    {hourlyRate}
                  </span>
                </div>
              </div>

            </div>

            {/* Bottom Machine Readable Zone (MRZ) & Barcode Simulation */}
            <div className="relative z-10 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono">
              <div className="space-y-0.5 text-[9px] tracking-widest text-slate-400 truncate max-w-full sm:max-w-md select-all">
                <p className="truncate">P&lt;JNCX&lt;&lt;{userHandle.toUpperCase()}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
                <p className="truncate">{passportId.replace(/-/g, '')}8USA9804240M2601017&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;04</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  IMMUTABLE 2026+
                </span>
                <button
                  onClick={() => setIsFlipped(true)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-colors flex items-center gap-1"
                >
                  <span>Dossier</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>

          </div>

          {/* ============================================================ */}
          {/* BACK OF PASSPORT CARD (SECURITY & CRYPTO DOSSIER)            */}
          {/* ============================================================ */}
          <div className={`w-full p-6 sm:p-7 ${currentTheme.backBg} text-white relative flex flex-col justify-between backface-hidden rotate-y-180 ${!isFlipped ? 'pointer-events-none' : ''}`}>
            
            {/* Security Magnetic Stripe */}
            <div className="absolute top-0 left-0 right-0 h-10 bg-slate-950 border-b border-white/10 flex items-center px-4">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest truncate">
                JINCX SECURE MAGNETIC TELEMETRY ENCODING STRIPE // DO NOT EXPOSE TO UNENCRYPTED NETWORKS
              </span>
            </div>

            <div className="relative z-10 pt-8 space-y-3.5">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Cryptographic Security Dossier
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  SHA-256 ECC Verified
                </span>
              </div>

              {/* PGP Fingerprint Box */}
              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 font-mono space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-cyan-400 font-bold uppercase flex items-center gap-1">
                    <Fingerprint className="w-3.5 h-3.5" /> PGP Public Signature
                  </span>
                  <button 
                    onClick={handleCopyPgpKey}
                    className="text-slate-400 hover:text-white flex items-center gap-1 text-[9px] transition-colors"
                  >
                    {copiedPgp ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPgp ? 'Copied' : 'Copy Key'}</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-300 font-mono break-all leading-relaxed bg-slate-900/80 p-2 rounded-xl border border-white/5 select-all">
                  {pgpPublicKey || "4A89 2F10 99C3 B610 E302 JINCX-PASSPORT-PUBKEY-SHA256-SIGNATURE-VERIFIED"}
                </p>
              </div>

              {/* Verified Skills Summary on Reverse */}
              <div className="space-y-1.5 font-mono">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Top Verified Endorsed Skills:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(skills.length > 0 ? skills.slice(0, 6) : ['React', 'TypeScript', 'Cloud Run', 'Tailwind', 'DevSecOps', 'eBPF']).map(s => (
                    <span key={s} className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">
                      #{s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Statistics Row */}
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[8px] text-slate-400 uppercase block">XP ACCUMULATED</span>
                  <span className="text-xs font-black text-cyan-300">{xp.toLocaleString()} XP</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[8px] text-slate-400 uppercase block">STORE REWARDS</span>
                  <span className="text-xs font-black text-amber-400">{points.toLocaleString()} PTS</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[8px] text-slate-400 uppercase block">ACTIVE STREAK</span>
                  <span className="text-xs font-black text-orange-400">{streak} Days</span>
                </div>
              </div>

            </div>

            {/* Footer Back: Cryptographic Signature Stamp */}
            <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-[9px]">
              <div className="flex items-center gap-1.5 text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="truncate">Signed by JINCX Autonomous Neural Mesh Router</span>
              </div>

              <button
                onClick={() => setIsFlipped(false)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-colors"
              >
                &larr; Front Face
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* Official Passport Visa & Accolade Stamps Section */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 font-mono">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Official Passport Visa Stamps &amp; Endorsement Seals
            </span>
          </div>
          <span className="text-[10px] text-slate-400">4 Active Stamps</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PASSPORT_STAMPS.map((stamp, idx) => {
            const rotations = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-2'];
            return (
              <div 
                key={stamp.id}
                className={`p-2.5 rounded-xl border-2 border-dashed ${stamp.color} ${rotations[idx % rotations.length]} transition-transform hover:rotate-0 hover:scale-102 flex flex-col justify-between`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-lg">{stamp.icon}</span>
                  <span className="text-[8px] font-black uppercase px-1 py-0.2 rounded bg-black/20">
                    {stamp.date}
                  </span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[10px] font-black tracking-tight leading-tight">
                    {stamp.title}
                  </h4>
                  <p className="text-[8px] opacity-75 font-bold uppercase mt-0.5">
                    {stamp.code}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default DeveloperPassportCard;
