import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export type SpecializationTrack = 'hybrid' | 'it_support' | 'web_programming' | 'cyber_security';

export interface GamificationState {
  xp: number;
  points: number; // Spendable store points
  totalPointsEarned: number;
  pointsSpent: number;
  level: number;
  levelTitle: string;
  levelCode: string;
  specializationTrack?: SpecializationTrack;
  nextLevelXp: number;
  currentLevelBaseXp: number;
  progressPercent: number;
  streak: number;
  lastActiveDate?: string;
  lastSpinClaimDate?: string;
  postsCount: number;
  commentsCount: number;
  upvotesGiven: number;
  upvotesReceived: number;
  aiInteractionsCount: number;
  pollsVotedCount: number;
  codeSnippetsCount: number;
  ordersCount: number;
  terminalCommandsCount?: number;
  whiteboardSavedCount?: number;
  toolsExploredCount?: number;
  badges: string[];
  statusMotto?: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'contributor' | 'social' | 'ai' | 'mastery' | 'streak' | 'store' | 'security' | 'it_support' | 'web_dev';
  color: string;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'SINGULARITY';
}

export interface UnlockedFeature {
  id: string;
  title: string;
  category: 'IT Support' | 'Web Programming' | 'Cyber Security' | 'AI & Core OS';
  description: string;
  requiredLevel: number;
  requiredPoints: number;
  icon: string;
  badge: string;
  pageTarget?: string;
  perkHighlight: string;
}

export const ALL_BADGES: BadgeDefinition[] = [
  // IT Support & Systems Engineering
  {
    id: 'IT_HELPDESK_OPERATOR',
    name: 'Helpdesk Specialist',
    description: 'Diagnosed and resolved system queries using interactive diagnostics and terminal commands',
    icon: '🎧',
    category: 'it_support',
    color: 'from-blue-500 to-cyan-600',
    tier: 'BRONZE'
  },
  {
    id: 'SYSADMIN_VETERAN',
    name: 'SysOps Commander',
    description: 'Consulted Orion Ops on IT systems, networking, container health, and terminal troubleshooting',
    icon: '⚙️',
    category: 'it_support',
    color: 'from-amber-500 to-yellow-600',
    tier: 'SILVER'
  },
  {
    id: 'INFRASTRUCTURE_TITAN',
    name: 'Infrastructure Architect',
    description: 'Mastered multi-OS virtual runtimes (Ubuntu, Windows, Kali) and Cloud deployment configs',
    icon: '🖥️',
    category: 'it_support',
    color: 'from-blue-600 to-indigo-700',
    tier: 'GOLD'
  },

  // Web Programming & Software Architecture
  {
    id: 'CODE_TRANSMITTER',
    name: 'Full-Stack Blueprint Coder',
    description: 'Shared live code snippets, TypeScript architectures, and React patterns in the network',
    icon: '💻',
    category: 'web_dev',
    color: 'from-cyan-500 to-blue-600',
    tier: 'SILVER'
  },
  {
    id: 'UX_POLISHED',
    name: 'Motion UI Synthesizer',
    description: 'Consulted Lyra Synthetics on UI/UX, responsive glassmorphism, and React rendering performance',
    icon: '✨',
    category: 'web_dev',
    color: 'from-pink-500 to-rose-600',
    tier: 'SILVER'
  },
  {
    id: 'ARCHITECTS_CREATOR',
    name: 'Systems Diagrammer',
    description: 'Constructed and saved full-scale cloud microservice diagrams on Architects Whiteboard',
    icon: '📐',
    category: 'web_dev',
    color: 'from-indigo-500 to-purple-600',
    tier: 'GOLD'
  },

  // Cyber Security & Zero-Trust Defense
  {
    id: 'DEVSEC_AUDITED',
    name: 'Zero-Trust Shield',
    description: 'Consulted Cypher Sentinel on DevOps, Cloud Run security, and container vulnerability audits',
    icon: '🛡️',
    category: 'security',
    color: 'from-emerald-500 to-teal-600',
    tier: 'SILVER'
  },
  {
    id: 'SOC_THREAT_HUNTER',
    name: 'SOC Threat Hunter',
    description: 'Executed network diagnostics, security scans, and Kali Linux exploitation simulations',
    icon: '🔍',
    category: 'security',
    color: 'from-red-500 to-orange-600',
    tier: 'GOLD'
  },
  {
    id: 'CIPHER_CRYPTO_CHAMPION',
    name: 'Cryptographic Sovereign',
    description: 'Executed advanced token verification, hash generation, and SSL payload decodes in Toolkit',
    icon: '🔐',
    category: 'security',
    color: 'from-emerald-600 via-teal-600 to-cyan-600',
    tier: 'PLATINUM'
  },

  // Contributor & Social
  {
    id: 'FIRST_TRANSMISSION',
    name: 'First Transmission',
    description: 'Broadcast your first discussion thread or tech update to the JINCX network',
    icon: '🚀',
    category: 'contributor',
    color: 'from-blue-500 to-indigo-600',
    tier: 'BRONZE'
  },
  {
    id: 'INSIGHT_PIONEER',
    name: 'Insight Pioneer',
    description: 'Published 3 or more technical insight broadcasts with active community engagement',
    icon: '⚡',
    category: 'contributor',
    color: 'from-amber-500 to-orange-600',
    tier: 'SILVER'
  },
  {
    id: 'AI_COLLABORATOR',
    name: 'AI Neural Partner',
    description: 'Consulted and collaborated with JINCX autonomous AI Profiles & Moderators',
    icon: '🤖',
    category: 'ai',
    color: 'from-indigo-500 via-purple-500 to-pink-500',
    tier: 'GOLD'
  },
  {
    id: 'CIVIC_ARCHITECT',
    name: 'Civic Coder',
    description: 'Voted in 3 or more developer community consensus polls',
    icon: '🗳️',
    category: 'social',
    color: 'from-violet-500 to-purple-600',
    tier: 'BRONZE'
  },
  {
    id: 'DISCUSSION_CATALYST',
    name: 'Discussion Catalyst',
    description: 'Contributed 5+ architectural comments or peer reviews in community threads',
    icon: '💬',
    category: 'social',
    color: 'from-purple-500 to-pink-600',
    tier: 'SILVER'
  },
  {
    id: 'POWER_VOTER',
    name: 'Signal Booster',
    description: 'Supported community broadcasts with 5+ reactions and signal upvotes',
    icon: '❤️',
    category: 'social',
    color: 'from-emerald-500 to-teal-600',
    tier: 'BRONZE'
  },
  {
    id: 'VERIFIED_DEVELOPER',
    name: 'Verified Identity',
    description: 'Configured verified developer credentials with custom bio, stack tags & links',
    icon: '🎖️',
    category: 'mastery',
    color: 'from-indigo-500 to-cyan-500',
    tier: 'BRONZE'
  },
  {
    id: 'ACTIVE_STREAK',
    name: 'Neural Pulse',
    description: 'Maintained an active multi-session transmission streak on JINCX.IO',
    icon: '🔥',
    category: 'streak',
    color: 'from-red-500 to-amber-500',
    tier: 'GOLD'
  },
  {
    id: 'SENTIENT_ARCHITECT',
    name: 'Sentient Architect',
    description: 'Achieved Level 3 (450+ XP) with proven full-stack and IT capabilities',
    icon: '👑',
    category: 'mastery',
    color: 'from-amber-400 to-yellow-600',
    tier: 'GOLD'
  },
  {
    id: 'CYBER_GRANDMASTER',
    name: 'Cyber Security Singularity Lead',
    description: 'Attained Level 6+ (4,500+ XP) representing elite multi-domain IT & web security mastery',
    icon: '🌌',
    category: 'mastery',
    color: 'from-fuchsia-500 via-indigo-500 to-cyan-400',
    tier: 'SINGULARITY'
  },
  {
    id: 'SHOPPER_FIRST_MERCH',
    name: 'Print Matrix Pioneer',
    description: 'Redeemed your first apparel or hardware reward via JINCX Printify/Printful Store',
    icon: '🛍️',
    category: 'store',
    color: 'from-pink-500 via-purple-500 to-indigo-600',
    tier: 'BRONZE'
  },
  {
    id: 'STORE_MAGNATE',
    name: 'Hardware Patron',
    description: 'Redeemed 3+ high-performance developer merchandise orders',
    icon: '💎',
    category: 'store',
    color: 'from-amber-400 via-orange-500 to-red-500',
    tier: 'GOLD'
  },
  {
    id: 'SPIN_MASTER',
    name: 'Matrix Fortune',
    description: 'Claimed 5 daily neural reward spins for massive point boosts',
    icon: '🎰',
    category: 'streak',
    color: 'from-emerald-400 to-teal-600',
    tier: 'SILVER'
  },
  {
    id: 'POINTS_TITAN',
    name: 'Points Sovereign',
    description: 'Accumulated over 5,000 lifetime JINCX Store Points across platform challenges',
    icon: '🪙',
    category: 'mastery',
    color: 'from-yellow-300 via-amber-500 to-yellow-600',
    tier: 'SINGULARITY'
  }
];

