import React, { useState, useEffect } from 'react';
import { 
  X, Heart, DollarSign, CreditCard, Sparkles, 
  ShieldCheck, CheckCircle2, ArrowRight, MessageSquare, Wallet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sendPeerTip, getUserWallet, UserWallet } from '../lib/paymentService';

interface PeerTipModalProps {
  isOpen: boolean;
  onClose: () => void;
  senderUid?: string;
  senderName?: string;
  recipientUid: string;
  recipientName: string;
  sourceContext?: string; // e.g. "Article: Zero-Trust Security Deep Dive"
  onSuccess?: () => void;
}

export const PeerTipModal: React.FC<PeerTipModalProps> = ({
  isOpen,
  onClose,
  senderUid = 'guest_dev_user',
  senderName = 'Anthony Pate',
  recipientUid,
  recipientName,
  sourceContext,
  onSuccess
}) => {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [amountUsd, setAmountUsd] = useState<string>('5.00');
  const [note, setNote] = useState<string>('Great engineering writeup! Keep it up.');
  const [paymentMethod, setPaymentMethod] = useState<'balance' | 'card'>('balance');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadWallet();
      setIsSuccess(false);
      setErrorMessage(null);
    }
  }, [isOpen, senderUid]);

  const loadWallet = async () => {
    const w = await getUserWallet(senderUid);
    setWallet(w);
    if (w.cashBalance < 5.00) {
      setPaymentMethod('card');
    }
  };

  if (!isOpen) return null;

  const currentBalance = wallet?.cashBalance || 0;
  const numAmount = parseFloat(amountUsd) || 0;

  const handleSendTip = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (numAmount < 1.00) {
      setErrorMessage('Minimum tip is $1.00 USD.');
      return;
    }

    if (paymentMethod === 'balance' && numAmount > currentBalance) {
      setErrorMessage(`Insufficient cash balance ($${currentBalance.toFixed(2)}). Please switch to Card payment or top up.`);
      return;
    }

    setIsSubmitting(true);

    setTimeout(async () => {
      const res = await sendPeerTip({
        fromUserUid: senderUid,
        fromUserName: senderName,
        toUserUid: recipientUid,
        toUserName: recipientName,
        amountUsd: numAmount,
        note,
        sourceContext,
        paymentMethod
      });

      setIsSubmitting(false);

      if (res.success) {
        setIsSuccess(true);
        loadWallet();
        onSuccess?.();

        try {
          confetti({
            particleCount: 100,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {
          console.warn(e);
        }
      } else {
        setErrorMessage(res.error || 'Failed to dispatch peer tip.');
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white p-6 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl">
              <Heart className="w-5 h-5 fill-rose-500/20" />
            </div>
            <div>
              <h3 className="text-base font-black">Tip Developer</h3>
              <p className="text-xs text-slate-400">Send direct USD reward to <strong>{recipientName}</strong></p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {sourceContext && (
          <div className="p-2.5 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">Context:</span>
            <span className="truncate">{sourceContext}</span>
          </div>
        )}

        {isSuccess ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-black">${numAmount.toFixed(2)} USD Sent!</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Your appreciation has been deposited into {recipientName}'s developer wallet.
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendTip} className="space-y-4">
            {errorMessage && (
              <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-500">
                {errorMessage}
              </div>
            )}

            {/* Tip Amount Presets */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Select Tip Amount ($USD)
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {['2.00', '5.00', '10.00', '25.00'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountUsd(preset)}
                    className={`py-2 rounded-xl text-xs font-black border transition-all ${
                      amountUsd === preset
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  step="0.50"
                  min="1.00"
                  required
                  value={amountUsd}
                  onChange={(e) => setAmountUsd(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-sm font-black bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* Personal Note */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Developer Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Thanks for the great insight!"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Payment Source */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Funding Source
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('balance')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                    paymentMethod === 'balance'
                      ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>Cash Balance</span>
                  </div>
                  <span className="text-[10px] block text-slate-400 mt-0.5">${currentBalance.toFixed(2)} Available</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                    paymentMethod === 'card'
                      ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Credit / Debit Card</span>
                  </div>
                  <span className="text-[10px] block text-slate-400 mt-0.5">Instant Stripe</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || numAmount < 1.00}
                className="flex-1 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-black text-xs rounded-xl shadow-lg shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <span>Sending Tip...</span>
                ) : (
                  <>
                    <span>Send ${numAmount.toFixed(2)} Tip</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
