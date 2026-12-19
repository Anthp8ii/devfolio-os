import React, { useState, useContext, useEffect } from 'react';
import {
  Sparkles,
  Rocket,
  Flame,
  Brain,
  Hammer,
  MessageSquare,
  Share2,
  Bookmark,
  Check,
  Search,
  UserPlus,
  UserCheck,
  Code2,
  Play,
  Square,
  Users,
  Award,
  Coins,
  Send,
  ArrowUpRight,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Radio,
  ShieldCheck,
  GitFork,
  Layers,
  Zap,
  Compass
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext, NavigationContext } from '../App';
import { SocialPost, SocialComment } from '../lib/socialService';
import {
  awardGamificationXp,
  spendStorePoints,
  addStorePointsDirectly
} from '../lib/gamification';
import {
  playPulseResonance,
  playCapsulePublishChime,
  playGenerativeWaveCapsule,
  playTactileClick,
  isSoundEnabled,
  setSoundEnabled
} from '../lib/soundEffects';
import ShareModal from '../components/ShareModal';
import LiveChatLoungeModal from '../components/LiveChatLoungeModal';
import DirectMessageDrawer from '../components/DirectMessageDrawer';

export type CapsuleType = 'ship_log' | 'voice_wave' | 'duel' | 'collab_drop' | 'code_blueprint';

export interface HumanPulseCapsule extends SocialPost {
  capsuleType: CapsuleType;
  authorRole: string;
  authorLocation?: string;
  shipProgress?: number;
  shipMilestone?: string;
  liveDemoUrl?: string;
  testedByUids?: string[];
  waveTitle?: string;
  waveDuration?: string;
  waveMelodySeed?: number;
  collabRoleNeeded?: string;
  collabCompensation?: string;
  collabSeatsTotal?: number;
  collabApplicantsUids?: string[];
  forksCount?: number;
}

export interface HumanBuilderProfile {
  uid: string;
  name: string;
  handle: string;
  role: string;
  company: string;
  photo: string;
  streakDays: number;
  shipsCount: number;
  specialty: string;
  statusText: string;
}

const FEATURED_HUMAN_BUILDERS: HumanBuilderProfile[] = [
  {
    uid: 'anthony-pate-architect',
    name: 'Anthony Pate II',
    handle: '@anthony_pate',
    role: 'Founder & Principal Systems Architect',
    company: 'JINCX IO',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    streakDays: 42,
    shipsCount: 31,
    specialty: 'Full-Stack Cloud & Cyber Security',
    statusText: 'Shipping v3.0 Self-Funding SaaS Architecture'
  },
  {
    uid: 'elena-rostova-cloud',
    name: 'Elena Rostova',
    handle: '@elena_cloud',
    role: 'Staff Infrastructure Engineer',
    company: 'Vortex Edge Labs',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    streakDays: 19,
    shipsCount: 14,
    specialty: 'Distributed Systems & Rust',
    statusText: 'Benchmarking sub-10ms WebAssembly workers'
  },
  {
    uid: 'marcus-vance-sec',
    name: 'Marcus Vance',
    handle: '@marcus_vance',
    role: 'Lead Security Researcher',
    company: 'Bastion Zero-Trust',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    streakDays: 27,
    shipsCount: 18,
    specialty: 'Zero-Trust Auth & Hardware Keys',
    statusText: 'Auditing WebAuthn passkey flows'
  },
  {
    uid: 'maya-lin-design',
    name: 'Maya Lin',
    handle: '@maya_motion',
    role: 'Design Engineer & Shader Artist',
    company: 'Kinetic Studio',
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    streakDays: 33,
    shipsCount: 24,
    specialty: 'WebGL, Tactile UI & Sound Design',
    statusText: 'Crafting liquid-gloss physics components'
  },
  {
    uid: 'devon-brooks-indie',
    name: 'Devon Brooks',
    handle: '@devon_ships',
    role: 'Bootstrapped SaaS Founder',
    company: 'MetricFlow',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    streakDays: 15,
    shipsCount: 11,
    specialty: 'Product Growth & FinTech',
    statusText: 'Scaling from $0 to $14k MRR in public'
  }
];

const LIVE_BUILDER_ROOMS = [
  {
    id: 'room-saas',
    name: 'Midnight SaaS Ship Room',
    topic: 'Shipping MVPs & $300 Self-Funding Apps',
    activeBuilders: 18,
    vibeColor: 'from-emerald-500 to-teal-500',
    categoryFilter: 'Ship Logs'
  },
  {
    id: 'room-ui',
    name: 'Liquid Gloss & Tactile UI Guild',
    topic: 'Shaders, Micro-Interactions & Web Audio',
    activeBuilders: 12,
    vibeColor: 'from-indigo-500 to-cyan-500',
    categoryFilter: 'Design & Motion'
  },
  {
    id: 'room-sec',
    name: 'Zero-Trust & Cloud Infra Lab',
    topic: 'Firestore Rules, Edge Latency & Passkeys',
    activeBuilders: 9,
    vibeColor: 'from-amber-500 to-orange-500',
    categoryFilter: 'Cloud & Security'
  },
  {
    id: 'room-collab',
    name: 'Co-Founder & Micro-Bounty Exchange',
    topic: 'Paid Sprints, Design Swaps & Peer Reviews',
    activeBuilders: 15,
    vibeColor: 'from-purple-500 to-pink-500',
    categoryFilter: 'Collab Drops'
  }
];