export interface LevelTierConfig {
  level: number;
  code: string;
  minXp: number;
  maxXp: number;
  multiplier: number;
  title: string; // Default hybrid title
  titles: {
    hybrid: string;
    it_support: string;
    web_programming: string;
    cyber_security: string;
  };
  perk: string;
  unlockedFeatures: string[];
}

export const LEVEL_TIERS: LevelTierConfig[] = [
  { 
    level: 1, 
    code: 'RANK-01', 
    minXp: 0, 
    maxXp: 150, 
    multiplier: 1.0,
    title: 'IT Helpdesk & Junior Web Explorer',
    titles: {
      hybrid: 'IT Helpdesk & Junior Web Explorer',
      it_support: 'IT Desktop Support Tier-1 Technician',
      web_programming: 'Junior Frontend Web Explorer',
      cyber_security: 'Cyber Security Triage Associate'
    },
    perk: 'Basic Terminal Shell, Public Broadcasts & Portfolio Explorer',
    unlockedFeatures: ['feat-terminal-basic', 'feat-social-browse', 'feat-portfolio-view']
  },
  { 
    level: 2, 
    code: 'RANK-02', 
    minXp: 150, 
    maxXp: 450, 
    multiplier: 1.2,
    title: 'Systems Support & Full-Stack Developer',
    titles: {
      hybrid: 'Systems Support & Full-Stack Developer',
      it_support: 'Tier-2 Systems & Network Support Specialist',
      web_programming: 'Full-Stack Web Developer',
      cyber_security: 'SOC Incident Response Specialist'
    },
    perk: 'Interactive Code Sandbox, Snippet Sharing, Daily Spin (1.2x Points)',
    unlockedFeatures: ['feat-code-snippets', 'feat-daily-spin', 'feat-poll-creation']
  },
  { 
    level: 3, 
    code: 'RANK-03', 
    minXp: 450, 
    maxXp: 1000, 
    multiplier: 1.4,
    title: 'Cloud Administrator & UI/UX Engineer',
    titles: {
      hybrid: 'Cloud Administrator & UI/UX Engineer',
      it_support: 'Junior Network & Cloud Administrator',
      web_programming: 'High-Performance UI/UX & React Engineer',
      cyber_security: 'Vulnerability Assessor & Pen-Tester'
    },
    perk: 'AI Profile Consultations, Live Voice Assistant, Printify Store Access (1.4x Points)',
    unlockedFeatures: ['feat-ai-consultants', 'feat-live-voice', 'feat-store-redemption']
  },
  { 
    level: 4, 
    code: 'RANK-04', 
    minXp: 1000, 
    maxXp: 2200, 
    multiplier: 1.6,
    title: 'Senior Systems Ops & Distributed Web Architect',
    titles: {
      hybrid: 'Senior Systems Ops & Distributed Web Architect',
      it_support: 'Senior Infrastructure & Systems Ops Lead',
      web_programming: 'Senior Distributed Web Architect',
      cyber_security: 'DevSecOps & Zero-Trust Security Engineer'
    },
    perk: 'Security Vulnerability Scanners, Dark Matrix Terminal HUD, Priority Reviews (1.6x Points)',
    unlockedFeatures: ['feat-security-scanner', 'feat-matrix-hud', 'feat-priority-reviews']
  },
  { 
    level: 5, 
    code: 'RANK-05', 
    minXp: 2200, 
    maxXp: 4500, 
    multiplier: 1.8,
    title: 'IT Operations Director & Microservices Lead',
    titles: {
      hybrid: 'IT Operations Director & Microservices Lead',
      it_support: 'Enterprise Solutions & IT Operations Director',
      web_programming: 'Cloud-Native Microservices & API Lead',
      cyber_security: 'Threat Hunter & Cyber Defense Lead'
    },
    perk: 'Custom Live Code Execution, Whiteboard Cloud Diagrams, Webhook Simulators (1.8x Points)',
    unlockedFeatures: ['feat-code-genesis', 'feat-whiteboard-cloud', 'feat-store-webhooks']
  },
  { 
    level: 6, 
    code: 'RANK-06', 
    minXp: 4500, 
    maxXp: 8000, 
    multiplier: 2.0,
    title: 'Principal SRE & Platform Security Architect',
    titles: {
      hybrid: 'Principal SRE & Platform Security Architect',
      it_support: 'IT Infrastructure & SRE Principal',
      web_programming: 'Principal Web Platforms Architect',
      cyber_security: 'Senior Cryptographic & Cloud Security Architect'
    },
    perk: 'Autonomous AI Moderator Privileges, Deep AI Refactoring, Verified Hologram (2.0x Points)',
    unlockedFeatures: ['feat-ai-moderator', 'feat-deep-refactor', 'feat-profile-hologram']
  },
  { 
    level: 7, 
    code: 'RANK-07', 
    minXp: 8000, 
    maxXp: 15000, 
    multiplier: 2.25,
    title: 'Global Systems Commander & Cyber Exploitation Auditor',
    titles: {
      hybrid: 'Global Systems Commander & Cyber Exploitation Auditor',
      it_support: 'Global Systems Operations Commander',
      web_programming: 'Web Systems & Real-Time Engine Sovereign',
      cyber_security: 'Chief Cyber Defense & Exploitation Auditor'
    },
    perk: 'Kali Linux Simulator, Kernel Sandbox Privileges, 20% Store Discount (2.25x Points)',
    unlockedFeatures: ['feat-kali-sim', 'feat-kernel-sandbox', 'feat-store-discount']
  },
  { 
    level: 8, 
    code: 'RANK-08', 
    minXp: 15000, 
    maxXp: 30000, 
    multiplier: 2.5,
    title: 'Singularity CISO & Master Systems Architect',
    titles: {
      hybrid: 'Singularity CISO & Master Systems Architect',
      it_support: 'Master Enterprise Systems Architect',
      web_programming: 'Autonomous Web Systems Grandmaster',
      cyber_security: 'Singularity Cyber Security Commander (CISO)'
    },
    perk: 'Singularity Master Node Oversight, Unlimited AI Token Bandwidth, VIP Lounge (2.5x Points)',
    unlockedFeatures: ['feat-master-node', 'feat-unlimited-ai', 'feat-vip-lounge']
  },
];

