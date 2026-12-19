import React, { useState, useEffect } from 'react';
import { UserHolding, CryptoCoin, cashoutCryptoToPoints, cashoutCryptoToBank } from '../../lib/cryptoMarketService';
import { UserWallet, getUserWallet } from '../../lib/paymentService';
import { isUserJincxPlus, getUserSubscription } from '../../lib/subscriptionService';
import { X, Sparkles, Building, Wallet, CheckCircle2, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CryptoCashoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  holdings: UserHolding[];
  coins: CryptoCoin[];
  selectedHolding?: UserHolding | null;
  userUid: string;
  userName?: string;
  userEmail?: string;
  onSuccess?: () => void;
}

export const CryptoCashoutModal: React.FC<CryptoCashoutModalProps> = ({
  isOpen,
  onClose,
  holdings,
  coins,
  selectedHolding,
  userUid,
  userName = 'Trader',
  userEmail = 'trader@jincx.io',
  onSuccess
}) => {
  const [activeSymbol, setActiveSymbol] = useState<string>(selectedHolding?.coinSymbol || holdings[0]?.coinSymbol || 'JNCX');
  const [destination, setDestination] = useState<'points' | 'bank'>('points');
  const [amountCoins, setAmountCoins] = useState<number>(0);
  const [bankMethod, setBankMethod] = useState<'ach_direct_deposit' | 'debit_card_instant' | 'paypal'>('ach_direct_deposit');
  const [bankName, setBankName] = useState('Chase Bank');
  const [routingNumber, setRoutingNumber] = useState('122105155');
  const [accountNumber, setAccountNumber] = useState('•••• 8842');
  const [isPlus, setIsPlus] = useState(false);
  const [plusTier, setPlusTier] = useState<string>('PRO');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{ type: 'points' | 'bank'; amount: number; bonus?: number; ref?: string } | null>(null);

  useEffect(() => {
    if (selectedHolding) {
      setActiveSymbol(selectedHolding.coinSymbol);
      setAmountCoins(selectedHolding.amount);
    } else if (holdings.length > 0) {
      setActiveSymbol(holdings[0].coinSymbol);
      setAmountCoins(holdings[0].amount);
    }
    setSuccessData(null);
    setErrorMessage('');

    // Check IO+ subscription
    getUserSubscription(userUid).then(sub => {
      if (sub && sub.status === 'active') {
        setIsPlus(true);
        setPlusTier(sub.tier);
      }
    });

    // Check wallet for default bank
    getUserWallet(userUid).then(wallet => {
      if (wallet.bankAccounts && wallet.bankAccounts.length > 0) {
        const def = wallet.bankAccounts.find(b => b.isDefault) || wallet.bankAccounts[0];
        setBankName(def.bankName);
        setRoutingNumber(def.routingNumber);
        setAccountNumber(def.accountNumberMasked);
      }
    });
  }, [isOpen, selectedHolding, holdings, userUid]);

  if (!isOpen) return null;

  const currentHolding = holdings.find(h => h.coinSymbol === activeSymbol) || holdings[0];
  const currentCoin = coins.find(c => c.symbol === activeSymbol) || coins[0];
  const maxAvailable = currentHolding ? currentHolding.amount : 0;
  const currentPrice = currentCoin ? currentCoin.currentPrice : 40.0;

  const grossUsdValue = Number((amountCoins * currentPrice).toFixed(2));
  
  // Points calculation
  const pointsMultiplier = isPlus ? (plusTier === 'VIP' ? 1.5 : 1.25) : 1.0;
  const basePoints = Math.round(grossUsdValue * 100);
  const totalPoints = Math.round(basePoints * pointsMultiplier);
  const bonusPoints = totalPoints - basePoints;

  // Bank calculation
  const feeRate = isPlus ? 0.0 : (bankMethod === 'debit_card_instant' ? 0.015 : 0.0);
  const feeUsd = Number((grossUsdValue * feeRate).toFixed(2));
  const netBankUsd = Math.max(0, Number((grossUsdValue - feeUsd).toFixed(2)));

  const handleExecuteCashout = async () => {
    if (amountCoins <= 0 || amountCoins > maxAvailable) {
      setErrorMessage(`Please enter a valid amount between 0.001 and ${maxAvailable} ${activeSymbol}.`);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    if (destination === 'points') {
      const res = await cashoutCryptoToPoints({
        uid: userUid,
        coinSymbol: activeSymbol,
        coinName: currentCoin.name,
        amountCoins,
        priceUsd: currentPrice
      });

      setIsLoading(false);
      if (res.success && res.pointsCredited) {
        try {
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } catch (e) {
          // ignore
        }
        setSuccessData({
          type: 'points',
          amount: res.pointsCredited,
          bonus: bonusPoints
        });
        onSuccess?.();
      } else {
        setErrorMessage(res.error || 'Failed to cash out to points.');
      }
    } else {
      // Cashout to bank
      const res = await cashoutCryptoToBank({
        uid: userUid,
        userName,
        userEmail,
        coinSymbol: activeSymbol,
        coinName: currentCoin.name,
        amountCoins,
        priceUsd: currentPrice,
        bankName,
        accountMasked: accountNumber,
        routingNumber,
        payoutMethod: bankMethod
      });

      setIsLoading(false);
      if (res.success && res.netUsd) {
        try {
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } catch (e) {
          // ignore
        }
        setSuccessData({
          type: 'bank',
          amount: res.netUsd,
          ref: res.payoutRef
        });
        onSuccess?.();
      } else {
        setErrorMessage(res.error || 'Failed to transfer to bank.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 flex flex-col gap-4 overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight text-white">Cashout Crypto Trades</h2>
              <p className="text-xs text-slate-400">Convert JINCX tokens to Store Points or direct Bank USD</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {successData ? (
          <div className="py-6 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-white">Cashout Successful!</h3>
            <p className="text-sm text-slate-300 max-w-xs">
              {successData.type === 'points' ? (
                <>
                  Successfully converted <strong className="text-emerald-400 font-mono">{amountCoins} {activeSymbol}</strong> into <strong className="text-amber-400 font-mono">+{successData.amount.toLocaleString()} JINCX Points</strong>!
                  {successData.bonus && successData.bonus > 0 && (
                    <span className="block text-xs text-amber-300 mt-1 font-bold">Includes +{successData.bonus} IO+ Bonus Points!</span>
                  )}
                </>
              ) : (
                <>
                  Transferred <strong className="text-emerald-400 font-mono">${successData.amount.toFixed(2)} USD</strong> directly to your <strong className="text-white">{bankName}</strong> account.
                  <span className="block text-xs text-slate-400 mt-1 font-mono">Ref: {successData.ref}</span>
                </>
              )}
            </p>
            <button
              onClick={onClose}
              className="mt-3 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition-all"
            >
              Done &amp; Return to Market
            </button>
          </div>
        ) : (
          <>
            {/* 1. Destination Mode Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/90 rounded-xl border border-slate-800">
              <button
                onClick={() => setDestination('points')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  destination === 'points'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Store Points (PTS)</span>
                {isPlus && <span className="text-[10px] bg-slate-950/40 text-slate-950 px-1.5 py-0.2 rounded font-black">+25%</span>}
              </button>
              <button
                onClick={() => setDestination('bank')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  destination === 'bank'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Bank Account (USD)</span>
              </button>
            </div>

            {/* 2. Coin Selector & Balance */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400 uppercase">Select Token to Cash Out</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {holdings.map(h => (
                  <button
                    key={h.coinSymbol}
                    onClick={() => {
                      setActiveSymbol(h.coinSymbol);
                      setAmountCoins(h.amount);
                    }}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center ${
                      activeSymbol === h.coinSymbol
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-bold text-xs font-mono">{h.coinSymbol}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">{h.amount.toFixed(1)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Amount Slider & Input */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono text-slate-400">Cashout Amount</span>
                <span className="font-mono text-slate-400">
                  Available: <strong className="text-slate-200">{maxAvailable} {activeSymbol}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max={maxAvailable}
                  step="0.01"
                  value={amountCoins || ''}
                  onChange={e => setAmountCoins(Math.min(maxAvailable, Math.max(0, parseFloat(e.target.value) || 0)))}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="0.00"
                />
                <button
                  onClick={() => setAmountCoins(maxAvailable)}
                  className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold"
                >
                  MAX
                </button>
              </div>

              {/* Percentage Buttons */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[0.25, 0.50, 0.75, 1.0].map(pct => (
                  <button
                    key={pct}
                    onClick={() => setAmountCoins(Number((maxAvailable * pct).toFixed(4)))}
                    className="py-1 rounded bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-400"
                  >
                    {pct * 100}%
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Bank Information Details (if Bank destination selected) */}
            {destination === 'bank' && (
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-400 font-mono">
                  <span>TRANSFER DESTINATION</span>
                  <span className="text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> FDIC Insured ACH</span>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400">Bank Name</span>
                    <input
                      type="text"
                      value={bankName}
                      onChange={e => setBankName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Account Masked</span>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={e => setAccountNumber(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. Settlement Summary Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-indigo-950/30 border border-slate-800/80 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Gross Trade Value:</span>
                <span className="text-slate-200">${grossUsdValue.toFixed(2)} USD</span>
              </div>

              {destination === 'points' ? (
                <>
                  <div className="flex justify-between text-slate-400">
                    <span>Base Points Conversion:</span>
                    <span>{basePoints.toLocaleString()} PTS</span>
                  </div>
                  {isPlus && (
                    <div className="flex justify-between text-amber-400 font-bold">
                      <span>JINCX IO+ Multiplier (+25%):</span>
                      <span>+{bonusPoints.toLocaleString()} Bonus PTS</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-bold pt-1.5 border-t border-slate-800 text-sm">
                    <span>Total Points Credited:</span>
                    <span className="text-amber-400">+{totalPoints.toLocaleString()} PTS</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-slate-400">
                    <span>Bank Transfer Fee:</span>
                    <span className={feeUsd === 0 ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                      {feeUsd === 0 ? '$0.00 (Waived for IO+)' : `$${feeUsd.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-white font-bold pt-1.5 border-t border-slate-800 text-sm">
                    <span>Net Bank Deposit:</span>
                    <span className="text-emerald-400">${netBankUsd.toFixed(2)} USD</span>
                  </div>
                </>
              )}
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={handleExecuteCashout}
              disabled={isLoading || amountCoins <= 0 || amountCoins > maxAvailable}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
                destination === 'points'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-900/30'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-900/30'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? (
                <span>Executing Instant Settlement...</span>
              ) : destination === 'points' ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Cashout to Store Points (+{totalPoints.toLocaleString()} PTS)</span>
                </>
              ) : (
                <>
                  <Building className="w-4 h-4" />
                  <span>Transfer ${netBankUsd.toFixed(2)} USD to Bank</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