const INITIAL_HUMAN_CAPSULES: HumanPulseCapsule[] = [
  {
    id: 'capsule-human-1',
    capsuleType: 'ship_log',
    authorUid: 'anthony-pate-architect',
    authorName: 'Anthony Pate II',
    authorPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@anthony_pate',
    authorRole: 'Founder & Systems Architect • JINCX IO',
    authorBadge: 'VERIFIED BUILDER',
    category: 'Ship Logs',
    content: 'Shipped the new Self-Funding Project Bridge and interactive Developer Passport deck! Founders can now kick off a production web app for $300 down while real-time cloud usage meters keep hosting costs transparent.',
    tags: ['ShipLog', 'FullStack', 'CloudArchitecture', 'BuildInPublic'],
    shipProgress: 92,
    shipMilestone: 'v3.2 Production Release • Live Stress-Tested',
    liveDemoUrl: '#/pricing',
    testedByUids: ['elena-rostova-cloud', 'maya-lin-design', 'marcus-vance-sec'],
    codeSnippet: `// Zero-Markup Cloud Usage Meter Calculation
export function calculateSelfFundingBridge(annualBudget = 1000, deposit = 300) {
  const remainingBalance = Math.max(0, annualBudget - deposit);
  return { kickoffDeposit: deposit, monthlyGrowthInstallment: Math.round(remainingBalance / 7) };
}`,
    codeLanguage: 'typescript',
    reactions: {
      fire: ['u1', 'u2', 'u3', 'u4', 'u5'],
      build: ['u1', 'u2', 'u6'],
      rocket: ['u2', 'u3', 'u4', 'u7'],
      brain: ['u5', 'u8'],
      insight: ['u1', 'u9']
    },
    tips: [{ uid: 'devon-brooks-indie', amount: 50 }],
    repostsCount: 11,
    replyCount: 3,
    bookmarksCount: 19,
    forksCount: 7,
    createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString()
  },
  {
    id: 'capsule-human-2',
    capsuleType: 'voice_wave',
    authorUid: 'maya-lin-design',
    authorName: 'Maya Lin',
    authorPhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@maya_motion',
    authorRole: 'Design Engineer • Kinetic Studio',
    authorBadge: 'DESIGN CRAFTSPERSON',
    category: 'Design & Motion',
    content: 'Recorded a quick polyphonic FM synth sketch for our new tactile UI soundscape! Instead of harsh 8-bit beeps, every interaction plays a warm Lydian glass-marimba harmonic interval. Hit play on the wave stem below to hear it live.',
    tags: ['SoundDesign', 'WebAudio', 'TactileUI', 'DesignEngineering'],
    waveTitle: 'Lydian Crystal & Kalimba UI Resonance Stem (FM Synth)',
    waveDuration: '0:03',
    waveMelodySeed: 0,
    reactions: {
      fire: ['u1', 'u2', 'u3'],
      build: ['u2', 'u4'],
      rocket: ['u1', 'u5'],
      brain: ['u3', 'u6', 'u7'],
      insight: ['u2', 'u8']
    },
    tips: [],
    repostsCount: 8,
    replyCount: 2,
    bookmarksCount: 24,
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString()
  },
  {
    id: 'capsule-human-3',
    capsuleType: 'duel',
    authorUid: 'elena-rostova-cloud',
    authorName: 'Elena Rostova',
    authorPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@elena_cloud',
    authorRole: 'Staff Infrastructure Engineer • Vortex Edge',
    authorBadge: 'SYSTEMS PEER',
    category: 'Cloud & Security',
    content: 'Architecture Duel for fellow builders shipping multi-tenant SaaS apps in 2026: When you need sub-30ms global reads AND strict per-tenant isolation, which primary stack are you betting on?',
    tags: ['ArchitectureDuel', 'CloudRun', 'Firestore', 'PostgreSQL'],
    poll: {
      question: 'Your 2026 Production Database & Compute Stack for SaaS MVPs?',
      options: [
        { text: 'Firestore + Cloud Run Scale-to-Zero + Strict RBAC Rules', votes: 38, votedUids: ['u1', 'u2'] },
        { text: 'Serverless Postgres (Cloud SQL / Neon) + Drizzle ORM', votes: 31, votedUids: ['u3'] },
        { text: 'Edge SQLite Replicas + WebAssembly Workers', votes: 19, votedUids: ['u4'] }
      ]
    },
    reactions: {
      fire: ['u2', 'u4'],
      build: ['u1', 'u3', 'u5'],
      rocket: ['u2'],
      brain: ['u1', 'u2', 'u3', 'u6'],
      insight: ['u4', 'u5', 'u7']
    },
    tips: [],
    repostsCount: 5,
    replyCount: 4,
    bookmarksCount: 15,
    createdAt: new Date(Date.now() - 1000 * 60 * 210).toISOString()
  },
  {
    id: 'capsule-human-4',
    capsuleType: 'collab_drop',
    authorUid: 'devon-brooks-indie',
    authorName: 'Devon Brooks',
    authorPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@devon_ships',
    authorRole: 'Founder • MetricFlow ($14k MRR)',
    authorBadge: 'FOUNDER',
    category: 'Collab Drops',
    content: 'Looking for a sharp React + TypeScript engineer to pair on an interactive Stripe & Cloud Usage billing dashboard this weekend. Paid micro-bounty + revenue share option for the right collaborator!',
    tags: ['CollabDrop', 'PaidBounty', 'React', 'TypeScript', 'IndieSaaS'],
    collabRoleNeeded: 'Frontend Systems & Data Viz Engineer',
    collabCompensation: '$450 Weekend Sprint Bounty + 500 Store PTS',
    collabSeatsTotal: 3,
    collabApplicantsUids: ['marcus-vance-sec'],
    reactions: {
      fire: ['u1', 'u3'],
      build: ['u2', 'u4', 'u5'],
      rocket: ['u1', 'u2', 'u6'],
      brain: ['u3'],
      insight: ['u4']
    },
    tips: [],
    repostsCount: 9,
    replyCount: 2,
    bookmarksCount: 16,
    createdAt: new Date(Date.now() - 1000 * 60 * 340).toISOString()
  }
];

const INITIAL_HUMAN_COMMENTS: Record<string, SocialComment[]> = {
  'capsule-human-1': [
    {
      id: 'hcomm-1',
      postId: 'capsule-human-1',
      authorUid: 'devon-brooks-indie',
      authorName: 'Devon Brooks',
      authorPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@devon_ships',
      authorBadge: 'FOUNDER',
      content: 'The $300 self-funding bridge is such a smart way to help bootstrapped founders get their v1 live without burning all their runway upfront.',
      createdAt: new Date(Date.now() - 1000 * 60 * 24).toISOString()
    },
    {
      id: 'hcomm-2',
      postId: 'capsule-human-1',
      authorUid: 'elena-rostova-cloud',
      authorName: 'Elena Rostova',
      authorPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@elena_cloud',
      authorBadge: 'SYSTEMS PEER',
      content: 'Tested the live stress-test simulator on the Pricing page—love how clearly it breaks down Firestore, Cloud Run, and bandwidth utilization.',
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString()
    }
  ],
  'capsule-human-2': [
    {
      id: 'hcomm-3',
      postId: 'capsule-human-2',
      authorUid: 'marcus-vance-sec',
      authorName: 'Marcus Vance',
      authorPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@marcus_vance',
      authorBadge: 'SECURITY RESEARCHER',
      content: 'That FM kalimba chord on the 3D flip is super clean. Zero external MP3 bloat and instant Web Audio response.',
      createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString()
    }
  ]
};