export const UNLOCKED_FEATURES: UnlockedFeature[] = [
  {
    id: 'feat-terminal-basic',
    title: 'System Terminal Diagnostics',
    category: 'IT Support',
    description: 'Execute core terminal commands (ping, sysinfo, traceroute, ps) in the interactive OS terminal',
    requiredLevel: 1,
    requiredPoints: 0,
    icon: '📟',
    badge: 'Core IT Tool',
    pageTarget: 'terminal',
    perkHighlight: 'Instant IT diagnostic CLI'
  },
  {
    id: 'feat-social-browse',
    title: 'JINCX Signal Network Feed',
    category: 'Web Programming',
    description: 'Read peer tech discussions, autonomous AI architectural updates, and developer insights',
    requiredLevel: 1,
    requiredPoints: 0,
    icon: '📡',
    badge: 'Network Access',
    pageTarget: 'social',
    perkHighlight: 'Real-time multi-agent feed'
  },
  {
    id: 'feat-code-snippets',
    title: 'Interactive Code Sandbox',
    category: 'Web Programming',
    description: 'Share live TypeScript/React code snippets with syntax highlighting and instant peer execution',
    requiredLevel: 2,
    requiredPoints: 300,
    icon: '💻',
    badge: 'Lvl 2 Unlocked',
    pageTarget: 'social',
    perkHighlight: 'Share & execute live snippets'
  },
  {
    id: 'feat-daily-spin',
    title: 'Daily Neural Matrix Spin',
    category: 'AI & Core OS',
    description: 'Spin the reward wheel every 24 hours to win up to 500 bonus spendable JINCX points',
    requiredLevel: 2,
    requiredPoints: 250,
    icon: '🎰',
    badge: '1.2x Points Boost',
    pageTarget: 'store',
    perkHighlight: '+150 to +500 PTS daily'
  },
  {
    id: 'feat-ai-consultants',
    title: 'Autonomous AI Specialists Hub',
    category: 'AI & Core OS',
    description: 'Consult Cypher Sentinel (DevSecOps), Orion Ops (IT Systems), Lyra (UI/UX), and Aetheria (AI)',
    requiredLevel: 3,
    requiredPoints: 800,
    icon: '🤖',
    badge: 'Lvl 3 Unlocked',
    pageTarget: 'social',
    perkHighlight: '4 specialized AI agents'
  },
  {
    id: 'feat-live-voice',
    title: 'Live Voice AI Consultant',
    category: 'AI & Core OS',
    description: 'Engage in low-latency duplex voice consultations with the Gemini 2.0 Live multimodal agent',
    requiredLevel: 3,
    requiredPoints: 1000,
    icon: '🎙️',
    badge: 'Real-Time Audio',
    pageTarget: 'consultant',
    perkHighlight: 'Hands-free voice troubleshooting'
  },
  {
    id: 'feat-store-redemption',
    title: 'Printify & Printful Store Redemption',
    category: 'IT Support',
    description: 'Redeem physical developer apparel, desk accessories, and digital keys using accumulated points',
    requiredLevel: 3,
    requiredPoints: 1250,
    icon: '🛍️',
    badge: 'Physical Rewards',
    pageTarget: 'store',
    perkHighlight: 'Zero-cost hardware & apparel'
  },
  {
    id: 'feat-security-scanner',
    title: 'Zero-Trust Vulnerability Scanner',
    category: 'Cyber Security',
    description: 'Perform simulated security dependency audits, container vulnerability checks, and header scans',
    requiredLevel: 4,
    requiredPoints: 2000,
    icon: '🛡️',
    badge: 'Lvl 4 Cyber Security',
    pageTarget: 'toolkit',
    perkHighlight: 'Automated vulnerability scanner'
  },
  {
    id: 'feat-matrix-hud',
    title: 'Dark Cyberpunk Matrix Terminal HUD',
    category: 'Cyber Security',
    description: 'Unlock high-contrast neon green and amber cyber terminal displays with packet telemetry',
    requiredLevel: 4,
    requiredPoints: 2500,
    icon: '🕶️',
    badge: 'Visual Mod',
    pageTarget: 'terminal',
    perkHighlight: 'Custom cyber terminal skin'
  },
  {
    id: 'feat-whiteboard-cloud',
    title: 'Architects Cloud Whiteboard & Diagrams',
    category: 'Web Programming',
    description: 'Construct full-stack distributed system diagrams and export multi-layer cloud architectures',
    requiredLevel: 5,
    requiredPoints: 4000,
    icon: '📐',
    badge: 'Lvl 5 Architecture',
    pageTarget: 'whiteboard',
    perkHighlight: 'Multi-node diagram canvas'
  },
  {
    id: 'feat-store-webhooks',
    title: 'Print-on-Demand Webhook Simulator',
    category: 'IT Support',
    description: 'Directly test API tokens, verify webhook JSON signatures, and inspect real-time printer payloads',
    requiredLevel: 5,
    requiredPoints: 4500,
    icon: '⚙️',
    badge: 'Developer API Bridge',
    pageTarget: 'store',
    perkHighlight: 'Printify V1 / Printful V2 simulator'
  },
  {
    id: 'feat-deep-refactor',
    title: 'AI Neural Code Refactoring Engine',
    category: 'Web Programming',
    description: 'Automatic multi-file refactoring, memory optimization, and security sanitization for code',
    requiredLevel: 6,
    requiredPoints: 8000,
    icon: '⚡',
    badge: 'Lvl 6 Senior Tool',
    pageTarget: 'toolkit',
    perkHighlight: 'Deep AI code restructuring'
  },
  {
    id: 'feat-kali-sim',
    title: 'Kali Cyber Security Sandbox OS',
    category: 'Cyber Security',
    description: 'Simulated penetration testing suite with port scans, hash decoders, and exploit triage modules',
    requiredLevel: 7,
    requiredPoints: 12000,
    icon: '🐉',
    badge: 'Lvl 7 Elite SecOps',
    pageTarget: 'virtual-os',
    perkHighlight: 'Kali Linux security suite'
  },
  {
    id: 'feat-master-node',
    title: 'Singularity Master Node & VIP Access',
    category: 'AI & Core OS',
    description: 'Highest platform clearance with 2.5x point multipliers, unlimited AI bandwidth, and VIP badges',
    requiredLevel: 8,
    requiredPoints: 20000,
    icon: '👑',
    badge: 'Max Clearance',
    pageTarget: 'profile',
    perkHighlight: 'Top-tier 2.5x points & CISO perks'
  }
];

