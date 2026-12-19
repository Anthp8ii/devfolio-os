import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { awardGamificationXp, getGamificationState, spendStorePoints } from './gamification';
import { getUserWallet, logTransaction } from './paymentService';

export interface SubscriptionPlan {
  id: string;
  name: string;
  badge: string;
  priceMonthlyUsd: number;
  priceAnnualUsd: number;
  pointsMonthly: number;
  pointsAnnual: number;
  color: string;
  gradient: string;
  popular?: boolean;
  tagline: string;
  perks: string[];
  cryptoPerks: string[];
  storePerks: string[];
}

export const JINCX_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'jincx_plus_starter',
    name: 'JINCX IO+ Starter',
    badge: 'STARTER',
    priceMonthlyUsd: 9.99,
    priceAnnualUsd: 99.00,
    pointsMonthly: 999,
    pointsAnnual: 9900,
    color: 'blue',
    gradient: 'from-blue-600 to-indigo-600',
    tagline: 'Essential perks for active developers and casual traders',
    perks: [
      '0.5% Crypto Trading Fee (vs 1.5% Standard)',
      '1.5x Store Points & Quest XP Multiplier',
      '10% Instant Store Merchandise Discount',
      'Basic AI Market Sentinel Sentiment Signals',
      'Bronze IO+ Member Badge'
    ],
    cryptoPerks: ['Reduced 0.5% trading fee', 'Basic market sentiment indicator', '$10,000 Sim Trading Volume cap'],
    storePerks: ['10% Merch Discount', 'Priority standard fulfillment']
  },
  {
    id: 'jincx_plus_pro',
    name: 'JINCX IO+ Pro Architect',
    badge: 'MOST POPULAR',
    popular: true,
    priceMonthlyUsd: 19.99,
    priceAnnualUsd: 189.00,
    pointsMonthly: 1999,
    pointsAnnual: 18900,
    color: 'amber',
    gradient: 'from-amber-500 via-orange-600 to-indigo-700',
    tagline: 'Complete ecosystem power for serious engineers and high-volume traders',
    perks: [
      '0.0% ZERO Crypto Trading Fees on all JINCX IO pairs',
      '2.5x Points & XP Multiplier across all games & spin rewards',
      '25% OFF all Store Merch + Free Worldwide Express Shipping',
      'Full AI Market Prediction Waveforms & Breakout Alerts',
      'Unlimited High-Speed AI Consultant & Code Architecture Generations',
      'Gold IO+ Sovereign Badge & Glowing Avatar Ring',
      'Instant Bank Cashouts with 0 Processing Fees'
    ],
    cryptoPerks: ['0% ZERO Maker/Taker Trading Fees', 'AI Predictive Price Cones & Breakout Sentinel', 'Unlimited Trading Volume', '1-Click Direct Bank & Points Instant Cashout'],
    storePerks: ['25% Instant Merch Discount', 'Free Worldwide Express Shipping', 'Exclusive VIP Gold Merch Drops']
  },
  {
    id: 'jincx_plus_vip',
    name: 'JINCX IO+ Singularity VIP',
    badge: 'VIP ELITE',
    priceMonthlyUsd: 49.99,
    priceAnnualUsd: 449.00,
    pointsMonthly: 4999,
    pointsAnnual: 44900,
    color: 'purple',
    gradient: 'from-purple-600 via-pink-600 to-rose-600',
    tagline: 'Enterprise-grade access, dedicated advisory, and maximum multiplier',
    perks: [
      'Everything in Pro Architect tier',
      '3.5x Maximum Points & Developer XP Multiplier',
      '35% OFF all Merch & Custom DTG Printify apparel',
      'Real-time Algorithmic Arbitrage Sentinel & Webhook Alerts',
      'Direct Advisory Sandbox Slot with Anthony Pate II',
      'Singularity VIP Crown Badge & Custom Terminal Theme'
    ],
    cryptoPerks: ['0% Trading Fees + 0.1% Negative Maker Rebate', 'Institutional Arbitrage Signals', 'Instant Priority Bank Settlements'],
    storePerks: ['35% Highest Store Discount', 'Free Express Shipping + Gift Card Perks', 'Early Access to New Drops']
  }
];

export interface UserSubscription {
  id: string;
  userUid: string;
  planId: string;
  planName: string;
  tier: 'PLUS' | 'PRO' | 'VIP';
  status: 'active' | 'trialing' | 'cancelled' | 'expired';
  billingCycle: 'monthly' | 'annual' | 'lifetime';
  priceUsd: number;
  pointsPaid?: number;
  paymentMethod: 'cash_balance' | 'points' | 'stripe_card';
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  perks: string[];
  updatedAt: string;
}

const LOCAL_STORAGE_SUB_KEY = 'jincx_active_user_subscription';

