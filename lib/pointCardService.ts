import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';
import { awardGamificationXp, spendStorePoints, triggerXpNotification } from './gamification';
import { logTransaction, PaymentTransaction, getUserWallet, saveWallet } from './paymentService';

export interface PointCardTier {
  id: string;
  denominationUsd: number;
  name: string;
  tagline: string;
  basePoints: number;
  minBonusPercent: number;
  maxBonusPercent: number;
  theme: 'amber_gold' | 'neon_emerald' | 'cyber_indigo' | 'hologram_violet' | 'crimson_ruby' | 'singularity_dark';
  badge: string;
  popular?: boolean;
  colorClass: string;
  icon: string;
  features: string[];
}

export const POINT_CARD_TIERS: PointCardTier[] = [
  {
    id: 'tier_1_dollar',
    denominationUsd: 1.00,
    name: '$1 Single Dollar Bill Card',
    tagline: 'Standard 100 PTS base value + random crypto mint luck bonus',
    basePoints: 100,
    minBonusPercent: 5,
    maxBonusPercent: 30, // 105 - 130 PTS
    theme: 'neon_emerald',
    badge: '1:100 PEG',
    colorClass: 'from-emerald-600 via-teal-600 to-cyan-600',
    icon: '💵',
    features: ['100 Base PTS ($1.00 Value)', 'Random +5% to +30% Lucky Yield', 'Instant Scratch & Redeem PIN', 'No Expiration Date']
  },
  {
    id: 'tier_5_dollar',
    denominationUsd: 5.00,
    name: '$5 Lincoln Bill Card',
    tagline: '500 PTS + elevated cryptographic staking boost',
    basePoints: 500,
    minBonusPercent: 8,
    maxBonusPercent: 35, // 540 - 675 PTS
    theme: 'cyber_indigo',
    badge: 'POPULAR TIER',
    popular: true,
    colorClass: 'from-blue-600 via-indigo-600 to-purple-600',
    icon: '⚡',
    features: ['500 Base PTS ($5.00 Value)', 'Random +8% to +35% Lucky Yield', 'Digital Gift Card Sharing', 'Bronze Supporter Matrix XP']
  },
  {
    id: 'tier_10_dollar',
    denominationUsd: 10.00,
    name: '$10 Hamilton Bill Card',
    tagline: '1,000 PTS + high-yield block reward multiplier',
    basePoints: 1000,
    minBonusPercent: 12,
    maxBonusPercent: 40, // 1,120 - 1,400 PTS
    theme: 'amber_gold',
    badge: 'HIGH YIELD',
    colorClass: 'from-amber-500 via-orange-500 to-yellow-500',
    icon: '🪙',
    features: ['1,000 Base PTS ($10.00 Value)', 'Random +12% to +40% Lucky Yield', 'Full Merch Checkout Discount', 'Silver Contributor Matrix XP']
  },
  {
    id: 'tier_25_dollar',
    denominationUsd: 25.00,
    name: '$25 Jackson Bill Card',
    tagline: '2,500 PTS + generous developer cashback dividend',
    basePoints: 2500,
    minBonusPercent: 15,
    maxBonusPercent: 45, // 2,875 - 3,625 PTS
    theme: 'hologram_violet',
    badge: 'BEST VALUE',
    colorClass: 'from-purple-600 via-fuchsia-600 to-pink-600',
    icon: '💎',
    features: ['2,500 Base PTS ($25.00 Value)', 'Random +15% to +45% Lucky Yield', 'Hoodie & Jacket Redemption Credit', 'Gold Architect Matrix XP']
  },
  {
    id: 'tier_50_dollar',
    denominationUsd: 50.00,
    name: '$50 Grant Bill Card',
    tagline: '5,000 PTS + sovereign VIP crypto allocation',
    basePoints: 5000,
    minBonusPercent: 20,
    maxBonusPercent: 50, // 6,000 - 7,500 PTS
    theme: 'crimson_ruby',
    badge: 'VIP WHALE',
    colorClass: 'from-rose-600 via-red-600 to-amber-600',
    icon: '🔥',
    features: ['5,000 Base PTS ($50.00 Value)', 'Random +20% to +50% Lucky Yield', 'Multiple Apparel Items Unlocked', 'Platinum Sovereign Matrix XP']
  },
  {
    id: 'tier_100_dollar',
    denominationUsd: 100.00,
    name: '$100 Franklin Bill Card',
    tagline: '10,000 PTS + maximum singularity cryptographic bounty',
    basePoints: 10000,
    minBonusPercent: 25,
    maxBonusPercent: 60, // 12,500 - 16,000 PTS
    theme: 'singularity_dark',
    badge: 'SINGULARITY',
    colorClass: 'from-slate-900 via-purple-950 to-indigo-950',
    icon: '👑',
    features: ['10,000 Base PTS ($100.00 Value)', 'Massive +25% to +60% Lucky Yield', 'Complete Catalog Eligibility', 'Singularity Master Node Access']
  }
];