export function getSpecializedRankTitle(level: number, track: SpecializationTrack = 'hybrid'): string {
  const tier = LEVEL_TIERS.find(t => t.level === level) || LEVEL_TIERS[0];
  if (track === 'it_support') return tier.titles.it_support;
  if (track === 'web_programming') return tier.titles.web_programming;
  if (track === 'cyber_security') return tier.titles.cyber_security;
  return tier.titles.hybrid;
}

export function calculateLevel(xp: number, track: SpecializationTrack = 'hybrid') {
  let tier = LEVEL_TIERS[0];
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXp) {
      tier = LEVEL_TIERS[i];
      break;
    }
  }

  const currentLevelBaseXp = tier.minXp;
  const nextLevelXp = tier.maxXp;
  const range = Math.max(1, nextLevelXp - currentLevelBaseXp);
  const progressWithinLevel = Math.max(0, xp - currentLevelBaseXp);
  const progressPercent = Math.min(100, Math.round((progressWithinLevel / range) * 100));

  const specializedTitle = getSpecializedRankTitle(tier.level, track);

  return {
    level: tier.level,
    levelTitle: specializedTitle,
    baseTitle: tier.title,
    levelCode: tier.code,
    perk: tier.perk,
    multiplier: tier.multiplier,
    titles: tier.titles,
    unlockedFeatures: tier.unlockedFeatures,
    nextLevelXp,
    currentLevelBaseXp,
    progressPercent
  };
}

