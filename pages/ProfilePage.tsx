import React, { useContext, useEffect, useState } from 'react';
import { AuthContext, NavigationContext } from '../App';
import { db, signInWithGoogle } from '../lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { 
  ShieldCheckIcon, 
  CpuChipIcon, 
  GlobeIcon, 
  GoogleLogo,
  SparklesIcon,
  ZapIcon,
  FlameIcon,
  TrophyIcon,
  CheckIcon,
  ExternalLinkIcon
} from '../constants';
import { 
  Wallet, DollarSign, Coins, Briefcase, 
  Download, Copy, CheckCircle2, 
  Key, Award, 
  RefreshCw, ArrowUpRight,
  ShoppingBag, Package, Truck, Ticket, 
  Code2, AlertCircle,
  Sparkles, Edit3, ArrowRight, MapPin, Eye, EyeOff,
  QrCode, Fingerprint, Check,
  BookOpen, ChevronLeft, ChevronRight, Compass, Globe, Lock
} from 'lucide-react';
import { 
  calculateLevel, 
  ALL_BADGES, 
  awardGamificationXp,
  LEVEL_TIERS,
  SpecializationTrack
} from '../lib/gamification';
import { 
  getUserWallet, UserWallet, getUserTransactions, 
  PaymentTransaction, getUserPayouts, PayoutRequest 
} from '../lib/paymentService';
import { 
  fetchUserOrders, StoreOrder, ShippingAddress 
} from '../lib/storeService';
import { 
  getUserPointCards, redeemPointCard, PointCard 
} from '../lib/pointCardService';
import { WalletModal } from '../components/WalletModal';
import { DepositMoneyModal } from '../components/DepositMoneyModal';
import { BankCashOutModal } from '../components/BankCashOutModal';
import { PaidBountiesModal } from '../components/PaidBountiesModal';
import { PeerTipModal } from '../components/PeerTipModal';
import { PointCardsCryptoModal } from '../components/PointCardsCryptoModal';
import { DeveloperPassportCard } from '../components/DeveloperPassportCard';
import { DeveloperPassportQrModal } from '../components/DeveloperPassportQrModal';
import confetti from 'canvas-confetti';

export interface FeaturedProject {
  id: string;
  name: string;
  description: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  stars?: number;
}

export interface DeveloperCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  icon: string;
  verified: boolean;
}

export interface UserProfileData {
  bio?: string;
  title?: string;
  organization?: string;
  github?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  discord?: string;
  skills?: string[];
  skillEndorsements?: Record<string, number>;
  badges?: string[];
  statusMotto?: string;
  specializationTrack?: SpecializationTrack;
  themePreference?: string;
  avatarFrame?: 'matrix' | 'quantum' | 'singularity' | 'neon' | 'gold' | 'crimson';
  bannerTheme?: 'cubes' | 'nebula' | 'circuit' | 'cyberpunk' | 'matrix';
  workAvailability?: 'open_contract' | 'open_fulltime' | 'consulting' | 'busy';
  hourlyRate?: string;
  pgpPublicKey?: string;
  certifications?: DeveloperCertification[];
  featuredProjects?: FeaturedProject[];
  shippingAddress?: ShippingAddress;
  xp?: number;
  points?: number;
  totalPointsEarned?: number;
  pointsSpent?: number;
  level?: number;
  postsCount?: number;
  commentsCount?: number;
  upvotesGiven?: number;
  ordersCount?: number;
  streak?: number;
  updatedAt?: string;
}

const DEFAULT_FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'proj_devfolio',
    name: 'DevFolio OS Cloud Core',
    description: 'Autonomous multi-modal developer workstation featuring real-time WebAssembly diagnostics and full-stack telemetry.',
    tech: ['React 18', 'TypeScript', 'Tailwind', 'Cloud Run', 'Firebase'],
    githubUrl: 'https://github.com/jincx/devfolio-os',
    liveUrl: 'https://jincx.io',
    stars: 128
  },
  {
    id: 'proj_sentinel',
    name: 'Zero-Trust SOC Packet Inspector',
    description: 'Real-time telemetry stream analyzer with automated vulnerability triage and cryptographically signed audit logs.',
    tech: ['Rust', 'WebAssembly', 'Python', 'DevSecOps', 'GraphQL'],
    githubUrl: 'https://github.com/jincx/zero-trust-sentinel',
    stars: 84
  }
];

const DEFAULT_CERTIFICATIONS: DeveloperCertification[] = [
  {
    id: 'cert_secplus',
    name: 'CompTIA Security+ (SY0-701)',
    issuer: 'CompTIA',
    issueDate: '2025',
    credentialId: 'COMP00102948291',
    icon: '🛡️',
    verified: true
  },
  {
    id: 'cert_aws',
    name: 'AWS Certified Solutions Architect',
    issuer: 'Amazon Web Services',
    issueDate: '2025',
    credentialId: 'AWS-PSA-8849204',
    icon: '☁️',
    verified: true
  },
  {
    id: 'cert_gcp',
    name: 'Google Cloud Professional Cloud Architect',
    issuer: 'Google Cloud',
    issueDate: '2024',
    credentialId: 'GCP-PCA-991823',
    icon: '⚡',
    verified: true
  }
];

const DEFAULT_PROFILE: UserProfileData = {
  bio: 'Full-stack software architect and cybersecurity practitioner specializing in high-performance web applications, IT cloud infrastructure, and real-time distributed systems.',
  title: 'Systems Support & Full-Stack Developer',
  organization: 'JINCX.IO Engineering Lab',
  github: 'https://github.com',
  website: 'https://jincx.io',
  linkedin: 'https://linkedin.com',
  twitter: 'https://x.com',
  statusMotto: '⚡ Scaling distributed edge systems, hardening zero-trust auth & tactile UI architectures',
  specializationTrack: 'hybrid',
  avatarFrame: 'quantum',
  bannerTheme: 'cubes',
  workAvailability: 'open_contract',
  hourlyRate: '$95/hr (Open to Bounties)',
  pgpPublicKey: '4A8F 99B2 C710 4D5E 3F81 920A 115E BC77 D9A4 F012',
  skills: ['React 18', 'TypeScript', 'IT Operations', 'Cyber Security', 'Express', 'Tailwind CSS', 'Cloud Architecture', 'Firebase', 'Docker', 'Linux/Bash'],
  skillEndorsements: {
    'React 18': 28,
    'TypeScript': 32,
    'IT Operations': 19,
    'Cyber Security': 24,
    'Cloud Architecture': 17,
    'Firebase': 21
  },
  badges: ['VERIFIED_DEVELOPER', 'FIRST_TRANSMISSION', 'IT_HELPDESK_OPERATOR', 'BOUNTY_HUNTER'],
  themePreference: 'indigo',
  certifications: DEFAULT_CERTIFICATIONS,
  featuredProjects: DEFAULT_FEATURED_PROJECTS,
  shippingAddress: {
    fullName: 'JINCX Engineer',
    email: 'dev@jincx.io',
    address1: '742 Evergreen Cyber Way',
    address2: 'Suite 404',
    city: 'San Francisco',
    state: 'CA',
    zip: '94107',
    country: 'United States',
    phone: '+1 (555) 019-2834'
  },
  xp: 450,
  points: 1750,
  totalPointsEarned: 1750,
  pointsSpent: 0,
  level: 3,
  postsCount: 4,
  commentsCount: 9,
  upvotesGiven: 24,
  ordersCount: 0,
  streak: 5
};

type BookSpreadId = 'spread_identity_visas' | 'spread_vault_arena' | 'spread_vip_dossier' | 'spread_honors_ranks' | 'spread_store_customs' | 'spread_ledger_crypto';

