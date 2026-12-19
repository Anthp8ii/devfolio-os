import React, { useState, useRef, MouseEvent } from 'react';
import { 
  X, 
  RotateCcw, 
  Download, 
  Copy, 
  Check, 
  Mail, 
  Globe, 
  MapPin, 
  Share2, 
  Printer, 
  QrCode, 
  ShieldCheck, 
  Cpu, 
  Radio, 
  Sparkles,
  ExternalLink,
  Phone,
  Layers,
  Award
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../constants';

interface BusinessCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CardFinish = 'obsidian' | 'titanium' | 'gold_foil';

export const BusinessCardModal: React.FC<BusinessCardModalProps> = ({ isOpen, onClose }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [finish, setFinish] = useState<CardFinish>('obsidian');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Parallax tilt effect
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50, rx: 0, ry: 0 });
  const [isHovered, setIsHovered] = useState(false);

  if (!isOpen) return null;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;

    const rx = ((py - 50) / 50) * -7;
    const ry = ((px - 50) / 50) * 7;
    setMousePos({ x: px, y: py, rx, ry });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  // Generate and download .vcf contact card
  const handleDownloadVCard = () => {
    const vCardData = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Anthony Pate II',
      'N:Pate;Anthony;;II;',
      'TITLE:Full-Stack Solutions Architect & AI Systems Engineer',
      'ORG:JINCX IO',
      'EMAIL;TYPE=INTERNET,WORK:anthonypatejr@gmail.com',
      'URL;TYPE=WORK:https://jincx.io',
      'X-SOCIALPROFILE;TYPE=github:https://github.com/Anthp8ii',
      'X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/anthpateii/',
      'NOTE:Full-Stack Architect, AI Systems Engineer, Cloud & Autonomous Agent Meshes',
      'END:VCARD'
    ].join('\r\n');

    const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Anthony_Pate_II_JINCX_IO.vcf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Theme finishes
  const FINISH_CONFIG = {
    obsidian: {
      name: 'Matte Obsidian',
      border: 'border-indigo-500/40',
      glow: 'shadow-indigo-500/20',
      frontBg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950',
      backBg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
      chipGrad: 'from-amber-200 via-amber-400 to-amber-600',
      accentColor: 'text-cyan-400',
      badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
    },
    titanium: {
      name: 'Brushed Titanium',
      border: 'border-cyan-500/40',
      glow: 'shadow-cyan-500/20',
      frontBg: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950',
      backBg: 'bg-gradient-to-br from-slate-950 via-slate-850 to-slate-900',
      chipGrad: 'from-cyan-200 via-cyan-400 to-blue-500',
      accentColor: 'text-cyan-300',
      badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
    },
    gold_foil: {
      name: 'Executive Gold Foil',
      border: 'border-amber-500/40',
      glow: 'shadow-amber-500/20',
      frontBg: 'bg-gradient-to-br from-stone-950 via-slate-900 to-amber-950/70',
      backBg: 'bg-gradient-to-br from-slate-950 via-amber-950/60 to-stone-950',
      chipGrad: 'from-yellow-200 via-amber-400 to-amber-600',
      accentColor: 'text-amber-300',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    }
  };

  const currentTheme = FINISH_CONFIG[finish];

  return (
    <div 
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-400 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400">
                  DIGITAL NFC CARD
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                  VERIFIED
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Interactive Executive Business Card
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Finish Selector */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl">
              {(['obsidian', 'titanium', 'gold_foil'] as CardFinish[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFinish(f)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                    finish === f 
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow-xs' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f === 'obsidian' ? 'Obsidian' : f === 'titanium' ? 'Titanium' : 'Gold'}
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close Business Card Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / 3D Card Display */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-6 flex flex-col items-center justify-center bg-slate-100/60 dark:bg-slate-950/40">
          
          {/* Card instruction label */}
          <div className="flex items-center justify-between w-full max-w-lg text-[11px] font-mono text-slate-500 dark:text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Click card or toggle button to view reverse face
            </span>
            <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {isFlipped ? 'REVERSE FACE' : 'FRONT FACE'}
            </span>
          </div>

          {/* 3D Perspective Wrapper */}
          <div 
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
              setIsHovered(false);
              setMousePos({ x: 50, y: 50, rx: 0, ry: 0 });
            }}
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full max-w-lg perspective-1000 cursor-pointer select-none"
            style={{ perspective: '1200px' }}
          >
            {/* The 3D Card Container */}
            <div 
              className={`relative w-full rounded-3xl transition-transform duration-700 transform-style-3d shadow-2xl border ${currentTheme.border} overflow-hidden ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
              style={{
                minHeight: '290px',
                transform: isFlipped
                  ? 'rotateY(180deg)'
                  : isHovered 
                    ? `rotateX(${mousePos.rx}deg) rotateY(${mousePos.ry}deg)`
                    : 'rotateX(0deg) rotateY(0deg)',
                boxShadow: isHovered 
                  ? '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 35px rgba(99, 102, 241, 0.25)' 
                  : '0 20px 30px -10px rgba(0, 0, 0, 0.4)'
              }}
            >

              {/* ======================================================= */}
              {/* FRONT FACE                                              */}
              {/* ======================================================= */}
              <div className={`w-full p-6 sm:p-7 ${currentTheme.frontBg} text-white relative flex flex-col justify-between backface-hidden ${isFlipped ? 'pointer-events-none' : ''}`}>
                
                {/* Dynamic holographic glare overlay */}
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                  style={{
                    opacity: isHovered ? 0.25 : 0.08,
                    background: `radial-gradient(circle 300px at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,0.4), transparent 70%)`
                  }}
                />

                {/* Subtle grid pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:18px_18px] pointer-events-none" />

                {/* Top Row: NFC Contactless Wave + Smart Microchip + Organization */}
                <div className="relative z-10 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* Metallic Smart Microchip */}
                    <div className={`w-10 h-8 rounded-lg bg-gradient-to-br ${currentTheme.chipGrad} p-0.5 shadow-md relative overflow-hidden`}>
                      <div className="w-full h-full bg-amber-400/90 rounded-[5px] border border-amber-700/40 flex items-center justify-center relative">
                        <Cpu className="w-3.5 h-3.5 text-amber-950" />
                        <div className="absolute inset-0 opacity-40 bg-[linear-gradient(90deg,transparent_45%,#000_50%,transparent_55%)]" />
                      </div>
                    </div>

                    {/* NFC Wave Symbol */}
                    <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px]">
                      <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                      <span className="tracking-widest uppercase text-[9px]">NFC CONNECT</span>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <span className="text-[11px] font-black tracking-widest text-white uppercase block">
                      JINCX IO
                    </span>
                    <span className="text-[8px] text-cyan-400 font-bold uppercase tracking-wider block">
                      CLOUD &bull; AI SYSTEMS
                    </span>
                  </div>
                </div>

                {/* Middle: Name, Title & Credentials */}
                <div className="relative z-10 py-5 space-y-1">
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <span>Anthony Pate II</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </h2>
                  <p className="text-xs font-mono font-bold text-indigo-400 dark:text-cyan-400 tracking-wide">
                    Full-Stack Solutions Architect &amp; AI Systems Engineer
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono pt-1 max-w-sm leading-relaxed">
                    Specializing in autonomous multi-agent meshes, zero-trust cloud orchestration, and high-performance Web applications.
                  </p>
                </div>

                {/* Bottom Row: Direct Contact Telemetry */}
                <div className="relative z-10 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[10px] text-slate-300">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 hover:text-white transition-colors">
                      <Mail className="w-3 h-3 text-cyan-400" />
                      <span>anthonypatejr@gmail.com</span>
                    </span>
                    <span className="flex items-center gap-1 hover:text-white transition-colors">
                      <Globe className="w-3 h-3 text-indigo-400" />
                      <span>jincx.io</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[9px] text-slate-400">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    <span>USA &bull; Global Remote</span>
                  </div>
                </div>

              </div>

              {/* ======================================================= */}
              {/* BACK FACE                                               */}
              {/* ======================================================= */}
              <div className={`w-full p-6 sm:p-7 ${currentTheme.backBg} text-white relative flex flex-col justify-between backface-hidden rotate-y-180 ${!isFlipped ? 'pointer-events-none' : ''}`}>
                
                {/* Magnetic / Antenna Stripe */}
                <div className="absolute top-0 left-0 right-0 h-9 bg-slate-950 border-b border-white/10 flex items-center px-4">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest truncate">
                    JINCX VERIFIED DIGITAL CREDENTIAL // DO NOT TAMPER // TAP NFC ENABLED
                  </span>
                </div>

                {/* Main Reverse Content */}
                <div className="relative z-10 pt-7 flex items-center justify-between gap-5">
                  
                  {/* Left: QR Code to portfolio / vCard */}
                  <div className="p-2.5 rounded-2xl bg-white shadow-lg shrink-0 flex flex-col items-center justify-center">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 bg-white flex items-center justify-center p-1 rounded-xl">
                      {/* Stylized QR Matrix SVG */}
                      <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                        {/* Corner 1 */}
                        <rect x="0" y="0" width="30" height="30" rx="4" />
                        <rect x="6" y="6" width="18" height="18" fill="white" />
                        <rect x="10" y="10" width="10" height="10" />
                        {/* Corner 2 */}
                        <rect x="70" y="0" width="30" height="30" rx="4" />
                        <rect x="76" y="6" width="18" height="18" fill="white" />
                        <rect x="80" y="10" width="10" height="10" />
                        {/* Corner 3 */}
                        <rect x="0" y="70" width="30" height="30" rx="4" />
                        <rect x="6" y="76" width="18" height="18" fill="white" />
                        <rect x="10" y="80" width="10" height="10" />
                        {/* QR Data Pattern Simulation */}
                        <rect x="36" y="8" width="6" height="6" />
                        <rect x="48" y="12" width="8" height="6" />
                        <rect x="36" y="24" width="8" height="6" />
                        <rect x="12" y="38" width="8" height="8" />
                        <rect x="24" y="44" width="6" height="6" />
                        <rect x="36" y="38" width="10" height="10" />
                        <rect x="52" y="36" width="8" height="6" />
                        <rect x="66" y="40" width="8" height="8" />
                        <rect x="80" y="38" width="12" height="6" />
                        <rect x="40" y="54" width="6" height="6" />
                        <rect x="52" y="48" width="8" height="8" />
                        <rect x="64" y="56" width="10" height="6" />
                        <rect x="38" y="70" width="8" height="8" />
                        <rect x="50" y="68" width="8" height="6" />
                        <rect x="64" y="72" width="6" height="8" />
                        <rect x="76" y="68" width="10" height="6" />
                        <rect x="44" y="84" width="8" height="8" />
                        <rect x="58" y="80" width="8" height="10" />
                        <rect x="72" y="82" width="16" height="8" />
                      </svg>
                    </div>
                    <span className="text-[8px] font-mono text-slate-800 font-bold uppercase tracking-wider mt-1">
                      SCAN FOR VCARD
                    </span>
                  </div>

                  {/* Right: Technical Specializations & Links */}
                  <div className="flex-1 min-w-0 space-y-2 font-mono text-[10px]">
                    <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">
                      Core Specializations:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {['Multi-Agent Meshes', 'Zero-Trust Cloud', 'TypeScript / React', 'eBPF Telemetry', 'Full-Stack Architecture'].map((skill) => (
                        <span key={skill} className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 text-[9px] font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-1 pt-1 text-[9px] text-slate-300">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">CHIP ID:</span>
                        <span className="font-bold text-cyan-300">JNCX-2026-NFC-8849</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">CLEARANCE:</span>
                        <span className="font-bold text-emerald-400">LEVEL 4 VERIFIED</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">ISSUER:</span>
                        <span className="font-bold text-amber-300">JINCX NEURAL REGISTRY</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Footer Back: Tap to return & Security Seal */}
                <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-[9px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Cryptographic Hash Confirmed</span>
                  </div>

                  <span className="text-cyan-400 font-bold hover:underline">
                    &larr; Click card to flip
                  </span>
                </div>

              </div>

            </div>
          </div>

          {/* Quick Action Toolbar Below Card */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <RotateCcw className={`w-3.5 h-3.5 transition-transform duration-500 ${isFlipped ? 'rotate-180' : ''}`} />
              <span>{isFlipped ? 'Show Front' : 'Flip to Back'}</span>
            </button>

            <button
              onClick={handleDownloadVCard}
              className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
              title="Download Contact Card (.vcf) for iPhone / Android / Outlook"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Save vCard (.vcf)</span>
            </button>

            <button
              onClick={() => handleCopy('Anthony Pate II <anthonypatejr@gmail.com> | https://jincx.io', 'Contact Info')}
              className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              {copiedText === 'Contact Info' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-500 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Copy Contact</span>
                </>
              )}
            </button>

            <a
              href="mailto:anthonypatejr@gmail.com?subject=Inquiry%20from%20JINCX%20IO%20Business%20Card"
              className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-400" />
              <span>Email</span>
            </a>

            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors hidden sm:flex"
              title="Print Card"
              aria-label="Print Card"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Footer Bar */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>NFC Emulation &bull; Ready for Connect</span>
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="https://github.com/Anthp8ii" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="GitHub"
            >
              <GitHubIcon className="w-4 h-4" />
            </a>
            <a 
              href="https://www.linkedin.com/in/anthpateii/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="LinkedIn"
            >
              <LinkedInIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default BusinessCardModal;