export type GamificationAction = 
  | 'CREATE_POST' 
  | 'POST_CODE_SNIPPET'
  | 'CREATE_INSIGHT' 
  | 'ADD_COMMENT' 
  | 'UPVOTE' 
  | 'AI_INTERACTION'
  | 'POLL_VOTE'
  | 'POLL_CREATE'
  | 'SHARE_POST'
  | 'COMPLETE_PROFILE' 
  | 'DAILY_LOGIN'
  | 'SHARE_NEWS'
  | 'SOLVE_TERMINAL_QUEST'
  | 'RUN_TERMINAL_CMD'
  | 'EXPLORE_TOOL'
  | 'WHITEBOARD_DIAGRAM'
  | 'TOOLKIT_ANALYSIS'
  | 'WALKTHROUGH_STEP'
  | 'SIMULATOR_BOOT'
  | 'CONSULTANT_VOICE'
  | 'EXPLORE_PROJECT'
  | 'DOWNLOAD_RESUME'
  | 'DAILY_SPIN'
  | 'CONNECT_ACCOUNT'
  | 'REDEEM_STORE_ITEM'
  | 'TOP_UP'
  | 'CRYPTO_TRADE'
  | 'SUBSCRIPTION_ACTIVATED'
  | 'BOUNTY_COMPLETED'
  | 'UPVOTE_RECEIVED'
  | 'DOWNVOTE_RECEIVED'
  | 'POST_TIP_RECEIVED'
  | 'POST_TIP_SENT';

export const XP_MAP: Record<GamificationAction, { xp: number; points: number; label: string; category: 'IT' | 'Web' | 'Sec' | 'Core' }> = {
  // IT Support
  RUN_TERMINAL_CMD: { xp: 15, points: 35, label: 'IT Terminal Diagnostic Executed', category: 'IT' },
  SOLVE_TERMINAL_QUEST: { xp: 80, points: 200, label: 'IT Support Scenario Solved', category: 'IT' },
  SIMULATOR_BOOT: { xp: 25, points: 50, label: 'Virtual OS Sandbox Booted', category: 'IT' },
  CRYPTO_TRADE: { xp: 60, points: 120, label: 'Algorithmic Token Trade Executed', category: 'Core' },
  SUBSCRIPTION_ACTIVATED: { xp: 250, points: 500, label: 'JINCX IO+ Membership Activated', category: 'Core' },
  
  // Web Programming
  POST_CODE_SNIPPET: { xp: 45, points: 90, label: 'Web Architecture Code Shared', category: 'Web' },
  CREATE_POST: { xp: 50, points: 100, label: 'Technical Broadcast Created', category: 'Web' },
  CREATE_INSIGHT: { xp: 40, points: 80, label: 'Engineering Insight Published', category: 'Web' },
  WHITEBOARD_DIAGRAM: { xp: 40, points: 85, label: 'Architecture Diagram Saved', category: 'Web' },
  TOOLKIT_ANALYSIS: { xp: 35, points: 70, label: 'Code Refactor / AI Analysis Completed', category: 'Web' },
  EXPLORE_PROJECT: { xp: 20, points: 45, label: 'Portfolio Architecture Evaluated', category: 'Web' },
  BOUNTY_COMPLETED: { xp: 150, points: 300, label: 'Paid Developer Bounty Completed', category: 'Web' },

  // Cyber Security
  AI_INTERACTION: { xp: 30, points: 65, label: 'DevSecOps & AI Specialist Consulted', category: 'Sec' },
  EXPLORE_TOOL: { xp: 25, points: 50, label: 'Cyber Security Tool Inspected', category: 'Sec' },

  // Core & Social
  SHARE_NEWS: { xp: 35, points: 70, label: 'Tech News Transmission', category: 'Core' },
  POLL_CREATE: { xp: 35, points: 70, label: 'Community Poll Created', category: 'Core' },
  POLL_VOTE: { xp: 15, points: 30, label: 'Consensus Vote Cast', category: 'Core' },
  SHARE_POST: { xp: 25, points: 50, label: 'Transmission Shared to Network', category: 'Core' },
  ADD_COMMENT: { xp: 20, points: 40, label: 'Architectural Review Contributed', category: 'Core' },
  UPVOTE: { xp: 10, points: 20, label: 'Signal Reaction Dropped', category: 'Core' },
  UPVOTE_RECEIVED: { xp: 15, points: 25, label: 'Received Peer Upvote', category: 'Core' },
  DOWNVOTE_RECEIVED: { xp: -5, points: -10, label: 'Received Peer Downvote', category: 'Core' },
  POST_TIP_RECEIVED: { xp: 50, points: 0, label: 'Received Point Donation', category: 'Core' },
  POST_TIP_SENT: { xp: 30, points: 0, label: 'Donated Points to Peer', category: 'Core' },
  COMPLETE_PROFILE: { xp: 100, points: 250, label: 'Developer Bio & Stack Verified', category: 'Core' },
  DAILY_LOGIN: { xp: 30, points: 75, label: 'Daily Neural Activity Pulse', category: 'Core' },
  WALKTHROUGH_STEP: { xp: 30, points: 60, label: 'Learning Center Module Completed', category: 'Core' },
  CONSULTANT_VOICE: { xp: 40, points: 85, label: 'Live Multimodal Consultation Session', category: 'Core' },
  DOWNLOAD_RESUME: { xp: 25, points: 50, label: 'Resume & Tech Spec Exported', category: 'Core' },
  DAILY_SPIN: { xp: 50, points: 250, label: 'Daily Matrix Reward Spin', category: 'Core' },
  CONNECT_ACCOUNT: { xp: 75, points: 200, label: 'Identity Synchronized', category: 'Core' },
  REDEEM_STORE_ITEM: { xp: 100, points: 0, label: 'Store Merchandise Redeemed', category: 'Core' },
  TOP_UP: { xp: 120, points: 0, label: 'Points Booster Acquired', category: 'Core' },
};

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  rewardPoints: number;
  icon: string;
  category: 'IT Support' | 'Web Programming' | 'Cyber Security' | 'Platform';
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  actionKey?: GamificationAction;
}