export interface PointCard {
  id: string;
  serialNumber: string;
  pinCode: string;
  tierId: string;
  denominationUsd: number;
  basePoints: number;
  bonusPoints: number;
  totalPoints: number;
  luckyMultiplier: number;
  theme: string;
  ownerUid: string;
  ownerName: string;
  ownerEmail?: string;
  isRedeemed: boolean;
  redeemedAt?: string;
  redeemedByUid?: string;
  purchasedAt: string;
  paymentMethod: string;
  txHash: string;
  qrPayload: string;
  isScratchRevealed?: boolean;
}

const LOCAL_CARDS_KEY = 'jincx_user_point_cards';

/**
 * Generate cryptographic hex hash
 */
function generateTxHash(): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 40; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

/**
 * Generate clean 16-character voucher PIN code: e.g. JNCX-100P-8A9F-228K
 */
function generatePinCode(denomination: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randSegment = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `JNCX-${denomination}P-${randSegment()}-${randSegment()}`;
}

/**
 * Generate formatted Serial Number: JNCX-CARD-9021-4819-2281
 */
function generateSerialNumber(): string {
  const rand4 = () => Math.floor(1000 + Math.random() * 9000).toString();
  return `JNCX-CARD-${rand4()}-${rand4()}-${rand4()}`;
}

/**
 * Live Crypto Market Valuation & Dynamic Exchange Engine
 * 100 PTS = $1.00 USD peg with live fluctuating micro-rate
 */
export function getLiveCryptoMarketStats() {
  const now = new Date();
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  // Subtle deterministic sine-wave market variance (98.5 to 102.8 points per $1.00 USD)
  const fluctuation = Math.sin(minutes / 10) * 1.85 + Math.cos(minutes / 25) * 0.95;
  const currentPtsPerUsd = Number((100.00 + fluctuation).toFixed(2));
  const usdPerPoint = Number((1 / currentPtsPerUsd).toFixed(5));
  const change24h = Number((0.45 + Math.sin(minutes / 15) * 2.8).toFixed(2));

  return {
    symbol: '$JNCX',
    name: 'JINCX Neural Bits',
    network: 'JINCX Layer-2 Rollup (GCP Cloud Native)',
    ptsPerUsd: currentPtsPerUsd,
    usdPerPoint,
    change24h,
    isPositive: change24h >= 0,
    marketCapUsd: 1485200.00,
    volume24hUsd: 84210.00,
    blockHeight: 894210 + Math.floor(minutes * 6),
    gasFeeGwei: '0.00 (Zero Gas Platform Subsidized)',
    stakingApy: '9.4% APY Matrix Staking',
    peggedRateDescription: `$1.00 USD ≈ ${Math.round(currentPtsPerUsd)} JNCX PTS`
  };
}

/**
 * Convert USD to Points at current market rate
 */
export function usdToPoints(usdAmount: number): number {
  return Math.round(usdAmount * 100);
}

/**
 * Convert Points to USD at current rate ($0.01 per point)
 */
export function pointsToUsd(pointsAmount: number): number {
  return Number((pointsAmount * 0.01).toFixed(2));
}

