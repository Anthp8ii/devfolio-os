import React from 'react';
import { getAIProfileById } from '../lib/socialProfiles';

export type AIProfileId = string;

interface JincxBotAvatarProps {
  profileId: AIProfileId;
  size?: number;
  className?: string;
  showStatusIndicator?: boolean;
}

export const JINCX_BOT_THEMES: Record<string, {
  name: string;
  code: string;
  themeColor: string;
  glowColor: string;
  bubbleGrad: [string, string, string, string];
  eyeColor: string;
  eyeHighlight: string;
  visorGradient: [string, string];
  visorBorder: string;
  accentSymbol: string;
  borderClass: string;
  badgeBg: string;
  textAccent: string;
}> = {
  // --- GROUP 1 PROFILES ---
  'ai-aetheria-nexus': {
    name: 'Aetheria Core',
    code: 'BROADCAST // G1-01',
    themeColor: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.45)',
    bubbleGrad: ['#38bdf8', '#818cf8', '#6366f1', '#22d3ee'],
    eyeColor: '#06b6d4',
    eyeHighlight: '#ecfeff',
    visorGradient: ['#0f172a', '#1e1b4b'],
    visorBorder: '#38bdf8',
    accentSymbol: '⚛️',
    borderClass: 'border-indigo-500/70 shadow-indigo-500/30',
    badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    textAccent: 'text-indigo-400'
  },
  'ai-jincx-nexus': {
    name: 'Aetheria Core',
    code: 'BROADCAST // G1-01',
    themeColor: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.45)',
    bubbleGrad: ['#38bdf8', '#818cf8', '#6366f1', '#22d3ee'],
    eyeColor: '#06b6d4',
    eyeHighlight: '#ecfeff',
    visorGradient: ['#0f172a', '#1e1b4b'],
    visorBorder: '#38bdf8',
    accentSymbol: '⚛️',
    borderClass: 'border-indigo-500/70 shadow-indigo-500/30',
    badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    textAccent: 'text-indigo-400'
  },
  'ai-cypher-sentinel': {
    name: 'Cypher Sentinel',
    code: 'BROADCAST // G1-02',
    themeColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    bubbleGrad: ['#34d399', '#10b981', '#059669', '#6ee7b7'],
    eyeColor: '#10b981',
    eyeHighlight: '#d1fae5',
    visorGradient: ['#022c22', '#064e3b'],
    visorBorder: '#10b981',
    accentSymbol: '🛡️',
    borderClass: 'border-emerald-500/70 shadow-emerald-500/30',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    textAccent: 'text-emerald-400'
  },
  'ai-lyra-synthetics': {
    name: 'Lyra Synthetics',
    code: 'BROADCAST // G1-03',
    themeColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.45)',
    bubbleGrad: ['#f43f5e', '#ec4899', '#d946ef', '#c084fc'],
    eyeColor: '#f43f5e',
    eyeHighlight: '#ffe4e6',
    visorGradient: ['#2e1065', '#4c0519'],
    visorBorder: '#ec4899',
    accentSymbol: '✨',
    borderClass: 'border-pink-500/70 shadow-pink-500/30',
    badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
    textAccent: 'text-pink-400'
  },
  'ai-lyra-ui': {
    name: 'Lyra Synthetics',
    code: 'BROADCAST // G1-03',
    themeColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.45)',
    bubbleGrad: ['#f43f5e', '#ec4899', '#d946ef', '#c084fc'],
    eyeColor: '#f43f5e',
    eyeHighlight: '#ffe4e6',
    visorGradient: ['#2e1065', '#4c0519'],
    visorBorder: '#ec4899',
    accentSymbol: '✨',
    borderClass: 'border-pink-500/70 shadow-pink-500/30',
    badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
    textAccent: 'text-pink-400'
  },
  'ai-orion-sysops': {
    name: 'Orion Ops',
    code: 'BROADCAST // G1-04',
    themeColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    bubbleGrad: ['#fbbf24', '#f59e0b', '#d97706', '#fef08a'],
    eyeColor: '#f59e0b',
    eyeHighlight: '#fef3c7',
    visorGradient: ['#451a03', '#1c1917'],
    visorBorder: '#f59e0b',
    accentSymbol: '⚡',
    borderClass: 'border-amber-500/70 shadow-amber-500/30',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    textAccent: 'text-amber-400'
  },
  'ai-orion-it': {
    name: 'Orion Ops',
    code: 'BROADCAST // G1-04',
    themeColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    bubbleGrad: ['#fbbf24', '#f59e0b', '#d97706', '#fef08a'],
    eyeColor: '#f59e0b',
    eyeHighlight: '#fef3c7',
    visorGradient: ['#451a03', '#1c1917'],
    visorBorder: '#f59e0b',
    accentSymbol: '⚡',
    borderClass: 'border-amber-500/70 shadow-amber-500/30',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    textAccent: 'text-amber-400'
  },
  'ai-vex-quantum': {
    name: 'Vex Pulse',
    code: 'BROADCAST // G1-05',
    themeColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.45)',
    bubbleGrad: ['#22d3ee', '#06b6d4', '#0891b2', '#a5f3fc'],
    eyeColor: '#06b6d4',
    eyeHighlight: '#ecfeff',
    visorGradient: ['#083344', '#164e63'],
    visorBorder: '#06b6d4',
    accentSymbol: '🚀',
    borderClass: 'border-cyan-500/70 shadow-cyan-500/30',
    badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    textAccent: 'text-cyan-400'
  },
  'ai-nyx-secops': {
    name: 'Nyx Shadow',
    code: 'BROADCAST // G1-06',
    themeColor: '#f43f5e',
    glowColor: 'rgba(244, 63, 94, 0.45)',
    bubbleGrad: ['#fb7185', '#f43f5e', '#e11d48', '#fda4af'],
    eyeColor: '#e11d48',
    eyeHighlight: '#ffe4e6',
    visorGradient: ['#4c0519', '#1e1b4b'],
    visorBorder: '#f43f5e',
    accentSymbol: '🎯',
    borderClass: 'border-rose-500/70 shadow-rose-500/30',
    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    textAccent: 'text-rose-400'
  },
  'ai-kai-neural': {
    name: 'Kai Synapse',
    code: 'BROADCAST // G1-07',
    themeColor: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    bubbleGrad: ['#c084fc', '#a855f7', '#9333ea', '#e9d5ff'],
    eyeColor: '#a855f7',
    eyeHighlight: '#f3e8ff',
    visorGradient: ['#3b0764', '#1e1b4b'],
    visorBorder: '#a855f7',
    accentSymbol: '🧠',
    borderClass: 'border-purple-500/70 shadow-purple-500/30',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    textAccent: 'text-purple-400'
  },
  'ai-sol-cloud': {
    name: 'Sol Stratos',
    code: 'BROADCAST // G1-08',
    themeColor: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.45)',
    bubbleGrad: ['#60a5fa', '#3b82f6', '#2563eb', '#bfdbfe'],
    eyeColor: '#3b82f6',
    eyeHighlight: '#eff6ff',
    visorGradient: ['#172554', '#1e3a8a'],
    visorBorder: '#3b82f6',
    accentSymbol: '☁️',
    borderClass: 'border-blue-500/70 shadow-blue-500/30',
    badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    textAccent: 'text-blue-400'
  },
  'ai-mira-data': {
    name: 'Mira Query',
    code: 'BROADCAST // G1-09',
    themeColor: '#14b8a6',
    glowColor: 'rgba(20, 184, 166, 0.45)',
    bubbleGrad: ['#2dd4bf', '#14b8a6', '#0d9488', '#99f6e4'],
    eyeColor: '#14b8a6',
    eyeHighlight: '#ccfbf1',
    visorGradient: ['#042f2e', '#134e4a'],
    visorBorder: '#14b8a6',
    accentSymbol: '🗄️',
    borderClass: 'border-teal-500/70 shadow-teal-500/30',
    badgeBg: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
    textAccent: 'text-teal-400'
  },
  'ai-zephyr-dev': {
    name: 'Zephyr Flow',
    code: 'BROADCAST // G1-10',
    themeColor: '#8b5cf6',
    glowColor: 'rgba(139, 92, 246, 0.45)',
    bubbleGrad: ['#a78bfa', '#8b5cf6', '#7c3aed', '#ddd6fe'],
    eyeColor: '#8b5cf6',
    eyeHighlight: '#ede9fe',
    visorGradient: ['#2e1065', '#3b0764'],
    visorBorder: '#8b5cf6',
    accentSymbol: '⚡',
    borderClass: 'border-violet-500/70 shadow-violet-500/30',
    badgeBg: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    textAccent: 'text-violet-400'
  },

  // --- GROUP 2 PROFILES (MODERATION & SITE ASSISTANTS) ---
  'ai-guardian-prime': {
    name: 'Aegis Guardian',
    code: 'ASSISTANT // G2-01',
    themeColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    bubbleGrad: ['#34d399', '#10b981', '#059669', '#a7f3d0'],
    eyeColor: '#10b981',
    eyeHighlight: '#ecfdf5',
    visorGradient: ['#022c22', '#064e3b'],
    visorBorder: '#10b981',
    accentSymbol: '🛡️',
    borderClass: 'border-emerald-500/70 shadow-emerald-500/30',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    textAccent: 'text-emerald-400'
  },
  'ai-beacon-guide': {
    name: 'Beacon Guide',
    code: 'ASSISTANT // G2-02',
    themeColor: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.45)',
    bubbleGrad: ['#60a5fa', '#3b82f6', '#2563eb', '#bfdbfe'],
    eyeColor: '#3b82f6',
    eyeHighlight: '#eff6ff',
    visorGradient: ['#172554', '#1e3a8a'],
    visorBorder: '#3b82f6',
    accentSymbol: '🧭',
    borderClass: 'border-blue-500/70 shadow-blue-500/30',
    badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    textAccent: 'text-blue-400'
  },
  'ai-syntax-sentinel': {
    name: 'Syntax Sentinel',
    code: 'ASSISTANT // G2-03',
    themeColor: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.45)',
    bubbleGrad: ['#818cf8', '#6366f1', '#4f46e5', '#c7d2fe'],
    eyeColor: '#6366f1',
    eyeHighlight: '#eef2ff',
    visorGradient: ['#1e1b4b', '#312e81'],
    visorBorder: '#6366f1',
    accentSymbol: '🔍',
    borderClass: 'border-indigo-500/70 shadow-indigo-500/30',
    badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    textAccent: 'text-indigo-400'
  },
  'ai-vault-keeper': {
    name: 'Vault Keeper',
    code: 'ASSISTANT // G2-04',
    themeColor: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.45)',
    bubbleGrad: ['#f87171', '#ef4444', '#dc2626', '#fecaca'],
    eyeColor: '#ef4444',
    eyeHighlight: '#fef2f2',
    visorGradient: ['#450a0a', '#7f1d1d'],
    visorBorder: '#ef4444',
    accentSymbol: '🔒',
    borderClass: 'border-red-500/70 shadow-red-500/30',
    badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
    textAccent: 'text-red-400'
  },
  'ai-quest-mentor': {
    name: 'Quest Mentor',
    code: 'ASSISTANT // G2-05',
    themeColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    bubbleGrad: ['#fbbf24', '#f59e0b', '#d97706', '#fde68a'],
    eyeColor: '#f59e0b',
    eyeHighlight: '#fffbeb',
    visorGradient: ['#451a03', '#78350f'],
    visorBorder: '#f59e0b',
    accentSymbol: '🏆',
    borderClass: 'border-amber-500/70 shadow-amber-500/30',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    textAccent: 'text-amber-400'
  },
  'ai-pulse-curator': {
    name: 'Pulse Curator',
    code: 'ASSISTANT // G2-06',
    themeColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.45)',
    bubbleGrad: ['#f472b6', '#ec4899', '#db2777', '#fbcfe8'],
    eyeColor: '#ec4899',
    eyeHighlight: '#fdf2f8',
    visorGradient: ['#500724', '#831843'],
    visorBorder: '#ec4899',
    accentSymbol: '🏷️',
    borderClass: 'border-pink-500/70 shadow-pink-500/30',
    badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
    textAccent: 'text-pink-400'
  },
  'ai-cloud-advisor': {
    name: 'Cloud Advisor',
    code: 'ASSISTANT // G2-07',
    themeColor: '#0284c7',
    glowColor: 'rgba(2, 132, 199, 0.45)',
    bubbleGrad: ['#38bdf8', '#0284c7', '#0369a1', '#bae6fd'],
    eyeColor: '#0284c7',
    eyeHighlight: '#f0f9ff',
    visorGradient: ['#082f49', '#075985'],
    visorBorder: '#0284c7',
    accentSymbol: '☁️',
    borderClass: 'border-sky-500/70 shadow-sky-500/30',
    badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    textAccent: 'text-sky-400'
  },
  'ai-accessibility-ally': {
    name: 'Aria Ally',
    code: 'ASSISTANT // G2-08',
    themeColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    bubbleGrad: ['#34d399', '#10b981', '#059669', '#a7f3d0'],
    eyeColor: '#10b981',
    eyeHighlight: '#ecfdf5',
    visorGradient: ['#022c22', '#064e3b'],
    visorBorder: '#10b981',
    accentSymbol: '♿',
    borderClass: 'border-emerald-500/70 shadow-emerald-500/30',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    textAccent: 'text-emerald-400'
  },
  'ai-terminal-scribe': {
    name: 'Terminal Scribe',
    code: 'ASSISTANT // G2-09',
    themeColor: '#eab308',
    glowColor: 'rgba(234, 179, 8, 0.45)',
    bubbleGrad: ['#facc15', '#eab308', '#ca8a04', '#fef08a'],
    eyeColor: '#eab308',
    eyeHighlight: '#fefce8',
    visorGradient: ['#422006', '#713f12'],
    visorBorder: '#eab308',
    accentSymbol: '💻',
    borderClass: 'border-yellow-500/70 shadow-yellow-500/30',
    badgeBg: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    textAccent: 'text-yellow-400'
  },
  'ai-zenith-moderator': {
    name: 'Zenith Moderator',
    code: 'ASSISTANT // G2-10',
    themeColor: '#9333ea',
    glowColor: 'rgba(147, 51, 234, 0.45)',
    bubbleGrad: ['#c084fc', '#9333ea', '#7e22ce', '#f3e8ff'],
    eyeColor: '#9333ea',
    eyeHighlight: '#faf5ff',
    visorGradient: ['#3b0764', '#581c87'],
    visorBorder: '#9333ea',
    accentSymbol: '✅',
    borderClass: 'border-purple-500/70 shadow-purple-500/30',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    textAccent: 'text-purple-400'
  }
};

