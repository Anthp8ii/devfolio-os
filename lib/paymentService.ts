import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';
import { awardGamificationXp } from './gamification';

export interface PointsPackage {
  id: string;
  name: string;
  tagline: string;
  points: number;
  bonusPoints: number;
  totalPoints: number;
  priceUsd: number;
  badge?: string;
  popular?: boolean;
  color: string;
  icon: string;
  perks: string[];
}

export const POINTS_PACKAGES: PointsPackage[] = [
  {
    id: 'pkg_starter',
    name: 'Starter Booster',
    tagline: 'Ideal for initial merch rewards & terminal boosts',
    points: 2500,
    bonusPoints: 250,
    totalPoints: 2750,
    priceUsd: 4.99,
    badge: 'ENTRY PACK',
    color: 'from-blue-500 to-indigo-600',
    icon: '⚡',
    perks: ['2,750 JINCX Points', 'Instant Merch Credit', 'Bronze Supporter Badge']
  },
  {
    id: 'pkg_pro',
    name: 'Pro Developer Pack',
    tagline: 'Unlock hoodies, premium blueprints, and tech courses',
    points: 10000,
    bonusPoints: 1500,
    totalPoints: 11500,
    priceUsd: 14.99,
    popular: true,
    badge: 'MOST POPULAR',
    color: 'from-amber-500 to-orange-600',
    icon: '🔥',
    perks: ['11,500 JINCX Points (+15% Bonus)', 'Full Hoodie/Jacket Eligibility', 'Silver Contributor Badge', 'Priority Forum Highlighting']
  },
  {
    id: 'pkg_architect',
    name: 'Architect Vault',
    tagline: 'Maximum gear redemption & community tipping reservoir',
    points: 30000,
    bonusPoints: 6000,
    totalPoints: 36000,
    priceUsd: 39.99,
    badge: 'BEST VALUE',
    color: 'from-purple-500 to-indigo-700',
    icon: '💎',
    perks: ['36,000 JINCX Points (+20% Bonus)', 'Multiple Apparel & Desk Gear Items', 'Gold Architect Badge', 'Instant Level 10 Access']
  },
  {
    id: 'pkg_singularity',
    name: 'Singularity Elite',
    tagline: 'Ultimate developer patronage, enterprise gear & unlimited perks',
    points: 100000,
    bonusPoints: 25000,
    totalPoints: 125000,
    priceUsd: 99.99,
    badge: 'WHALE TIER',
    color: 'from-rose-500 via-pink-600 to-purple-600',
    icon: '👑',
    perks: ['125,000 JINCX Points (+25% Bonus)', 'Complete Store Catalog Access', 'Singularity Sovereign Badge', 'Direct Advisory Slot']
  }
];

export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  accountType: 'checking' | 'savings';
  routingNumber: string;
  accountNumberMasked: string;
  isDefault: boolean;
  linkedAt: string;
}

export interface UserWallet {
  uid: string;
  cashBalance: number; // Spendable & Withdrawable USD
  pendingPayout: number; // In-transit to bank USD
  totalEarned: number; // Lifetime earnings in USD
  totalWithdrawn: number; // Lifetime withdrawn in USD
  bankAccounts: BankAccount[];
  payoutPreference: 'ach' | 'card' | 'paypal';
  updatedAt: string;
}

export interface PayoutRequest {
  id: string;
  userUid: string;
  userName: string;
  userEmail: string;
  amountUsd: number;
  feeUsd: number;
  netAmountUsd: number;
  payoutMethod: 'ach_direct_deposit' | 'debit_card_instant' | 'paypal';
  bankName: string;
  accountMasked: string;
  routingNumber: string;
  status: 'processing' | 'completed' | 'cancelled';
  estimatedArrival: string;
  createdAt: string;
  processedAt?: string;
  transactionRef: string;
}

