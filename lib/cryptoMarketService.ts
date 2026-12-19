import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';
import { awardGamificationXp, getGamificationState, spendStorePoints } from './gamification';
import { getUserWallet, logTransaction, requestBankCashout } from './paymentService';
import { getUserSubscription, calculateCryptoTradingFeeRate } from './subscriptionService';

export interface CryptoCoin {
  symbol: string;
  name: string;
  category: 'Core Protocol' | 'AI & Neural' | 'Security & SOC' | 'Cloud Edge' | 'Governance';
  basePrice: number;
  currentPrice: number;
  change24h: number;
  change24hAmount: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  circulatingSupply: number;
  maxSupply: number;
  icon: string;
  color: string;
  gradient: string;
  accentColor: string;
  description: string;
  network: string;
  sentimentScore: number; // 0 - 100
  sentimentLabel: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  aiSignal: 'STRONG_BUY' | 'ACCUMULATE' | 'HOLD' | 'TAKE_PROFIT' | 'REDUCE_RISK';
  aiConfidence: number;
  aiTarget24h: number;
  aiTarget7d: number;
  rsi: number;
  macdSignal: 'BULLISH_CROSS' | 'BEARISH_CROSS' | 'NEUTRAL';
}

export interface CandleData {
  time: number;
  timestampStr: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma20?: number;
  ma50?: number;
  upperBand?: number;
  lowerBand?: number;
  rsi?: number;
  macd?: number;
  macdSignalVal?: number;
  macdHist?: number;
  predictedPrice?: number;
  predictionUpper?: number;
  predictionLower?: number;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
  depthPercent: number;
}

export interface OrderBook {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  spread: number;
  spreadPercent: number;
}

export interface UserHolding {
  id: string;
  userUid: string;
  coinSymbol: string;
  coinName: string;
  amount: number;
  avgBuyPriceUsd: number;
  totalInvestedUsd: number;
  realizedPnlUsd: number;
  updatedAt: string;
}

export interface CryptoTrade {
  id: string;
  userUid: string;
  coinSymbol: string;
  coinName: string;
  tradeType: 'buy' | 'sell' | 'cashout_points' | 'cashout_bank';
  orderType: 'market' | 'limit' | 'stop_loss';
  amountCoins: number;
  priceUsd: number;
  totalUsd: number;
  feeUsd: number;
  pointsConverted?: number;
  payoutRef?: string;
  pnlUsd?: number;
  pnlPercent?: number;
  status: 'executed' | 'filled' | 'open' | 'cancelled';
  createdAt: string;
}