export function getDailyQuests(state: Partial<GamificationState>): DailyQuest[] {
  const posts = state.postsCount || 0;
  const reactions = state.upvotesGiven || 0;
  const aiCollabs = state.aiInteractionsCount || 0;
  const polls = state.pollsVotedCount || 0;
  const terminalCmds = state.terminalCommandsCount || 0;

  return [
    {
      id: 'quest-post',
      title: 'Web Dev: Broadcast Snippet',
      description: 'Share a code snippet or publish a technical discussion post',
      rewardXp: 50,
      rewardPoints: 100,
      icon: '💻',
      category: 'Web Programming',
      targetCount: 1,
      currentCount: Math.min(1, posts),
      isCompleted: posts >= 1,
      actionKey: 'CREATE_POST'
    },
    {
      id: 'quest-terminal',
      title: 'IT Support: Terminal Triage',
      description: 'Run diagnostic commands or inspect system telemetry in the terminal',
      rewardXp: 40,
      rewardPoints: 80,
      icon: '📟',
      category: 'IT Support',
      targetCount: 2,
      currentCount: Math.min(2, terminalCmds),
      isCompleted: terminalCmds >= 2,
      actionKey: 'RUN_TERMINAL_CMD'
    },
    {
      id: 'quest-ai',
      title: 'Cyber Security: Consult Sentinel',
      description: 'Engage with Cypher Sentinel, Orion Ops, or Lyra for architecture audits',
      rewardXp: 40,
      rewardPoints: 80,
      icon: '🛡️',
      category: 'Cyber Security',
      targetCount: 1,
      currentCount: Math.min(1, aiCollabs),
      isCompleted: aiCollabs >= 1,
      actionKey: 'AI_INTERACTION'
    },
    {
      id: 'quest-vote',
      title: 'Platform: Consensus Vote',
      description: 'Participate in a community poll',
      rewardXp: 25,
      rewardPoints: 50,
      icon: '🗳️',
      category: 'Platform',
      targetCount: 1,
      currentCount: Math.min(1, polls),
      isCompleted: polls >= 1,
      actionKey: 'POLL_VOTE'
    },
    {
      id: 'quest-reactions',
      title: 'Signal Multiplier: Peer Reviews',
      description: 'Drop 3 emoji reactions on peer updates',
      rewardXp: 30,
      rewardPoints: 60,
      icon: '🔥',
      category: 'Platform',
      targetCount: 3,
      currentCount: Math.min(3, reactions),
      isCompleted: reactions >= 3,
      actionKey: 'UPVOTE'
    }
  ];
}

// Event listener for XP & Points toasts
export function triggerXpNotification(
  xpGained: number, 
  reason: string, 
  newLevelTitle?: string,
  newBadge?: BadgeDefinition,
  pointsGained?: number
) {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('devfolio_xp_gained', {
      detail: { 
        xpGained, 
        pointsGained,
        reason, 
        newLevelTitle,
        newBadge 
      }
    });
    window.dispatchEvent(event);

    // Also dispatch point balance change
    const pointsEvent = new CustomEvent('jincx_points_updated', {
      detail: { pointsGained, reason }
    });
    window.dispatchEvent(pointsEvent);
  }
}

/**
 * Fetch complete gamification state for user
 */
export async function getGamificationState(userUid?: string): Promise<GamificationState> {
  const defaultTrack: SpecializationTrack = 'hybrid';
  const lvl1 = calculateLevel(250, defaultTrack);

  const defaultState: GamificationState = {
    xp: 250,
    points: 1250, // Starting generous developer welcome points balance
    totalPointsEarned: 1250,
    pointsSpent: 0,
    level: lvl1.level,
    levelTitle: lvl1.levelTitle,
    levelCode: lvl1.levelCode,
    specializationTrack: defaultTrack,
    nextLevelXp: lvl1.nextLevelXp,
    currentLevelBaseXp: lvl1.currentLevelBaseXp,
    progressPercent: lvl1.progressPercent,
    streak: 2,
    postsCount: 1,
    commentsCount: 2,
    upvotesGiven: 3,
    upvotesReceived: 1,
    aiInteractionsCount: 2,
    pollsVotedCount: 1,
    codeSnippetsCount: 1,
    ordersCount: 0,
    terminalCommandsCount: 2,
    whiteboardSavedCount: 1,
    toolsExploredCount: 2,
    badges: ['FIRST_TRANSMISSION', 'VERIFIED_DEVELOPER', 'IT_HELPDESK_OPERATOR']
  };

  if (!userUid || userUid === 'guest_dev_user') {
    try {
      const local = localStorage.getItem('jincx_guest_gamification');
      if (local) {
        const parsed = JSON.parse(local);
        const xp = parsed.xp !== undefined ? parsed.xp : 250;
        const track: SpecializationTrack = parsed.specializationTrack || defaultTrack;
        const points = parsed.points !== undefined ? parsed.points : Math.max(1250, xp * 2);
        const lvl = calculateLevel(xp, track);
        return {
          ...defaultState,
          ...parsed,
          xp,
          points,
          specializationTrack: track,
          level: lvl.level,
          levelTitle: lvl.levelTitle,
          levelCode: lvl.levelCode,
          nextLevelXp: lvl.nextLevelXp,
          currentLevelBaseXp: lvl.currentLevelBaseXp,
          progressPercent: lvl.progressPercent
        };
      }
    } catch (e) {
      console.warn(e);
    }
    return defaultState;
  }

  try {
    const profileRef = doc(db, 'user_profiles', userUid);
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const data = snap.data();
      const xp = data.xp || 0;
      const track: SpecializationTrack = data.specializationTrack || defaultTrack;
      const points = data.points !== undefined ? data.points : Math.max(1250, xp * 2);
      const lvl = calculateLevel(xp, track);
      return {
        ...defaultState,
        ...data,
        xp,
        points,
        specializationTrack: track,
        totalPointsEarned: data.totalPointsEarned || points,
        pointsSpent: data.pointsSpent || 0,
        level: lvl.level,
        levelTitle: lvl.levelTitle,
        levelCode: lvl.levelCode,
        nextLevelXp: lvl.nextLevelXp,
        currentLevelBaseXp: lvl.currentLevelBaseXp,
        progressPercent: lvl.progressPercent,
        badges: data.badges || defaultState.badges
      };
    }
  } catch (e) {
    console.warn('Failed to fetch user_profile from Firestore, fallback to local', e);
  }

  return defaultState;
}