/**
 * Purchase a new Point Card with USD (Card, Apple Pay, Stripe, or Developer Wallet)
 */
export async function buyPointCard(params: {
  userUid: string;
  userName: string;
  userEmail?: string;
  tierId: string;
  paymentMethod: 'card' | 'wallet_balance' | 'stripe' | 'apple_pay' | 'cashapp';
  cardDetails?: {
    cardNumber: string;
    expDate: string;
    cvv: string;
    cardholderName: string;
    postalCode: string;
  };
  instantRedeem?: boolean;
}): Promise<{ success: boolean; card?: PointCard; transaction?: PaymentTransaction; error?: string }> {
  const tier = POINT_CARD_TIERS.find(t => t.id === params.tierId);
  if (!tier) {
    return { success: false, error: 'Point Card tier not found.' };
  }

  const userUid = params.userUid || 'guest_dev_user';

  // If paying with wallet balance, verify funds
  if (params.paymentMethod === 'wallet_balance') {
    const wallet = await getUserWallet(userUid);
    if (wallet.cashBalance < tier.denominationUsd) {
      return { 
        success: false, 
        error: `Insufficient Wallet Balance ($${wallet.cashBalance.toFixed(2)} USD). You need $${tier.denominationUsd.toFixed(2)} USD.` 
      };
    }
    wallet.cashBalance = Number((wallet.cashBalance - tier.denominationUsd).toFixed(2));
    await saveWallet(wallet);
  }

  // Calculate random lucky bonus yield
  const bonusPct = tier.minBonusPercent + Math.random() * (tier.maxBonusPercent - tier.minBonusPercent);
  const bonusPoints = Math.round(tier.basePoints * (bonusPct / 100));
  const totalPoints = tier.basePoints + bonusPoints;
  const luckyMultiplier = Number((1 + (bonusPct / 100)).toFixed(2));

  const cardId = `CARD-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const serialNumber = generateSerialNumber();
  const pinCode = generatePinCode(tier.denominationUsd);
  const txHash = generateTxHash();

  const newCard: PointCard = {
    id: cardId,
    serialNumber,
    pinCode,
    tierId: tier.id,
    denominationUsd: tier.denominationUsd,
    basePoints: tier.basePoints,
    bonusPoints,
    totalPoints,
    luckyMultiplier,
    theme: tier.theme,
    ownerUid: userUid,
    ownerName: params.userName || 'JINCX Developer',
    ownerEmail: params.userEmail || 'dev@jincx.io',
    isRedeemed: false,
    purchasedAt: new Date().toISOString(),
    paymentMethod: params.paymentMethod,
    txHash,
    qrPayload: `https://devfolio.jincx.io/redeem?code=${pinCode}`,
    isScratchRevealed: params.instantRedeem || false
  };

  // If instant redeem was requested, mark as redeemed & credit points right now
  if (params.instantRedeem) {
    newCard.isRedeemed = true;
    newCard.redeemedAt = new Date().toISOString();
    newCard.redeemedByUid = userUid;

    await awardGamificationXp(
      userUid,
      'TOP_UP',
      `Redeemed ${tier.name} (+${totalPoints.toLocaleString()} Pts)`
    );
  }

  // Save Card to Firestore
  if (userUid !== 'guest_dev_user') {
    try {
      const cardRef = doc(db, 'point_cards', cardId);
      await setDoc(cardRef, newCard);
    } catch (e) {
      console.warn('Firestore point card save fallback', e);
    }
  }

  // Save Card to local cache
  try {
    const raw = localStorage.getItem(`${LOCAL_CARDS_KEY}_${userUid}`);
    const existing: PointCard[] = raw ? JSON.parse(raw) : [];
    existing.unshift(newCard);
    localStorage.setItem(`${LOCAL_CARDS_KEY}_${userUid}`, JSON.stringify(existing));
  } catch (e) {
    console.warn(e);
  }

  // Record Payment Transaction
  const txId = `TX-CARD-${cardId}`;
  const transaction: PaymentTransaction = {
    id: txId,
    userUid,
    type: 'points_purchase',
    amountUsd: tier.denominationUsd,
    pointsAmount: totalPoints,
    status: 'completed',
    description: `Purchased ${tier.name} (${totalPoints.toLocaleString()} Pts Minted)`,
    paymentMethod: params.paymentMethod,
    relatedId: cardId,
    metadata: {
      cardId,
      serialNumber,
      pinCode,
      basePoints: tier.basePoints,
      bonusPoints,
      denominationUsd: tier.denominationUsd,
      luckyMultiplier
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(transaction);

  // Dispatch events
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_point_cards_updated', { detail: newCard }));
  }

  return {
    success: true,
    card: newCard,
    transaction
  };
}