export const INITIAL_COINS: CryptoCoin[] = [
  {
    symbol: 'JNCX',
    name: 'JINCX Protocol Core',
    category: 'Core Protocol',
    basePrice: 42.50,
    currentPrice: 44.82,
    change24h: 5.46,
    change24hAmount: 2.32,
    high24h: 46.10,
    low24h: 41.90,
    volume24h: 3840250,
    marketCap: 448200000,
    circulatingSupply: 10000000,
    maxSupply: 21000000,
    icon: '💎',
    color: 'indigo',
    gradient: 'from-indigo-600 via-blue-600 to-cyan-500',
    accentColor: '#6366f1',
    description: 'The sovereign reserve asset of JINCX IO. Powers compute settlement, developer grants, and store merchandise checkout.',
    network: 'JINCX Layer-1 Testnet',
    sentimentScore: 78,
    sentimentLabel: 'Greed',
    aiSignal: 'STRONG_BUY',
    aiConfidence: 91.4,
    aiTarget24h: 47.20,
    aiTarget7d: 54.80,
    rsi: 61.5,
    macdSignal: 'BULLISH_CROSS'
  },
  {
    symbol: 'JNCX-AI',
    name: 'Neural Matrix Compute',
    category: 'AI & Neural',
    basePrice: 18.20,
    currentPrice: 21.45,
    change24h: 17.85,
    change24hAmount: 3.25,
    high24h: 22.80,
    low24h: 17.90,
    volume24h: 2150800,
    marketCap: 107250000,
    circulatingSupply: 5000000,
    maxSupply: 15000000,
    icon: '🧠',
    color: 'purple',
    gradient: 'from-purple-600 via-pink-600 to-rose-500',
    accentColor: '#a855f7',
    description: 'Powers autonomous AI agent swarms, Gemini multi-turn inference pipelines, and neural synthesis tasks across the developer mesh.',
    network: 'JINCX Neural Rollup',
    sentimentScore: 86,
    sentimentLabel: 'Extreme Greed',
    aiSignal: 'ACCUMULATE',
    aiConfidence: 88.7,
    aiTarget24h: 23.50,
    aiTarget7d: 29.00,
    rsi: 69.2,
    macdSignal: 'BULLISH_CROSS'
  },
  {
    symbol: 'JNCX-SOC',
    name: 'Zero-Trust Cyber Shield',
    category: 'Security & SOC',
    basePrice: 8.75,
    currentPrice: 9.15,
    change24h: 4.57,
    change24hAmount: 0.40,
    high24h: 9.40,
    low24h: 8.60,
    volume24h: 940300,
    marketCap: 45750000,
    circulatingSupply: 5000000,
    maxSupply: 10000000,
    icon: '🛡️',
    color: 'emerald',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    accentColor: '#10b981',
    description: 'Backs automated security audits, penetration testing verify bounties, and zero-trust packet inspector nodes.',
    network: 'JINCX Sentinel Chain',
    sentimentScore: 65,
    sentimentLabel: 'Greed',
    aiSignal: 'ACCUMULATE',
    aiConfidence: 84.1,
    aiTarget24h: 9.65,
    aiTarget7d: 11.20,
    rsi: 54.8,
    macdSignal: 'NEUTRAL'
  },
  {
    symbol: 'JNCX-GRID',
    name: 'Distributed Cloud Edge',
    category: 'Cloud Edge',
    basePrice: 14.30,
    currentPrice: 13.85,
    change24h: -3.14,
    change24hAmount: -0.45,
    high24h: 14.80,
    low24h: 13.50,
    volume24h: 1220400,
    marketCap: 69250000,
    circulatingSupply: 5000000,
    maxSupply: 12000000,
    icon: '⚡',
    color: 'amber',
    gradient: 'from-amber-500 via-orange-600 to-red-500',
    accentColor: '#f59e0b',
    description: 'Powers distributed edge container execution, WebAssembly sandboxes, and low-latency API gateway routing.',
    network: 'JINCX Edge Mesh',
    sentimentScore: 48,
    sentimentLabel: 'Neutral',
    aiSignal: 'HOLD',
    aiConfidence: 76.5,
    aiTarget24h: 14.20,
    aiTarget7d: 16.50,
    rsi: 43.1,
    macdSignal: 'NEUTRAL'
  },
  {
    symbol: 'JNCX-DEV',
    name: 'Open Source Governance',
    category: 'Governance',
    basePrice: 3.40,
    currentPrice: 3.92,
    change24h: 15.29,
    change24hAmount: 0.52,
    high24h: 4.15,
    low24h: 3.30,
    volume24h: 680500,
    marketCap: 19600000,
    circulatingSupply: 5000000,
    maxSupply: 20000000,
    icon: '🔥',
    color: 'rose',
    gradient: 'from-rose-500 via-pink-600 to-indigo-600',
    accentColor: '#f43f5e',
    description: 'Community token used for developer grants, forum tipping, and voting on architectural roadmap milestones.',
    network: 'JINCX Governance DAO',
    sentimentScore: 82,
    sentimentLabel: 'Extreme Greed',
    aiSignal: 'STRONG_BUY',
    aiConfidence: 89.9,
    aiTarget24h: 4.40,
    aiTarget7d: 5.60,
    rsi: 66.4,
    macdSignal: 'BULLISH_CROSS'
  }
];