export const getUserSubscription = async (uid: string): Promise<UserSubscription | null> => {
  if (!uid) return null;

  try {
    const subRef = doc(db, 'user_subscriptions', uid);
    const snap = await getDoc(subRef);

    if (snap.exists()) {
      const data = snap.data() as UserSubscription;
      // Check expiration
      if (new Date(data.expiresAt) > new Date() && data.status === 'active') {
        if (typeof window !== 'undefined') {
          localStorage.setItem(LOCAL_STORAGE_SUB_KEY, JSON.stringify(data));
        }
        return data;
      }
    }
  } catch (err) {
    console.warn('Subscription Firestore fetch fallback', err);
  }

  // Local fallback
  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(LOCAL_STORAGE_SUB_KEY);
    if (local) {
      try {
        const parsed = JSON.parse(local) as UserSubscription;
        if (parsed.userUid === uid && new Date(parsed.expiresAt) > new Date()) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
  }

  return null;
};

export const isUserJincxPlus = async (uid: string): Promise<boolean> => {
  const sub = await getUserSubscription(uid);
  return !!sub && sub.status === 'active' && new Date(sub.expiresAt) > new Date();
};

export const subscribeToJincxPlus = async (params: {
  uid: string;
  userEmail: string;
  userName: string;
  planId: string;
  billingCycle: 'monthly' | 'annual';
  paymentMethod: 'cash_balance' | 'points' | 'stripe_card';
}): Promise<{ success: boolean; subscription?: UserSubscription; error?: string }> => {
  const { uid, userEmail, userName, planId, billingCycle, paymentMethod } = params;

  const plan = JINCX_SUBSCRIPTION_PLANS.find(p => p.id === planId) || JINCX_SUBSCRIPTION_PLANS[1];
  const priceUsd = billingCycle === 'monthly' ? plan.priceMonthlyUsd : plan.priceAnnualUsd;
  const pointsCost = billingCycle === 'monthly' ? plan.pointsMonthly : plan.pointsAnnual;

  const tier = plan.id.includes('vip') ? 'VIP' : plan.id.includes('pro') ? 'PRO' : 'PLUS';

  // 1. Process payment deductions
  if (paymentMethod === 'cash_balance') {
    const wallet = await getUserWallet(uid);
    if (wallet.cashBalance < priceUsd) {
      return {
        success: false,
        error: `Insufficient wallet balance ($${wallet.cashBalance.toFixed(2)} USD). Needed: $${priceUsd.toFixed(2)} USD.`
      };
    }
    // Deduct cash from wallet
    const updatedBalance = wallet.cashBalance - priceUsd;
    try {
      await setDoc(doc(db, 'user_wallets', uid), {
        cashBalance: updatedBalance,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Wallet debit fallback', e);
    }
  } else if (paymentMethod === 'points') {
    const gameState = await getGamificationState(uid);
    if (gameState.points < pointsCost) {
      return {
        success: false,
        error: `Insufficient store points balance (${gameState.points.toLocaleString()} PTS). Needed: ${pointsCost.toLocaleString()} PTS.`
      };
    }
    // Deduct points
    await spendStorePoints(uid, pointsCost, `JINCX IO+ ${plan.name} (${billingCycle})`);
  }

  // 2. Calculate expiration date (1 month or 1 year from now)
  const now = new Date();
  const expires = new Date();
  if (billingCycle === 'monthly') {
    expires.setMonth(expires.getMonth() + 1);
  } else {
    expires.setFullYear(expires.getFullYear() + 1);
  }

  const newSub: UserSubscription = {
    id: uid,
    userUid: uid,
    planId: plan.id,
    planName: plan.name,
    tier,
    status: 'active',
    billingCycle,
    priceUsd,
    pointsPaid: paymentMethod === 'points' ? pointsCost : undefined,
    paymentMethod,
    startedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    autoRenew: true,
    perks: plan.perks,
    updatedAt: now.toISOString()
  };

  // 3. Save to Firestore & Local Storage
  try {
    await setDoc(doc(db, 'user_subscriptions', uid), newSub, { merge: true });
  } catch (err) {
    console.warn('Subscription save fallback', err);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_SUB_KEY, JSON.stringify(newSub));
  }

  // 4. Record transaction log
  try {
    const txId = `TX-SUB-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await logTransaction({
      id: txId,
      userUid: uid,
      type: 'points_purchase',
      amountUsd: priceUsd,
      pointsAmount: paymentMethod === 'points' ? pointsCost : undefined,
      status: 'completed',
      description: `JINCX IO+ Membership (${plan.name} - ${billingCycle.toUpperCase()})`,
      paymentMethod: paymentMethod === 'points' ? 'stripe' : paymentMethod === 'cash_balance' ? 'stripe' : 'card',
      createdAt: new Date().toISOString()
    });
  } catch (e) {
    // ignore
  }

  // Award bonus XP for subscribing!
  await awardGamificationXp(uid, 'SUBSCRIPTION_ACTIVATED', `Subscribed to ${plan.name} (${tier})`);

  // Broadcast event
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_subscription_updated', { detail: newSub }));
    window.dispatchEvent(new CustomEvent('jincx_wallet_updated'));
    window.dispatchEvent(new CustomEvent('jincx_points_updated'));
  }

  return { success: true, subscription: newSub };
};

export const cancelJincxPlusSubscription = async (uid: string): Promise<boolean> => {
  try {
    const subRef = doc(db, 'user_subscriptions', uid);
    await updateDoc(subRef, {
      autoRenew: false,
      status: 'cancelled',
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Subscription cancel fallback', err);
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(LOCAL_STORAGE_SUB_KEY);
    if (local) {
      try {
        const parsed = JSON.parse(local);
        parsed.autoRenew = false;
        parsed.status = 'cancelled';
        localStorage.setItem(LOCAL_STORAGE_SUB_KEY, JSON.stringify(parsed));
      } catch (e) {
        // ignore
      }
    }
    window.dispatchEvent(new CustomEvent('jincx_subscription_updated', { detail: null }));
  }

  return true;
};

export const calculateDiscountedStorePrice = (basePriceUsd: number, isPlus: boolean, tier?: string) => {
  if (!isPlus) return basePriceUsd;
  const discountRate = tier === 'VIP' ? 0.35 : 0.25; // 25% to 35% off
  return Number((basePriceUsd * (1 - discountRate)).toFixed(2));
};

export const calculateCryptoTradingFeeRate = (isPlus: boolean, tier?: string) => {
  if (!isPlus) return 0.015; // 1.5% standard fee
  if (tier === 'VIP') return 0.00; // 0% fee
  if (tier === 'PRO') return 0.00; // 0% fee
  return 0.005; // 0.5% for starter plus
};
