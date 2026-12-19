import React, { useState, useEffect } from 'react';
import { 
  X, Coins, Sparkles, Zap, CreditCard, DollarSign, Gift, 
  ArrowRight, Check, Copy, TrendingUp, ShieldCheck, QrCode, 
  Cpu, Flame, RefreshCw, Star, Layers, Shuffle, Key, ExternalLink,
  ChevronRight, Award, Lock, Unlock, CheckCircle2, Wallet
} from 'lucide-react';
import { 
  POINT_CARD_TIERS, PointCardTier, PointCard, 
  buyPointCard, redeemPointCard, getUserPointCards, 
  getLiveCryptoMarketStats, usdToPoints, pointsToUsd 
} from '../lib/pointCardService';
import { getGamificationState } from '../lib/gamification';
import { getUserWallet, UserWallet } from '../lib/paymentService';

interface PointCardsCryptoModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userName?: string;
  userEmail?: string;
  initialTab?: 'buy' | 'redeem' | 'terminal' | 'vault';
}

export const PointCardsCryptoModal: React.FC<PointCardsCryptoModalProps> = ({
  isOpen,
  onClose,
  userUid = 'guest_dev_user',
  userName = 'Anthony Pate',
  userEmail = 'dev@jincx.io',
  initialTab = 'buy'
}) => {
  const [activeTab, setActiveTab] = useState<'buy' | 'redeem' | 'terminal' | 'vault'>(initialTab);
  const [selectedTier, setSelectedTier] = useState<PointCardTier>(POINT_CARD_TIERS[1]); // $5 default
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet_balance' | 'apple_pay'>('card');
  const [instantRedeemOnBuy, setInstantRedeemOnBuy] = useState(true);
  
  // Balances
  const [userPoints, setUserPoints] = useState<number>(1250);
  const [userWallet, setUserWallet] = useState<UserWallet | null>(null);
  const [userCards, setUserCards] = useState<PointCard[]>([]);
  
  // Market Stats
  const [marketStats, setMarketStats] = useState(getLiveCryptoMarketStats());
  
  // Interactive Converter
  const [converterUsd, setConverterUsd] = useState<number>(10);
  const [converterPoints, setConverterPoints] = useState<number>(1000);
  
  // Purchasing State
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchasedCard, setPurchasedCard] = useState<PointCard | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  
  // Redemption State
  const [inputPin, setInputPin] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redemptionResult, setRedemptionResult] = useState<{ success: boolean; pointsCredited?: number; card?: PointCard; error?: string } | null>(null);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  // Scratch card reveal animation
  const [isScratching, setIsScratching] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      loadData();
      setActiveTab(initialTab);
    }
  }, [isOpen, userUid, initialTab]);

  // Market live ticker interval
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setMarketStats(getLiveCryptoMarketStats());
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const loadData = async () => {
    const [gameState, wallet, cards] = await Promise.all([
      getGamificationState(userUid),
      getUserWallet(userUid),
      getUserPointCards(userUid)
    ]);
    setUserPoints(gameState.points || 1250);
    setUserWallet(wallet);
    setUserCards(cards);
  };

  const handleUsdChange = (val: number) => {
    setConverterUsd(val);
    setConverterPoints(usdToPoints(val));
  };

  const handlePointsChange = (val: number) => {
    setConverterPoints(val);
    setConverterUsd(pointsToUsd(val));
  };

  const handleBuyCard = async () => {
    setIsPurchasing(true);
    setPurchaseError(null);

    try {
      const res = await buyPointCard({
        userUid,
        userName,
        userEmail,
        tierId: selectedTier.id,
        paymentMethod,
        instantRedeem: instantRedeemOnBuy
      });

      if (!res.success || !res.card) {
        setPurchaseError(res.error || 'Card minting failed. Please try again.');
        setIsPurchasing(false);
        return;
      }

      setPurchasedCard(res.card);
      setPurchaseSuccess(true);
      await loadData();
    } catch (err: any) {
      setPurchaseError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleRedeemPin = async (pinToUse?: string) => {
    const pin = pinToUse || inputPin;
    if (!pin.trim()) return;

    setIsRedeeming(true);
    setRedemptionResult(null);

    try {
      const res = await redeemPointCard({
        pinCode: pin,
        userUid,
        userName
      });

      setRedemptionResult(res);
      if (res.success) {
        setInputPin('');
        await loadData();
      }
    } catch (e: any) {
      setRedemptionResult({ success: false, error: e.message || 'Failed to redeem PIN.' });
    } finally {
      setIsRedeeming(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPin(text);
    setTimeout(() => setCopiedPin(null), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white custom-scrollbar flex flex-col justify-between">
        
        {/* Modal Top Header */}
        <div className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <Coins className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight uppercase font-mono">
                  JINCX Point Cards &amp; Crypto Hub
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/50">
                  $JNCX TOKEN
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                100 PTS = $1.00 USD • Random lucky yield rolls • Digital Scratch Cards &amp; Split Payments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Point Balance Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 text-amber-900 dark:text-amber-200">
              <span className="text-xs">🪙</span>
              <div className="text-left leading-none font-mono">
                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 block uppercase">Balance</span>
                <span className="text-xs font-black">{userPoints.toLocaleString()} PTS (${(userPoints * 0.01).toFixed(2)})</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Crypto Micro-Ticker Bar */}
        <div className="px-6 py-2 bg-slate-900 text-slate-300 text-[11px] font-mono flex items-center justify-between border-b border-slate-800 overflow-x-auto gap-4 whitespace-nowrap">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>JNCX/USD: {marketStats.ptsPerUsd} PTS / $1.00</span>
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">
              24h Vol: <strong className="text-white">${marketStats.volume24hUsd.toLocaleString()}</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">
              Staking Yield: <strong className="text-amber-400">{marketStats.stakingApy}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-indigo-400">
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>Block #{marketStats.blockHeight} • Gas-Free L2 Rollup</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/30 overflow-x-auto gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => { setActiveTab('buy'); setPurchaseSuccess(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'buy'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Buy Point Cards ($USD)</span>
            </button>

            <button
              onClick={() => setActiveTab('redeem')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'redeem'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Scratch &amp; Redeem PIN</span>
            </button>

            <button
              onClick={() => setActiveTab('terminal')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'terminal'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>$JNCX Crypto Terminal</span>
            </button>

            <button
              onClick={() => setActiveTab('vault')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'vault'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>My Cards Vault ({userCards.length})</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex-1 space-y-6">

          {/* TAB 1: BUY POINT CARDS */}
          {activeTab === 'buy' && (
            <div>
              {!purchaseSuccess ? (
                <div className="space-y-6">
                  
                  {/* Banner / Explanation */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-emerald-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Cryptographic Point Cards Pegged to Real USD Bills</span>
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        Each card guarantees a minimum 100 PTS per $1.00 USD, plus a random lucky minting roll granting up to +60% bonus points!
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg font-bold border border-emerald-300 dark:border-emerald-700/50">
                        Zero Gas Fees
                      </span>
                    </div>
                  </div>

                  {/* Card Denomination Tier Grid */}
                  <div>
                    <label className="text-xs font-bold font-mono text-slate-700 dark:text-slate-300 uppercase block mb-3">
                      Select Point Card Denomination:
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {POINT_CARD_TIERS.map((tier) => {
                        const isSelected = selectedTier.id === tier.id;
                        return (
                          <div
                            key={tier.id}
                            onClick={() => setSelectedTier(tier)}
                            className={`cursor-pointer rounded-2xl p-3.5 border transition-all duration-200 flex flex-col justify-between relative overflow-hidden ${
                              isSelected
                                ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-600 dark:border-indigo-400 shadow-md ring-2 ring-indigo-500/20 scale-[1.02]'
                                : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            {tier.popular && (
                              <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[8px] font-mono font-bold px-2 py-0.5 rounded-bl-lg">
                                POPULAR
                              </span>
                            )}

                            <div>
                              <div className="text-xl mb-1">{tier.icon}</div>
                              <div className="text-base font-black font-mono text-slate-900 dark:text-white">
                                ${tier.denominationUsd.toFixed(0)} <span className="text-xs font-normal text-slate-500">USD</span>
                              </div>
                              <div className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono mt-0.5">
                                {tier.basePoints.toLocaleString()} <span className="text-[10px]">BASE PTS</span>
                              </div>
                            </div>

                            <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                              <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                                +{tier.minBonusPercent}% ~ +{tier.maxBonusPercent}% Roll
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3D Holographic Point Card Preview */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    
                    {/* Visual Card */}
                    <div className="lg:col-span-6">
                      <div className={`relative aspect-[1.6/1] rounded-3xl p-6 text-white bg-gradient-to-br ${selectedTier.colorClass} shadow-2xl border border-white/20 overflow-hidden flex flex-col justify-between transform hover:scale-[1.02] transition-transform`}>
                        
                        {/* Shimmer / Holographic lines overlay */}
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/25 via-transparent to-black/40 pointer-events-none" />
                        <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                        {/* Top Card Row */}
                        <div className="relative z-10 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-sm">
                              {selectedTier.icon}
                            </div>
                            <div>
                              <div className="text-xs font-black tracking-wider uppercase font-mono">
                                JINCX CRYPTO CARD
                              </div>
                              <span className="text-[9px] text-white/80 font-mono">
                                NEURAL BITS TOKEN • LAYER-2
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md text-[10px] font-mono font-bold border border-white/20">
                              ${selectedTier.denominationUsd.toFixed(2)} USD BILL
                            </span>
                          </div>
                        </div>

                        {/* Chip & NFC icon */}
                        <div className="relative z-10 flex items-center gap-3 my-auto">
                          <div className="w-11 h-8 rounded-md bg-gradient-to-tr from-amber-200 via-yellow-100 to-amber-300 border border-amber-400 shadow-inner flex items-center justify-center">
                            <div className="w-6 h-5 border border-amber-600/40 rounded-xs grid grid-cols-2 gap-0.5 p-0.5">
                              <div className="bg-amber-600/20"></div>
                              <div className="bg-amber-600/20"></div>
                              <div className="bg-amber-600/20"></div>
                              <div className="bg-amber-600/20"></div>
                            </div>
                          </div>
                          <div className="text-white/80 font-mono text-[10px]">
                            VERIFIED CRYPTOGRAPHIC PIN PROTECTED
                          </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="relative z-10 flex items-end justify-between">
                          <div>
                            <div className="text-lg sm:text-xl font-black font-mono tracking-tight text-white drop-shadow-md">
                              {selectedTier.basePoints.toLocaleString()} <span className="text-xs text-amber-200 font-bold">+ LUCKY ROLL</span>
                            </div>
                            <div className="text-[10px] font-mono text-white/70 tracking-widest uppercase">
                              JNCX-CARD-••••-••••-••••
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <div className="text-[9px] text-white/70">AUTHORIZED FOR</div>
                            <div className="text-xs font-bold truncate max-w-[120px]">{userName}</div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Checkout & Configuration */}
                    <div className="lg:col-span-6 space-y-4">
                      
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-slate-500 dark:text-slate-400">Card Tier:</span>
                          <span className="font-bold text-slate-900 dark:text-white">{selectedTier.name}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-slate-500 dark:text-slate-400">Guaranteed Base Value:</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400">{selectedTier.basePoints.toLocaleString()} PTS ($1 = 100 PTS)</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-slate-500 dark:text-slate-400">Mint Luck Bonus Yield:</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            +{selectedTier.minBonusPercent}% to +{selectedTier.maxBonusPercent}% Random Bonus
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-mono pt-2 border-t border-slate-200 dark:border-slate-700/60">
                          <span className="font-bold text-slate-700 dark:text-slate-300">Total Purchase Cost:</span>
                          <span className="text-base font-black text-indigo-600 dark:text-indigo-400">${selectedTier.denominationUsd.toFixed(2)} USD</span>
                        </div>
                      </div>

                      {/* Payment Method Select */}
                      <div className="space-y-2">
                        <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase">
                          Payment Method:
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => setPaymentMethod('card')}
                            className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                              paymentMethod === 'card'
                                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>Credit Card</span>
                          </button>

                          <button
                            onClick={() => setPaymentMethod('apple_pay')}
                            className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                              paymentMethod === 'apple_pay'
                                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <Zap className="w-4 h-4" />
                            <span>Apple Pay</span>
                          </button>

                          <button
                            onClick={() => setPaymentMethod('wallet_balance')}
                            className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                              paymentMethod === 'wallet_balance'
                                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <Wallet className="w-4 h-4" />
                            <span>Wallet (${(userWallet?.cashBalance ?? 0).toFixed(2)})</span>
                          </button>
                        </div>
                      </div>

                      {/* Auto Redeem Checkbox */}
                      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                        <input
                          type="checkbox"
                          id="autoRedeem"
                          checked={instantRedeemOnBuy}
                          onChange={(e) => setInstantRedeemOnBuy(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
                        />
                        <label htmlFor="autoRedeem" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                          <strong>Instant Auto-Deposit:</strong> Automatically scratch &amp; credit points to balance immediately upon purchase
                        </label>
                      </div>

                      {purchaseError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs font-mono">
                          {purchaseError}
                        </div>
                      )}

                      {/* Purchase Action Button */}
                      <button
                        onClick={handleBuyCard}
                        disabled={isPurchasing}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        {isPurchasing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Minting &amp; Rolling Bonus Points...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-amber-300" />
                            <span>Buy &amp; Mint {selectedTier.name} (${selectedTier.denominationUsd.toFixed(2)} USD)</span>
                          </>
                        )}
                      </button>

                    </div>

                  </div>

                </div>
              ) : (
                /* Purchase Complete Celebration Screen */
                <div className="py-6 text-center space-y-6 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-400 to-teal-600 text-white mx-auto flex items-center justify-center text-3xl shadow-xl shadow-emerald-500/20">
                    🎉
                  </div>

                  <div>
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                      MINT TRANSACTION CONFIRMED
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                      Point Card Successfully Minted!
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Tx Hash: <code className="text-indigo-600 dark:text-indigo-400">{purchasedCard?.txHash}</code>
                    </p>
                  </div>

                  {/* Lucky Roll Result Highlight */}
                  <div className="max-w-md mx-auto p-5 rounded-2xl bg-gradient-to-b from-amber-500/10 to-indigo-500/10 border border-amber-500/30 text-center space-y-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-amber-700 dark:text-amber-400">
                      LUCKY BONUS YIELD ROLLED
                    </span>
                    <div className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
                      +{purchasedCard?.totalPoints.toLocaleString()} PTS
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                      Base: {purchasedCard?.basePoints} PTS • Lucky Yield: <strong className="text-emerald-600">+{purchasedCard?.bonusPoints} PTS ({Math.round(((purchasedCard?.bonusPoints || 0) / (purchasedCard?.basePoints || 1)) * 100)}% Bonus!)</strong>
                    </div>
                  </div>

                  {/* Voucher PIN Code Display */}
                  <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-900 text-white space-y-2 font-mono">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>VERIFIABLE REDEMPTION PIN:</span>
                      <span className="text-emerald-400">
                        {purchasedCard?.isRedeemed ? 'INSTANTLY REDEEMED' : 'UNREDEEMED VOUCHER'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-slate-800 p-3 rounded-xl border border-slate-700">
                      <span className="text-sm sm:text-base font-black text-amber-400 tracking-wider">
                        {purchasedCard?.pinCode}
                      </span>
                      <button
                        onClick={() => copyToClipboard(purchasedCard?.pinCode || '')}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs text-white font-bold flex items-center gap-1 transition-all"
                      >
                        {copiedPin === purchasedCard?.pinCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedPin === purchasedCard?.pinCode ? 'Copied' : 'Copy PIN'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => setPurchaseSuccess(false)}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all"
                    >
                      Buy Another Card
                    </button>
                    <button
                      onClick={() => setActiveTab('vault')}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md"
                    >
                      View in My Cards Vault
                    </button>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 2: SCRATCH & REDEEM PIN */}
          {activeTab === 'redeem' && (
            <div className="max-w-xl mx-auto space-y-6">
              
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center text-xl">
                  🎁
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Redeem JINCX Point Card or Voucher Code
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter your 16-character card PIN code to credit points immediately to your balance
                </p>
              </div>

              {/* PIN Input Box */}
              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-4">
                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase block mb-1.5">
                    Card PIN Code / Promo Voucher:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. JNCX-10P-8A9F-228K or JINCX-DEV-WELCOME-100"
                    value={inputPin}
                    onChange={(e) => setInputPin(e.target.value.toUpperCase())}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-mono font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Demo PIN quick pills */}
                <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
                  <span className="text-slate-400">Try Sandbox Codes:</span>
                  <button
                    onClick={() => setInputPin('JINCX-DEV-WELCOME-100')}
                    className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors"
                  >
                    WELCOME-100
                  </button>
                  <button
                    onClick={() => setInputPin('BITCOIN-JNCX-1000')}
                    className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors"
                  >
                    BITCOIN-1000
                  </button>
                </div>

                {redemptionResult && (
                  <div className={`p-4 rounded-2xl text-xs font-mono ${
                    redemptionResult.success
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                  }`}>
                    {redemptionResult.success ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Successfully Redeemed +{redemptionResult.pointsCredited?.toLocaleString()} PTS!</span>
                        </div>
                        <p className="text-[11px]">
                          Your new points balance is now {(userPoints + (redemptionResult.pointsCredited || 0)).toLocaleString()} PTS.
                        </p>
                      </div>
                    ) : (
                      <div>{redemptionResult.error}</div>
                    )}
                  </div>
                )}

                <button
                  onClick={() => handleRedeemPin()}
                  disabled={isRedeeming || !inputPin.trim()}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isRedeeming ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Cryptographic PIN...</span>
                    </>
                  ) : (
                    <>
                      <Key className="w-4 h-4" />
                      <span>Redeem PIN &amp; Deposit Points</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          )}

          {/* TAB 3: $JNCX CRYPTO TERMINAL & CONVERTER */}
          {activeTab === 'terminal' && (
            <div className="space-y-6">
              
              {/* Crypto Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Standard Pegged Rate</div>
                  <div className="text-xl font-black font-mono text-slate-900 dark:text-white">
                    100 PTS = $1.00 <span className="text-xs text-slate-500">USD</span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-500 font-bold">
                    1 Point = $0.0100 USD (Fixed Floor)
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Market Capitalization</div>
                  <div className="text-xl font-black font-mono text-slate-900 dark:text-white">
                    ${marketStats.marketCapUsd.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-mono text-indigo-400">
                    Circulating: 148,520,000 $JNCX
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">L2 Staking APY</div>
                  <div className="text-xl font-black font-mono text-amber-500">
                    {marketStats.stakingApy}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    Matrix Developer Yield
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Network Gas Fee</div>
                  <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                    0.00 Gwei
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    100% Platform Subsidized
                  </div>
                </div>

              </div>

              {/* Real-time Interactive USD <-> JNCX Points Converter */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-800/40 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-mono flex items-center gap-2 text-indigo-300">
                    <Shuffle className="w-4 h-4 text-cyan-400" />
                    <span>Instant USD ⇄ JINCX Points Converter</span>
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400">
                    Rate: $1.00 = 100 PTS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  
                  {/* USD Input */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                      USD Amount ($):
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold font-mono">$</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={converterUsd}
                        onChange={(e) => handleUsdChange(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-800/90 border border-slate-700 rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Points Output */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                      Equivalent Points (PTS):
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 font-bold font-mono">🪙</span>
                      <input
                        type="number"
                        min="100"
                        step="100"
                        value={converterPoints}
                        onChange={(e) => handlePointsChange(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-slate-800/90 border border-slate-700 rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Use Points anywhere in JINCX Store or Developer Bounties</span>
                  <button
                    onClick={() => setActiveTab('buy')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition-all"
                  >
                    Buy This Point Card →
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: MY POINT CARDS VAULT */}
          {activeTab === 'vault' && (
            <div className="space-y-4">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                    My Point Cards Vault ({userCards.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All digital point cards minted by your account
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('buy')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
                >
                  + Mint New Card
                </button>
              </div>

              {userCards.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-3 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60">
                  <CreditCard className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">No Point Cards in Vault Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Buy your first cryptographic Point Card to unlock bonus lucky rolls and store discounts.
                  </p>
                  <button
                    onClick={() => setActiveTab('buy')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    Buy $1 or $5 Point Card
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userCards.map((card) => {
                    return (
                      <div
                        key={card.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black font-mono text-slate-900 dark:text-white">
                                ${card.denominationUsd.toFixed(2)} Bill Card
                              </span>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase ${
                                card.isRedeemed 
                                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700/50'
                              }`}>
                                {card.isRedeemed ? 'REDEEMED' : 'ACTIVE / UNSPENT'}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                              Serial: {card.serialNumber}
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <span className="text-base font-black text-amber-600 dark:text-amber-400">
                              {card.totalPoints.toLocaleString()} PTS
                            </span>
                            <span className="block text-[9px] text-emerald-600 font-bold">
                              +{card.bonusPoints} Lucky Yield
                            </span>
                          </div>
                        </div>

                        {/* PIN Code box */}
                        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
                          <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400">
                            {card.pinCode}
                          </span>
                          <button
                            onClick={() => copyToClipboard(card.pinCode)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                            title="Copy PIN Code"
                          >
                            {copiedPin === card.pinCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between text-[11px] font-mono pt-1">
                          <span className="text-slate-400">
                            Purchased: {new Date(card.purchasedAt).toLocaleDateString()}
                          </span>

                          {!card.isRedeemed ? (
                            <button
                              onClick={() => {
                                setInputPin(card.pinCode);
                                setActiveTab('redeem');
                              }}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] transition-all flex items-center gap-1"
                            >
                              <Zap className="w-3 h-3" />
                              <span>Scratch / Redeem</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">
                              Redeemed on {new Date(card.redeemedAt || '').toLocaleDateString()}
                            </span>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default PointCardsCryptoModal;