const ProfilePage: React.FC = () => {
  const { user, signOut } = useContext(AuthContext);
  const navContext = useContext(NavigationContext);
  const [clearanceLevel, setClearanceLevel] = useState('GUEST');
  const passportId = `JNCX-${(user?.sub || '8849-DEVFOLIO').slice(0, 10).toUpperCase()}`;

  // Firestore Profile State
  const [profileData, setProfileData] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPgp, setCopiedPgp] = useState(false);

  // Passport Book Navigation State
  const [isBookCoverClosed, setIsBookCoverClosed] = useState(false);
  const [activeSpread, setActiveSpread] = useState<BookSpreadId>('spread_identity_visas');
  const [isPageFlipping, setIsPageFlipping] = useState(false);
  const [showHoloCardOverlay, setShowHoloCardOverlay] = useState(false);

  const [newSkillInput, setNewSkillInput] = useState('');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isPeerTipOpen, setIsPeerTipOpen] = useState(false);

  // 1. Passport Visa Stamp Collector State
  const [collectedStamps, setCollectedStamps] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('jincx_passport_visa_stamps');
      return saved ? JSON.parse(saved) : {
        ai_studio: '2026-02-14',
        pricing_suite: '2026-02-18'
      };
    } catch {
      return { ai_studio: '2026-02-14', pricing_suite: '2026-02-18' };
    }
  });
  const [justStampedId, setJustStampedId] = useState<string | null>(null);
  const [copiedVoucher, setCopiedVoucher] = useState(false);

  // 2. Daily Cyber Spin / Mystery Loot Vault State
  const [isSpinningVault, setIsSpinningVault] = useState(false);
  const [vaultRotation, setVaultRotation] = useState(0);
  const [lastWonReward, setLastWonReward] = useState<{
    id: string;
    label: string;
    detail: string;
    icon: string;
    color: string;
  } | null>(null);
  const [spinsRemaining, setSpinsRemaining] = useState<number>(() => {
    try {
      const savedDate = localStorage.getItem('jincx_passport_spin_date');
      const today = new Date().toISOString().slice(0, 10);
      if (savedDate === today) {
        const count = Number(localStorage.getItem('jincx_passport_spins_left') ?? '2');
        return isNaN(count) ? 2 : count;
      }
      return 3;
    } catch {
      return 3;
    }
  });

  // 3. Tech IQ Mini-Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('jincx_passport_iq_cleared') === 'true';
    } catch {
      return false;
    }
  });

  // 4. Visitor / Client VIP Pass Customizer State
  const [vipVisitorName, setVipVisitorName] = useState('Alex Rivera');
  const [vipVisitorOrg, setVipVisitorOrg] = useState('NovaScale Ventures');
  const [vipVisitorRole, setVipVisitorRole] = useState<'Startup Founder' | 'Enterprise Buyer' | 'Tech Recruiter' | 'Fellow Engineer'>('Startup Founder');
  const [vipVisitorTheme, setVipVisitorTheme] = useState<'quantum' | 'gold' | 'matrix' | 'neon'>('quantum');
  const [vipPassCopied, setVipPassCopied] = useState(false);

  // Automatically open to Spread 1 when navigating to passport
  useEffect(() => {
    if (navContext?.activePage === 'passport') {
      setIsBookCoverClosed(false);
    }
  }, [navContext?.activePage]);

  // Store & Point Cards Integration State
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>([]);
  const [userPointCards, setUserPointCards] = useState<PointCard[]>([]);
  const [isRedeemingPin, setIsRedeemingPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinMessage, setPinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [isShippingEditing, setIsShippingEditing] = useState(false);
  const [shippingForm, setShippingForm] = useState<ShippingAddress>(DEFAULT_PROFILE.shippingAddress!);

  // Modals
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isCashOutOpen, setIsCashOutOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isBountiesOpen, setIsBountiesOpen] = useState(false);
  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);
  const [cryptoModalTab, setCryptoModalTab] = useState<'buy' | 'redeem' | 'terminal' | 'vault'>('buy');

  // Live Wallet & Transactions State
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<PaymentTransaction[]>([]);
  const [, setPayouts] = useState<PayoutRequest[]>([]);

  const loadFinancialsAndStore = async (targetUid: string) => {
    try {
      const [w, txs, p, orders, cards] = await Promise.all([
        getUserWallet(targetUid),
        getUserTransactions(targetUid),
        getUserPayouts(targetUid),
        fetchUserOrders(targetUid),
        getUserPointCards(targetUid)
      ]);
      setWallet(w);
      setRecentTransactions(txs);
      setPayouts(p);
      setStoreOrders(orders);
      setUserPointCards(cards);
    } catch (e) {
      console.warn('Financials & Store load fallback', e);
    }
  };

  // Real-time Firestore profile & shared store sync
  useEffect(() => {
    const currentUid = user?.sub || 'guest_dev_user';
    loadFinancialsAndStore(currentUid);

    const handleSync = () => {
      loadFinancialsAndStore(currentUid);
    };

    window.addEventListener('jincx_wallet_updated', handleSync);
    window.addEventListener('jincx_transactions_updated', handleSync);
    window.addEventListener('jincx_points_updated', handleSync);
    window.addEventListener('jincx_store_orders_updated', handleSync);
    window.addEventListener('jincx_point_cards_updated', handleSync);

    if (!user) {
      setClearanceLevel('VISITOR');
      try {
        const local = localStorage.getItem('jincx_guest_gamification');
        if (local) {
          const parsed = JSON.parse(local);
          setProfileData(prev => ({ ...prev, ...parsed }));
          setEditForm(prev => ({ ...prev, ...parsed }));
        }
      } catch (e) {
        console.warn(e);
      }
      return () => {
        window.removeEventListener('jincx_wallet_updated', handleSync);
        window.removeEventListener('jincx_transactions_updated', handleSync);
        window.removeEventListener('jincx_points_updated', handleSync);
        window.removeEventListener('jincx_store_orders_updated', handleSync);
        window.removeEventListener('jincx_point_cards_updated', handleSync);
      };
    }

    if (user.email === process.env.ADMIN_EMAIL || user.email === 'anthonypatejr@gmail.com') {
      setClearanceLevel('ROOT ADMINISTRATOR');
    } else {
      setClearanceLevel('VERIFIED DEVELOPER');
    }

    const profileRef = doc(db, 'user_profiles', user.sub);
    const unsubscribe = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        const fetched = docSnap.data() as UserProfileData;
        setProfileData(prev => ({ ...prev, ...fetched }));
        if (fetched.shippingAddress) {
          setShippingForm(fetched.shippingAddress);
        }
        if (!isEditing) {
          setEditForm(prev => ({ ...prev, ...fetched }));
        }
      } else {
        const initialData: UserProfileData = {
          ...DEFAULT_PROFILE,
          shippingAddress: {
            fullName: user.name || 'Developer',
            email: user.email || 'dev@jincx.io',
            address1: '742 Evergreen Cyber Way',
            address2: 'Suite 404',
            city: 'San Francisco',
            state: 'CA',
            zip: '94107',
            country: 'United States',
            phone: '+1 (555) 019-2834'
          }
        };
        setDoc(profileRef, { uid: user.sub, ...initialData, updatedAt: new Date().toISOString() });
        setProfileData(initialData);
        setEditForm(initialData);
        setShippingForm(initialData.shippingAddress!);
      }
    }, (err) => {
      console.warn('Firestore profile sync fallback:', err);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('jincx_wallet_updated', handleSync);
      window.removeEventListener('jincx_transactions_updated', handleSync);
      window.removeEventListener('jincx_points_updated', handleSync);
      window.removeEventListener('jincx_store_orders_updated', handleSync);
      window.removeEventListener('jincx_point_cards_updated', handleSync);
    };
  }, [user]);

  // Use Signature JINCX Polyphonic FM Harmonic Sound Engine
  const playPassportSound = (type: 'stamp' | 'spin' | 'win' | 'endorse' | 'page_turn') => {
    import('../lib/soundEffects').then(({ playPassportStampImpact, playRewardFanfare, playPulseResonance, playCapsulePublishChime, playTactileClick }) => {
      if (type === 'stamp') {
        playPassportStampImpact();
      } else if (type === 'endorse') {
        playPulseResonance('cosign');
      } else if (type === 'spin') {
        playCapsulePublishChime();
      } else if (type === 'win') {
        playRewardFanfare();
      } else if (type === 'page_turn') {
        playTactileClick('tab');
      }
    }).catch(() => {});
  };

  const BOOK_SPREADS: {
    id: BookSpreadId;
    title: string;
    shortTab: string;
    leftPageNum: string;
    rightPageNum: string;
    leftHeader: string;
    rightHeader: string;
    badge?: string;
    icon: string;
  }[] = [
    {
      id: 'spread_identity_visas',
      title: 'Bio-Identity & Entry Visas',
      shortTab: '01 · Identity & Visas',
      leftPageNum: 'PAGE 02',
      rightPageNum: 'PAGE 03',
      leftHeader: 'BIOMETRIC IDENTITY & CLEARANCE DATA',
      rightHeader: 'OFFICIAL ENTRY VISAS & STAMP LOG',
      badge: `${Object.keys(collectedStamps).length}/6 Visas`,
      icon: '🛂'
    },
    {
      id: 'spread_vault_arena',
      title: 'Loot Vault & Skill Arena',
      shortTab: '02 · Vault & IQ Arena',
      leftPageNum: 'PAGE 04',
      rightPageNum: 'PAGE 05',
      leftHeader: 'QUANTUM LOOT VAULT & AURA SPINNER',
      rightHeader: 'SKILL ENDORSEMENTS & PEER IQ EXAM',
      badge: `${spinsRemaining} Spins`,
      icon: '🎰'
    },
    {
      id: 'spread_vip_dossier',
      title: 'VIP Pass Forge & Dossier',
      shortTab: '03 · VIP Pass & Dossier',
      leftPageNum: 'PAGE 06',
      rightPageNum: 'PAGE 07',
      leftHeader: 'CLIENT & PARTNER VIP PASS FORGE',
      rightHeader: 'ENGINEERING DOSSIER & REPOSITORIES',
      badge: 'Client Mint',
      icon: '🎫'
    },
    {
      id: 'spread_honors_ranks',
      title: 'Diplomatic Honors & Ranks',
      shortTab: '04 · Badges & Ranks',
      leftPageNum: 'PAGE 08',
      rightPageNum: 'PAGE 09',
      leftHeader: 'EARNED DIPLOMATIC BADGES & ACCOLADES',
      rightHeader: 'SOVEREIGN PROGRESSION RANK LADDER',
      badge: `${(profileData.badges || []).length}/${ALL_BADGES.length}`,
      icon: '🏆'
    },
    {
      id: 'spread_store_customs',
      title: 'Store Treasury & Customs',
      shortTab: '05 · Store & Customs',
      leftPageNum: 'PAGE 10',
      rightPageNum: 'PAGE 11',
      leftHeader: 'POINT CARDS VAULT & PIN REDEMPTION',
      rightHeader: 'MERCH CUSTOMS MANIFEST & SHIPPING',
      badge: `${storeOrders.length} Orders`,
      icon: '🛍️'
    },
    {
      id: 'spread_ledger_crypto',
      title: 'USD Ledger & PGP Keyring',
      shortTab: '06 · Ledger & PGP Key',
      leftPageNum: 'PAGE 12',
      rightPageNum: 'PAGE 13',
      leftHeader: 'DIPLOMATIC USD FINANCIAL LEDGER',
      rightHeader: 'W3C DID SPEC & PGP PUBLIC KEYRING',
      badge: 'SHA-256',
      icon: '🔐'
    }
  ];

  const currentSpreadIndex = BOOK_SPREADS.findIndex(s => s.id === activeSpread);
  const currentSpreadMeta = BOOK_SPREADS[currentSpreadIndex] || BOOK_SPREADS[0];

  const handleTurnToSpread = (targetSpread: BookSpreadId) => {
    if (targetSpread === activeSpread && !isBookCoverClosed) return;
    playPassportSound('page_turn');
    setIsPageFlipping(true);
    setIsBookCoverClosed(false);
    setActiveSpread(targetSpread);
    setTimeout(() => setIsPageFlipping(false), 260);
  };

  const handlePrevSpread = () => {
    if (isBookCoverClosed) {
      handleTurnToSpread(BOOK_SPREADS[0].id);
      return;
    }
    if (currentSpreadIndex > 0) {
      handleTurnToSpread(BOOK_SPREADS[currentSpreadIndex - 1].id);
    } else {
      playPassportSound('page_turn');
      setIsBookCoverClosed(true);
    }
  };

  const handleNextSpread = () => {
    if (isBookCoverClosed) {
      handleTurnToSpread(BOOK_SPREADS[0].id);
      return;
    }
    if (currentSpreadIndex < BOOK_SPREADS.length - 1) {
      handleTurnToSpread(BOOK_SPREADS[currentSpreadIndex + 1].id);
    }
  };

  const handleTrackChange = async (track: SpecializationTrack) => {
    const updated = { ...profileData, specializationTrack: track };
    setProfileData(updated);
    setEditForm(prev => ({ ...prev, specializationTrack: track }));

    if (user) {
      try {
        const profileRef = doc(db, 'user_profiles', user.sub);
        await setDoc(profileRef, { specializationTrack: track, updatedAt: new Date().toISOString() }, { merge: true });
        awardGamificationXp(user.sub, 'COMPLETE_PROFILE', `Specialization Track switched to ${track.replace('_', ' ').toUpperCase()}`);
      } catch (err) {
        console.warn('Track update fallback', err);
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const profileRef = doc(db, 'user_profiles', user.sub);
      const updatedPayload = {
        uid: user.sub,
        ...editForm,
        shippingAddress: shippingForm,
        updatedAt: new Date().toISOString()
      };
      await setDoc(profileRef, updatedPayload, { merge: true });
      
      await awardGamificationXp(user.sub, 'COMPLETE_PROFILE', 'Profile Customization Saved (+100 XP, +250 Pts)');

      setProfileData({ ...editForm, shippingAddress: shippingForm });
      setIsEditing(false);
      setSaveSuccessMessage(true);
      setTimeout(() => setSaveSuccessMessage(false), 3500);
    } catch (err) {
      console.error('Error saving profile to Firestore:', err);
      setProfileData({ ...editForm, shippingAddress: shippingForm });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveShippingAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (user) {
        const profileRef = doc(db, 'user_profiles', user.sub);
        await setDoc(profileRef, { shippingAddress: shippingForm, updatedAt: new Date().toISOString() }, { merge: true });
      }
      localStorage.setItem('jincx_shipping_address', JSON.stringify(shippingForm));
      setProfileData(prev => ({ ...prev, shippingAddress: shippingForm }));
      setIsShippingEditing(false);
      setSaveSuccessMessage(true);
      setTimeout(() => setSaveSuccessMessage(false), 3500);
    } catch (err) {
      console.warn('Save shipping fallback', err);
      setIsShippingEditing(false);
    }
  };

  const handleRedeemPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setIsRedeemingPin(true);
    setPinMessage(null);

    const uid = user?.sub || 'guest_dev_user';
    const res = await redeemPointCard({
      pinCode: pinInput.trim(),
      userUid: uid,
      userName: user?.name || 'JINCX Developer'
    });

    setIsRedeemingPin(false);
    if (res.success) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setPinMessage({
        type: 'success',
        text: `Success! +${(res.pointsCredited || 0).toLocaleString()} PTS added to your store balance.`
      });
      setPinInput('');
      loadFinancialsAndStore(uid);
    } else {
      setPinMessage({
        type: 'error',
        text: res.error || 'Failed to redeem PIN. Please check the code.'
      });
    }
  };

  const handleQuickRedeemCard = async (card: PointCard) => {
    const uid = user?.sub || 'guest_dev_user';
    const res = await redeemPointCard({
      pinCode: card.pinCode,
      userUid: uid,
      userName: user?.name || 'JINCX Developer'
    });

    if (res.success) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
      loadFinancialsAndStore(uid);
    }
  };

  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    const currentSkills = editForm.skills || [];
    if (!currentSkills.includes(newSkillInput.trim())) {
      setEditForm(prev => ({
        ...prev,
        skills: [...currentSkills, newSkillInput.trim()]
      }));
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setEditForm(prev => ({
      ...prev,
      skills: (prev.skills || []).filter(s => s !== skillToRemove)
    }));
  };

  const PASSPORT_DESTINATIONS = [
    {
      id: 'ai_studio',
      title: 'AI Neural Studio',
      code: 'VISA-AI-01',
      region: 'NEURAL CORE',
      icon: '🧠',
      stampColor: 'border-cyan-600 dark:border-cyan-400 text-cyan-700 dark:text-cyan-300 bg-cyan-500/10',
      route: 'ai-generator',
      desc: 'Tested multi-modal code & prompt synthesis in the Studio.'
    },
    {
      id: 'pricing_suite',
      title: 'Budget & Growth Engine',
      code: 'VISA-FIN-02',
      region: 'COMMERCIAL HUB',
      icon: '💎',
      stampColor: 'border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300 bg-emerald-500/10',
      route: 'pricing',
      desc: 'Simulated cloud pay meter & $300 flexible starter plan.'
    },
    {
      id: 'tech_insights',
      title: 'Tech Insights & Broadcasts',
      code: 'VISA-PUB-03',
      region: 'KNOWLEDGE NET',
      icon: '📡',
      stampColor: 'border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300 bg-indigo-500/10',
      route: 'blog',
      desc: 'Explored deep-dive architectural articles & live video studio.'
    },
    {
      id: 'terminal_quest',
      title: 'Root Terminal CLI',
      code: 'VISA-SEC-04',
      region: 'ZERO-TRUST SOC',
      icon: '⌨️',
      stampColor: 'border-amber-600 dark:border-amber-400 text-amber-700 dark:text-amber-300 bg-amber-500/10',
      route: 'terminal',
      desc: 'Executed diagnostic shell commands & security audits.'
    },
    {
      id: 'system_canvas',
      title: 'Architecture Canvas',
      code: 'VISA-SYS-05',
      region: 'CLOUD TOPOLOGY',
      icon: '🕸️',
      stampColor: 'border-purple-600 dark:border-purple-400 text-purple-700 dark:text-purple-300 bg-purple-500/10',
      route: 'canvas',
      desc: 'Inspected real-time distributed node topology & telemetry.'
    },
    {
      id: 'store_vault',
      title: 'Store & Crypto Vault',
      code: 'VISA-STR-06',
      region: 'MERCH TREASURY',
      icon: '🛍️',
      stampColor: 'border-rose-600 dark:border-rose-400 text-rose-700 dark:text-rose-300 bg-rose-500/10',
      route: 'store',
      desc: 'Verified official DTG developer merch & point card vault.'
    }
  ];

  const handleStampPassport = (destId: string, destTitle: string) => {
    if (collectedStamps[destId]) return;
    playPassportSound('stamp');
    const stampDate = new Date().toISOString().slice(0, 10);
    const updatedStamps = { ...collectedStamps, [destId]: stampDate };
    setCollectedStamps(updatedStamps);
    setJustStampedId(destId);
    setTimeout(() => setJustStampedId(null), 1200);

    try {
      localStorage.setItem('jincx_passport_visa_stamps', JSON.stringify(updatedStamps));
      confetti({
        particleCount: Object.keys(updatedStamps).length === 6 ? 120 : 45,
        spread: 70,
        origin: { y: 0.65 }
      });
    } catch {
      // Ignore storage error
    }

    const nextXp = (profileData.xp || 450) + 50;
    const nextPoints = (profileData.points !== undefined ? profileData.points : 1750) + 25;
    setProfileData(prev => ({ ...prev, xp: nextXp, points: nextPoints }));

    if (user) {
      const profileRef = doc(db, 'user_profiles', user.sub);
      setDoc(profileRef, { xp: nextXp, points: nextPoints, updatedAt: new Date().toISOString() }, { merge: true });
      awardGamificationXp(user.sub, 'COMPLETE_PROFILE', `Passport Visa Stamped: ${destTitle} (+50 XP, +25 PTS)`);
    }
  };

  const VAULT_LOOT_TABLE = [
    { id: 'pts_100', label: '+100 Store Points', detail: '$1.00 Store Credit Added', icon: '🪙', color: 'from-amber-500 to-yellow-500', pointsDelta: 100, xpDelta: 25 },
    { id: 'xp_150', label: '+150 XP Rank Booster', detail: 'Accelerated Passport Clearance', icon: '⚡', color: 'from-indigo-500 to-cyan-500', pointsDelta: 25, xpDelta: 150 },
    { id: 'aura_singularity', label: 'Singularity Aura Frame', detail: 'Rare Purple Holographic Frame Unlocked', icon: '🌌', color: 'from-purple-600 to-pink-500', pointsDelta: 50, xpDelta: 75, frame: 'singularity' as const },
    { id: 'pts_250', label: '+250 Store Points Jackpot', detail: '$2.50 Store Credit Added', icon: '💎', color: 'from-emerald-500 to-teal-500', pointsDelta: 250, xpDelta: 50 },
    { id: 'aura_gold', label: 'Sovereign Gold Aura', detail: 'Executive Gold Avatar Frame Unlocked', icon: '👑', color: 'from-amber-400 to-orange-500', pointsDelta: 75, xpDelta: 100, frame: 'gold' as const },
    { id: 'vip_kickoff', label: '$300 Starter Priority Pass', detail: 'Fast-Track Week-1 MVP Slot Unlocked', icon: '🚀', color: 'from-cyan-500 to-blue-600', pointsDelta: 120, xpDelta: 120 }
  ];

  const handleSpinCyberVault = () => {
    if (isSpinningVault || spinsRemaining <= 0) return;
    playPassportSound('spin');
    setIsSpinningVault(true);
    setLastWonReward(null);

    const prizeIndex = Math.floor(Math.random() * VAULT_LOOT_TABLE.length);
    const prize = VAULT_LOOT_TABLE[prizeIndex];
    const extraDegrees = 1080 + prizeIndex * 60 + Math.floor(Math.random() * 25);
    setVaultRotation(prev => prev + extraDegrees);

    setTimeout(() => {
      setIsSpinningVault(false);
      setLastWonReward(prize);
      playPassportSound('win');

      const nextSpins = Math.max(0, spinsRemaining - 1);
      setSpinsRemaining(nextSpins);
      try {
        localStorage.setItem('jincx_passport_spin_date', new Date().toISOString().slice(0, 10));
        localStorage.setItem('jincx_passport_spins_left', String(nextSpins));
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }

      const nextXp = (profileData.xp || 450) + (prize.xpDelta || 50);
      const nextPoints = (profileData.points !== undefined ? profileData.points : 1750) + (prize.pointsDelta || 50);
      const nextFrame = prize.frame || profileData.avatarFrame;

      setProfileData(prev => ({
        ...prev,
        xp: nextXp,
        points: nextPoints,
        avatarFrame: nextFrame
      }));

      if (user) {
        const profileRef = doc(db, 'user_profiles', user.sub);
        setDoc(profileRef, {
          xp: nextXp,
          points: nextPoints,
          avatarFrame: nextFrame,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
    }, 1800);
  };

  const TECH_IQ_QUESTIONS = [
    {
      q: '1. In a Zero-Trust cloud architecture, how should client requests to privileged routes be verified?',
      options: [
        'Trust all requests originating from the same frontend domain',
        'Verify short-lived cryptographic tokens & strict per-document RBAC rules on every request',
        'Store master API keys inside client localStorage for speed'
      ],
      correct: 1
    },
    {
      q: '2. When launching a $300 Self-Funding SaaS MVP, which infrastructure pattern keeps idle monthly hosting near $0?',
      options: [
        'Dedicated 24/7 bare-metal GPU cluster',
        'Serverless edge functions + scale-to-zero Firestore/Cloud Run with usage metering',
        'Multi-region enterprise Kubernetes cluster on day one'
      ],
      correct: 1
    },
    {
      q: '3. Why does JINCX embed Schema.org JSON-LD & cryptographic PGP fingerprints into the Developer Passport?',
      options: [
        'Machine-readable identity verification and rich search engine discovery',
        'To slow down browser rendering',
        'Only for decorative terminal styling'
      ],
      correct: 0
    }
  ];

  const handleCompleteTechQuiz = () => {
    if (quizSubmitted) return;
    playPassportSound('win');
    setQuizSubmitted(true);
    try {
      localStorage.setItem('jincx_passport_iq_cleared', 'true');
      confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
    } catch {
      // Ignore
    }

    const currentBadges = profileData.badges || [];
    const updatedBadges = currentBadges.includes('SECURITY_SENTINEL')
      ? currentBadges
      : [...currentBadges, 'SECURITY_SENTINEL'];
    const nextXp = (profileData.xp || 450) + 150;
    const nextPoints = (profileData.points !== undefined ? profileData.points : 1750) + 100;

    setProfileData(prev => ({
      ...prev,
      xp: nextXp,
      points: nextPoints,
      badges: updatedBadges
    }));

    if (user) {
      const profileRef = doc(db, 'user_profiles', user.sub);
      setDoc(profileRef, {
        xp: nextXp,
        points: nextPoints,
        badges: updatedBadges,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }
  };

  const handleLaunchPricingFromPassport = (contextLabel?: string) => {
    try {
      localStorage.setItem(
        'jincx_selected_project_brief',
        JSON.stringify({
          source: contextLabel || 'Developer Passport VIP Deck',
          visitorName: vipVisitorName,
          visitorOrg: vipVisitorOrg,
          visitorRole: vipVisitorRole,
          voucherCode: Object.keys(collectedStamps).length >= 6 ? 'JINCX-VIP-STAMP-50' : 'JINCX-PASSPORT-VIP',
          timestamp: new Date().toISOString()
        })
      );
    } catch {
      // Ignore
    }
    if (navContext?.setActivePage) {
      navContext.setActivePage('pricing');
    }
    window.location.hash = '#/pricing';
  };

  const handleEndorseSkill = (skill: string) => {
    playPassportSound('endorse');
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    } catch {
      // Ignore
    }
    const currentCount = (profileData.skillEndorsements?.[skill] || 15) + 1;
    const updatedEndorsements = {
      ...(profileData.skillEndorsements || {}),
      [skill]: currentCount
    };
    setProfileData(prev => ({ ...prev, skillEndorsements: updatedEndorsements }));
    if (user) {
      const profileRef = doc(db, 'user_profiles', user.sub);
      setDoc(profileRef, { skillEndorsements: updatedEndorsements }, { merge: true });
      awardGamificationXp(user.sub, 'UPVOTE', `Skill #${skill} endorsed! (+25 XP)`);
    }
  };

  const handleCopyTippingLink = () => {
    const handle = user?.name?.replace(/\s+/g, '').toLowerCase() || 'developer';
    const tipUrl = `https://jincx.io/tip/@${handle}`;
    navigator.clipboard?.writeText(tipUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyPgp = () => {
    const key = profileData.pgpPublicKey || DEFAULT_PROFILE.pgpPublicKey || '';
    navigator.clipboard?.writeText(key);
    setCopiedPgp(true);
    setTimeout(() => setCopiedPgp(false), 2500);
  };

  const handleExportPassportJson = () => {
    const passportSummary = {
      "@context": [
        "https://www.w3.org/ns/did/v1",
        "https://jincx.io/schemas/developer-passport-v3.jsonld"
      ],
      id: `did:jincx:${user?.sub || 'guest_passport'}`,
      passport_number: passportId,
      developer: {
        name: user?.name || 'JINCX Developer',
        email: user?.email || 'dev@jincx.io',
        role: profileData.title || levelInfo.levelTitle,
        organization: profileData.organization || 'JINCX Engineering',
        clearance_level: clearanceLevel,
        specialization_track: currentTrack,
        rank: levelInfo.levelTitle,
        level: levelInfo.level,
        experience_xp: xp,
        store_points: points,
        wallet_usd_balance: cashBalance,
        active_streak_days: profileData.streak || 5,
        hourly_rate: profileData.hourlyRate || '$95/hr',
        work_availability: profileData.workAvailability || 'open_contract'
      },
      verified_skills: (profileData.skills || []).map(skill => ({
        skill,
        endorsements: profileData.skillEndorsements?.[skill] || 15
      })),
      certifications: profileData.certifications || DEFAULT_CERTIFICATIONS,
      featured_projects: profileData.featuredProjects || DEFAULT_FEATURED_PROJECTS,
      badges: profileData.badges,
      cryptographic_security: {
        pgp_fingerprint: profileData.pgpPublicKey || DEFAULT_PROFILE.pgpPublicKey,
        signature_algorithm: "SHA256withRSA",
        issuer: "JINCX Sovereign Passport Authority",
        issued_date: "2026-01-01T00:00:00Z",
        expiration: "IMMUTABLE"
      },
      exported_at: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(passportSummary, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `jincx_developer_passport_${user?.name?.replace(/\s+/g, '_') || 'dev'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Level & XP calculations
  const xp = profileData.xp || 450;
  const currentTrack: SpecializationTrack = profileData.specializationTrack || 'hybrid';
  const levelInfo = calculateLevel(xp, currentTrack);
  const points = profileData.points !== undefined ? profileData.points : 1750;
  const cashBalance = wallet?.cashBalance || 0;
  const pendingPayout = wallet?.pendingPayout || 0;

  // Frame Styles
  const frameMap: Record<string, string> = {
    matrix: 'ring-4 ring-emerald-500 shadow-emerald-500/30',
    quantum: 'ring-4 ring-cyan-500 shadow-cyan-500/30',
    singularity: 'ring-4 ring-purple-600 shadow-purple-600/30',
    neon: 'ring-4 ring-pink-500 shadow-pink-500/30',
    gold: 'ring-4 ring-amber-400 shadow-amber-400/30',
    crimson: 'ring-4 ring-rose-500 shadow-rose-500/30'
  };
  const selectedFrameClass = frameMap[profileData.avatarFrame || 'quantum'] || frameMap.quantum;

  // Machine Readable Zone (MRZ) formatting for authentic passport book bottom strip
  const holderFullName = (user?.name || 'ANTHONY PATE II').toUpperCase();
  const nameParts = holderFullName.split(' ');
  const surname = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];
  const givenNames = nameParts.slice(0, -1).join('<') || 'DEVELOPER';
  const mrzLine1 = `P<JNCX${surname}<<${givenNames}<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
  const mrzLine2 = `${passportId.replace(/[^A-Z0-9]/g, '')}<8JNCX9601014M3012316LVL0${levelInfo.level}<<<<<<08`.slice(0, 44);

  return (
    <div className="min-h-full bg-slate-100 dark:bg-slate-950 p-3 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* Save Success Alert Banner */}
        {saveSuccessMessage && (
          <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-800 dark:text-emerald-300 text-xs font-mono flex items-center justify-between shadow-lg animate-in fade-in duration-200">
            <span className="flex items-center gap-2">
              <CheckIcon className="w-4 h-4 text-emerald-500" />
              Passport book entry updated and synchronized across your Store &amp; Rewards ledger.
            </span>
            <button onClick={() => setSaveSuccessMessage(false)} className="font-bold">✕</button>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PASSPORT DESK HEADER & QUICK TELEMETRY STAMPS                        */}
        {/* ==================================================================== */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-md space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 via-indigo-500/20 to-cyan-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shadow-inner shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    Sovereign Developer e-Passport Booklet
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>No. {passportId}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{clearanceLevel}</span>
                </div>
                <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {user?.name || 'Anthony Pate II'} — Official Passport Book
                </h1>
              </div>
            </div>

            {/* Book Controls & Profile Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  playPassportSound('page_turn');
                  setIsBookCoverClosed(!isBookCoverClosed);
                }}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  isBookCoverClosed
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isBookCoverClosed ? 'Open Passport Book' : 'Inspect Front Cover'}</span>
              </button>

              <button
                onClick={() => setShowHoloCardOverlay(!showHoloCardOverlay)}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  showHoloCardOverlay
                    ? 'bg-cyan-600 text-white border-cyan-500 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-cyan-400'
                }`}
              >
                <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                <span>{showHoloCardOverlay ? 'Hide 3D Holo ID Card' : 'Pop Out 3D Holo Card'}</span>
              </button>

              {user ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Amend Passport</span>
                  </button>
                  <button
                    onClick={() => setIsQrModalOpen(true)}
                    className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
                    title="Show Mobile QR Passport"
                  >
                    <QrCode className="w-3.5 h-3.5 text-cyan-500" />
                    <span className="hidden sm:inline">QR Pass</span>
                  </button>
                  <button
                    onClick={handleExportPassportJson}
                    className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
                    title="Export Passport JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Export DID</span>
                  </button>
                  <button
                    onClick={signOut}
                    className="px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-600 hover:text-white font-bold text-xs rounded-xl transition-all"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={signInWithGoogle}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow-sm transition-all flex items-center gap-2"
                >
                  <GoogleLogo className="w-4 h-4" />
                  <span>Google Sign-In</span>
                </button>
              )}
            </div>
          </div>

          {/* 4-Metric Passport Customs & Treasury Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Clearance Rank</span>
                <span className="text-sm sm:text-base font-black font-mono text-slate-900 dark:text-white">
                  LVL {levelInfo.level} · {xp} XP
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-600 dark:text-cyan-400">
                {Object.keys(collectedStamps).length}/6 Visas
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 uppercase block">Store Treasury</span>
                <span className="text-sm sm:text-base font-black font-mono text-amber-700 dark:text-amber-300">
                  {points.toLocaleString()} PTS
                </span>
              </div>
              <button
                onClick={() => {
                  setCryptoModalTab('buy');
                  setIsCryptoModalOpen(true);
                }}
                className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                + Mint Cards
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 uppercase block">Diplomatic Wallet</span>
                <span className="text-sm sm:text-base font-black font-mono text-emerald-700 dark:text-emerald-300">
                  ${cashBalance.toFixed(2)} USD
                </span>
              </div>
              <button
                onClick={() => setIsDepositOpen(true)}
                className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                + Deposit
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-900/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-indigo-700 dark:text-indigo-400 uppercase block">Customs &amp; Orders</span>
                <span className="text-sm sm:text-base font-black font-mono text-indigo-700 dark:text-indigo-300">
                  {storeOrders.length} Shipments
                </span>
              </div>
              <button
                onClick={() => handleTurnToSpread('spread_store_customs')}
                className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open Page 10 →
              </button>
            </div>
          </div>

          {/* Optional Pop-Out 3D Holographic Card Drawer */}
          {showHoloCardOverlay && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 animate-in fade-in duration-200">
              <div className="max-w-lg mx-auto">
                <DeveloperPassportCard
                  user={user}
                  xp={xp}
                  points={points}
                  currentTrack={currentTrack}
                  clearanceLevel={clearanceLevel}
                  title={profileData.title}
                  organization={profileData.organization}
                  skills={profileData.skills}
                  badgesCount={profileData.badges?.length || 0}
                  streak={profileData.streak || 5}
                  hourlyRate={profileData.hourlyRate || '$95/hr'}
                  workAvailability={profileData.workAvailability || 'open_contract'}
                  pgpPublicKey={profileData.pgpPublicKey}
                  avatarFrame={profileData.avatarFrame}
                  onOpenEdit={() => setIsEditing(true)}
                  onExportJson={handleExportPassportJson}
                  onOpenQrModal={() => setIsQrModalOpen(true)}
                  onTrackChange={handleTrackChange}
                />
              </div>
            </div>
          )}
        </div>

        {/* ==================================================================== */}
        {/* PASSPORT BOOK SPREAD INDEX TABS (TOP BOOKMARK RIBBON)                */}
        {/* ==================================================================== */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none pb-1">
          <div className="flex items-center gap-1.5">
            {BOOK_SPREADS.map((spread) => {
              const isActive = !isBookCoverClosed && activeSpread === spread.id;
              return (
                <button
                  key={spread.id}
                  onClick={() => handleTurnToSpread(spread.id)}
                  className={`px-3.5 py-2.5 rounded-t-2xl rounded-b-lg font-mono text-xs transition-all flex items-center gap-2 shrink-0 border ${
                    isActive
                      ? 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/50 font-black shadow-sm -translate-y-0.5'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{spread.icon}</span>
                  <span>{spread.shortTab}</span>
                  {spread.badge && (
                    <span className="text-[10px] opacity-75">
                      · {spread.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Prev / Next Page Turners */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0 font-mono text-xs">
            <button
              onClick={handlePrevSpread}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400 flex items-center gap-1 font-bold"
              title="Turn to Previous Spread"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev Page</span>
            </button>
            <button
              onClick={handleNextSpread}
              disabled={!isBookCoverClosed && currentSpreadIndex >= BOOK_SPREADS.length - 1}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400 disabled:opacity-40 flex items-center gap-1 font-bold"
              title="Turn to Next Spread"
            >
              <span>Next Page</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* THE PHYSICAL PASSPORT BOOK (CLOSED COVER OR 2-PAGE OPEN SPREAD)      */}
        {/* ==================================================================== */}
        {isBookCoverClosed ? (
          /* CLOSED EMBOSSED NAVY & GOLD-FOIL PASSPORT COVER */
          <div className="max-w-lg mx-auto my-4 animate-in zoom-in-95 duration-300">
            <div
              onClick={() => handleTurnToSpread('spread_identity_visas')}
              className="cursor-pointer group relative rounded-[28px] p-7 sm:p-10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border-4 border-amber-500/40 shadow-[0_25px_70px_rgba(0,0,0,0.65)] text-center space-y-7 overflow-hidden transition-transform hover:scale-[1.01]"
            >
              {/* Stitched Leather Border Inside */}
              <div className="absolute inset-3 rounded-[20px] border-2 border-dashed border-amber-400/30 pointer-events-none" />
              {/* Spine Crease on Left */}
              <div className="absolute top-0 bottom-0 left-6 w-1 bg-gradient-to-b from-amber-500/20 via-black/60 to-amber-500/20 pointer-events-none" />

              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-mono font-bold uppercase tracking-[0.35em] text-amber-300/90">
                  AUTONOMOUS DEVELOPER REPUBLIC
                </p>
                <h2 className="text-2xl sm:text-3xl font-black font-mono tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200">
                  PASSPORT
                </h2>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-amber-400/70">
                  JINCX.IO SOVEREIGN CLOUD AUTHORITY
                </p>
              </div>

              {/* Embossed Gold Crest Emblem */}
              <div className="w-28 h-28 mx-auto rounded-full border-2 border-amber-400/60 bg-amber-500/10 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.2)] relative">
                <Globe className="w-14 h-14 text-amber-300 stroke-[1.5]" />
                <span className="text-[8px] font-mono font-black tracking-widest text-amber-200 mt-1">
                  LVL {levelInfo.level} · {levelInfo.levelCode}
                </span>
              </div>

              {/* Holder Foil Stamp */}
              <div className="space-y-1 font-mono">
                <p className="text-xs text-amber-200/80 uppercase tracking-widest">
                  HOLDER: <strong className="text-white">{user?.name || 'ANTHONY PATE II'}</strong>
                </p>
                <p className="text-[11px] text-amber-400/90">
                  PASSPORT NO: {passportId}
                </p>
              </div>

              {/* Biometric e-Passport Symbol */}
              <div className="pt-2 flex flex-col items-center gap-3">
                <div className="w-12 h-7 rounded-md border-2 border-amber-400/70 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full border-2 border-amber-400/80" />
                </div>
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider shadow-lg group-hover:bg-amber-300 transition-colors">
                  <span>Open Passport Book</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================== */
          /* OPEN TWO-PAGE PASSPORT BOOK SPREAD CONTAINER                       */
          /* ================================================================== */
          <div
            className={`relative rounded-[28px] p-2.5 sm:p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border-2 border-amber-500/40 shadow-[0_24px_60px_rgba(15,23,42,0.35)] transition-all duration-200 ${
              isPageFlipping ? 'scale-[0.99] opacity-90' : 'scale-100 opacity-100'
            }`}
          >
            {/* Outer Leather Stitched Thread Trim */}
            <div className="absolute inset-2 rounded-[22px] border border-dashed border-amber-400/25 pointer-events-none" />

            {/* Book Inner Two-Page Grid */}
            <div className="relative grid grid-cols-1 lg:grid-cols-12 rounded-[20px] overflow-hidden bg-[#fcfaf2] dark:bg-slate-900 border border-amber-500/30 shadow-inner">

              {/* Center Spine Shadow & Stitched Binding Thread (Desktop) */}
              <div className="hidden lg:flex flex-col items-center justify-between absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 z-20 pointer-events-none bg-gradient-to-r from-black/15 via-black/35 to-black/15 dark:from-black/40 dark:via-black/75 dark:to-black/40">
                <div className="w-px h-full border-l-2 border-dashed border-amber-500/40" />
              </div>

              {/* ============================================================== */}
              {/* SPREAD 1: BIOMETRIC IDENTITY (LEFT) + VISA STAMPS (RIGHT)      */}
              {/* ============================================================== */}
              {activeSpread === 'spread_identity_visas' && (
                <>
                  {/* LEFT PAGE (PAGE 02): OFFICIAL BIOMETRIC IDENTITY DATA PAGE */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800 relative">
                    <div className="space-y-4">
                      {/* Page Top Official Header */}
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 block">
                            SOVEREIGN DEVELOPER PASSPORT · JINCX.IO
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      {/* Biometric Photo + Official ICAO Passport Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                        {/* Passport Portrait Photo with Holographic Seal */}
                        <div className="sm:col-span-4 flex flex-col items-center space-y-2">
                          <div className={`relative w-28 h-36 sm:w-full sm:h-40 rounded-2xl overflow-hidden border-2 border-slate-800 dark:border-slate-600 shadow-lg bg-slate-800 ${selectedFrameClass}`}>
                            <img
                              src={user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&h=300&fit=crop'}
                              alt={user?.name || 'Developer'}
                              className="w-full h-full object-cover"
                            />
                            {/* Official Passport Corner Stamp Overlay */}
                            <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-full border-2 border-cyan-400/70 bg-slate-950/80 flex items-center justify-center text-[8px] font-mono font-black text-cyan-300 -rotate-12">
                              JINCX
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                             Frame: {profileData.avatarFrame || 'quantum'}
                          </span>
                        </div>

                        {/* Official Passport Bio-Data Fields */}
                        <div className="sm:col-span-8 grid grid-cols-2 gap-x-4 gap-y-2.5 font-mono text-xs bg-white/70 dark:bg-slate-950/50 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase block">Type / Code</span>
                            <span className="font-black text-slate-900 dark:text-white">P · JNCX-DEV</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase block">Passport No.</span>
                            <span className="font-black text-amber-600 dark:text-amber-400">{passportId}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-[9px] text-slate-400 uppercase block">Full Name of Holder</span>
                            <span className="font-black text-sm text-slate-900 dark:text-white uppercase">
                              {user?.name || 'Anthony Pate II'}
                            </span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-[9px] text-slate-400 uppercase block">Official Title &amp; Authority</span>
                            <span className="font-bold text-indigo-600 dark:text-cyan-400">
                              {profileData.title || levelInfo.levelTitle} · {profileData.organization || 'JINCX Lab'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase block">Clearance Rank</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              LVL {levelInfo.level} ({levelInfo.levelTitle})
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase block">Contract Rate</span>
                            <span className="font-bold text-amber-600 dark:text-amber-400">
                              {profileData.hourlyRate || '$95/hr'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Holder Status Transmission */}
                      {profileData.statusMotto && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 font-mono text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2">
                          <ZapIcon className="w-4 h-4 text-amber-500 shrink-0" />
                          <span className="italic truncate">"{profileData.statusMotto}"</span>
                        </div>
                      )}

                      {/* Active Specialization Track Endorsement Selector */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-slate-600 dark:text-slate-300 uppercase text-[10px] flex items-center gap-1.5">
                            <CpuChipIcon className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Passport Specialization Endorsement</span>
                          </span>
                          <span className="text-[10px] text-slate-400">Click to switch track</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
                          {[
                            { id: 'it_support' as SpecializationTrack, name: 'IT Support', icon: '🎧' },
                            { id: 'web_programming' as SpecializationTrack, name: 'Web Dev', icon: '💻' },
                            { id: 'cyber_security' as SpecializationTrack, name: 'Cyber Sec', icon: '🛡️' },
                            { id: 'hybrid' as SpecializationTrack, name: 'Tri-Stack', icon: '🌌' }
                          ].map(t => (
                            <button
                              key={t.id}
                              onClick={() => handleTrackChange(t.id)}
                              className={`p-2 rounded-xl border text-left transition-all ${
                                currentTrack === t.id
                                  ? 'bg-indigo-600 text-white border-indigo-600 font-black shadow-sm'
                                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                              }`}
                            >
                              <div className="text-[11px] font-bold flex items-center gap-1">
                                <span>{t.icon}</span>
                                <span className="truncate">{t.name}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Diplomatic Contract & Micro-Bounty Dispatch ("Hire or Collaborate") */}
                      <div className="p-4 rounded-2xl bg-slate-900 text-white border border-indigo-500/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            Diplomatic Work Visa · Open for Sprints
                          </span>
                          <span className="font-mono text-xs font-black text-amber-400">
                            {profileData.hourlyRate || '$95/hr'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Commission this passport holder for a custom web app, cloud architecture, or security audit. Kick off a self-funding MVP for <strong className="text-emerald-300">$300 down</strong>.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                          <button
                            onClick={() => handleLaunchPricingFromPassport('Passport Book Page 02 ($300 Kickoff)')}
                            className="sm:col-span-1 py-2 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-all"
                          >
                            <span>$300 MVP</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setIsBountiesOpen(true)}
                            className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Briefcase className="w-3.5 h-3.5 text-amber-300" />
                            <span>Assign Bounty</span>
                          </button>
                          <button
                            onClick={() => setIsPeerTipOpen(true)}
                            className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
                          >
                            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Peer Tip</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Authentic Bottom ICAO Machine Readable Zone (MRZ) */}
                    <div className="pt-3 border-t-2 border-dashed border-slate-300 dark:border-slate-800 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] text-slate-600 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-950/80 p-2.5 rounded-xl overflow-x-auto select-all">
                      <div className="truncate">{mrzLine1}</div>
                      <div className="truncate">{mrzLine2}</div>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 03): OFFICIAL VISA STAMP COLLECTOR */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5 relative">
                    <div className="space-y-4">
                      {/* Page Top Official Header */}
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400 block">
                            EXPLORE-TO-EARN · +50 XP &amp; +25 PTS PER STAMP
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Stamp your passport book across all 6 JINCX OS sectors. Collecting all 6 official entry seals unlocks your <strong className="text-emerald-600 dark:text-emerald-400">$50 Project Bonus Credit Voucher</strong>.
                      </p>

                      {/* 6 Visa Stamp Slots Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {PASSPORT_DESTINATIONS.map(dest => {
                          const stampedDate = collectedStamps[dest.id];
                          const isJustStamped = justStampedId === dest.id;
                          return (
                            <div
                              key={dest.id}
                              className={`p-3.5 rounded-2xl border-2 transition-all relative overflow-hidden flex flex-col justify-between gap-2.5 ${
                                stampedDate
                                  ? 'bg-white/90 dark:bg-slate-800/50 border-indigo-500/40'
                                  : 'bg-white/50 dark:bg-slate-950/40 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-400'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg">
                                    {dest.icon}
                                  </div>
                                  <div>
                                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                                      {dest.region} · {dest.code}
                                    </span>
                                    <h4 className="text-xs font-black text-slate-900 dark:text-white">
                                      {dest.title}
                                    </h4>
                                  </div>
                                </div>

                                {/* Physical Ink Stamp Seal */}
                                {stampedDate ? (
                                  <div
                                    className={`px-2 py-0.5 rounded-md border-2 font-mono text-[9px] font-black uppercase tracking-tighter -rotate-6 shadow-xs transition-transform ${dest.stampColor} ${
                                      isJustStamped ? 'scale-125' : 'scale-100'
                                    }`}
                                  >
                                    <div>✓ STAMPED</div>
                                    <div className="text-[8px] opacity-80">{stampedDate}</div>
                                  </div>
                                ) : (
                                  <span className="text-[9px] font-mono font-bold text-slate-400">
                                    OPEN SLOT
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                                {dest.desc}
                              </p>

                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800/80 font-mono text-[10px]">
                                {!stampedDate ? (
                                  <button
                                    onClick={() => handleStampPassport(dest.id, dest.title)}
                                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider transition-all active:scale-95"
                                  >
                                    🛂 Stamp Visa (+50 XP)
                                  </button>
                                ) : (
                                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Entry Verified
                                  </span>
                                )}

                                <button
                                  onClick={() => {
                                    if (dest.route === 'pricing') {
                                      handleLaunchPricingFromPassport(`Passport Visa Stamp: ${dest.title}`);
                                    } else if (navContext?.setActivePage) {
                                      navContext.setActivePage(dest.route as any);
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1"
                                >
                                  <span>Visit</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* All 6 Stamps VIP Completion Voucher Footer */}
                    <div className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                      Object.keys(collectedStamps).length >= 6
                        ? 'bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-emerald-500/50 text-white shadow-md'
                        : 'bg-slate-100/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      <div>
                        <span className="text-[10px] font-mono font-black uppercase block">
                          🎁 FULL PASSPORT STAMP REWARD ({Object.keys(collectedStamps).length}/6 VISAS)
                        </span>
                        <span className="text-xs font-bold">
                          {Object.keys(collectedStamps).length >= 6
                            ? 'Unlocked: $50 Bonus Architecture Credit (JINCX-VIP-STAMP-50)'
                            : `Stamp ${6 - Object.keys(collectedStamps).length} more visa(s) to unlock $50 Project Credit`}
                        </span>
                      </div>

                      {Object.keys(collectedStamps).length >= 6 ? (
                        <div className="flex items-center gap-2 font-mono text-xs shrink-0">
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText('JINCX-VIP-STAMP-50');
                              setCopiedVoucher(true);
                              setTimeout(() => setCopiedVoucher(false), 2500);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-black/40 border border-emerald-400/40 text-emerald-300 font-bold flex items-center gap-1"
                          >
                            <span>{copiedVoucher ? 'Copied!' : 'Copy Code'}</span>
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleLaunchPricingFromPassport('All 6 Visa Stamps VIP Reward ($50 Bonus)')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black uppercase"
                          >
                            Redeem
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            PASSPORT_DESTINATIONS.forEach(d => {
                              if (!collectedStamps[d.id]) {
                                handleStampPassport(d.id, d.title);
                              }
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-mono text-xs font-black hover:bg-indigo-500 transition-all shrink-0"
                        >
                          ⚡ Stamp All (+{(6 - Object.keys(collectedStamps).length) * 50} XP)
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================== */}
              {/* SPREAD 2: CYBER LOOT VAULT (LEFT) + SKILL & IQ ARENA (RIGHT)   */}
              {/* ============================================================== */}
              {activeSpread === 'spread_vault_arena' && (
                <>
                  {/* LEFT PAGE (PAGE 04): DAILY CYBER LOOT VAULT SPINNER */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-600 dark:text-purple-400 block">
                            QUANTUM REWARDS DISPENSER · {spinsRemaining} SPINS LEFT
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Spin the Passport Vault wheel to win Store Points, XP Rank Boosters, Rare Holographic Avatar Frames, or a Priority $300 Project Kickoff Pass.
                      </p>

                      {/* Wheel Centerpiece */}
                      <div className="flex flex-col items-center justify-center p-5 rounded-3xl bg-slate-950 border border-indigo-500/30 relative overflow-hidden">
                        <div
                          className="w-36 h-36 rounded-full border-4 border-cyan-400/60 shadow-[0_0_30px_rgba(34,211,238,0.25)] flex items-center justify-center relative bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950"
                          style={{
                            transform: `rotate(${vaultRotation}deg)`,
                            transition: isSpinningVault ? 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)' : 'none'
                          }}
                        >
                          {VAULT_LOOT_TABLE.map((item, idx) => {
                            const angle = idx * 60;
                            return (
                              <div
                                key={item.id}
                                className="absolute text-base"
                                style={{
                                  transform: `rotate(${angle}deg) translateY(-48px)`
                                }}
                              >
                                {item.icon}
                              </div>
                            );
                          })}
                          <div className="w-14 h-14 rounded-full bg-slate-900 border-2 border-indigo-400 flex items-center justify-center text-xl">
                            🎰
                          </div>
                        </div>

                        <button
                          onClick={handleSpinCyberVault}
                          disabled={isSpinningVault || spinsRemaining <= 0}
                          className="mt-4 w-full max-w-xs py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-40 text-white font-mono text-xs font-black uppercase tracking-wider shadow-md transition-all active:scale-95"
                        >
                          {isSpinningVault
                            ? '⚡ Decrypting Vault...'
                            : spinsRemaining > 0
                            ? `Spin Cyber Vault (${spinsRemaining} Left)`
                            : 'Daily Spins Complete'}
                        </button>

                        {spinsRemaining === 0 && (
                          <button
                            onClick={() => setSpinsRemaining(2)}
                            className="mt-2 text-[10px] font-mono text-cyan-400 hover:underline"
                          >
                            + Recharge 2 Bonus Sandbox Spins
                          </button>
                        )}
                      </div>

                      {lastWonReward && (
                        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center gap-3">
                          <span className="text-2xl">{lastWonReward.icon}</span>
                          <div>
                            <span className="text-[10px] font-mono font-black uppercase text-emerald-600 dark:text-emerald-400 block">
                              ✓ CREDITED TO PASSPORT LEDGER
                            </span>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">
                              {lastWonReward.label} — {lastWonReward.detail}
                            </h4>
                          </div>
                        </div>
                      )}

                      {/* Loot Table Grid */}
                      <div className="grid grid-cols-2 gap-2">
                        {VAULT_LOOT_TABLE.map(item => (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 flex items-center gap-2"
                          >
                            <span className="text-lg">{item.icon}</span>
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                                {item.label}
                              </div>
                              <div className="text-[9px] text-slate-500 font-mono truncate">
                                {item.detail}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>AUTHORITY: QUANTUM TREASURY</span>
                      <span>100% GUARANTEED DROP</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 05): SKILL ENDORSEMENTS & TECH IQ QUIZ */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400 block">
                            PEER VERIFICATION &amp; CAPABILITY STAMPS
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      {/* Skill Endorsement Stamps */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-slate-700 dark:text-slate-300">Click any skill to endorse (+25 XP)</span>
                          <span className="text-[10px] text-indigo-500 font-bold">Live Peer Count</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {(profileData.skills || []).slice(0, 8).map(skill => {
                            const count = profileData.skillEndorsements?.[skill] || 15;
                            const pct = Math.min(100, Math.round((count / 45) * 100));
                            return (
                              <button
                                key={skill}
                                onClick={() => handleEndorseSkill(skill)}
                                className="p-2.5 rounded-xl bg-white dark:bg-slate-800/60 hover:border-indigo-500 border border-slate-200 dark:border-slate-700/80 text-left space-y-1.5 transition-all active:scale-95 group"
                              >
                                <div className="flex items-center justify-between font-mono text-[11px]">
                                  <span className="font-black text-slate-900 dark:text-white truncate">
                                    #{skill}
                                  </span>
                                  <span className="text-indigo-600 dark:text-cyan-400 font-bold text-[10px]">
                                    👍 {count}
                                  </span>
                                </div>
                                <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 30-Second Engineering IQ Mini-Quiz */}
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-mono font-black uppercase text-slate-900 dark:text-white">
                            30-Second Architecture IQ Exam (+150 XP &amp; +100 PTS)
                          </h4>
                          {quizSubmitted && (
                            <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              ✓ PASSED
                            </span>
                          )}
                        </div>

                        <div className="space-y-2.5 max-h-[270px] overflow-y-auto pr-1">
                          {TECH_IQ_QUESTIONS.map((item, qIdx) => (
                            <div key={qIdx} className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-900 dark:text-white">
                                {item.q}
                              </div>
                              <div className="grid grid-cols-1 gap-1">
                                {item.options.map((opt, oIdx) => {
                                  const isSelected = quizAnswers[qIdx] === oIdx;
                                  const isCorrect = item.correct === oIdx;
                                  return (
                                    <button
                                      key={oIdx}
                                      onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                                      className={`p-2 rounded-lg border text-left text-[10px] font-mono transition-all flex items-center justify-between ${
                                        quizSubmitted
                                          ? isCorrect
                                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                                            : isSelected
                                            ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                                          : isSelected
                                          ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                                      }`}
                                    >
                                      <span>{opt}</span>
                                      {quizSubmitted && isCorrect && (
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>

                        {!quizSubmitted && (
                          <button
                            onClick={handleCompleteTechQuiz}
                            disabled={Object.keys(quizAnswers).length < 3}
                            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-mono text-xs font-black uppercase tracking-wider shadow-sm transition-all"
                          >
                            {Object.keys(quizAnswers).length < 3
                              ? `Select All 3 Answers (${Object.keys(quizAnswers).length}/3)`
                              : 'Verify Answers & Claim +150 XP + 100 PTS'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>EXAM CODE: JNCX-IQ-2026</span>
                      <span>BADGE: SECURITY_SENTINEL</span>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================== */}
              {/* SPREAD 3: CLIENT VIP PASS (LEFT) + FULL DOSSIER (RIGHT)        */}
              {/* ============================================================== */}
              {activeSpread === 'spread_vip_dossier' && (
                <>
                  {/* LEFT PAGE (PAGE 06): VISITOR / CLIENT VIP PASS FORGE */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 block">
                            DIPLOMATIC GUEST &amp; CLIENT CREDENTIAL FORGE
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Visiting as a founder, client, or recruiter? Mint your custom Diplomatic VIP Pass below to unlock priority onboarding on a $300 Starter Project.
                      </p>

                      {/* Customizer Controls */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                            Your Name / Handle
                          </label>
                          <input
                            type="text"
                            value={vipVisitorName}
                            onChange={e => setVipVisitorName(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                            Company / Organization
                          </label>
                          <input
                            type="text"
                            value={vipVisitorOrg}
                            onChange={e => setVipVisitorOrg(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[11px]">
                        {(['Startup Founder', 'Enterprise Buyer', 'Tech Recruiter', 'Fellow Engineer'] as const).map(role => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setVipVisitorRole(role)}
                            className={`p-2 rounded-xl border font-bold text-center transition-all ${
                              vipVisitorRole === role
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {role}
                          </button>
                        ))}
                      </div>

                      {/* Live VIP Client Pass Preview Card */}
                      <div className={`p-5 rounded-3xl border-2 shadow-xl text-white font-mono space-y-3.5 relative overflow-hidden ${
                        vipVisitorTheme === 'gold'
                          ? 'bg-gradient-to-br from-amber-950 via-slate-900 to-yellow-950 border-amber-400/60'
                          : vipVisitorTheme === 'matrix'
                          ? 'bg-gradient-to-br from-emerald-950 via-slate-950 to-teal-950 border-emerald-400/60'
                          : vipVisitorTheme === 'neon'
                          ? 'bg-gradient-to-br from-pink-950 via-purple-950 to-slate-950 border-pink-400/60'
                          : 'bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border-cyan-400/60'
                      }`}>
                        <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                          <div>
                            <span className="text-[9px] uppercase tracking-widest text-cyan-300 font-black block">
                              JINCX.IO DIPLOMATIC VIP CLIENT PASS
                            </span>
                            <span className="text-[10px] text-slate-300">
                              PASS-ID: VIP-{vipVisitorName.replace(/\s+/g, '').slice(0, 6).toUpperCase() || 'GUEST'}-2026
                            </span>
                          </div>
                          <div className="flex gap-1">
                            {(['quantum', 'gold', 'matrix', 'neon'] as const).map(t => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setVipVisitorTheme(t)}
                                className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                                  vipVisitorTheme === t ? 'bg-white text-slate-950' : 'bg-white/10 text-white/70'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-lg font-black text-white">
                            {vipVisitorName || 'Valued Partner'}
                          </div>
                          <div className="text-xs text-cyan-300 font-bold">
                            {vipVisitorRole} · {vipVisitorOrg || 'Independent'}
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <button
                            onClick={() => handleLaunchPricingFromPassport(`VIP Client Pass (${vipVisitorName} - ${vipVisitorOrg})`)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-white text-slate-950 hover:bg-cyan-300 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                          >
                            <span>Use VIP Pass on $300 Project</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(
                                `JINCX VIP PASS • ${vipVisitorName} (${vipVisitorRole} @ ${vipVisitorOrg}) • Code: PRIORITY-SPRINT-2026`
                              );
                              setVipPassCopied(true);
                              setTimeout(() => setVipPassCopied(false), 2500);
                            }}
                            className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                          >
                            {vipPassCopied ? '✓ Copied!' : 'Copy Pass'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>VOUCHER: PRIORITY-SPRINT-2026</span>
                      <span>FAST-TRACK CLEARANCE</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 07): FULL ENGINEERING DOSSIER & REPOS */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400 block">
                            ARCHITECTURAL CREDENTIALS &amp; SYSTEMS
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      {/* Bio Statement */}
                      <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-mono font-bold uppercase text-indigo-500 block">
                          Diplomatic Statement of Craft
                        </span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {profileData.bio}
                        </p>
                      </div>

                      {/* Featured Repositories */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                          Verified Production Repositories
                        </span>
                        {(profileData.featuredProjects || DEFAULT_FEATURED_PROJECTS).map(proj => (
                          <div key={proj.id} className="p-3 rounded-2xl bg-white/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-black font-mono text-slate-900 dark:text-white">{proj.name}</h4>
                              {proj.githubUrl && (
                                <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 text-xs font-mono hover:underline flex items-center gap-1">
                                  <span>Source</span>
                                  <ExternalLinkIcon className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400">{proj.description}</p>
                            <div className="text-[10px] font-mono text-indigo-600 dark:text-cyan-400">
                              {proj.tech.join(' · ')}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Certifications */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                          Official Accredited Certifications
                        </span>
                        <div className="grid grid-cols-1 gap-2">
                          {(profileData.certifications || DEFAULT_CERTIFICATIONS).map(cert => (
                            <div key={cert.id} className="p-2.5 bg-white/80 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <span>{cert.icon}</span>
                                <div className="truncate">
                                  <span className="font-bold text-slate-900 dark:text-white block truncate">{cert.name}</span>
                                  <span className="text-[10px] text-slate-500">{cert.issuer} · {cert.issueDate}</span>
                                </div>
                              </div>
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>GITHUB: {profileData.github || 'github.com'}</span>
                      <span>PORTFOLIO: {profileData.website || 'jincx.io'}</span>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================== */}
              {/* SPREAD 4: DIPLOMATIC BADGES (LEFT) + RANK LADDER (RIGHT)       */}
              {/* ============================================================== */}
              {activeSpread === 'spread_honors_ranks' && (
                <>
                  {/* LEFT PAGE (PAGE 08): EARNED BADGES & ACCOLADES */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 block">
                            {(profileData.badges || []).length} OF {ALL_BADGES.length} MEDALS STAMPED
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono max-h-[460px] overflow-y-auto pr-1">
                        {ALL_BADGES.map(badge => {
                          const isEarned = (profileData.badges || []).includes(badge.id);
                          return (
                            <div
                              key={badge.id}
                              className={`p-3 rounded-xl border transition-all ${
                                isEarned
                                  ? 'bg-white dark:bg-slate-800/70 border-indigo-300 dark:border-indigo-700 text-slate-900 dark:text-white shadow-2xs'
                                  : 'bg-slate-100/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-50 grayscale'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="text-2xl">{badge.icon}</span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1">
                                    <h4 className="text-xs font-black truncate">{badge.name}</h4>
                                    {isEarned && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                                  </div>
                                  <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{badge.description}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>REGISTRY: HONORS &amp; MEDALS</span>
                      <span>STREAK: {profileData.streak || 5} DAYS</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 09): PROGRESSION RANK LADDER */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400 block">
                            CLEARANCE HIERARCHY · CURRENT LVL {levelInfo.level}
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      <div className="space-y-2 font-mono text-xs max-h-[460px] overflow-y-auto pr-1">
                        {LEVEL_TIERS.map(tier => {
                          const isCurrent = tier.level === levelInfo.level;
                          const isUnlocked = levelInfo.level >= tier.level;
                          return (
                            <div
                              key={tier.level}
                              className={`p-3 rounded-xl border flex items-center justify-between ${
                                isCurrent
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-bold'
                                  : isUnlocked
                                    ? 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                    : 'bg-slate-100/40 dark:bg-slate-900/20 border-slate-200/40 dark:border-slate-800/40 text-slate-400 opacity-60'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-black text-sm">LVL {tier.level}</span>
                                <div>
                                  <p className="font-bold text-xs">{tier.titles[currentTrack]}</p>
                                  <p className="text-[10px] opacity-80">{tier.minXp.toLocaleString()} XP · {tier.multiplier}x Points Yield</p>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono font-bold">
                                {isCurrent ? 'ACTIVE SEAL' : isUnlocked ? 'CLEARED' : 'LOCKED'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>TRACK: {currentTrack.toUpperCase()}</span>
                      <span>MULTIPLIER: {levelInfo.multiplier}X</span>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================== */}
              {/* SPREAD 5: POINT CARDS VAULT (LEFT) + MERCH CUSTOMS (RIGHT)     */}
              {/* ============================================================== */}
              {activeSpread === 'spread_store_customs' && (
                <>
                  {/* LEFT PAGE (PAGE 10): STORE TREASURY & POINT CARDS VAULT */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 block">
                            TREASURY BALANCE: {points.toLocaleString()} PTS (${(points * 0.01).toFixed(2)})
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-xs">
                        <button
                          onClick={() => {
                            setCryptoModalTab('buy');
                            setIsCryptoModalOpen(true);
                          }}
                          className="flex-1 py-2 px-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                        >
                          <Coins className="w-3.5 h-3.5" />
                          <span>Mint Point Cards</span>
                        </button>
                        <button
                          onClick={() => {
                            if (navContext?.setActivePage) navContext.setActivePage('store');
                          }}
                          className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>Open Merch Store</span>
                        </button>
                      </div>

                      {/* Redeem Voucher PIN Box */}
                      <form onSubmit={handleRedeemPin} className="space-y-2 p-3.5 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-slate-700 dark:text-slate-300">Redeem Point Card PIN</span>
                          <span className="text-indigo-500">Try: JINCX-DEV-WELCOME-100</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="JNCX-10P-XXXX-XXXX"
                            value={pinInput}
                            onChange={(e) => setPinInput(e.target.value.toUpperCase())}
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-xs uppercase font-bold"
                          />
                          <button
                            type="submit"
                            disabled={isRedeemingPin || !pinInput.trim()}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs font-mono uppercase rounded-xl"
                          >
                            {isRedeemingPin ? '...' : 'Redeem'}
                          </button>
                        </div>
                        {pinMessage && (
                          <div className={`p-2 rounded-lg text-[11px] font-mono flex items-center gap-1.5 ${
                            pinMessage.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}>
                            {pinMessage.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                            <span>{pinMessage.text}</span>
                          </div>
                        )}
                      </form>

                      {/* Point Cards List */}
                      <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                        {userPointCards.length === 0 ? (
                          <div className="py-6 text-center text-slate-400 font-mono text-xs">
                            No minted point cards in vault yet.
                          </div>
                        ) : (
                          userPointCards.map((card) => {
                            const isRevealed = revealedPins[card.id] || card.isRedeemed;
                            return (
                              <div key={card.id} className="p-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5 font-mono text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-black text-slate-900 dark:text-white">
                                    💵 ${card.denominationUsd} Point Card
                                  </span>
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                    {card.isRedeemed ? 'REDEEMED' : `+${card.totalPoints.toLocaleString()} PTS`}
                                  </span>
                                </div>
                                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                                  <code className="font-bold text-[11px] text-indigo-600 dark:text-indigo-400">
                                    {isRevealed ? card.pinCode : '••••-••••-••••-••••'}
                                  </code>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setRevealedPins(prev => ({ ...prev, [card.id]: !prev[card.id] }))}
                                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                    >
                                      {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    </button>
                                    {!card.isRedeemed && (
                                      <button
                                        type="button"
                                        onClick={() => handleQuickRedeemCard(card)}
                                        className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px]"
                                      >
                                        Claim
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>VAULT CARDS: {userPointCards.length}</span>
                      <span>EXCHANGE: 100 PTS = $1.00</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 11): MERCH CUSTOMS MANIFEST & SHIPPING */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-400 block">
                            AUTOMATED DTG MERCH LOGISTICS
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      {/* Orders List */}
                      <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                        {storeOrders.length === 0 ? (
                          <div className="py-6 text-center text-slate-400 font-mono text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            No customs shipments recorded yet.
                          </div>
                        ) : (
                          storeOrders.map((order) => (
                            <div key={order.orderId} className="p-3 rounded-xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-1 font-mono text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{order.orderId}</span>
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                                  {order.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                                <span className="flex items-center gap-1">
                                  <Truck className="w-3 h-3" />
                                  {order.carrier || 'USPS Ground'}: {order.trackingNumber || 'Assigned'}
                                </span>
                                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Synchronized Shipping Address */}
                      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5 font-mono text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Registered Customs Delivery Address</span>
                          </span>
                          <button
                            onClick={() => setIsShippingEditing(!isShippingEditing)}
                            className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline"
                          >
                            {isShippingEditing ? 'Cancel' : 'Edit'}
                          </button>
                        </div>

                        {!isShippingEditing ? (
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                            <p className="font-bold text-slate-900 dark:text-white">{shippingForm.fullName}</p>
                            <p>{shippingForm.address1} {shippingForm.address2 ? `· ${shippingForm.address2}` : ''}</p>
                            <p>{shippingForm.city}, {shippingForm.state} {shippingForm.zip}, {shippingForm.country}</p>
                          </div>
                        ) : (
                          <form onSubmit={handleSaveShippingAddress} className="space-y-2">
                            <input
                              type="text"
                              value={shippingForm.fullName}
                              onChange={(e) => setShippingForm(prev => ({ ...prev, fullName: e.target.value }))}
                              placeholder="Full Name"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                              required
                            />
                            <input
                              type="text"
                              value={shippingForm.address1}
                              onChange={(e) => setShippingForm(prev => ({ ...prev, address1: e.target.value }))}
                              placeholder="Street Address"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                              required
                            />
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                type="text"
                                value={shippingForm.city}
                                onChange={(e) => setShippingForm(prev => ({ ...prev, city: e.target.value }))}
                                placeholder="City"
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                                required
                              />
                              <input
                                type="text"
                                value={shippingForm.state}
                                onChange={(e) => setShippingForm(prev => ({ ...prev, state: e.target.value }))}
                                placeholder="State"
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                                required
                              />
                              <input
                                type="text"
                                value={shippingForm.zip}
                                onChange={(e) => setShippingForm(prev => ({ ...prev, zip: e.target.value }))}
                                placeholder="ZIP"
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                                required
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full py-1.5 bg-indigo-600 text-white font-bold rounded-lg"
                            >
                              Save Customs Address
                            </button>
                          </form>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>CUSTOMS SYNC: ACTIVE</span>
                      <span>CARRIER: USPS / UPS</span>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================== */}
              {/* SPREAD 6: USD LEDGER (LEFT) + W3C DID & PGP KEYRING (RIGHT)    */}
              {/* ============================================================== */}
              {activeSpread === 'spread_ledger_crypto' && (
                <>
                  {/* LEFT PAGE (PAGE 12): DIPLOMATIC USD FINANCIAL LEDGER */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pr-8 flex flex-col justify-between space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 block">
                            SOVEREIGN TREASURY &amp; BOUNTY SETTLEMENT
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.leftHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.leftPageNum}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 font-mono">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-emerald-400 uppercase block">Available USD Balance</span>
                            <span className="text-2xl font-black">${cashBalance.toFixed(2)}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setIsDepositOpen(true)}
                              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl"
                            >
                              + Add USD
                            </button>
                            <button
                              onClick={() => setIsCashOutOpen(true)}
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
                            >
                              Cash Out
                            </button>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">
                            {pendingPayout > 0 ? `In Transit: $${pendingPayout.toFixed(2)}` : 'P2P Tipping Synapse Ready'}
                          </span>
                          <button
                            onClick={handleCopyTippingLink}
                            className="text-cyan-400 hover:underline font-bold flex items-center gap-1"
                          >
                            {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedLink ? 'Copied' : 'Copy Tip Link'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Transaction Ledger */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-slate-700 dark:text-slate-300">Recorded Ledger Entries ({recentTransactions.length})</span>
                          <button
                            onClick={() => loadFinancialsAndStore(user?.sub || 'guest_dev_user')}
                            className="text-indigo-600 dark:text-cyan-400 hover:underline flex items-center gap-1 text-[11px]"
                          >
                            <RefreshCw className="w-3 h-3" /> Refresh
                          </button>
                        </div>

                        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                          {recentTransactions.length === 0 ? (
                            <div className="py-8 text-center text-slate-400 font-mono text-xs">
                              No recorded transactions yet.
                            </div>
                          ) : (
                            recentTransactions.map((tx) => (
                              <div key={tx.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono text-xs">
                                <div className="min-w-0 pr-2">
                                  <p className="font-bold text-slate-900 dark:text-white text-[11px] truncate">{tx.description}</p>
                                  <p className="text-[10px] text-slate-400">{new Date(tx.createdAt).toLocaleDateString()} · {tx.paymentMethod}</p>
                                </div>
                                <span className="font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                                  {tx.amountUsd ? `$${tx.amountUsd.toFixed(2)}` : `${tx.pointsAmount} PTS`}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>CLEARING: INSTANT LEDGER</span>
                      <span>CURRENCY: USD / PTS</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE (PAGE 13): CRYPTOGRAPHIC DID & PGP KEYRING */}
                  <div className="lg:col-span-6 p-5 sm:p-7 lg:pl-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-800/20 dark:border-slate-700 pb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400 block">
                            ZERO-TRUST CRYPTOGRAPHIC SEAL
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {currentSpreadMeta.rightHeader}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                          {currentSpreadMeta.rightPageNum}
                        </span>
                      </div>

                      <div className="space-y-2.5 font-mono text-xs">
                        <div className="p-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                          <span className="text-[9px] text-slate-400 block uppercase">W3C Decentralized Identifier (DID)</span>
                          <code className="text-[11px] font-bold text-indigo-600 dark:text-cyan-400 block truncate">
                            did:jincx:{user?.sub || '8849-DEVFOLIO'}
                          </code>
                        </div>

                        <div className="p-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                          <span className="text-[9px] text-slate-400 block uppercase">Cryptographic Signature Spec</span>
                          <code className="text-[11px] font-bold text-slate-900 dark:text-white block">
                            SHA256withRSA · 2048-Bit Sovereign Keyring
                          </code>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-950 text-slate-300 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1">
                              <Key className="w-3.5 h-3.5" /> PGP Public Key Fingerprint
                            </span>
                            <button
                              onClick={handleCopyPgp}
                              className="text-[10px] text-cyan-400 hover:underline font-bold"
                            >
                              {copiedPgp ? '✓ Copied' : 'Copy Key'}
                            </button>
                          </div>
                          <pre className="text-[10px] whitespace-pre-wrap break-all text-slate-300 max-h-32 overflow-y-auto">
{profileData.pgpPublicKey || `-----BEGIN PGP PUBLIC KEY BLOCK-----
Version: JINCX Sovereign Keyring v4.0

mQGNBF/9kXgBDAC+5rE9wQYjK2lZ...
${passportId}-KEY-SHA256-SIGNATURE
-----END PGP PUBLIC KEY BLOCK-----`}
                          </pre>
                        </div>

                        <button
                          onClick={handleExportPassportJson}
                          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Signed DID Passport JSON-LD</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between">
                      <span>STATUS: IMMUTABLE</span>
                      <span>ISSUER: JINCX.IO</span>
                    </div>
                  </div>
                </>
              )}

            </div>

            {/* Bottom Book Binding Bar & Page-Flip Controls */}
            <div className="mt-3 px-2 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-amber-200/90">
              <button
                onClick={handlePrevSpread}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center gap-2 transition-all"
              >
                <ChevronLeft className="w-4 h-4 text-amber-400" />
                <span>
                  {currentSpreadIndex === 0 ? 'Close to Front Cover' : `Previous Spread (${BOOK_SPREADS[currentSpreadIndex - 1]?.shortTab})`}
                </span>
              </button>

              <div className="text-[11px] text-amber-300/80 uppercase tracking-widest text-center">
                {currentSpreadMeta.leftPageNum} &amp; {currentSpreadMeta.rightPageNum} · {currentSpreadMeta.title}
              </div>

              <button
                onClick={handleNextSpread}
                disabled={currentSpreadIndex >= BOOK_SPREADS.length - 1}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-30 text-slate-950 font-black flex items-center justify-center gap-2 transition-all"
              >
                <span>
                  {currentSpreadIndex < BOOK_SPREADS.length - 1
                    ? `Turn to ${BOOK_SPREADS[currentSpreadIndex + 1]?.shortTab}`
                    : 'End of Passport Book'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 my-8 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase">Amend Developer Passport Data</h2>
              <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-base">✕</button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Professional Title</label>
                  <input
                    type="text"
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Organization / Lab</label>
                  <input
                    type="text"
                    value={editForm.organization || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, organization: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Status Motto / Transmission</label>
                <input
                  type="text"
                  value={editForm.statusMotto || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, statusMotto: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={editForm.bio || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Avatar Frame & Banner Customization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Passport Photo Aura Frame</label>
                  <select
                    value={editForm.avatarFrame || 'quantum'}
                    onChange={(e: any) => setEditForm(prev => ({ ...prev, avatarFrame: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="quantum">Quantum (Cyan Glow)</option>
                    <option value="matrix">Matrix (Emerald Glow)</option>
                    <option value="singularity">Singularity (Purple Glow)</option>
                    <option value="gold">Sovereign (Amber Gold)</option>
                    <option value="neon">Cyber Neon (Pink Glow)</option>
                    <option value="crimson">Crimson (Ruby Glow)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Hourly / Contract Rate</label>
                  <input
                    type="text"
                    value={editForm.hourlyRate || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, hourlyRate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Skills Editor */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] text-slate-500 font-bold uppercase block">Technical Skills</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add skill (e.g. Next.js, Rust)"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-xl text-xs"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(editForm.skills || []).map(skill => (
                    <span key={skill} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs flex items-center gap-1.5">
                      <span>#{skill}</span>
                      <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-red-500 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black"
                >
                  {isSaving ? 'Saving...' : 'Save Passport Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALS */}
      <DepositMoneyModal
        isOpen={isDepositOpen}
        onClose={() => {
          setIsDepositOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        userUid={user?.sub || 'guest_dev_user'}
      />

      <BankCashOutModal
        isOpen={isCashOutOpen}
        onClose={() => {
          setIsCashOutOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        userUid={user?.sub || 'guest_dev_user'}
        userEmail={user?.email || 'dev@jincx.io'}
        userName={user?.name || 'Developer'}
      />

      <WalletModal
        isOpen={isWalletOpen}
        onClose={() => {
          setIsWalletOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        userUid={user?.sub || 'guest_dev_user'}
        userName={user?.name || 'Developer'}
        userEmail={user?.email || 'dev@jincx.io'}
        onOpenTopUp={() => {
          setCryptoModalTab('buy');
          setIsCryptoModalOpen(true);
        }}
        onOpenCashOut={() => setIsCashOutOpen(true)}
        onOpenBounties={() => setIsBountiesOpen(true)}
      />

      <PointCardsCryptoModal
        isOpen={isCryptoModalOpen}
        onClose={() => {
          setIsCryptoModalOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        userUid={user?.sub || 'guest_dev_user'}
        userName={user?.name || 'Developer'}
        userEmail={user?.email || 'dev@jincx.io'}
        initialTab={cryptoModalTab}
      />

      <PaidBountiesModal
        isOpen={isBountiesOpen}
        onClose={() => {
          setIsBountiesOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        userUid={user?.sub || 'guest_dev_user'}
        userName={user?.name || 'Developer'}
      />

      <DeveloperPassportQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        userName={user?.name || 'Anthony Pate II'}
        passportId={passportId}
        rankTitle={levelInfo.levelTitle}
        level={levelInfo.level}
      />

      <PeerTipModal
        isOpen={isPeerTipOpen}
        onClose={() => {
          setIsPeerTipOpen(false);
          loadFinancialsAndStore(user?.sub || 'guest_dev_user');
        }}
        senderUid={user?.sub || 'guest_dev_user'}
        senderName={user?.name || 'Passport Visitor'}
        recipientUid="anthony_pate_root"
        recipientName="Anthony Pate II"
        sourceContext="Developer Passport Book"
        onSuccess={() => loadFinancialsAndStore(user?.sub || 'guest_dev_user')}
      />

    </div>
  );
};

export default ProfilePage;