const CHANNELS = [
  'All Signals',
  'Ship Logs',
  'Design & Motion',
  'Cloud & Security',
  'Collab Drops'
];

interface PulseSocialFeedPageProps {
  isCompact?: boolean;
}

export const PulseSocialFeedPage: React.FC<PulseSocialFeedPageProps> = ({ isCompact = false }) => {
  const { user, signIn } = useContext(AuthContext);
  const navContext = useContext(NavigationContext);
  const currentUid = user ? user.sub : 'guest-builder';

  // Sound state
  const [soundActive, setSoundActive] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    const onSoundSync = (e: Event) => {
      const custom = e as CustomEvent<{ enabled: boolean }>;
      if (custom.detail) setSoundActive(custom.detail.enabled);
    };
    window.addEventListener('jincx-sound-toggled', onSoundSync);
    return () => window.removeEventListener('jincx-sound-toggled', onSoundSync);
  }, []);

  const handleToggleSound = () => {
    const next = !soundActive;
    setSoundActive(next);
    setSoundEnabled(next);
    if (next) {
      playPulseResonance('spark');
    }
  };

  // Capsules State (100% Human — filters out any legacy AI posts automatically)
  const [capsules, setCapsules] = useState<HumanPulseCapsule[]>(() => {
    try {
      const saved = localStorage.getItem('jincx_human_pulse_capsules_v4');
      if (saved) {
        const parsed = JSON.parse(saved) as HumanPulseCapsule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(p => !p.authorUid?.startsWith('ai-'));
        }
      }
      return INITIAL_HUMAN_CAPSULES;
    } catch {
      return INITIAL_HUMAN_CAPSULES;
    }
  });

  const [commentsMap, setCommentsMap] = useState<Record<string, SocialComment[]>>(() => {
    try {
      const saved = localStorage.getItem('jincx_human_pulse_comments_v4');
      return saved ? JSON.parse(saved) : INITIAL_HUMAN_COMMENTS;
    } catch {
      return INITIAL_HUMAN_COMMENTS;
    }
  });

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [selectedChannel, setSelectedChannel] = useState('All Signals');
  const [feedSort, setFeedSort] = useState<'resonating' | 'fresh' | 'ships' | 'following'>('resonating');
  const [searchQuery, setSearchQuery] = useState('');

  // Composer State
  const [composerType, setComposerType] = useState<CapsuleType>('ship_log');
  const [composerContent, setComposerContent] = useState('');
  const [composerChannel, setComposerChannel] = useState('Ship Logs');
  const [composerTags, setComposerTags] = useState('');
  const [shipMilestoneInput, setShipMilestoneInput] = useState('v1.0 Public Beta Ready');
  const [shipProgressInput, setShipProgressInput] = useState(85);
  const [codeInput, setCodeInput] = useState('');
  const [duelQuestion, setDuelQuestion] = useState('');
  const [duelOptA, setDuelOptA] = useState('');
  const [duelOptB, setDuelOptB] = useState('');
  const [collabRoleInput, setCollabRoleInput] = useState('');
  const [collabBountyInput, setCollabBountyInput] = useState('$250 Sprint Bounty');
  const [waveMelodyChoice, setWaveMelodyChoice] = useState(0);

  // Interactive Wave Player State
  const [playingCapsuleId, setPlayingCapsuleId] = useState<string | null>(null);

  // Replies & Following & Bookmarks
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [followingUids, setFollowingUids] = useState<string[]>([
    'anthony-pate-architect',
    'elena-rostova-cloud',
    'maya-lin-design'
  ]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  // Modals
  const [shareData, setShareData] = useState<{ isOpen: boolean; title: string; summary: string } | null>(null);
  const [isLoungeOpen, setIsLoungeOpen] = useState(false);
  const [isDmOpen, setIsDmOpen] = useState(false);
  const [dmTargetUser, setDmTargetUser] = useState<{
    uid: string;
    name: string;
    photo: string;
    handle: string;
  } | undefined>(undefined);

  const showToast = (msg: string) => {
    setToastBanner(msg);
    setTimeout(() => setToastBanner(null), 4000);
  };

  const saveCapsules = (next: HumanPulseCapsule[]) => {
    setCapsules(next);
    try {
      localStorage.setItem('jincx_human_pulse_capsules_v4', JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const saveComments = (next: Record<string, SocialComment[]>) => {
    setCommentsMap(next);
    try {
      localStorage.setItem('jincx_human_pulse_comments_v4', JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // Publish a new Human Pulse Capsule
  const handlePublishCapsule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerContent.trim()) return;

    playCapsulePublishChime();
    try {
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.7 } });
    } catch {
      // Ignore
    }

    const parsedTags = composerTags
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const newCapsule: HumanPulseCapsule = {
      id: `capsule-${Date.now()}`,
      capsuleType: composerType,
      authorUid: currentUid,
      authorName: user ? user.name : 'Visiting Builder',
      authorPhoto: user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      authorHandle: user ? `@${user.name.toLowerCase().replace(/\s+/g, '_')}` : '@visiting_builder',
      authorRole: user ? 'Verified Builder • Pulse Mesh' : 'Independent Creator',
      authorBadge: user ? 'VERIFIED BUILDER' : 'CREATOR',
      category: composerChannel,
      content: composerContent.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ['BuildInPublic', 'HumanCraft'],
      shipProgress: composerType === 'ship_log' ? shipProgressInput : undefined,
      shipMilestone: composerType === 'ship_log' ? shipMilestoneInput : undefined,
      testedByUids: composerType === 'ship_log' ? [currentUid] : undefined,
      waveTitle: composerType === 'voice_wave' ? `Harmonic Synth Sketch #${waveMelodyChoice + 1}` : undefined,
      waveDuration: composerType === 'voice_wave' ? '0:03' : undefined,
      waveMelodySeed: composerType === 'voice_wave' ? waveMelodyChoice : undefined,
      codeSnippet: (composerType === 'code_blueprint' || codeInput.trim()) ? codeInput.trim() : undefined,
      codeLanguage: 'typescript',
      poll:
        composerType === 'duel' && duelQuestion.trim()
          ? {
              question: duelQuestion.trim(),
              options: [
                { text: duelOptA.trim() || 'Approach A: Edge Serverless', votes: 1, votedUids: [currentUid] },
                { text: duelOptB.trim() || 'Approach B: Modular Monolith', votes: 0, votedUids: [] }
              ]
            }
          : undefined,
      collabRoleNeeded: composerType === 'collab_drop' ? (collabRoleInput.trim() || 'Full-Stack Co-Builder') : undefined,
      collabCompensation: composerType === 'collab_drop' ? collabBountyInput : undefined,
      collabSeatsTotal: composerType === 'collab_drop' ? 3 : undefined,
      collabApplicantsUids: composerType === 'collab_drop' ? [] : undefined,
      reactions: { fire: [currentUid], insight: [], rocket: [], brain: [], build: [] },
      tips: [],
      repostsCount: 0,
      replyCount: 0,
      bookmarksCount: 0,
      forksCount: 0,
      createdAt: new Date().toISOString()
    };

    saveCapsules([newCapsule, ...capsules]);
    setComposerContent('');
    setComposerTags('');
    setCodeInput('');
    setDuelQuestion('');
    setDuelOptA('');
    setDuelOptB('');
    setCollabRoleInput('');

    awardGamificationXp(currentUid, 'CREATE_POST', 'Published a Human Pulse Capsule (+50 XP)');
    showToast('✨ Pulse Capsule published to the Human Builder Mesh! (+50 XP)');
  };

  // Musical Resonance Spectrum Reaction Handler
  const handleResonanceReaction = (
    capsuleId: string,
    reactionKey: keyof SocialPost['reactions'],
    soundType: 'spark' | 'cosign' | 'shipped' | 'deepsignal'
  ) => {
    playPulseResonance(soundType);

    const updated = capsules.map(c => {
      if (c.id !== capsuleId) return c;
      const list = c.reactions[reactionKey] || [];
      const exists = list.includes(currentUid);
      return {
        ...c,
        reactions: {
          ...c.reactions,
          [reactionKey]: exists ? list.filter(id => id !== currentUid) : [...list, currentUid]
        }
      };
    });

    saveCapsules(updated);
    awardGamificationXp(currentUid, 'UPVOTE', 'Sent Resonance on Pulse Social (+10 XP)');
  };

  // Direct +25 PTS Peer Boost
  const handleBoostPeer = async (capsule: HumanPulseCapsule) => {
    playPulseResonance('boost');
    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
    } catch {
      // Ignore
    }

    if (user) {
      const res = await spendStorePoints(user.sub, 25, `Boosted ${capsule.authorName}'s Pulse Capsule`);
      if (res.success && capsule.authorUid !== user.sub) {
        await addStorePointsDirectly(capsule.authorUid, 25, `Peer Boost from ${user.name}`);
      }
    }

    const updated = capsules.map(c => {
      if (c.id !== capsule.id) return c;
      return {
        ...c,
        tips: [...(c.tips || []), { uid: currentUid, amount: 25 }]
      };
    });
    saveCapsules(updated);
    showToast(`💎 Boosted ${capsule.authorName} with +25 Store Points!`);
  };

  // Test & Co-Sign a Ship Log
  const handleTestShipBuild = (capsuleId: string) => {
    playPulseResonance('shipped');
    const updated = capsules.map(c => {
      if (c.id !== capsuleId) return c;
      const testers = c.testedByUids || [];
      const already = testers.includes(currentUid);
      return {
        ...c,
        testedByUids: already ? testers : [...testers, currentUid]
      };
    });
    saveCapsules(updated);
    showToast('🚀 Build verified & co-signed! (+15 XP)');
  };

  // Vote on Architecture Duel
  const handleVoteDuel = (capsuleId: string, optionIdx: number) => {
    playPulseResonance('deepsignal');
    const updated = capsules.map(c => {
      if (c.id !== capsuleId || !c.poll) return c;
      const nextOptions = c.poll.options.map((opt, idx) => {
        const cleaned = opt.votedUids.filter(id => id !== currentUid);
        if (idx === optionIdx) {
          return {
            ...opt,
            votes: cleaned.length + 1,
            votedUids: [...cleaned, currentUid]
          };
        }
        return {
          ...opt,
          votes: Math.max(0, opt.votes - (opt.votedUids.includes(currentUid) ? 1 : 0)),
          votedUids: cleaned
        };
      });
      return {
        ...c,
        poll: { ...c.poll, options: nextOptions }
      };
    });
    saveCapsules(updated);
  };

  // Apply / Pitch to Collab Drop
  const handleJoinCollabDrop = (capsule: HumanPulseCapsule) => {
    playCapsulePublishChime();
    const updated = capsules.map(c => {
      if (c.id !== capsule.id) return c;
      const list = c.collabApplicantsUids || [];
      if (list.includes(currentUid)) return c;
      return {
        ...c,
        collabApplicantsUids: [...list, currentUid]
      };
    });
    saveCapsules(updated);
    showToast(`🤝 Collab pitch sent to ${capsule.authorName}! Opening Direct Channel...`);
    setDmTargetUser({
      uid: capsule.authorUid,
      name: capsule.authorName,
      photo: capsule.authorPhoto,
      handle: capsule.authorHandle || '@builder'
    });
    setIsDmOpen(true);
  };

  // Play Melodic Synth Wave Note
  const handleTogglePlayWave = (capsule: HumanPulseCapsule) => {
    if (playingCapsuleId === capsule.id) {
      setPlayingCapsuleId(null);
      return;
    }
    setPlayingCapsuleId(capsule.id);
    playGenerativeWaveCapsule(capsule.waveMelodySeed || 0, () => {
      setPlayingCapsuleId(prev => (prev === capsule.id ? null : prev));
    });
  };

  // Add Human Comment
  const handleAddComment = (capsuleId: string) => {
    if (!replyText.trim()) return;
    playCapsulePublishChime();

    const newComm: SocialComment = {
      id: `hcomm-${Date.now()}`,
      postId: capsuleId,
      authorUid: currentUid,
      authorName: user ? user.name : 'Visiting Builder',
      authorPhoto: user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      authorHandle: user ? `@${user.name.toLowerCase().replace(/\s+/g, '_')}` : '@visiting_builder',
      authorBadge: 'BUILDER PEER',
      content: replyText.trim(),
      createdAt: new Date().toISOString()
    };

    const nextComments = {
      ...commentsMap,
      [capsuleId]: [...(commentsMap[capsuleId] || []), newComm]
    };
    saveComments(nextComments);

    const nextCapsules = capsules.map(c =>
      c.id === capsuleId ? { ...c, replyCount: (c.replyCount || 0) + 1 } : c
    );
    saveCapsules(nextCapsules);
    setReplyText('');
    awardGamificationXp(currentUid, 'ADD_COMMENT', 'Replied to a peer on Pulse Social (+20 XP)');
  };

  const toggleFollowBuilder = (uid: string, name: string) => {
    playTactileClick('toggle');
    if (followingUids.includes(uid)) {
      setFollowingUids(prev => prev.filter(id => id !== uid));
    } else {
      setFollowingUids(prev => [...prev, uid]);
      showToast(`✓ Connected with ${name} on the Builder Mesh!`);
    }
  };

  // Filter & Sort Capsules
  const filteredCapsules = capsules
    .filter(c => {
      if (selectedChannel !== 'All Signals' && c.category !== selectedChannel) return false;
      if (feedSort === 'ships' && c.capsuleType !== 'ship_log') return false;
      if (feedSort === 'following' && !followingUids.includes(c.authorUid)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.content.toLowerCase().includes(q) ||
          c.authorName.toLowerCase().includes(q) ||
          (c.tags || []).some(t => t.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (feedSort === 'fresh') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      const scoreA =
        (a.reactions.fire?.length || 0) +
        (a.reactions.rocket?.length || 0) * 2 +
        (a.reactions.build?.length || 0) * 2 +
        (a.tips?.length || 0) * 4;
      const scoreB =
        (b.reactions.fire?.length || 0) +
        (b.reactions.rocket?.length || 0) * 2 +
        (b.reactions.build?.length || 0) * 2 +
        (b.tips?.length || 0) * 4;
      return scoreB - scoreA;
    });

  return (
    <div className="space-y-6 text-slate-900 dark:text-slate-100">
      {/* Toast Notification */}
      {toastBanner && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900/95 dark:bg-indigo-950/95 text-white border border-cyan-500/40 shadow-2xl font-mono text-xs font-bold flex items-center gap-2.5 animate-fade-in">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastBanner}</span>
        </div>
      )}

      {/* TOP BAR: LIVE HUMAN CO-WORKING & SHIP ROOMS + ACOUSTIC SOUNDSCAPE TOGGLE */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-cyan-500 to-emerald-500 text-white flex items-center justify-center shadow-md">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
                  Live Human Co-Working &amp; Ship Rooms
                </h2>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  · 100% Verified Human Builders · Zero Bots
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drop into a live builder room to filter signals, share ship logs, or open real-time peer chat.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleToggleSound}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                soundActive
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-700 dark:text-cyan-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
              title="Toggle Polyphonic FM Harmonic Sound Effects"
            >
              {soundActive ? <Volume2 className="w-4 h-4 text-cyan-500" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundActive ? 'Harmonic Audio: ON' : 'Audio Muted'}</span>
            </button>

            <button
              onClick={() => setIsLoungeOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open Live Lounge</span>
            </button>
          </div>
        </div>

        {/* 4 Interactive Co-Working Rooms */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LIVE_BUILDER_ROOMS.map(room => {
            const isJoined = activeRoomId === room.id;
            return (
              <button
                key={room.id}
                onClick={() => {
                  playTactileClick('tab');
                  if (isJoined) {
                    setActiveRoomId(null);
                    setSelectedChannel('All Signals');
                  } else {
                    setActiveRoomId(room.id);
                    setSelectedChannel(room.categoryFilter);
                    showToast(`🎙️ Tuned into "${room.name}" (${room.activeBuilders + 1} builders active)`);
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2.5 ${
                  isJoined
                    ? 'bg-slate-900 text-white border-cyan-400 shadow-lg scale-[1.01]'
                    : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/70 hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`h-2 w-10 rounded-full bg-gradient-to-r ${room.vibeColor}`} />
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    {isJoined ? room.activeBuilders + 1 : room.activeBuilders} online
                  </span>
                </div>

                <div>
                  <h3 className={`text-xs font-black ${isJoined ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                    {room.name}
                  </h3>
                  <p className={`text-[11px] mt-0.5 line-clamp-1 ${isJoined ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                    {room.topic}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className={isJoined ? 'text-cyan-300 font-bold' : 'text-indigo-600 dark:text-indigo-400 font-semibold'}>
                    {isJoined ? '✓ Joined Room' : 'Join Room Stream →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN 3-COLUMN BENTO STREAM LAYOUT */}
      <div className={`grid grid-cols-1 ${isCompact ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} gap-6 items-start`}>
        
        {/* LEFT COLUMN: HUMAN BUILDER IDENTITY, CHANNELS & VERIFIED PEERS */}
        {!isCompact && (
          <div className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
            
            {/* Builder Identity Card */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                  alt={user?.name || 'Builder'}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-indigo-500 shadow-sm"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                    {user?.name || 'Visiting Builder'}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono truncate">
                    {user ? `@${user.name.toLowerCase().replace(/\s+/g, '_')}` : '@visiting_builder'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center font-mono">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs font-black text-indigo-600 dark:text-cyan-400">
                    {capsules.filter(c => c.authorUid === currentUid).length}
                  </div>
                  <div className="text-[9px] text-slate-400 uppercase">Capsules</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                    {followingUids.length}
                  </div>
                  <div className="text-[9px] text-slate-400 uppercase">Peers</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs font-black text-amber-500">5d</div>
                  <div className="text-[9px] text-slate-400 uppercase">Streak</div>
                </div>
              </div>

              {!user && (
                <button
                  onClick={signIn}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm"
                >
                  Sign In to Sync Builder Profile
                </button>
              )}
            </div>

            {/* Signal Channels */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                Signal Channels
              </div>
              <div className="space-y-1">
                {CHANNELS.map(ch => (
                  <button
                    key={ch}
                    onClick={() => {
                      playTactileClick('tab');
                      setSelectedChannel(ch);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold text-left transition-all flex items-center justify-between ${
                      selectedChannel === ch
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{ch}</span>
                    <span className={`text-[10px] font-mono ${selectedChannel === ch ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {ch === 'All Signals' ? capsules.length : capsules.filter(c => c.category === ch).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* CENTER COLUMN: MULTI-FORMAT CAPSULE COMPOSER + HUMAN FEED */}
        <div className={`${isCompact ? 'lg:col-span-1' : 'lg:col-span-6'} space-y-5`}>
          
          {/* MULTI-FORMAT PULSE CAPSULE COMPOSER */}
          <form
            onSubmit={handlePublishCapsule}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4"
          >
            {/* Capsule Format Selector */}
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {[
                  { id: 'ship_log' as const, label: '🚀 Ship Log' },
                  { id: 'voice_wave' as const, label: '🎵 Synth Wave' },
                  { id: 'duel' as const, label: '⚔️ Tech Duel' },
                  { id: 'collab_drop' as const, label: '🤝 Collab Drop' },
                  { id: 'code_blueprint' as const, label: '💻 Code Blueprint' }
                ].map(fmt => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => {
                      playTactileClick('tab');
                      setComposerType(fmt.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      composerType === fmt.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Textarea */}
            <textarea
              value={composerContent}
              onChange={e => setComposerContent(e.target.value)}
              rows={3}
              placeholder={
                composerType === 'ship_log'
                  ? 'What did you ship today? Share your build progress, architecture wins, or live demo...'
                  : composerType === 'voice_wave'
                  ? 'Describe the vibe or technical note accompanying your harmonic synth stem...'
                  : composerType === 'duel'
                  ? 'Set the context for your side-by-side architecture or product duel...'
                  : composerType === 'collab_drop'
                  ? 'Describe your project and the co-builder or specialist you are looking to team up with...'
                  : 'Share a clean production code pattern, shader snippet, or security rule...'
              }
              className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />

            {/* Format-Specific Interactive Fields */}
            {composerType === 'ship_log' && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400 block mb-1">
                    Milestone Label
                  </label>
                  <input
                    type="text"
                    value={shipMilestoneInput}
                    onChange={e => setShipMilestoneInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400 block mb-1">
                    Completion Progress: {shipProgressInput}%
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={shipProgressInput}
                    onChange={e => setShipProgressInput(Number(e.target.value))}
                    className="w-full accent-emerald-500 mt-1.5"
                  />
                </div>
              </div>
            )}

            {composerType === 'voice_wave' && (
              <div className="p-3.5 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-cyan-600 dark:text-cyan-400 block">
                    Select Polyphonic FM Synth Stem
                  </span>
                  <div className="flex items-center gap-2 mt-1.5">
                    {['Lydian Crystal', 'Warm Kalimba', 'Midnight Sub-Chord'].map((label, idx) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setWaveMelodyChoice(idx);
                          playGenerativeWaveCapsule(idx);
                        }}
                        className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border ${
                          waveMelodyChoice === idx
                            ? 'bg-cyan-600 text-white border-cyan-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        🎵 {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {composerType === 'duel' && (
              <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2.5 text-xs">
                <input
                  type="text"
                  value={duelQuestion}
                  onChange={e => setDuelQuestion(e.target.value)}
                  placeholder="Duel Question (e.g. Best Auth Strategy for Multi-Tenant Apps?)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={duelOptA}
                    onChange={e => setDuelOptA(e.target.value)}
                    placeholder="Contender A (e.g. WebAuthn Passkeys)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                  <input
                    type="text"
                    value={duelOptB}
                    onChange={e => setDuelOptB(e.target.value)}
                    placeholder="Contender B (e.g. OAuth + Short-Lived JWT)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            )}

            {composerType === 'collab_drop' && (
              <div className="p-3.5 rounded-2xl bg-purple-500/5 border border-purple-500/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={collabRoleInput}
                  onChange={e => setCollabRoleInput(e.target.value)}
                  placeholder="Role Needed (e.g. UI Shader Designer)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <input
                  type="text"
                  value={collabBountyInput}
                  onChange={e => setCollabBountyInput(e.target.value)}
                  placeholder="Bounty / Equity (e.g. $350 Sprint Bounty)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
              </div>
            )}

            {composerType === 'code_blueprint' && (
              <textarea
                value={codeInput}
                onChange={e => setCodeInput(e.target.value)}
                rows={4}
                placeholder="// Paste your TypeScript, Rust, or SQL blueprint..."
                className="w-full p-3 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs border border-slate-800"
              />
            )}

            {/* Footer Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={composerChannel}
                  onChange={e => setComposerChannel(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  {CHANNELS.filter(c => c !== 'All Signals').map(ch => (
                    <option key={ch} value={ch}>{ch}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={composerTags}
                  onChange={e => setComposerTags(e.target.value)}
                  placeholder="Tags: React, SaaS, UI"
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs w-40"
                />
              </div>

              <button
                type="submit"
                disabled={!composerContent.trim()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Capsule</span>
              </button>
            </div>
          </form>

          {/* FILTER & SEARCH BAR */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {[
                { id: 'resonating' as const, label: '🔥 Resonating' },
                { id: 'fresh' as const, label: '⚡ Fresh Signals' },
                { id: 'ships' as const, label: '🚀 Ship Logs' },
                { id: 'following' as const, label: `👥 Following (${followingUids.length})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    playTactileClick('tab');
                    setFeedSort(tab.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    feedSort === tab.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search builders or tags..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* HUMAN PULSE CAPSULE STREAM */}
          <div className="space-y-4">
            {filteredCapsules.map(capsule => {
              const isFollowing = followingUids.includes(capsule.authorUid);
              const isPlaying = playingCapsuleId === capsule.id;
              const totalPointsTipped = (capsule.tips || []).reduce((acc, t) => acc + t.amount, 0);
              const capsuleComments = commentsMap[capsule.id] || [];

              return (
                <article
                  key={capsule.id}
                  className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md hover:border-indigo-400/50 transition-all space-y-4"
                >
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={capsule.authorPhoto}
                        alt={capsule.authorName}
                        className="w-11 h-11 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                            {capsule.authorName}
                          </h3>
                          <span className="text-xs text-slate-400 font-mono truncate">
                            {capsule.authorHandle}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-indigo-600 dark:text-cyan-400 font-medium">
                            {capsule.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {capsule.authorRole}
                        </p>
                      </div>
                    </div>

                    {capsule.authorUid !== currentUid && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleFollowBuilder(capsule.authorUid, capsule.authorName)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 ${
                            isFollowing
                              ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                              : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white'
                          }`}
                        >
                          {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                          <span>{isFollowing ? 'Connected' : 'Connect'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Capsule Content */}
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {capsule.content}
                  </p>

                  {/* INTERACTIVE MODULE 1: SHIP LOG PROGRESS & LIVE TESTER VERIFICATION */}
                  {capsule.capsuleType === 'ship_log' && capsule.shipProgress !== undefined && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Rocket className="w-4 h-4 text-emerald-500" />
                          <span>{capsule.shipMilestone || 'Production Build Milestone'}</span>
                        </span>
                        <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
                          {capsule.shipProgress}% Shipped
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-full transition-all duration-500"
                          style={{ width: `${capsule.shipProgress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                        <span className="text-[11px] font-mono text-slate-500">
                          ✓ Verified by {(capsule.testedByUids || []).length} peer builder(s)
                        </span>
                        <div className="flex items-center gap-2">
                          {capsule.liveDemoUrl && (
                            <button
                              onClick={() => {
                                if (navContext?.setActivePage) navContext.setActivePage('pricing');
                                window.location.hash = '#/pricing';
                              }}
                              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-indigo-600 dark:text-cyan-400 flex items-center gap-1 hover:border-indigo-400"
                            >
                              <span>Inspect Live Build</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleTestShipBuild(capsule.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Co-Sign Build ({(capsule.testedByUids || []).length})</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE MODULE 2: SYNTHESIZED HARMONIC AUDIO WAVE PLAYER */}
                  {capsule.capsuleType === 'voice_wave' && (
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-cyan-500/30 flex items-center justify-between gap-4">
                      <button
                        onClick={() => handleTogglePlayWave(capsule)}
                        className="w-11 h-11 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 shadow-lg transition-transform active:scale-95"
                      >
                        {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                      </button>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-cyan-300 truncate">
                            {capsule.waveTitle || 'Harmonic Synth Stem'}
                          </span>
                          <span className="text-[10px] text-slate-400">{isPlaying ? 'PLAYING SYNTH...' : capsule.waveDuration || '0:03'}</span>
                        </div>
                        {/* Interactive Equalizer Bars */}
                        <div className="flex items-end gap-1 h-6">
                          {[45, 80, 60, 95, 50, 85, 70, 100, 65, 90, 55, 75, 95, 60, 80, 50, 85, 65, 90, 45, 70, 60, 80, 55].map((h, i) => (
                            <div
                              key={i}
                              className={`flex-1 rounded-full transition-all duration-300 ${
                                isPlaying ? 'bg-cyan-400 animate-pulse' : 'bg-indigo-400/50'
                              }`}
                              style={{ height: `${isPlaying ? Math.max(25, (h + i * 13) % 100) : h}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE MODULE 3: ARCHITECTURE & DESIGN DUEL */}
                  {capsule.poll && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-2.5">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        ⚔️ {capsule.poll.question}
                      </div>
                      <div className="space-y-2">
                        {(() => {
                          const totalVotes = capsule.poll.options.reduce((acc, o) => acc + o.votes, 0) || 1;
                          return capsule.poll.options.map((opt, idx) => {
                            const pct = Math.round((opt.votes / totalVotes) * 100);
                            const voted = opt.votedUids.includes(currentUid);
                            return (
                              <button
                                key={idx}
                                onClick={() => handleVoteDuel(capsule.id, idx)}
                                className={`w-full p-3 rounded-xl border text-left relative overflow-hidden transition-all ${
                                  voted
                                    ? 'border-indigo-500 bg-indigo-500/10'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400'
                                }`}
                              >
                                <div
                                  className="absolute inset-y-0 left-0 bg-indigo-500/15 pointer-events-none transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                                <div className="relative z-10 flex items-center justify-between text-xs font-bold">
                                  <span>{opt.text}</span>
                                  <span className="font-mono text-indigo-600 dark:text-cyan-400">
                                    {pct}% ({opt.votes})
                                  </span>
                                </div>
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE MODULE 4: COLLAB & MICRO-BOUNTY DROP */}
                  {capsule.capsuleType === 'collab_drop' && (
                    <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[10px] font-mono font-bold uppercase text-purple-600 dark:text-purple-400">
                          OPEN BUILDER COLLABORATION SEAT
                        </div>
                        <div className="text-xs font-black text-slate-900 dark:text-white">
                          Role: {capsule.collabRoleNeeded}
                        </div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                          Compensation: {capsule.collabCompensation}
                        </div>
                      </div>
                      <button
                        onClick={() => handleJoinCollabDrop(capsule)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shrink-0 shadow-sm"
                      >
                        Pitch to Collab ({(capsule.collabApplicantsUids || []).length} Applied)
                      </button>
                    </div>
                  )}

                  {/* INTERACTIVE MODULE 5: CODE BLUEPRINT */}
                  {capsule.codeSnippet && (
                    <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs">
                      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                        <span className="text-[10px] text-cyan-400 font-bold uppercase">
                          {capsule.codeLanguage || 'typescript'} // Blueprint
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(capsule.codeSnippet || '');
                            setCopiedCodeId(capsule.id);
                            setTimeout(() => setCopiedCodeId(null), 2000);
                          }}
                          className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1"
                        >
                          <GitFork className="w-3 h-3" />
                          <span>{copiedCodeId === capsule.id ? 'Copied Blueprint!' : 'Copy & Fork'}</span>
                        </button>
                      </div>
                      <pre className="p-4 overflow-x-auto text-emerald-400 leading-relaxed">
                        <code>{capsule.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  {/* Clean Inline Metadata Tags (Zero-Pill Discipline) */}
                  {capsule.tags && capsule.tags.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400 font-mono">
                      {capsule.tags.map((tag, idx) => (
                        <React.Fragment key={tag}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span className="hover:text-indigo-500 cursor-pointer" onClick={() => setSearchQuery(tag)}>
                            #{tag.replace(/^#/, '')}
                          </span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {/* MUSICAL RESONANCE SPECTRUM REACTION BAR */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => handleResonanceReaction(capsule.id, 'fire', 'spark')}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all flex items-center gap-1 ${
                          capsule.reactions.fire?.includes(currentUid)
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                        }`}
                        title="Spark Resonance (Plays C-Major Harmonic)"
                      >
                        <span>⚡ Spark</span>
                        <span>{capsule.reactions.fire?.length || 0}</span>
                      </button>

                      <button
                        onClick={() => handleResonanceReaction(capsule.id, 'build', 'cosign')}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all flex items-center gap-1 ${
                          capsule.reactions.build?.includes(currentUid)
                            ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-300'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                        }`}
                        title="Co-Sign Engineering Craft (Plays A5 Fifth Lock)"
                      >
                        <span>🛠️ Co-Sign</span>
                        <span>{capsule.reactions.build?.length || 0}</span>
                      </button>

                      <button
                        onClick={() => handleResonanceReaction(capsule.id, 'rocket', 'shipped')}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all flex items-center gap-1 ${
                          capsule.reactions.rocket?.includes(currentUid)
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                        }`}
                        title="Celebrate Ship (Plays Ascending Launch Chord)"
                      >
                        <span>🚀 Ship</span>
                        <span>{capsule.reactions.rocket?.length || 0}</span>
                      </button>

                      <button
                        onClick={() => handleResonanceReaction(capsule.id, 'brain', 'deepsignal')}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all flex items-center gap-1 ${
                          capsule.reactions.brain?.includes(currentUid)
                            ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-400'
                        }`}
                        title="Deep Signal (Plays E-Lydian Chord)"
                      >
                        <span>🧠 Signal</span>
                        <span>{capsule.reactions.brain?.length || 0}</span>
                      </button>
                    </div>

                    {/* Right Actions: Boost +25 PTS, Replies, Share */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleBoostPeer(capsule)}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-mono font-bold flex items-center gap-1"
                        title="Boost Builder with +25 Store Points"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>{totalPointsTipped > 0 ? `${totalPointsTipped} PTS` : '+25 Boost'}</span>
                      </button>

                      <button
                        onClick={() => setOpenReplyId(openReplyId === capsule.id ? null : capsule.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{capsuleComments.length}</span>
                      </button>

                      <button
                        onClick={() =>
                          setShareData({
                            isOpen: true,
                            title: `${capsule.authorName} on Pulse Social`,
                            summary: capsule.content
                          })
                        }
                        className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                        title="Share Capsule"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* THREADED HUMAN PEER REPLIES */}
                  {openReplyId === capsule.id && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-fade-in">
                      {capsuleComments.map(comm => (
                        <div key={comm.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2.5">
                          <img
                            src={comm.authorPhoto}
                            alt={comm.authorName}
                            className="w-7 h-7 rounded-xl object-cover mt-0.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-bold text-slate-900 dark:text-white">{comm.authorName}</span>
                              <span className="text-[10px] font-mono text-slate-400">{comm.authorHandle}</span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{comm.content}</p>
                          </div>
                        </div>
                      ))}

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddComment(capsule.id);
                            }
                          }}
                          placeholder={`Reply to ${capsule.authorName}...`}
                          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddComment(capsule.id)}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

        </div>

        {/* RIGHT COLUMN: TOP HUMAN SHIPPERS LEADERBOARD & DIRECT PEER CHANNELS */}
        {!isCompact && (
          <div className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
            
            {/* Verified Human Builders Roster */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Top Human Shippers This Week
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real engineers, founders &amp; designers building in public.
                </p>
              </div>

              <div className="space-y-3">
                {FEATURED_HUMAN_BUILDERS.map(builder => {
                  const isConnected = followingUids.includes(builder.uid);
                  return (
                    <div
                      key={builder.uid}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={builder.photo}
                            alt={builder.name}
                            className="w-9 h-9 rounded-xl object-cover border border-indigo-500/40 shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                              {builder.name}
                            </h4>
                            <p className="text-[10px] font-mono text-slate-400 truncate">
                              {builder.role}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setDmTargetUser({
                              uid: builder.uid,
                              name: builder.name,
                              photo: builder.photo,
                              handle: builder.handle
                            });
                            setIsDmOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-cyan-400 hover:border-indigo-400"
                          title={`Message ${builder.name}`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
                        {builder.statusText}
                      </p>

                      <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          🚀 {builder.shipsCount} Ships · 🔥 {builder.streakDays}d
                        </span>
                        <button
                          onClick={() => toggleFollowBuilder(builder.uid, builder.name)}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          {isConnected ? 'Connected' : '+ Connect'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Human-Only Manifesto Card */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-xl space-y-2.5">
              <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>HUMAN CRAFT MANIFESTO</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pulse Social is a 100% human builder network. Zero synthetic bots, zero automated comment farms—just authentic ship logs, harmonic wave stems, architecture duels, and peer-to-peer collaboration.
              </p>
            </div>

          </div>
        )}

      </div>

      {/* MODALS */}
      {shareData && (
        <ShareModal
          isOpen={shareData.isOpen}
          onClose={() => setShareData(null)}
          articleTitle={shareData.title}
          articleSummary={shareData.summary}
        />
      )}

      <LiveChatLoungeModal
        isOpen={isLoungeOpen}
        onClose={() => setIsLoungeOpen(false)}
      />

      <DirectMessageDrawer
        isOpen={isDmOpen}
        onClose={() => setIsDmOpen(false)}
        targetUser={dmTargetUser}
      />
    </div>
  );
};

export default PulseSocialFeedPage;