// Helper to generate realistic historical OHLC data
export const generateHistoricalCandles = (coin: CryptoCoin, timeframe: '1m' | '5m' | '15m' | '1h' | '1D' | '1W', count: number = 60): CandleData[] => {
  const candles: CandleData[] = [];
  const now = Date.now();
  let intervalMs = 60 * 1000;
  if (timeframe === '5m') intervalMs = 5 * 60 * 1000;
  if (timeframe === '15m') intervalMs = 15 * 60 * 1000;
  if (timeframe === '1h') intervalMs = 60 * 60 * 1000;
  if (timeframe === '1D') intervalMs = 24 * 60 * 60 * 1000;
  if (timeframe === '1W') intervalMs = 7 * 24 * 60 * 60 * 1000;

  let currentPrice = coin.basePrice * (1 + (coin.change24h / 100) * 0.4);
  const volatility = coin.symbol === 'JNCX-AI' || coin.symbol === 'JNCX-DEV' ? 0.022 : 0.012;

  const rawPrices: number[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const time = now - i * intervalMs;
    const dateObj = new Date(time);
    const timestampStr = timeframe === '1D' || timeframe === '1W' 
      ? `${dateObj.getMonth() + 1}/${dateObj.getDate()}`
      : `${dateObj.getHours().toString().padStart(2, '0')}:${dateObj.getMinutes().toString().padStart(2, '0')}`;

    const randomChange = (Math.random() - 0.48) * volatility;
    const open = currentPrice;
    currentPrice = Math.max(0.1, open * (1 + randomChange));
    const high = Math.max(open, currentPrice) * (1 + Math.random() * (volatility * 0.8));
    const low = Math.min(open, currentPrice) * (1 - Math.random() * (volatility * 0.8));
    const close = currentPrice;
    const volume = Math.floor(coin.volume24h / (count * 1.5) * (0.6 + Math.random() * 0.8));

    rawPrices.push(close);

    candles.push({
      time,
      timestampStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });
  }

  // Calculate technical indicators (SMA, Bollinger, RSI, MACD, AI Prediction)
  for (let i = 0; i < candles.length; i++) {
    // 20 SMA
    if (i >= 19) {
      const slice20 = rawPrices.slice(i - 19, i + 1);
      const avg20 = slice20.reduce((a, b) => a + b, 0) / 20;
      candles[i].ma20 = Number(avg20.toFixed(2));

      // Std Dev for Bollinger Bands
      const variance = slice20.reduce((sum, p) => sum + Math.pow(p - avg20, 2), 0) / 20;
      const stdDev = Math.sqrt(variance);
      candles[i].upperBand = Number((avg20 + stdDev * 2).toFixed(2));
      candles[i].lowerBand = Number((avg20 - stdDev * 2).toFixed(2));
    } else {
      candles[i].ma20 = candles[i].close;
      candles[i].upperBand = Number((candles[i].close * 1.04).toFixed(2));
      candles[i].lowerBand = Number((candles[i].close * 0.96).toFixed(2));
    }

    // 50 SMA
    if (i >= 49) {
      const slice50 = rawPrices.slice(i - 49, i + 1);
      const avg50 = slice50.reduce((a, b) => a + b, 0) / 50;
      candles[i].ma50 = Number(avg50.toFixed(2));
    } else {
      candles[i].ma50 = candles[i].close;
    }

    // RSI (approx)
    const rsiBase = coin.rsi || 58;
    const jitter = Math.sin(i * 0.4) * 8 + (candles[i].close > candles[i].open ? 3 : -3);
    candles[i].rsi = Math.min(95, Math.max(15, Number((rsiBase + jitter).toFixed(1))));

    // MACD approximation
    const macdVal = (candles[i].close - (candles[i].ma20 || candles[i].close)) * 1.2;
    candles[i].macd = Number(macdVal.toFixed(2));
    candles[i].macdSignalVal = Number((macdVal * 0.7).toFixed(2));
    candles[i].macdHist = Number((macdVal - (candles[i].macdSignalVal || 0)).toFixed(2));

    // AI Prediction Cone Future Projected Point
    const progressFactor = i / candles.length;
    const projectedGrowth = (coin.aiTarget24h - coin.currentPrice) * progressFactor;
    const predPrice = candles[i].close + projectedGrowth;
    candles[i].predictedPrice = Number(predPrice.toFixed(2));
    candles[i].predictionUpper = Number((predPrice * (1 + 0.035 * (1 + progressFactor))).toFixed(2));
    candles[i].predictionLower = Number((predPrice * (1 - 0.035 * (1 + progressFactor))).toFixed(2));
  }

  return candles;
};