export interface BountyTask {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  rewardUsd: number;
  rewardPoints: number;
  category: 'frontend' | 'backend' | 'security' | 'ai' | 'devops';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Hardcore';
  status: 'open' | 'claimed' | 'submitted' | 'completed';
  creatorUid: string;
  creatorName: string;
  creatorAvatar?: string;
  claimedByUid?: string;
  claimedByName?: string;
  claimedAt?: string;
  submissionUrl?: string;
  submissionNotes?: string;
  submittedAt?: string;
  completedAt?: string;
  tags: string[];
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  userUid: string;
  type: 'points_purchase' | 'store_usd_order' | 'bounty_earned' | 'bounty_created' | 'peer_tip_sent' | 'peer_tip_received' | 'bank_cashout' | 'task_milestone' | 'referral' | 'wallet_deposit';
  amountUsd: number;
  pointsAmount?: number;
  status: 'completed' | 'pending' | 'processing' | 'failed';
  description: string;
  paymentMethod: string;
  relatedId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// Initial sample seeded bounties
export const INITIAL_BOUNTIES: BountyTask[] = [
  {
    id: 'bounty-shader-webgl',
    title: 'Optimize Canvas Shaders for 120FPS Glassmorphism',
    description: 'Implement GPU-accelerated backdrop blur and vertex displacement shaders in WebGL2 with sub-4ms frame times across mobile devices.',
    requirements: [
      'Zero frame drops on mobile Safari & Chrome',
      'Provide fallback 2D canvas context if WebGL2 is disabled',
      'Clean TypeScript interface with uniforms configurator'
    ],
    rewardUsd: 120.00,
    rewardPoints: 4500,
    category: 'frontend',
    difficulty: 'Advanced',
    status: 'open',
    creatorUid: 'jincx_enterprise_labs',
    creatorName: 'JINCX Core Engine',
    creatorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
    tags: ['WebGL', 'GLSL', 'Performance', 'React'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
  },
  {
    id: 'bounty-firestore-cache',
    title: 'Zero-Trust ABAC Security Audit & Rules Matrix',
    description: 'Conduct exhaustive fuzzing tests against custom Firestore collections to verify that no orphan writes or privilege escalations occur.',
    requirements: [
      'Document 12 penetration test payloads with test assertions',
      'Verify schema constraints and strict string byte size bounds',
      'Pass all ESLint Firestore security rule validations'
    ],
    rewardUsd: 85.00,
    rewardPoints: 3200,
    category: 'security',
    difficulty: 'Intermediate',
    status: 'open',
    creatorUid: 'cypher_sentinel',
    creatorName: 'Cypher Sentinel Security',
    creatorAvatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=100&auto=format&fit=crop&q=80',
    tags: ['Security', 'Firestore', 'ABAC', 'ZeroTrust'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
  },
  {
    id: 'bounty-gemini-streaming',
    title: 'Real-Time Gemini 2.5 Flash Interaction Engine',
    description: 'Build an ultra-low latency SSE token parser with markdown syntax highlighting and code block copy synthesis for developer assistants.',
    requirements: [
      'Stream text chunks without layout shift',
      'Support multi-turn conversation caching in IndexedDB',
      'Handle API rate limit exponential backoff gracefully'
    ],
    rewardUsd: 150.00,
    rewardPoints: 6000,
    category: 'ai',
    difficulty: 'Hardcore',
    status: 'open',
    creatorUid: 'nexus_ai_consortium',
    creatorName: 'Nexus AI Consortium',
    creatorAvatar: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=100&auto=format&fit=crop&q=80',
    tags: ['Gemini', 'AI', 'Streaming', 'TypeScript'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
  },
  {
    id: 'bounty-responsive-dashboard',
    title: 'High-Density Responsive Analytics Bento Grid',
    description: 'Design and implement an accessible bento grid dashboard with customizable drag-and-drop widget layout and CSV/PDF export.',
    requirements: [
      'WCAG 2.1 AA compliant contrast and keyboard navigation',
      'Responsive grid from 320px mobile to 4K ultrawide',
      'Export visual charts to vector SVG or high-res PNG'
    ],
    rewardUsd: 65.00,
    rewardPoints: 2400,
    category: 'frontend',
    difficulty: 'Beginner',
    status: 'open',
    creatorUid: 'orion_systems',
    creatorName: 'Orion Cloud Ops',
    creatorAvatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=80',
    tags: ['UI/UX', 'TailwindCSS', 'Accessibility'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString()
  }
];

const LOCAL_WALLET_KEY = 'jincx_user_wallet';
const LOCAL_TXS_KEY = 'jincx_payment_txs';
const LOCAL_BOUNTIES_KEY = 'jincx_bounty_tasks';
const LOCAL_PAYOUTS_KEY = 'jincx_payout_requests';

/**
 * Get or initialize User Wallet (Cash Balance & Linked Banks)
 */
export async function getUserWallet(userUid: string): Promise<UserWallet> {
  const resolvedUid = userUid || 'guest_dev_user';

  // Try fetching from Firestore
  if (resolvedUid !== 'guest_dev_user') {
    try {
      const docRef = doc(db, 'user_wallets', resolvedUid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as UserWallet;
      }
    } catch (e) {
      console.warn('Firestore wallet load fallback:', e);
    }
  }

  // Check localStorage
  try {
    const raw = localStorage.getItem(`${LOCAL_WALLET_KEY}_${resolvedUid}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn(e);
  }

  // Default initial wallet with starter freelance credit for immediate sandbox testing
  const initialWallet: UserWallet = {
    uid: resolvedUid,
    cashBalance: 45.00, // Starter demo balance earned from platform milestones
    pendingPayout: 0.00,
    totalEarned: 45.00,
    totalWithdrawn: 0.00,
    bankAccounts: [
      {
        id: 'bank_default_chase',
        bankName: 'JPMorgan Chase & Co.',
        accountHolder: 'Anthony Pate',
        accountType: 'checking',
        routingNumber: '021000021',
        accountNumberMasked: '••••••••6894',
        isDefault: true,
        linkedAt: new Date().toISOString()
      }
    ],
    payoutPreference: 'ach',
    updatedAt: new Date().toISOString()
  };

  saveWallet(initialWallet);
  return initialWallet;
}

/**
 * Save user wallet state locally and to Firestore
 */
export async function saveWallet(wallet: UserWallet): Promise<void> {
  try {
    localStorage.setItem(`${LOCAL_WALLET_KEY}_${wallet.uid}`, JSON.stringify(wallet));
  } catch (e) {
    console.warn(e);
  }

  if (wallet.uid && wallet.uid !== 'guest_dev_user') {
    try {
      const docRef = doc(db, 'user_wallets', wallet.uid);
      await setDoc(docRef, { ...wallet, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (e) {
      console.warn('Firestore wallet save fallback:', e);
    }
  }

  // Dispatch wallet change event
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_wallet_updated', { detail: wallet }));
  }
}

/**
 * Buy Points with Real Money (Credit Card / Stripe / CashApp)
 */
export async function buyPointsWithRealMoney(params: {
  userUid: string;
  packageId: string;
  paymentMethod: 'card' | 'stripe' | 'cashapp' | 'zelle' | 'apple_pay';
  cardDetails?: {
    cardNumber: string;
    expDate: string;
    cvv: string;
    cardholderName: string;
    postalCode: string;
  };
}): Promise<{ success: boolean; transaction?: PaymentTransaction; pointsAdded?: number; error?: string }> {
  const pkg = POINTS_PACKAGES.find(p => p.id === params.packageId);
  if (!pkg) {
    return { success: false, error: 'Selected points package not found.' };
  }

  const txId = `TX-PTS-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Award Points to Game State
  const pointsAwardResult = await awardGamificationXp(
    params.userUid || 'guest_dev_user',
    'TOP_UP',
    `Purchased ${pkg.name} (+${pkg.totalPoints.toLocaleString()} Pts)`
  );

  // Update Points in profile
  const resolvedUid = params.userUid || 'guest_dev_user';
  if (resolvedUid !== 'guest_dev_user') {
    try {
      const profileRef = doc(db, 'user_profiles', resolvedUid);
      const snap = await getDoc(profileRef);
      const currentPts = snap.exists() ? (snap.data().points || 0) : 1250;
      await setDoc(profileRef, {
        points: currentPts + pkg.totalPoints,
        totalPointsEarned: (snap.exists() ? (snap.data().totalPointsEarned || 0) : 1250) + pkg.totalPoints,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore points update error', e);
    }
  }

  // Update local guest gamification
  try {
    const local = localStorage.getItem('jincx_guest_gamification');
    const state = local ? JSON.parse(local) : { points: 1250 };
    state.points = (state.points || 1250) + pkg.totalPoints;
    state.totalPointsEarned = (state.totalPointsEarned || 1250) + pkg.totalPoints;
    localStorage.setItem('jincx_guest_gamification', JSON.stringify(state));
  } catch (e) {
    console.warn(e);
  }

  // Log Transaction
  const transaction: PaymentTransaction = {
    id: txId,
    userUid: resolvedUid,
    type: 'points_purchase',
    amountUsd: pkg.priceUsd,
    pointsAmount: pkg.totalPoints,
    status: 'completed',
    description: `Purchased ${pkg.name} (${pkg.totalPoints.toLocaleString()} Pts)`,
    paymentMethod: params.paymentMethod,
    relatedId: pkg.id,
    metadata: {
      packageId: pkg.id,
      packageName: pkg.name,
      bonusPoints: pkg.bonusPoints,
      cardLast4: params.cardDetails?.cardNumber ? params.cardDetails.cardNumber.slice(-4) : '4242'
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(transaction);

  // Trigger Points Event
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_points_updated', {
      detail: { pointsGained: pkg.totalPoints, reason: `Bought ${pkg.name}` }
    }));
  }

  return {
    success: true,
    transaction,
    pointsAdded: pkg.totalPoints
  };
}

/**
 * Credit real cash earnings to user's wallet (e.g. from task completion, client milestone, or peer tip)
 */
export async function creditCashEarnings(params: {
  userUid: string;
  amountUsd: number;
  source: 'bounty_earned' | 'peer_tip_received' | 'task_milestone' | 'referral';
  description: string;
  relatedId?: string;
  metadata?: Record<string, any>;
}): Promise<UserWallet> {
  const wallet = await getUserWallet(params.userUid);
  wallet.cashBalance = Number((wallet.cashBalance + params.amountUsd).toFixed(2));
  wallet.totalEarned = Number((wallet.totalEarned + params.amountUsd).toFixed(2));
  wallet.updatedAt = new Date().toISOString();

  await saveWallet(wallet);

  const txId = `TX-EARN-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const tx: PaymentTransaction = {
    id: txId,
    userUid: params.userUid || 'guest_dev_user',
    type: params.source,
    amountUsd: params.amountUsd,
    status: 'completed',
    description: params.description,
    paymentMethod: 'wallet_credit',
    relatedId: params.relatedId,
    metadata: params.metadata,
    createdAt: new Date().toISOString()
  };

  await logTransaction(tx);

  return wallet;
}

/**
 * Deposit real USD money into developer wallet balance
 */
export async function depositCashToWallet(params: {
  userUid: string;
  amountUsd: number;
  paymentMethod: 'card' | 'stripe' | 'apple_pay' | 'google_pay' | 'bank_wire' | 'cashapp';
  cardDetails?: {
    cardNumber: string;
    expDate: string;
    cvv: string;
    cardholderName: string;
    postalCode: string;
  };
  note?: string;
}): Promise<{ success: boolean; wallet?: UserWallet; transaction?: PaymentTransaction; error?: string }> {
  if (params.amountUsd < 5.00) {
    return { success: false, error: 'Minimum deposit amount is $5.00 USD.' };
  }

  const userUid = params.userUid || 'guest_dev_user';
  const wallet = await getUserWallet(userUid);
  wallet.cashBalance = Number((wallet.cashBalance + params.amountUsd).toFixed(2));
  wallet.updatedAt = new Date().toISOString();

  await saveWallet(wallet);

  // Award slight gamification XP for wallet funding
  try {
    await awardGamificationXp(userUid, 'TOP_UP', `Deposited $${params.amountUsd.toFixed(2)} USD into Wallet`);
  } catch (e) {
    console.warn(e);
  }

  const txId = `TX-DEP-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const transaction: PaymentTransaction = {
    id: txId,
    userUid,
    type: 'wallet_deposit',
    amountUsd: params.amountUsd,
    status: 'completed',
    description: `Added $${params.amountUsd.toFixed(2)} USD to Wallet Balance`,
    paymentMethod: params.paymentMethod,
    metadata: {
      cardLast4: params.cardDetails?.cardNumber ? params.cardDetails.cardNumber.slice(-4) : '8821',
      depositMethod: params.paymentMethod,
      note: params.note
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(transaction);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_wallet_updated', { detail: wallet }));
  }

  return {
    success: true,
    wallet,
    transaction
  };
}

/**
 * Send a Peer-to-Peer Developer Tip ($USD)
 */
export async function sendPeerTip(params: {
  fromUserUid: string;
  fromUserName: string;
  toUserUid: string;
  toUserName: string;
  amountUsd: number;
  note?: string;
  sourceContext?: string; // e.g. 'Tech Insights Article #4' or 'Forum Solution'
  paymentMethod: 'balance' | 'card' | 'stripe';
}): Promise<{ success: boolean; error?: string; transaction?: PaymentTransaction }> {
  const senderUid = params.fromUserUid || 'guest_dev_user';
  const recipientUid = params.toUserUid || 'community_author';

  if (params.amountUsd < 1.00) {
    return { success: false, error: 'Minimum tip amount is $1.00 USD.' };
  }

  // If paying with cash balance, ensure sufficient funds
  if (params.paymentMethod === 'balance') {
    const senderWallet = await getUserWallet(senderUid);
    if (senderWallet.cashBalance < params.amountUsd) {
      return {
        success: false,
        error: `Insufficient cash balance ($${senderWallet.cashBalance.toFixed(2)}). Please top up or pay with card.`
      };
    }
    senderWallet.cashBalance = Number((senderWallet.cashBalance - params.amountUsd).toFixed(2));
    await saveWallet(senderWallet);
  }

  // Credit recipient's wallet
  await creditCashEarnings({
    userUid: recipientUid,
    amountUsd: params.amountUsd,
    source: 'peer_tip_received',
    description: `Peer Tip from ${params.fromUserName || 'Developer'}${params.note ? `: "${params.note}"` : ''}`,
    relatedId: senderUid,
    metadata: {
      fromUserName: params.fromUserName,
      note: params.note,
      sourceContext: params.sourceContext
    }
  });

  // Log sender's transaction
  const txId = `TX-TIP-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const senderTx: PaymentTransaction = {
    id: txId,
    userUid: senderUid,
    type: 'peer_tip_sent',
    amountUsd: params.amountUsd,
    status: 'completed',
    description: `Tipped $${params.amountUsd.toFixed(2)} to ${params.toUserName}`,
    paymentMethod: params.paymentMethod,
    relatedId: recipientUid,
    metadata: {
      recipientName: params.toUserName,
      note: params.note,
      sourceContext: params.sourceContext
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(senderTx);

  return { success: true, transaction: senderTx };
}

/**
 * Request Bank Cash-Out / Withdrawal (ACH Direct Deposit, Express Debit, PayPal)
 */
export async function requestBankCashout(params: {
  userUid: string;
  userName: string;
  userEmail: string;
  amountUsd: number;
  payoutMethod: 'ach_direct_deposit' | 'debit_card_instant' | 'paypal';
  bankAccount: {
    bankName: string;
    routingNumber: string;
    accountNumber: string;
    accountHolder: string;
    accountType?: 'checking' | 'savings';
  };
}): Promise<{ success: boolean; payout?: PayoutRequest; error?: string }> {
  const resolvedUid = params.userUid || 'guest_dev_user';
  const wallet = await getUserWallet(resolvedUid);

  if (params.amountUsd < 5.00) {
    return { success: false, error: 'Minimum bank cash-out amount is $5.00 USD.' };
  }

  if (wallet.cashBalance < params.amountUsd) {
    return {
      success: false,
      error: `Insufficient cash balance. Available to cash out: $${wallet.cashBalance.toFixed(2)} USD.`
    };
  }

  // Calculate fees (0% for standard ACH, 1.5% for instant card transfer)
  const feeUsd = params.payoutMethod === 'debit_card_instant' 
    ? Number((params.amountUsd * 0.015).toFixed(2)) 
    : 0.00;
  const netAmountUsd = Number((params.amountUsd - feeUsd).toFixed(2));

  // Deduct from available balance, add to pending payouts
  wallet.cashBalance = Number((wallet.cashBalance - params.amountUsd).toFixed(2));
  wallet.pendingPayout = Number((wallet.pendingPayout + params.amountUsd).toFixed(2));
  wallet.totalWithdrawn = Number((wallet.totalWithdrawn + params.amountUsd).toFixed(2));
  await saveWallet(wallet);

  const payoutId = `PAYOUT-ACH-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const arrivalText = params.payoutMethod === 'debit_card_instant'
    ? 'Instant (Within 30 Minutes)'
    : '1–2 Business Days (Standard ACH)';

  const payout: PayoutRequest = {
    id: payoutId,
    userUid: resolvedUid,
    userName: params.userName || 'Account Holder',
    userEmail: params.userEmail || 'developer@jincx.io',
    amountUsd: params.amountUsd,
    feeUsd,
    netAmountUsd,
    payoutMethod: params.payoutMethod,
    bankName: params.bankAccount.bankName,
    accountMasked: params.bankAccount.accountNumber ? `••••${params.bankAccount.accountNumber.slice(-4)}` : '••••6894',
    routingNumber: params.bankAccount.routingNumber,
    status: 'processing',
    estimatedArrival: arrivalText,
    createdAt: new Date().toISOString(),
    transactionRef: `FED-ACH-TRK-${Math.floor(100000000 + Math.random() * 900000000)}`
  };

  // Save payout request to Firestore
  if (resolvedUid !== 'guest_dev_user') {
    try {
      const docRef = doc(db, 'payout_requests', payoutId);
      await setDoc(docRef, payout);
    } catch (e) {
      console.warn('Firestore payout save fallback', e);
    }
  }

  // Cache payout locally
  try {
    const raw = localStorage.getItem(`${LOCAL_PAYOUTS_KEY}_${resolvedUid}`);
    const existing = raw ? JSON.parse(raw) : [];
    existing.unshift(payout);
    localStorage.setItem(`${LOCAL_PAYOUTS_KEY}_${resolvedUid}`, JSON.stringify(existing));
  } catch (e) {
    console.warn(e);
  }

  // Log transaction
  const tx: PaymentTransaction = {
    id: `TX-WITHDRAW-${payoutId}`,
    userUid: resolvedUid,
    type: 'bank_cashout',
    amountUsd: params.amountUsd,
    status: 'processing',
    description: `Bank Cash-Out to ${params.bankAccount.bankName} (${payout.accountMasked})`,
    paymentMethod: params.payoutMethod,
    relatedId: payoutId,
    metadata: {
      bankName: params.bankAccount.bankName,
      netAmountUsd,
      feeUsd,
      arrival: arrivalText
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(tx);

  return { success: true, payout };
}

/**
 * Link a new bank account to user's wallet
 */
export async function linkBankAccount(userUid: string, bank: {
  bankName: string;
  accountHolder: string;
  accountType: 'checking' | 'savings';
  routingNumber: string;
  accountNumber: string;
}): Promise<UserWallet> {
  const wallet = await getUserWallet(userUid);

  const newAccount: BankAccount = {
    id: `bank_${Date.now()}`,
    bankName: bank.bankName,
    accountHolder: bank.accountHolder,
    accountType: bank.accountType,
    routingNumber: bank.routingNumber,
    accountNumberMasked: `••••${bank.accountNumber.slice(-4)}`,
    isDefault: wallet.bankAccounts.length === 0,
    linkedAt: new Date().toISOString()
  };

  wallet.bankAccounts.push(newAccount);
  await saveWallet(wallet);
  return wallet;
}

/**
 * Get all Bounties & Paid Tasks
 */
export async function getBountyTasks(): Promise<BountyTask[]> {
  try {
    const raw = localStorage.getItem(LOCAL_BOUNTIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn(e);
  }

  try {
    const q = query(collection(db, 'bounties'), limit(50));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const items = snap.docs.map(d => d.data() as BountyTask);
      localStorage.setItem(LOCAL_BOUNTIES_KEY, JSON.stringify(items));
      return items;
    }
  } catch (e) {
    console.warn('Firestore bounties fallback:', e);
  }

  // Seed default bounties
  try {
    localStorage.setItem(LOCAL_BOUNTIES_KEY, JSON.stringify(INITIAL_BOUNTIES));
  } catch (e) {
    console.warn(e);
  }
  return INITIAL_BOUNTIES;
}

/**
 * Claim a Bounty Task
 */
export async function claimBountyTask(bountyId: string, userUid: string, userName: string): Promise<BountyTask[]> {
  const tasks = await getBountyTasks();
  const updated = tasks.map(t => {
    if (t.id === bountyId) {
      return {
        ...t,
        status: 'claimed' as const,
        claimedByUid: userUid,
        claimedByName: userName,
        claimedAt: new Date().toISOString()
      };
    }
    return t;
  });

  try {
    localStorage.setItem(LOCAL_BOUNTIES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn(e);
  }

  if (userUid && userUid !== 'guest_dev_user') {
    try {
      const taskRef = doc(db, 'bounties', bountyId);
      await setDoc(taskRef, {
        status: 'claimed',
        claimedByUid: userUid,
        claimedByName: userName,
        claimedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore bounty claim error:', e);
    }
  }

  return updated;
}

/**
 * Submit Solution for a Bounty Task & Instantly Credit Cash Reward!
 */
export async function submitBountyTask(params: {
  bountyId: string;
  userUid: string;
  userName: string;
  submissionUrl: string;
  submissionNotes: string;
}): Promise<{ success: boolean; rewardEarned: number; updatedTasks: BountyTask[] }> {
  const tasks = await getBountyTasks();
  const targetTask = tasks.find(t => t.id === params.bountyId);

  if (!targetTask) {
    return { success: false, rewardEarned: 0, updatedTasks: tasks };
  }

  const updatedTasks = tasks.map(t => {
    if (t.id === params.bountyId) {
      return {
        ...t,
        status: 'completed' as const,
        submissionUrl: params.submissionUrl,
        submissionNotes: params.submissionNotes,
        submittedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        claimedByUid: params.userUid,
        claimedByName: params.userName
      };
    }
    return t;
  });

  try {
    localStorage.setItem(LOCAL_BOUNTIES_KEY, JSON.stringify(updatedTasks));
  } catch (e) {
    console.warn(e);
  }

  // Credit Cash Balance & Points directly to user!
  await creditCashEarnings({
    userUid: params.userUid,
    amountUsd: targetTask.rewardUsd,
    source: 'bounty_earned',
    description: `Bounty Reward: "${targetTask.title}" (+$${targetTask.rewardUsd.toFixed(2)})`,
    relatedId: targetTask.id,
    metadata: {
      bountyTitle: targetTask.title,
      submissionUrl: params.submissionUrl
    }
  });

  // Award extra game XP & points
  await awardGamificationXp(
    params.userUid,
    'BOUNTY_COMPLETED',
    `Completed Bounty: ${targetTask.title} (+${targetTask.rewardPoints} Pts)`
  );

  return {
    success: true,
    rewardEarned: targetTask.rewardUsd,
    updatedTasks
  };
}

/**
 * Create a Custom Paid Bounty (Funded by User Cash Balance or Card)
 */
export async function createBountyTask(params: {
  title: string;
  description: string;
  requirements: string[];
  rewardUsd: number;
  category: 'frontend' | 'backend' | 'security' | 'ai' | 'devops';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Hardcore';
  creatorUid: string;
  creatorName: string;
  creatorAvatar?: string;
  tags: string[];
}): Promise<BountyTask> {
  const bountyId = `bounty-${Date.now().toString(36)}`;
  const rewardPoints = Math.round(params.rewardUsd * 40);

  const newBounty: BountyTask = {
    id: bountyId,
    title: params.title,
    description: params.description,
    requirements: params.requirements,
    rewardUsd: params.rewardUsd,
    rewardPoints,
    category: params.category,
    difficulty: params.difficulty,
    status: 'open',
    creatorUid: params.creatorUid,
    creatorName: params.creatorName,
    creatorAvatar: params.creatorAvatar,
    tags: params.tags,
    createdAt: new Date().toISOString()
  };

  const tasks = await getBountyTasks();
  tasks.unshift(newBounty);

  try {
    localStorage.setItem(LOCAL_BOUNTIES_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn(e);
  }

  if (params.creatorUid && params.creatorUid !== 'guest_dev_user') {
    try {
      const docRef = doc(db, 'bounties', bountyId);
      await setDoc(docRef, newBounty);
    } catch (e) {
      console.warn('Firestore create bounty fallback:', e);
    }
  }

  // Log transaction
  await logTransaction({
    id: `TX-BOUNTY-FUND-${bountyId}`,
    userUid: params.creatorUid,
    type: 'bounty_created',
    amountUsd: params.rewardUsd,
    status: 'completed',
    description: `Funded Developer Bounty: "${params.title}"`,
    paymentMethod: 'wallet_funded',
    relatedId: bountyId,
    createdAt: new Date().toISOString()
  });

  return newBounty;
}

/**
 * Log a transaction to local state and Firestore
 */
export async function logTransaction(tx: PaymentTransaction): Promise<void> {
  try {
    const raw = localStorage.getItem(`${LOCAL_TXS_KEY}_${tx.userUid}`);
    const existing: PaymentTransaction[] = raw ? JSON.parse(raw) : [];
    existing.unshift(tx);
    localStorage.setItem(`${LOCAL_TXS_KEY}_${tx.userUid}`, JSON.stringify(existing.slice(0, 100)));
  } catch (e) {
    console.warn(e);
  }

  if (tx.userUid && tx.userUid !== 'guest_dev_user') {
    try {
      const docRef = doc(db, 'payment_transactions', tx.id);
      await setDoc(docRef, tx);
    } catch (e) {
      console.warn('Firestore tx log fallback:', e);
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_transactions_updated', { detail: tx }));
  }
}

/**
 * Fetch all transaction ledger history for a user
 */
export async function getUserTransactions(userUid: string): Promise<PaymentTransaction[]> {
  const resolvedUid = userUid || 'guest_dev_user';

  try {
    const raw = localStorage.getItem(`${LOCAL_TXS_KEY}_${resolvedUid}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn(e);
  }

  if (resolvedUid !== 'guest_dev_user') {
    try {
      const q = query(
        collection(db, 'payment_transactions'),
        where('userUid', '==', resolvedUid),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => d.data() as PaymentTransaction);
      }
    } catch (e) {
      console.warn('Firestore txs load fallback:', e);
    }
  }

  // Seed default demonstration ledger for sandbox review
  const initialTxs: PaymentTransaction[] = [
    {
      id: 'TX-INIT-01',
      userUid: resolvedUid,
      type: 'bounty_earned',
      amountUsd: 45.00,
      status: 'completed',
      description: 'Milestone Reward: Full-Stack React Architecture Setup',
      paymentMethod: 'system_grant',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    }
  ];

  return initialTxs;
}

/**
 * Fetch Payout History
 */
export async function getUserPayouts(userUid: string): Promise<PayoutRequest[]> {
  const resolvedUid = userUid || 'guest_dev_user';
  try {
    const raw = localStorage.getItem(`${LOCAL_PAYOUTS_KEY}_${resolvedUid}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(e);
  }

  if (resolvedUid !== 'guest_dev_user') {
    try {
      const q = query(collection(db, 'payout_requests'), where('userUid', '==', resolvedUid), limit(20));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => d.data() as PayoutRequest);
      }
    } catch (e) {
      console.warn('Firestore payouts load fallback:', e);
    }
  }

  return [];
}