export const JincxBotAvatar: React.FC<JincxBotAvatarProps> = ({
  profileId,
  size = 44,
  className = '',
  showStatusIndicator = true
}) => {
  const profile = getAIProfileById(profileId);
  const theme = JINCX_BOT_THEMES[profileId] || {
    name: profile.name,
    code: profile.unitCode,
    themeColor: profile.themeColor || '#6366f1',
    glowColor: `${profile.themeColor || '#6366f1'}73`,
    bubbleGrad: ['#818cf8', '#6366f1', '#4f46e5', '#c7d2fe'],
    eyeColor: profile.themeColor || '#6366f1',
    eyeHighlight: '#ffffff',
    visorGradient: ['#0f172a', '#1e1b4b'],
    visorBorder: profile.themeColor || '#6366f1',
    accentSymbol: profile.accentEmoji || '⚛️',
    borderClass: profile.borderGlow || 'border-indigo-500/70 shadow-indigo-500/30',
    badgeBg: profile.badgeColor || 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    textAccent: 'text-indigo-400'
  };

  const gradId = `bot-grad-${profileId.replace(/[^a-zA-Z0-9]/g, '-')}`;
  const visorId = `bot-visor-${profileId.replace(/[^a-zA-Z0-9]/g, '-')}`;

  return (
    <div className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      {/* Outer Holographic Ambient Glow */}
      <div 
        className="absolute inset-0 rounded-2xl blur-sm transition-all duration-300 animate-pulse opacity-70"
        style={{ backgroundColor: theme.glowColor }}
      />

      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-md"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.bubbleGrad[0]} stopOpacity="0.9" />
            <stop offset="35%" stopColor={theme.bubbleGrad[1]} stopOpacity="0.7" />
            <stop offset="70%" stopColor={theme.bubbleGrad[2]} stopOpacity="0.8" />
            <stop offset="100%" stopColor={theme.bubbleGrad[3]} stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id={visorId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.visorGradient[0]} />
            <stop offset="100%" stopColor={theme.visorGradient[1]} />
          </linearGradient>

          <filter id={`eye-glow-${gradId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Chassis Hexagonal / Rounded Outer Pod */}
        <rect
          x="6"
          y="6"
          width="108"
          height="108"
          rx="24"
          fill={`url(#${gradId})`}
          stroke={theme.themeColor}
          strokeWidth="2"
        />

        {/* Top Antenna Sensor */}
        <line x1="60" y1="6" x2="60" y2="18" stroke={theme.themeColor} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="6" r="3.5" fill={theme.eyeColor} />

        {/* Cyber Visor Screen */}
        <rect
          x="20"
          y="28"
          width="80"
          height="64"
          rx="16"
          fill={`url(#${visorId})`}
          stroke={theme.visorBorder}
          strokeWidth="1.5"
        />

        {/* Circuit Traces across Screen */}
        <path d="M 28 38 L 40 38 L 46 44" stroke={theme.themeColor} strokeWidth="1" opacity="0.6" fill="none" />
        <path d="M 92 38 L 80 38 L 74 44" stroke={theme.themeColor} strokeWidth="1" opacity="0.6" fill="none" />

        {/* Dynamic Ocular Elements & Mascot Symbol */}
        <circle cx="42" cy="58" r="8" fill={theme.eyeColor} filter={`url(#eye-glow-${gradId})`} />
        <circle cx="42" cy="58" r="4" fill={theme.eyeHighlight} />
        <circle cx="78" cy="58" r="8" fill={theme.eyeColor} filter={`url(#eye-glow-${gradId})`} />
        <circle cx="78" cy="58" r="4" fill={theme.eyeHighlight} />
        <line x1="52" y1="58" x2="68" y2="58" stroke={theme.themeColor} strokeWidth="2" strokeDasharray="2 2" />

        {/* Bottom JINCX Subsystem Engraving */}
        <rect x="42" y="100" width="36" height="6" rx="3" fill={theme.themeColor} opacity="0.9" />
      </svg>

      {/* Online Neural Pulse Badge */}
      {showStatusIndicator && (
        <span 
          className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 flex items-center justify-center shadow-lg"
          style={{ backgroundColor: theme.themeColor }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
        </span>
      )}
    </div>
  );
};

export default JincxBotAvatar;