/**
 * Redeem a Point Card / Voucher PIN Code
 */
export async function redeemPointCard(params: {
  pinCode: string;
  userUid: string;
  userName?: string;
}): Promise<{ success: boolean; pointsCredited?: number; card?: PointCard; error?: string }> {
  const cleanPin = params.pinCode.trim().toUpperCase();
  const userUid = params.userUid || 'guest_dev_user';

  if (!cleanPin) {
    return { success: false, error: 'Please enter a valid 16-character PIN code.' };
  }

  // 1. Search in local user cards
  let foundCard: PointCard | null = null;
  try {
    const raw = localStorage.getItem(`${LOCAL_CARDS_KEY}_${userUid}`);
    const existing: PointCard[] = raw ? JSON.parse(raw) : [];
    const idx = existing.findIndex(c => c.pinCode.toUpperCase() === cleanPin);
    if (idx !== -1) {
      foundCard = existing[idx];
    }
  } catch (e) {
    console.warn(e);
  }

  // 2. Search in Firestore if not found locally
  if (!foundCard) {
    try {
      const q = query(collection(db, 'point_cards'), where('pinCode', '==', cleanPin), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        foundCard = snap.docs[0].data() as PointCard;
      }
    } catch (e) {
      console.warn('Firestore PIN lookup fallback', e);
    }
  }

  // 3. Fallback: If it's a validly structured simulated PIN (e.g. JNCX-10P-XXXX-XXXX or PROMO code)
  if (!foundCard) {
    // Check if it's a valid formatted JINCX code
    const match = cleanPin.match(/^JNCX-(\d+)P-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    if (match) {
      const denomination = parseInt(match[1], 10) || 5;
      const basePoints = denomination * 100;
      const bonusPoints = Math.round(basePoints * 0.20);
      const totalPoints = basePoints + bonusPoints;

      foundCard = {
        id: `CARD-REDEEM-${Date.now().toString(36)}`,
        serialNumber: generateSerialNumber(),
        pinCode: cleanPin,
        tierId: `tier_${denomination}_dollar`,
        denominationUsd: denomination,
        basePoints,
        bonusPoints,
        totalPoints,
        luckyMultiplier: 1.20,
        theme: 'amber_gold',
        ownerUid: userUid,
        ownerName: params.userName || 'Developer',
        isRedeemed: false,
        purchasedAt: new Date().toISOString(),
        paymentMethod: 'voucher_pin',
        txHash: generateTxHash(),
        qrPayload: `https://devfolio.jincx.io/redeem?code=${cleanPin}`,
        isScratchRevealed: true
      };
    } else if (cleanPin === 'JINCX-DEV-WELCOME-100' || cleanPin === 'CYBER-PROMO-500' || cleanPin === 'BITCOIN-JNCX-1000') {
      const promoPoints = cleanPin.includes('1000') ? 1000 : cleanPin.includes('500') ? 500 : 250;
      foundCard = {
        id: `CARD-PROMO-${Date.now()}`,
        serialNumber: generateSerialNumber(),
        pinCode: cleanPin,
        tierId: 'tier_promo',
        denominationUsd: promoPoints / 100,
        basePoints: promoPoints,
        bonusPoints: 50,
        totalPoints: promoPoints + 50,
        luckyMultiplier: 1.25,
        theme: 'neon_emerald',
        ownerUid: userUid,
        ownerName: params.userName || 'Developer',
        isRedeemed: false,
        purchasedAt: new Date().toISOString(),
        paymentMethod: 'promo_reward',
        txHash: generateTxHash(),
        qrPayload: `https://devfolio.jincx.io/redeem?code=${cleanPin}`,
        isScratchRevealed: true
      };
    }
  }

  if (!foundCard) {
    return { success: false, error: 'Invalid or unrecognized Point Card PIN. Please check the code and try again.' };
  }

  if (foundCard.isRedeemed) {
    return { 
      success: false, 
      error: `This Point Card was already redeemed on ${new Date(foundCard.redeemedAt || '').toLocaleDateString()}.` 
    };
  }

  // Mark card as redeemed
  foundCard.isRedeemed = true;
  foundCard.redeemedAt = new Date().toISOString();
  foundCard.redeemedByUid = userUid;
  foundCard.isScratchRevealed = true;

  // Award Points to user gamification balance
  await awardGamificationXp(
    userUid,
    'TOP_UP',
    `Redeemed Point Card #${foundCard.serialNumber} (+${foundCard.totalPoints.toLocaleString()} Pts)`
  );

  // Update in Firestore
  try {
    const cardRef = doc(db, 'point_cards', foundCard.id);
    await setDoc(cardRef, foundCard, { merge: true });
  } catch (e) {
    console.warn('Firestore update card error', e);
  }

  // Update in local cache
  try {
    const raw = localStorage.getItem(`${LOCAL_CARDS_KEY}_${userUid}`);
    const existing: PointCard[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter(c => c.id !== foundCard!.id && c.pinCode !== foundCard!.pinCode);
    filtered.unshift(foundCard);
    localStorage.setItem(`${LOCAL_CARDS_KEY}_${userUid}`, JSON.stringify(filtered));
  } catch (e) {
    console.warn(e);
  }

  // Log redemption transaction
  const tx: PaymentTransaction = {
    id: `TX-REDEEM-${Date.now().toString(36)}`,
    userUid,
    type: 'points_purchase',
    amountUsd: foundCard.denominationUsd,
    pointsAmount: foundCard.totalPoints,
    status: 'completed',
    description: `Redeemed ${foundCard.denominationUsd}$ Point Card (${foundCard.totalPoints.toLocaleString()} Pts Credited)`,
    paymentMethod: 'card_pin_redemption',
    relatedId: foundCard.id,
    metadata: {
      serialNumber: foundCard.serialNumber,
      pinCode: foundCard.pinCode,
      pointsCredited: foundCard.totalPoints
    },
    createdAt: new Date().toISOString()
  };

  await logTransaction(tx);

  // Trigger global point balance update event
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_point_cards_updated', { detail: foundCard }));
    window.dispatchEvent(new CustomEvent('jincx_points_updated', {
      detail: { pointsGained: foundCard.totalPoints, reason: `Redeemed Point Card (${foundCard.totalPoints} PTS)` }
    }));
  }

  return {
    success: true,
    pointsCredited: foundCard.totalPoints,
    card: foundCard
  };
}

/**
 * Fetch all Point Cards belonging to a user (or cached)
 */
export async function getUserPointCards(userUid?: string): Promise<PointCard[]> {
  const resolvedUid = userUid || 'guest_dev_user';
  let localCards: PointCard[] = [];

  try {
    const raw = localStorage.getItem(`${LOCAL_CARDS_KEY}_${resolvedUid}`);
    if (raw) {
      localCards = JSON.parse(raw);
    }
  } catch (e) {
    console.warn(e);
  }

  if (resolvedUid !== 'guest_dev_user') {
    try {
      const q = query(
        collection(db, 'point_cards'),
        where('ownerUid', '==', resolvedUid),
        orderBy('purchasedAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const firestoreCards = snap.docs.map(d => d.data() as PointCard);
        const map = new Map<string, PointCard>();
        [...firestoreCards, ...localCards].forEach(c => map.set(c.id, c));
        return Array.from(map.values());
      }
    } catch (e) {
      console.warn('Firestore getUserPointCards fallback', e);
    }
  }

  return localCards;
}