// Generate realistic Order Book bids and asks
export const generateOrderBook = (currentPrice: number): OrderBook => {
  const bids: OrderBookEntry[] = [];
  const asks: OrderBookEntry[] = [];
  const levels = 8;
  const spread = currentPrice * 0.0008; // tight 0.08% spread

  let cumulativeBidVol = 0;
  for (let i = 0; i < levels; i++) {
    const price = currentPrice - spread - (i * currentPrice * 0.002);
    const amount = Number((Math.random() * 80 + 15).toFixed(2));
    cumulativeBidVol += amount;
    bids.push({
      price: Number(price.toFixed(2)),
      amount,
      total: Number((price * amount).toFixed(2)),
      depthPercent: Math.min(100, Math.round((cumulativeBidVol / 500) * 100))
    });
  }

  let cumulativeAskVol = 0;
  for (let i = 0; i < levels; i++) {
    const price = currentPrice + spread + (i * currentPrice * 0.002);
    const amount = Number((Math.random() * 80 + 15).toFixed(2));
    cumulativeAskVol += amount;
    asks.push({
      price: Number(price.toFixed(2)),
      amount,
      total: Number((price * amount).toFixed(2)),
      depthPercent: Math.min(100, Math.round((cumulativeAskVol / 500) * 100))
    });
  }

  return {
    bids,
    asks,
    spread: Number((spread * 2).toFixed(3)),
    spreadPercent: Number(((spread * 2 / currentPrice) * 100).toFixed(3))
  };
};

const LOCAL_STORAGE_HOLDINGS_KEY = 'jincx_sim_crypto_holdings';
const LOCAL_STORAGE_TRADES_KEY = 'jincx_sim_crypto_trades';

// Get User Holdings
export const getUserCryptoHoldings = async (uid: string): Promise<UserHolding[]> => {
  if (!uid) return [];

  try {
    const holdingsCol = collection(db, 'crypto_holdings');
    const q = query(holdingsCol, where('userUid', '==', uid));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const list: UserHolding[] = [];
      snap.forEach(d => list.push(d.data() as UserHolding));
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`, JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Holdings Firestore fetch fallback', err);
  }

  // Local storage fallback
  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`);
    if (local) {
      try {
        return JSON.parse(local) as UserHolding[];
      } catch (e) {
        // ignore
      }
    }
  }

  // Default demo starter holdings for new users
  const defaultHoldings: UserHolding[] = [
    {
      id: `${uid}_JNCX`,
      userUid: uid,
      coinSymbol: 'JNCX',
      coinName: 'JINCX Protocol Core',
      amount: 15.0,
      avgBuyPriceUsd: 40.20,
      totalInvestedUsd: 603.00,
      realizedPnlUsd: 45.50,
      updatedAt: new Date().toISOString()
    },
    {
      id: `${uid}_JNCX-AI`,
      userUid: uid,
      coinSymbol: 'JNCX-AI',
      coinName: 'Neural Matrix Compute',
      amount: 50.0,
      avgBuyPriceUsd: 17.50,
      totalInvestedUsd: 875.00,
      realizedPnlUsd: 112.00,
      updatedAt: new Date().toISOString()
    }
  ];

  return defaultHoldings;
};

