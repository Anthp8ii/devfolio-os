import React, { useState, useEffect } from 'react';
import { CryptoCoin, UserHolding, executeCryptoTrade } from '../../lib/cryptoMarketService';
import { UserWallet } from '../../lib/paymentService';
import { GamificationState } from '../../lib/gamification';
import { isUserJincxPlus, getUserSubscription, calculateCryptoTradingFeeRate } from '../../lib/subscriptionService';
import { ArrowDownLeft, ArrowUpRight, Sparkles, Wallet, ShieldCheck, Zap, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CryptoTradePanelProps {
  coin: CryptoCoin;
  userUid: string;
  holding?: UserHolding | null;
  wallet: UserWallet;
  gameState: GamificationState;
  onTradeSuccess: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenCashoutModal: () => void;
}

export const CryptoTradePanel: React.FC<CryptoTradePanelProps> = ({
  coin,
  userUid,
  holding,
  wallet,
  gameState,
  onTradeSuccess,
  onOpenSubscriptionModal,
  onOpenCashoutModal
}) => {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit' | 'stop_loss'>('market');
  const [paymentSource, setPaymentSource] = useState<'cash' | 'points'>('cash');
  const [amountCoins, setAmountCoins] = useState<number>(1.0);
  const [customPrice, setCustomPrice] = useState<number>(coin.currentPrice);
  const [isPlus, setIsPlus] = useState(false);
  const [plusTier, setPlusTier] = useState<string>('PRO');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setCustomPrice(coin.currentPrice);
    getUserSubscription(userUid).then(sub => {
      if (sub && sub.status === 'active') {
        setIsPlus(true);
        setPlusTier(sub.tier);
      }
    });
  }, [coin.currentPrice, userUid]);

  const executionPrice = orderType === 'market' ? coin.currentPrice : (customPrice || coin.currentPrice);
  const totalUsd = Number((amountCoins * executionPrice).toFixed(2));
  const feeRate = calculateCryptoTradingFeeRate(isPlus, plusTier);
  const feeUsd = Number((totalUsd * feeRate).toFixed(2));
  const netTotalUsd = tab === 'buy' ? totalUsd + feeUsd : totalUsd - feeUsd;
  const pointsCost = Math.round(netTotalUsd * 100);

  const maxCoinsHold = holding ? holding.amount : 0;
  const maxBuyCash = executionPrice > 0 ? Number((wallet.cashBalance / executionPrice).toFixed(4)) : 0;
  const maxBuyPoints = executionPrice > 0 ? Number(((gameState.points / 100) / executionPrice).toFixed(4)) : 0;

  const handleExecute = async () => {
    if (amountCoins <= 0) {
      setFeedback({ type: 'error', message: 'Please specify a positive coin quantity.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    const res = await executeCryptoTrade({
      uid: userUid,
      coinSymbol: coin.symbol,
      coinName: coin.name,
      tradeType: tab,
      orderType,
      amountCoins,
      priceUsd: executionPrice,
      usePoints: tab === 'buy' && paymentSource === 'points'
    });

    setIsLoading(false);

    if (res.success && res.trade) {
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } catch (e) {
        // ignore
      }
      setFeedback({
        type: 'success',
        message: `Successfully executed ${tab.toUpperCase()} ${amountCoins} ${coin.symbol} @ $${executionPrice.toFixed(2)} USD!`
      });
      onTradeSuccess();
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Failed to execute order.'
      });
    }
  };

  return (
    <div className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl p-4 sm:p-5 text-slate-100 shadow-xl flex flex-col justify-between">
      {/* Buy / Sell Tabs */}
      <div>
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/90 rounded-xl border border-slate-800 mb-3">
          <button
            onClick={() => { setTab('buy'); setFeedback(null); }}
            className={`py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === 'buy'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>BUY {coin.symbol}</span>
          </button>
          <button
            onClick={() => { setTab('sell'); setFeedback(null); }}
            className={`py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === 'sell'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>SELL {coin.symbol}</span>
          </button>
        </div>

        {/* Order Type Selector */}
        <div className="flex items-center justify-between gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] font-mono mb-3">
          {(['market', 'limit', 'stop_loss'] as const).map(type => (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className={`flex-1 py-1 rounded-lg uppercase font-bold transition-all cursor-pointer ${
                orderType === type ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Buy Payment Source Selector (Cash vs Points) */}
        {tab === 'buy' && (
          <div className="flex items-center justify-between text-xs font-mono p-2 rounded-xl bg-slate-900/40 border border-slate-800/80 mb-3">
            <span className="text-slate-400">Pay With:</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPaymentSource('cash')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  paymentSource === 'cash' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wallet className="w-3 h-3" />
                <span>USD Wallet (${wallet.cashBalance.toFixed(2)})</span>
              </button>
              <button
                onClick={() => setPaymentSource('points')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  paymentSource === 'points' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Points ({gameState.points.toLocaleString()} PTS)</span>
              </button>
            </div>
          </div>
        )}

        {/* Price & Amount Form */}
        <div className="space-y-2.5">
          {orderType !== 'market' && (
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-slate-400 flex justify-between">
                <span>{orderType.toUpperCase()} PRICE (USD)</span>
                <span className="text-slate-400">Current: ${coin.currentPrice.toFixed(2)}</span>
              </label>
              <input
                type="number"
                step="0.01"
                value={customPrice}
                onChange={e => setCustomPrice(parseFloat(e.target.value) || coin.currentPrice)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>AMOUNT ({coin.symbol})</span>
              <span>
                {tab === 'sell'
                  ? `Holding: ${maxCoinsHold} ${coin.symbol}`
                  : paymentSource === 'cash'
                  ? `Max Buy: ${maxBuyCash} ${coin.symbol}`
                  : `Max Buy: ${maxBuyPoints} ${coin.symbol}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.1"
                min="0.01"
                value={amountCoins || ''}
                onChange={e => setAmountCoins(Math.max(0, parseFloat(e.target.value) || 0))}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                placeholder="0.0"
              />
              <button
                onClick={() => {
                  if (tab === 'sell') setAmountCoins(maxCoinsHold);
                  else if (paymentSource === 'cash') setAmountCoins(maxBuyCash);
                  else setAmountCoins(maxBuyPoints);
                }}
                className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold"
              >
                MAX
              </button>
            </div>
          </div>

          {/* Quick Proportion Sliders */}
          <div className="grid grid-cols-4 gap-1.5">
            {[0.25, 0.50, 0.75, 1.0].map(pct => (
              <button
                key={pct}
                onClick={() => {
                  const base = tab === 'sell' ? maxCoinsHold : (paymentSource === 'cash' ? maxBuyCash : maxBuyPoints);
                  setAmountCoins(Number((base * pct).toFixed(3)));
                }}
                className="py-1 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-400"
              >
                {pct * 100}%
              </button>
            ))}
          </div>
        </div>

        {/* Order Breakdown Box */}
        <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-mono space-y-1.5">
          <div className="flex justify-between text-slate-400">
            <span>Execution Price:</span>
            <span className="text-slate-200">${executionPrice.toFixed(2)} USD</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Trading Fee ({isPlus ? 'IO+ 0%' : '1.5%'}):</span>
            <span className={feeUsd === 0 ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
              {feeUsd === 0 ? '$0.00 (Zero Fee)' : `$${feeUsd.toFixed(2)} USD`}
            </span>
          </div>
          <div className="flex justify-between text-white font-bold pt-1.5 border-t border-slate-800">
            <span>{tab === 'buy' ? 'Total Cost:' : 'Estimated Proceeds:'}</span>
            <span className={tab === 'buy' ? 'text-emerald-400' : 'text-cyan-400'}>
              ${netTotalUsd.toFixed(2)} USD {tab === 'buy' && paymentSource === 'points' && `(${pointsCost.toLocaleString()} PTS)`}
            </span>
          </div>
        </div>
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div className={`mt-2 p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
          feedback.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-3 space-y-2">
        <button
          onClick={handleExecute}
          disabled={isLoading || amountCoins <= 0}
          className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
            tab === 'buy'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-900/30'
              : 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-rose-900/30'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? (
            <span>Matching Order on JINCX Engine...</span>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>
                {tab.toUpperCase()} {amountCoins} {coin.symbol} (${netTotalUsd.toFixed(2)} USD)
              </span>
            </>
          )}
        </button>

        {/* Quick Cashout shortcut */}
        {holding && holding.amount > 0 && (
          <button
            onClick={onOpenCashoutModal}
            className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Cashout {holding.amount.toFixed(2)} {coin.symbol} to Points or Bank</span>
          </button>
        )}
      </div>
    </div>
  );
};
