import React, { useState } from 'react';
import { 
  X, Sparkles, CreditCard, ShieldCheck, CheckCircle2, 
  ArrowRight, Coins, Zap, Lock, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { POINTS_PACKAGES, PointsPackage, buyPointsWithRealMoney, PaymentTransaction } from '../lib/paymentService';

interface PointsTopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  onSuccess?: (pointsGained: number) => void;
}

export const PointsTopUpModal: React.FC<PointsTopUpModalProps> = ({
  isOpen,
  onClose,
  userUid,
  onSuccess
}) => {
  const [selectedPkg, setSelectedPkg] = useState<PointsPackage>(POINTS_PACKAGES[1]); // Default to popular
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stripe' | 'apple_pay' | 'cashapp' | 'zelle'>('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardholderName, setCardholderName] = useState('Anthony Pate');
  const [expDate, setExpDate] = useState('12/28');
  const [cvv, setCvv] = useState('984');
  const [postalCode, setPostalCode] = useState('94103');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(null);

  if (!isOpen) return null;

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate gateway handoff
    setTimeout(async () => {
      const res = await buyPointsWithRealMoney({
        userUid: userUid || 'guest_dev_user',
        packageId: selectedPkg.id,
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
        onSuccess?.(res.pointsAdded || selectedPkg.totalPoints);

        try {
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });
        } catch (err) {
          console.warn(err);
        }
      } else {
        alert(res.error || 'Failed to complete transaction.');
      }
    }, 1200);
  };

  const handleClose = () => {
    setCompletedTx(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-yellow-400 rounded-2xl text-slate-950 shadow-md">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Buy JINCX Points with USD</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Instantly acquire points to redeem merch, apparel, & gear</p>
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
        {completedTx ? (
          /* Receipt Success State */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-green-500/10 border-2 border-green-500/30 rounded-full flex items-center justify-center text-green-500">
              <CheckCircle2 className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-green-500">Transaction Confirmed</span>
              <h3 className="text-2xl font-black mt-1">+{completedTx.pointsAmount?.toLocaleString()} Points Added!</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                Your payment of <strong>${completedTx.amountUsd.toFixed(2)} USD</strong> has been securely cleared. Your new points are available immediately in the store.
              </p>
            </div>

            {/* Receipt Box */}
            <div className="max-w-md mx-auto p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-left text-xs font-mono space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-bold text-indigo-500">{completedTx.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Package:</span>
                <span className="text-slate-700 dark:text-slate-200">{completedTx.metadata?.packageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Points Credited:</span>
                <span className="text-amber-500 font-bold">+{completedTx.pointsAmount?.toLocaleString()} PTS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount Charged:</span>
                <span className="text-emerald-500 font-bold">${completedTx.amountUsd.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Gateway:</span>
                <span className="text-slate-600 dark:text-slate-400 uppercase">Stripe Direct Encrypted</span>
              </div>
            </div>

            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={handleClose}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-500/20 active:scale-95 transition-transform"
              >
                Return to Store & Redeem Merch
              </button>
            </div>
          </div>
        ) : (
          /* Package Selection & Card Form */
          <div className="p-6 space-y-6">
            {/* Step 1: Choose Package */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">1. Select Points Tier</span>
                <span className="text-[11px] font-medium text-indigo-500">100% Real-Time Settlement</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {POINTS_PACKAGES.map((pkg) => {
                  const isSelected = selectedPkg.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkg(pkg)}
                      className={`relative p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20 shadow-md'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {pkg.badge && (
                        <span className={`absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          pkg.popular ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-900 text-white border border-slate-700'
                        }`}>
                          {pkg.badge}
                        </span>
                      )}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{pkg.icon}</span>
                          <span className="font-black text-xs">{pkg.name}</span>
                        </div>
                        <div className="mt-2">
                          <span className="text-xl font-black text-amber-500">
                            {pkg.totalPoints.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold ml-1">PTS</span>
                        </div>
                        {pkg.bonusPoints > 0 && (
                          <span className="inline-block mt-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                            +{pkg.bonusPoints.toLocaleString()} Bonus Included
                          </span>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          ${pkg.priceUsd.toFixed(2)}
                        </span>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Payment Details */}
            <form onSubmit={handlePurchase} className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">2. Payment Method</span>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <Lock className="w-3 h-3 text-emerald-500" />
                  <span>256-Bit SSL Encrypted</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'card'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Credit / Debit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('stripe')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'stripe'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Stripe Instant</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'apple_pay'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Apple / Google</span>
                </button>
              </div>

              {/* Card Inputs */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Cardholder Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Expires
                    </label>
                    <input
                      type="text"
                      required
                      value={expDate}
                      onChange={(e) => setExpDate(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      CVV / CVC
                    </label>
                    <input
                      type="text"
                      required
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="94103"
                      className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Order Summary & Pay CTA */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Due:</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    ${selectedPkg.priceUsd.toFixed(2)} USD
                    <span className="text-xs font-normal text-slate-400 ml-2">
                      (for {selectedPkg.totalPoints.toLocaleString()} PTS)
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        <span>Processing Payment...</span>
                      </>
                    ) : (
                      <>
                        <span>Pay ${selectedPkg.priceUsd.toFixed(2)} USD</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