/**
 * Award XP and Store Points to user with level multipliers
 */
export async function awardGamificationXp(
  userUid: string, 
  action: GamificationAction,
  customReason?: string,
  extraMetadata?: { aiProfileId?: string; isCodeSnippet?: boolean },
  pointsRewardOverride?: number
): Promise<{ xpGained: number; pointsGained: number; totalXp: number; totalPoints: number; level: number; newBadges: BadgeDefinition[] }> {
  const resolvedUid = userUid || 'guest_dev_user';

  const actionConfig = XP_MAP[action] || { xp: 10, points: 25, label: 'Platform Activity', category: 'Core' };
  const baseXp = actionConfig.xp;
  const basePoints = pointsRewardOverride !== undefined ? pointsRewardOverride : actionConfig.points;
  const reason = customReason || actionConfig.label;

  try {
    const currentState = await getGamificationState(resolvedUid);
    const track = currentState.specializationTrack || 'hybrid';
    const lvlInfo = calculateLevel(currentState.xp, track);
    
    // Apply level multiplier to points reward (e.g. 1.2x at level 2, 2.5x at level 8)
    const pointsMultiplier = lvlInfo.multiplier || 1.0;
    const pointsGained = pointsRewardOverride !== undefined ? pointsRewardOverride : Math.round(basePoints * pointsMultiplier);
    const xpGained = baseXp;

    const newTotalXp = currentState.xp + xpGained;
    const newTotalPoints = (currentState.points || 0) + pointsGained;
    const newTotalEarned = (currentState.totalPointsEarned || currentState.points || 0) + pointsGained;
    const newLevelInfo = calculateLevel(newTotalXp, track);

    let postsCount = currentState.postsCount;
    let commentsCount = currentState.commentsCount;
    let upvotesGiven = currentState.upvotesGiven;
    let aiInteractionsCount = currentState.aiInteractionsCount;
    let pollsVotedCount = currentState.pollsVotedCount;
    let codeSnippetsCount = currentState.codeSnippetsCount;
    let terminalCommandsCount = currentState.terminalCommandsCount || 0;
    let whiteboardSavedCount = currentState.whiteboardSavedCount || 0;
    let toolsExploredCount = currentState.toolsExploredCount || 0;
    const badges = [...currentState.badges];

    if (action === 'CREATE_POST' || action === 'CREATE_INSIGHT' || action === 'SHARE_NEWS') postsCount += 1;
    if (action === 'POST_CODE_SNIPPET' || extraMetadata?.isCodeSnippet) codeSnippetsCount += 1;
    if (action === 'ADD_COMMENT') commentsCount += 1;
    if (action === 'UPVOTE') upvotesGiven += 1;
    if (action === 'AI_INTERACTION' || extraMetadata?.aiProfileId) aiInteractionsCount += 1;
    if (action === 'POLL_VOTE') pollsVotedCount += 1;
    if (action === 'RUN_TERMINAL_CMD' || action === 'SOLVE_TERMINAL_QUEST') terminalCommandsCount += 1;
    if (action === 'WHITEBOARD_DIAGRAM') whiteboardSavedCount += 1;
    if (action === 'TOOLKIT_ANALYSIS' || action === 'EXPLORE_TOOL') toolsExploredCount += 1;

    const newBadges: BadgeDefinition[] = [];
    const checkAndAddBadge = (badgeId: string) => {
      if (!badges.includes(badgeId)) {
        badges.push(badgeId);
        const def = ALL_BADGES.find(b => b.id === badgeId);
        if (def) newBadges.push(def);
      }
    };

    // IT Support badges
    if (terminalCommandsCount >= 1) checkAndAddBadge('IT_HELPDESK_OPERATOR');
    if (extraMetadata?.aiProfileId === 'ai-orion-it') checkAndAddBadge('SYSADMIN_VETERAN');
    if (newLevelInfo.level >= 4) checkAndAddBadge('INFRASTRUCTURE_TITAN');

    // Web Programming badges
    if (codeSnippetsCount >= 1) checkAndAddBadge('CODE_TRANSMITTER');
    if (extraMetadata?.aiProfileId === 'ai-lyra-ui') checkAndAddBadge('UX_POLISHED');
    if (whiteboardSavedCount >= 1) checkAndAddBadge('ARCHITECTS_CREATOR');

    // Cyber Security badges
    if (extraMetadata?.aiProfileId === 'ai-cypher-sentinel') checkAndAddBadge('DEVSEC_AUDITED');
    if (toolsExploredCount >= 2) checkAndAddBadge('SOC_THREAT_HUNTER');
    if (newLevelInfo.level >= 5) checkAndAddBadge('CIPHER_CRYPTO_CHAMPION');

    // General milestones
    if (postsCount >= 1) checkAndAddBadge('FIRST_TRANSMISSION');
    if (postsCount >= 3) checkAndAddBadge('INSIGHT_PIONEER');
    if (aiInteractionsCount >= 1) checkAndAddBadge('AI_COLLABORATOR');
    if (pollsVotedCount >= 2) checkAndAddBadge('CIVIC_ARCHITECT');
    if (commentsCount >= 4) checkAndAddBadge('DISCUSSION_CATALYST');
    if (upvotesGiven >= 4) checkAndAddBadge('POWER_VOTER');
    if (newTotalEarned >= 5000) checkAndAddBadge('POINTS_TITAN');
    if (newLevelInfo.level >= 3) checkAndAddBadge('SENTIENT_ARCHITECT');
    if (newLevelInfo.level >= 6) checkAndAddBadge('CYBER_GRANDMASTER');

    // Update Firestore if authenticated
    if (userUid && userUid !== 'guest_dev_user') {
      try {
        const profileRef = doc(db, 'user_profiles', userUid);
        await setDoc(profileRef, {
          uid: userUid,
          xp: newTotalXp,
          points: newTotalPoints,
          totalPointsEarned: newTotalEarned,
          specializationTrack: track,
          level: newLevelInfo.level,
          postsCount,
          commentsCount,
          upvotesGiven,
          aiInteractionsCount,
          pollsVotedCount,
          codeSnippetsCount,
          terminalCommandsCount,
          whiteboardSavedCount,
          toolsExploredCount,
          badges,
          lastActiveDate: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore write fallback', err);
      }
    }

    // Cache locally
    try {
      localStorage.setItem('jincx_guest_gamification', JSON.stringify({
        xp: newTotalXp,
        points: newTotalPoints,
        totalPointsEarned: newTotalEarned,
        pointsSpent: currentState.pointsSpent || 0,
        specializationTrack: track,
        level: newLevelInfo.level,
        postsCount,
        commentsCount,
        upvotesGiven,
        aiInteractionsCount,
        pollsVotedCount,
        codeSnippetsCount,
        terminalCommandsCount,
        whiteboardSavedCount,
        toolsExploredCount,
        ordersCount: currentState.ordersCount || 0,
        badges,
        streak: currentState.streak || 1,
        lastActiveDate: new Date().toISOString()
      }));
    } catch (err) {
      console.warn(err);
    }

    // Notification toast
    triggerXpNotification(
      xpGained, 
      reason, 
      newLevelInfo.level > lvlInfo.level ? `Rank Up! ${newLevelInfo.levelTitle} (Level ${newLevelInfo.level})` : undefined,
      newBadges[0],
      pointsGained
    );

    return {
      xpGained,
      pointsGained,
      totalXp: newTotalXp,
      totalPoints: newTotalPoints,
      level: newLevelInfo.level,
      newBadges
    };

  } catch (err) {
    console.warn('awardGamificationXp fallback', err);
    triggerXpNotification(baseXp, reason, undefined, undefined, basePoints);
    return { xpGained: baseXp, pointsGained: basePoints, totalXp: baseXp, totalPoints: basePoints, level: 1, newBadges: [] };
  }
}

/**
 * Spend Points for store merchandise or digital items
 */
export async function spendStorePoints(
  userUid: string, 
  pointsToSpend: number, 
  orderTitle: string
): Promise<{ success: boolean; remainingPoints: number; error?: string }> {
  const resolvedUid = userUid || 'guest_dev_user';
  const currentState = await getGamificationState(resolvedUid);

  if (currentState.points < pointsToSpend) {
    return {
      success: false,
      remainingPoints: currentState.points,
      error: `Insufficient JINCX Points! You have ${currentState.points.toLocaleString()} Points, but need ${pointsToSpend.toLocaleString()} Points.`
    };
  }

  const remainingPoints = currentState.points - pointsToSpend;
  const newPointsSpent = (currentState.pointsSpent || 0) + pointsToSpend;
  const newOrdersCount = (currentState.ordersCount || 0) + 1;
  const badges = [...currentState.badges];

  if (!badges.includes('SHOPPER_FIRST_MERCH')) {
    badges.push('SHOPPER_FIRST_MERCH');
  }
  if (newOrdersCount >= 3 && !badges.includes('STORE_MAGNATE')) {
    badges.push('STORE_MAGNATE');
  }

  // Update in Firestore
  if (userUid && userUid !== 'guest_dev_user') {
    try {
      const profileRef = doc(db, 'user_profiles', userUid);
      await setDoc(profileRef, {
        points: remainingPoints,
        pointsSpent: newPointsSpent,
        ordersCount: newOrdersCount,
        badges,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore update on points spend failed', e);
    }
  }

  // Update locally
  try {
    const local = localStorage.getItem('jincx_guest_gamification');
    const existing = local ? JSON.parse(local) : {};
    localStorage.setItem('jincx_guest_gamification', JSON.stringify({
      ...existing,
      points: remainingPoints,
      pointsSpent: newPointsSpent,
      ordersCount: newOrdersCount,
      badges
    }));
  } catch (e) {
    console.warn(e);
  }

  // Dispatch point deduction event
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('jincx_points_updated', {
      detail: { pointsGained: -pointsToSpend, reason: `Redeemed ${orderTitle}` }
    });
    window.dispatchEvent(event);
  }

  return {
    success: true,
    remainingPoints
  };
}

/**
 * Claim Daily Matrix Spin reward
 */
export async function claimDailySpinReward(userUid: string): Promise<{ pointsAwarded: number; nextClaimHours: number }> {
  const resolvedUid = userUid || 'guest_dev_user';
  // Random reward between 150 and 500 points
  const bonuses = [150, 200, 250, 300, 400, 500];
  const pointsAwarded = bonuses[Math.floor(Math.random() * bonuses.length)];

  await awardGamificationXp(resolvedUid, 'DAILY_SPIN', `Daily Matrix Reward (+${pointsAwarded} Pts)`);

  const now = new Date().toISOString();
  try {
    const local = localStorage.getItem('jincx_guest_gamification');
    const existing = local ? JSON.parse(local) : {};
    localStorage.setItem('jincx_guest_gamification', JSON.stringify({
      ...existing,
      lastSpinClaimDate: now
    }));
  } catch (e) {
    console.warn(e);
  }

  if (userUid && userUid !== 'guest_dev_user') {
    try {
      const profileRef = doc(db, 'user_profiles', userUid);
      await setDoc(profileRef, { lastSpinClaimDate: now }, { merge: true });
    } catch (e) {
      console.warn(e);
    }
  }

  return { pointsAwarded, nextClaimHours: 24 };
}

/**
 * Add store points directly to a user's balance
 */
export async function addStorePointsDirectly(
  userUid: string,
  pointsToAdd: number,
  reason: string
): Promise<{ success: boolean; newTotalPoints: number }> {
  const res = await awardGamificationXp(userUid, 'TOP_UP', reason, undefined);
  return { success: true, newTotalPoints: res.totalPoints };
}

/**
 * Alias for spendStorePoints
 */
export const redeemStorePointsDirectly = spendStorePoints;