// Get User Trade Transactions
export const getUserCryptoTrades = async (uid: string): Promise<CryptoTrade[]> => {
  if (!uid) return [];

  try {
    const tradesCol = collection(db, 'crypto_trades');
    const q = query(tradesCol, where('userUid', '==', uid), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const list: CryptoTrade[] = [];
      snap.forEach(d => list.push(d.data() as CryptoTrade));
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${LOCAL_STORAGE_TRADES_KEY}_${uid}`, JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Trades Firestore fetch fallback', err);
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(`${LOCAL_STORAGE_TRADES_KEY}_${uid}`);
    if (local) {
      try {
        return JSON.parse(local) as CryptoTrade[];
      } catch (e) {
        // ignore
      }
    }
  }

  return [];
};

// Execute Buy or Sell Trade
export const executeCryptoTrade = async (params: {
  uid: string;
  coinSymbol: string;
  coinName: string;
  tradeType: 'buy' | 'sell';
  orderType: 'market' | 'limit' | 'stop_loss';
  amountCoins: number;
  priceUsd: number;
  usePoints?: boolean;
}): Promise<{ success: boolean; trade?: CryptoTrade; error?: string }> => {
  const { uid, coinSymbol, coinName, tradeType, orderType, amountCoins, priceUsd, usePoints } = params;

  if (amountCoins <= 0 || priceUsd <= 0) {
    return { success: false, error: 'Invalid trade volume or price.' };
  }

  const totalUsd = Number((amountCoins * priceUsd).toFixed(2));
  const sub = await getUserSubscription(uid);
  const isPlus = !!sub && sub.status === 'active';
  const feeRate = calculateCryptoTradingFeeRate(isPlus, sub?.tier);
  const feeUsd = Number((totalUsd * feeRate).toFixed(2));
  const netTotalUsd = tradeType === 'buy' ? totalUsd + feeUsd : totalUsd - feeUsd;

  const holdings = await getUserCryptoHoldings(uid);
  let existingHolding = holdings.find(h => h.coinSymbol === coinSymbol);

  if (tradeType === 'buy') {
    // If buying with Points
    if (usePoints) {
      const pointsCost = Math.round(netTotalUsd * 100);
      const gameState = await getGamificationState(uid);
      if (gameState.points < pointsCost) {
        return {
          success: false,
          error: `Insufficient store points (${gameState.points.toLocaleString()} PTS). Needed: ${pointsCost.toLocaleString()} PTS.`
        };
      }
      await spendStorePoints(uid, pointsCost, `Sim Crypto Buy: ${amountCoins} ${coinSymbol}`);
    } else {
      // Buying with Cash Wallet
      const wallet = await getUserWallet(uid);
      if (wallet.cashBalance < netTotalUsd) {
        return {
          success: false,
          error: `Insufficient USD Cash Wallet balance ($${wallet.cashBalance.toFixed(2)} USD). Needed: $${netTotalUsd.toFixed(2)} USD.`
        };
      }
      // Deduct from wallet
      const newBalance = wallet.cashBalance - netTotalUsd;
      try {
        await setDoc(doc(db, 'user_wallets', uid), {
          cashBalance: newBalance,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Wallet debit fallback', e);
      }
    }

    // Update Holding
    const newAmount = (existingHolding ? existingHolding.amount : 0) + amountCoins;
    const newTotalInvested = (existingHolding ? existingHolding.totalInvestedUsd : 0) + totalUsd;
    const newAvgBuyPrice = Number((newTotalInvested / newAmount).toFixed(2));

    const updatedHolding: UserHolding = {
      id: `${uid}_${coinSymbol}`,
      userUid: uid,
      coinSymbol,
      coinName,
      amount: Number(newAmount.toFixed(4)),
      avgBuyPriceUsd: newAvgBuyPrice,
      totalInvestedUsd: Number(newTotalInvested.toFixed(2)),
      realizedPnlUsd: existingHolding ? existingHolding.realizedPnlUsd : 0,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'crypto_holdings', updatedHolding.id), updatedHolding, { merge: true });
    } catch (e) {
      console.warn('Holding save fallback', e);
    }

    // Update local cache
    const updatedHoldingsList = holdings.filter(h => h.coinSymbol !== coinSymbol).concat(updatedHolding);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`, JSON.stringify(updatedHoldingsList));
    }
  } else {
    // Selling coins
    if (!existingHolding || existingHolding.amount < amountCoins) {
      const currentAmt = existingHolding ? existingHolding.amount : 0;
      return {
        success: false,
        error: `Insufficient ${coinSymbol} balance (${currentAmt}). Attempted to sell ${amountCoins}.`
      };
    }

    const costBasis = existingHolding.avgBuyPriceUsd * amountCoins;
    const tradePnlUsd = totalUsd - costBasis - feeUsd;
    const newAmount = existingHolding.amount - amountCoins;
    const newTotalInvested = Math.max(0, existingHolding.totalInvestedUsd - costBasis);
    const newRealizedPnl = (existingHolding.realizedPnlUsd || 0) + tradePnlUsd;

    const updatedHolding: UserHolding = {
      ...existingHolding,
      amount: Number(newAmount.toFixed(4)),
      totalInvestedUsd: Number(newTotalInvested.toFixed(2)),
      realizedPnlUsd: Number(newRealizedPnl.toFixed(2)),
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'crypto_holdings', updatedHolding.id), updatedHolding, { merge: true });
    } catch (e) {
      console.warn('Holding save fallback', e);
    }

    // Credit proceeds to cash wallet
    const wallet = await getUserWallet(uid);
    const newBalance = wallet.cashBalance + netTotalUsd;
    try {
      await setDoc(doc(db, 'user_wallets', uid), {
        cashBalance: newBalance,
        totalEarned: wallet.totalEarned + (tradePnlUsd > 0 ? tradePnlUsd : 0),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Wallet credit fallback', e);
    }

    const updatedHoldingsList = holdings.filter(h => h.coinSymbol !== coinSymbol).concat(updatedHolding);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`, JSON.stringify(updatedHoldingsList));
    }
  }

  // Create Trade Record
  const tradeId = `trade_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const trade: CryptoTrade = {
    id: tradeId,
    userUid: uid,
    coinSymbol,
    coinName,
    tradeType,
    orderType,
    amountCoins,
    priceUsd,
    totalUsd,
    feeUsd,
    status: 'executed',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'crypto_trades', tradeId), trade);
  } catch (e) {
    console.warn('Trade save fallback', e);
  }

  // Save to local trades
  if (typeof window !== 'undefined') {
    const existingTrades = await getUserCryptoTrades(uid);
    const updatedTrades = [trade, ...existingTrades];
    localStorage.setItem(`${LOCAL_STORAGE_TRADES_KEY}_${uid}`, JSON.stringify(updatedTrades));
  }

  // Award XP for active trading
  await awardGamificationXp(uid, 'CRYPTO_TRADE', `Executed ${tradeType.toUpperCase()} ${amountCoins} ${coinSymbol}`);

  // Broadcast events
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jincx_crypto_holdings_updated'));
    window.dispatchEvent(new CustomEvent('jincx_wallet_updated'));
    window.dispatchEvent(new CustomEvent('jincx_points_updated'));
  }

  return { success: true, trade };
};

