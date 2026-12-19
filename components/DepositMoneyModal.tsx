import React, { useState } from 'react';
import { 
  X, Wallet, CreditCard, ShieldCheck, CheckCircle2, 
  ArrowRight, DollarSign, Sparkles, Lock, Building, Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { depositCashToWallet, PaymentTransaction, UserWallet } from '../lib/paymentService';

interface DepositMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  onSuccess?: (newWallet: UserWallet) => void;
}

const PRESET_AMOUNTS = [10, 25, 50, 100, 250, 500];

export const DepositMoneyModal: React.FC<DepositMoneyModalProps> = ({
  isOpen,
  onClose,
  userUid = 'guest_dev_user',
  onSuccess
}) => {
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stripe' | 'apple_pay' | 'google_pay' | 'bank_wire'>('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 8821');
  const [cardholderName, setCardholderName] = useState('Anthony Pate');
  const [expDate, setExpDate] = useState('08/29');
  const [cvv, setCvv] = useState('321');
  const [postalCode, setPostalCode] = useState('94103');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(null);

  if (!isOpen) return null;

  const actualAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actualAmount < 5) {
      alert('Minimum deposit amount is $5.00 USD.');
      return;
    }

    setIsProcessing(true);

    setTimeout(async () => {
      const res = await depositCashToWallet({
        userUid,
        amountUsd: actualAmount,
        paymentMethod,
        cardDetails: {
          cardNumber: cardNumber.replace(/\s+/g, ''),
          expDate,
          cvv,
          cardholderName,
          postalCode
        }
      });

      setIsProcessing(false);

      if (res.success && res.transaction) {
        setCompletedTx(res.transaction);
        if (res.wallet) {
          onSuccess?.(res.wallet);
        }

        try {
          confetti({
            particleCount: 140,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (err) {
          console.warn(err);
        }
      } else {
        alert(res.error || 'Failed to process deposit.');
      }
    }, 1100);
  };

  const handleClose = () => {
    setCompletedTx(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-2xl text-white shadow-md">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Add Money to Developer Wallet</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Deposit USD to fund bounties, hire talent, and tip engineers
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {completedTx ? (
            /* Success State */
            <div className="py-8 text-center space-y-6 animate-in zoom-in-95 duration-200">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/30">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  Funds Deposited Successfully!
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  ${completedTx.amountUsd.toFixed(2)} USD has been credited to your active wallet balance.
                </p>
              </div>

              <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-left font-mono text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">TRANSACTION ID:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{completedTx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">AMOUNT DEPOSITED:</span>
                  <span className="font-bold text-emerald-500">+${completedTx.amountUsd.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PAYMENT METHOD:</span>
                  <span className="uppercase text-slate-600 dark:text-slate-300 font-bold">{completedTx.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">STATUS:</span>
                  <span className="text-emerald-500 font-black">CLEARED / AVAILABLE</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg transition-all"
                >
                  Done &amp; Return to Profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDeposit} className="space-y-6">
              {/* Preset Amounts */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-slate-400 mb-2 font-bold">
                  Select Deposit Amount ($USD)
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PRESET_AMOUNTS.map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                      }}
                      className={`p-3 rounded-2xl border text-center transition-all font-mono ${
                        selectedAmount === amt && !customAmount
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-md font-black ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-lg font-black">${amt}</div>
                      <div className="text-[10px] opacity-80">USD</div>
                    </button>
                  ))}
                </div>

                {/* Custom Amount Input */}
                <div className="mt-3">
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="5"
                      placeholder="Or enter custom amount (min $5.00)"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="w-full pl-8 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-slate-400 mb-2 font-bold">
                  Funding Source
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Credit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('apple_pay')}
                    className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-all ${
                      paymentMethod === 'apple_pay'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Zap className="w-4 h-4 text-amber-300" />
                    <span>Apple Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe')}
                    className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-all ${
                      paymentMethod === 'stripe'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-cyan-300" />
                    <span>Stripe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_wire')}
                    className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-all ${
                      paymentMethod === 'bank_wire'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Bank ACH</span>
                  </button>
                </div>
              </div>

              {/* Card Inputs */}
              {paymentMethod === 'card' && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3 font-mono">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3 text-emerald-500" /> 256-Bit Encrypted
                    </span>
                    <span>Visa • Mastercard • Amex</span>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Expires</label>
                      <input
                        type="text"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">CVV</label>
                      <input
                        type="text"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Postal</label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Bar */}
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between font-mono">
                <div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold block">
                    TOTAL DEPOSIT TO WALLET:
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-300">
                    ${actualAmount.toFixed(2)} USD
                  </span>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <span>Processing Fee: </span>
                  <strong className="text-emerald-500">$0.00 (Free)</strong>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isProcessing || actualAmount < 5}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Secure Transfer...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm Deposit of ${actualAmount.toFixed(2)} USD</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepositMoneyModal;