// Cashout Crypto Holding directly into JINCX Store Points
export const cashoutCryptoToPoints = async (params: {
  uid: string;
  coinSymbol: string;
  coinName: string;
  amountCoins: number;
  priceUsd: number;
}): Promise<{ success: boolean; pointsCredited?: number; error?: string }> => {
  const { uid, coinSymbol, coinName, amountCoins, priceUsd } = params;

  const holdings = await getUserCryptoHoldings(uid);
  const holding = holdings.find(h => h.coinSymbol === coinSymbol);

  if (!holding || holding.amount < amountCoins || amountCoins <= 0) {
    return { success: false, error: `Insufficient ${coinSymbol} balance to cash out.` };
  }

  const sub = await getUserSubscription(uid);
  const isPlus = !!sub && sub.status === 'active';
  const multiplier = isPlus ? (sub?.tier === 'VIP' ? 1.5 : 1.25) : 1.0; // Bonus points for IO+ members

  const grossUsd = Number((amountCoins * priceUsd).toFixed(2));
  // 100 PTS per $1.00 USD
  const basePoints = Math.round(grossUsd * 100);
  const pointsCredited = Math.round(basePoints * multiplier);

  // Deduct coins from holding
  const costBasis = holding.avgBuyPriceUsd * amountCoins;
  const pnlUsd = grossUsd - costBasis;
  const newAmount = holding.amount - amountCoins;
  const newTotalInvested = Math.max(0, holding.totalInvestedUsd - costBasis);
  const newRealizedPnl = (holding.realizedPnlUsd || 0) + pnlUsd;

  const updatedHolding: UserHolding = {
    ...holding,
    amount: Number(newAmount.toFixed(4)),
    totalInvestedUsd: Number(newTotalInvested.toFixed(2)),
    realizedPnlUsd: Number(newRealizedPnl.toFixed(2)),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'crypto_holdings', updatedHolding.id), updatedHolding, { merge: true });
  } catch (e) {
    console.warn('Holding update fallback', e);
  }

  // Credit Store Points
  await awardGamificationXp(uid, 'CRYPTO_TRADE', `Crypto Cashout: ${amountCoins} ${coinSymbol} ($${grossUsd} USD)`, undefined, pointsCredited);

  // Record Trade
  const tradeId = `cashout_pts_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const trade: CryptoTrade = {
    id: tradeId,
    userUid: uid,
    coinSymbol,
    coinName,
    tradeType: 'cashout_points',
    orderType: 'market',
    amountCoins,
    priceUsd,
    totalUsd: grossUsd,
    feeUsd: 0,
    pointsConverted: pointsCredited,
    pnlUsd,
    status: 'executed',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'crypto_trades', tradeId), trade);
  } catch (e) {
    console.warn('Trade save fallback', e);
  }

  if (typeof window !== 'undefined') {
    const updatedHoldingsList = holdings.filter(h => h.coinSymbol !== coinSymbol).concat(updatedHolding);
    localStorage.setItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`, JSON.stringify(updatedHoldingsList));
    const existingTrades = await getUserCryptoTrades(uid);
    localStorage.setItem(`${LOCAL_STORAGE_TRADES_KEY}_${uid}`, JSON.stringify([trade, ...existingTrades]));
    window.dispatchEvent(new CustomEvent('jincx_crypto_holdings_updated'));
    window.dispatchEvent(new CustomEvent('jincx_points_updated'));
  }

  return { success: true, pointsCredited };
};

// Cashout Crypto Holding directly to Bank Account (USD Transfer)
export const cashoutCryptoToBank = async (params: {
  uid: string;
  userName: string;
  userEmail: string;
  coinSymbol: string;
  coinName: string;
  amountCoins: number;
  priceUsd: number;
  bankName: string;
  accountMasked: string;
  routingNumber: string;
  payoutMethod?: 'ach_direct_deposit' | 'debit_card_instant' | 'paypal';
}): Promise<{ success: boolean; netUsd?: number; payoutRef?: string; error?: string }> => {
  const { uid, userName, userEmail, coinSymbol, coinName, amountCoins, priceUsd, bankName, accountMasked, routingNumber, payoutMethod = 'ach_direct_deposit' } = params;

  const holdings = await getUserCryptoHoldings(uid);
  const holding = holdings.find(h => h.coinSymbol === coinSymbol);

  if (!holding || holding.amount < amountCoins || amountCoins <= 0) {
    return { success: false, error: `Insufficient ${coinSymbol} balance to cash out.` };
  }

  const sub = await getUserSubscription(uid);
  const isPlus = !!sub && sub.status === 'active';
  const grossUsd = Number((amountCoins * priceUsd).toFixed(2));
  const feeUsd = isPlus ? 0.00 : (payoutMethod === 'debit_card_instant' ? Math.max(1.50, grossUsd * 0.015) : 0.00);
  const netUsd = Number((grossUsd - feeUsd).toFixed(2));

  // Deduct coins from holding
  const costBasis = holding.avgBuyPriceUsd * amountCoins;
  const pnlUsd = grossUsd - costBasis;
  const newAmount = holding.amount - amountCoins;
  const newTotalInvested = Math.max(0, holding.totalInvestedUsd - costBasis);
  const newRealizedPnl = (holding.realizedPnlUsd || 0) + pnlUsd;

  const updatedHolding: UserHolding = {
    ...holding,
    amount: Number(newAmount.toFixed(4)),
    totalInvestedUsd: Number(newTotalInvested.toFixed(2)),
    realizedPnlUsd: Number(newRealizedPnl.toFixed(2)),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'crypto_holdings', updatedHolding.id), updatedHolding, { merge: true });
  } catch (e) {
    console.warn('Holding update fallback', e);
  }

  // Create Payout Request to Bank
  const payoutResult = await requestBankCashout({
    userUid: uid,
    userName: userName || 'Trader',
    userEmail: userEmail || 'trader@jincx.io',
    amountUsd: grossUsd,
    payoutMethod,
    bankAccount: {
      bankName,
      accountNumber: accountMasked,
      routingNumber,
      accountHolder: userName || 'Trader'
    }
  });

  const payoutRef = payoutResult.payout?.id || `payout_${Date.now()}`;

  // Record Trade
  const tradeId = `cashout_bank_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const trade: CryptoTrade = {
    id: tradeId,
    userUid: uid,
    coinSymbol,
    coinName,
    tradeType: 'cashout_bank',
    orderType: 'market',
    amountCoins,
    priceUsd,
    totalUsd: grossUsd,
    feeUsd,
    payoutRef,
    pnlUsd,
    status: 'executed',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'crypto_trades', tradeId), trade);
  } catch (e) {
    console.warn('Trade save fallback', e);
  }

  if (typeof window !== 'undefined') {
    const updatedHoldingsList = holdings.filter(h => h.coinSymbol !== coinSymbol).concat(updatedHolding);
    localStorage.setItem(`${LOCAL_STORAGE_HOLDINGS_KEY}_${uid}`, JSON.stringify(updatedHoldingsList));
    const existingTrades = await getUserCryptoTrades(uid);
    localStorage.setItem(`${LOCAL_STORAGE_TRADES_KEY}_${uid}`, JSON.stringify([trade, ...existingTrades]));
    window.dispatchEvent(new CustomEvent('jincx_crypto_holdings_updated'));
    window.dispatchEvent(new CustomEvent('jincx_wallet_updated'));
  }

  return { success: true, netUsd, payoutRef };
};
