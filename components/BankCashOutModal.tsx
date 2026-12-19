import React, { useState, useEffect } from 'react';
import { 
  X, Landmark, ArrowDownRight, ShieldCheck, CheckCircle2, 
  Building2, CreditCard, DollarSign, Clock, AlertCircle, ArrowRight, 
  Download, FileText, ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  getUserWallet, UserWallet, requestBankCashout, 
  linkBankAccount, PayoutRequest, BankAccount 
} from '../lib/paymentService';

interface BankCashOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userName?: string;
  userEmail?: string;
  onSuccess?: () => void;
}

const COMMON_BANKS = [
  'JPMorgan Chase',
  'Bank of America',
  'Wells Fargo',
  'Capital One',
  'Citibank',
  'PNC Bank',
  'US Bank',
  'Navy Federal CU',
  'Ally Bank',
  'Other / Custom Bank'
];

export const BankCashOutModal: React.FC<BankCashOutModalProps> = ({
  isOpen,
  onClose,
  userUid,
  userName = 'Anthony Pate',
  userEmail = 'dev@jincx.io',
  onSuccess
}) => {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [amountUsd, setAmountUsd] = useState<string>('25.00');
  const [payoutMethod, setPayoutMethod] = useState<'ach_direct_deposit' | 'debit_card_instant'>('ach_direct_deposit');
  
  // Bank Form State
  const [bankName, setBankName] = useState('JPMorgan Chase');
  const [accountHolder, setAccountHolder] = useState(userName);
  const [routingNumber, setRoutingNumber] = useState('021000021');
  const [accountNumber, setAccountNumber] = useState('123456894');
  const [accountType, setAccountType] = useState<'checking' | 'savings'>('checking');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedPayout, setCompletedPayout] = useState<PayoutRequest | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadWallet();
      setCompletedPayout(null);
      setErrorMessage(null);
    }
  }, [isOpen, userUid]);

  const loadWallet = async () => {
    const w = await getUserWallet(userUid || 'guest_dev_user');
    setWallet(w);
    if (w.cashBalance > 0 && Number(amountUsd) > w.cashBalance) {
      setAmountUsd(w.cashBalance.toFixed(2));
    }
  };

  if (!isOpen) return null;

  const currentBalance = wallet?.cashBalance || 0;
  const numAmount = parseFloat(amountUsd) || 0;
  const fee = payoutMethod === 'debit_card_instant' ? Number((numAmount * 0.015).toFixed(2)) : 0;
  const netPayout = Math.max(0, Number((numAmount - fee).toFixed(2)));

  const handleCashoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (numAmount < 5.00) {
      setErrorMessage('Minimum cash-out amount is $5.00 USD.');
      return;
    }

    if (numAmount > currentBalance) {
      setErrorMessage(`Cannot withdraw more than your available balance ($${currentBalance.toFixed(2)} USD).`);
      return;
    }

    if (routingNumber.replace(/\D/g, '').length !== 9) {
      setErrorMessage('ABA Routing Number must be exactly 9 numeric digits.');
      return;
    }

    setIsProcessing(true);

    setTimeout(async () => {
      const res = await requestBankCashout({
        userUid: userUid || 'guest_dev_user',
        userName: accountHolder,
        userEmail,
        amountUsd: numAmount,
        payoutMethod,
        bankAccount: {
          bankName,
          routingNumber,
          accountNumber,
          accountHolder,
          accountType
        }
      });

      setIsProcessing(false);

      if (res.success && res.payout) {
        setCompletedPayout(res.payout);
        loadWallet();
        onSuccess?.();

        try {
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          console.warn(e);
        }
      } else {
        setErrorMessage(res.error || 'Failed to dispatch bank payout.');
      }
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl text-slate-950 shadow-md">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Cash Out to Preferred Bank</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Transfer your developer earnings directly via ACH Direct Deposit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {completedPayout ? (
          /* Payout Dispatched Receipt */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-emerald-500/10 border-2 border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-500">Direct Deposit Dispatched</span>
              <h3 className="text-2xl font-black mt-1">${completedPayout.netAmountUsd.toFixed(2)} USD In Transit</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                Payout request has been submitted to the Automated Clearing House (ACH) network.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="max-w-md mx-auto p-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-left text-xs font-mono space-y-2.5 shadow-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-400">Payout ID:</span>
                <span className="font-bold text-indigo-500">{completedPayout.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recipient:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{completedPayout.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Destination Bank:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{completedPayout.bankName} ({completedPayout.accountMasked})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ACH Routing No:</span>
                <span className="text-slate-600 dark:text-slate-400">{completedPayout.routingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Method & Speed:</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">{completedPayout.estimatedArrival}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Federal Tracking Ref:</span>
                <span className="text-emerald-500 font-bold">{completedPayout.transactionRef}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
                <span className="text-slate-500 font-bold">Net Deposit:</span>
                <span className="font-black text-emerald-500">${completedPayout.netAmountUsd.toFixed(2)} USD</span>
              </div>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-transform"
              >
                Done & Return to Wallet
              </button>
            </div>
          </div>
        ) : (
          /* Cash Out Form */
          <form onSubmit={handleCashoutSubmit} className="p-6 space-y-6">
            
            {/* Balance Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-500/20 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Available to Withdraw</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                  ${currentBalance.toFixed(2)} <span className="text-xs text-slate-400 font-normal">USD</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-medium text-slate-400 block">Pending Clearance</span>
                <span className="text-xs font-bold text-amber-500">${(wallet?.pendingPayout || 0).toFixed(2)} USD</span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2 text-xs text-red-500 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Step 1: Amount */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  1. Withdrawal Amount ($USD)
                </label>
                <button
                  type="button"
                  onClick={() => setAmountUsd(currentBalance.toFixed(2))}
                  className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Max Balance (${currentBalance.toFixed(2)})
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <DollarSign className="w-5 h-5 text-slate-400" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="5.00"
                  max={currentBalance}
                  required
                  value={amountUsd}
                  onChange={(e) => setAmountUsd(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 text-lg font-black bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0.00"
                />
              </div>

              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-4 gap-2 mt-2">
                {['10.00', '25.00', '50.00', '100.00'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountUsd(preset)}
                    className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      amountUsd === preset
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Payout Speed / Method */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                2. Transfer Speed
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPayoutMethod('ach_direct_deposit')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    payoutMethod === 'ach_direct_deposit'
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Standard ACH Deposit</span>
                    <span className="text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-full">
                      0% Fee (Free)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">1–2 Business Days straight to checking or savings</p>
                </button>

                <button
                  type="button"
                  onClick={() => setPayoutMethod('debit_card_instant')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    payoutMethod === 'debit_card_instant'
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Express Instant Card</span>
                    <span className="text-[9px] font-black uppercase bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full">
                      1.5% Fee
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Arrives within 30 minutes to linked debit card</p>
                </button>
              </div>
            </div>

            {/* Step 3: Bank Account Details */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  3. Bank Account Information
                </span>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified FDIC Network</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Bank Name
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {COMMON_BANKS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    required
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Anthony Pate"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Account Type
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountType('checking')}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        accountType === 'checking'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                      }`}
                    >
                      Checking
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountType('savings')}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        accountType === 'savings'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                      }`}
                    >
                      Savings
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    ABA Routing Number (9 Digits)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={9}
                    value={routingNumber}
                    onChange={(e) => setRoutingNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="021000021"
                    className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-center tracking-wider"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Account Number
                  </label>
                  <input
                    type="password"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="••••••••••"
                    className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-center tracking-wider"
                  />
                </div>
              </div>
            </div>

            {/* Payout Calculation & CTA */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Net Payout to Bank:</span>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                  ${netPayout.toFixed(2)} USD
                  {fee > 0 && <span className="text-xs text-slate-400 font-normal ml-1.5">(Fee: ${fee.toFixed(2)})</span>}
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || currentBalance < 5.00 || numAmount <= 0}
                  className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting ACH Transfer...</span>
                    </>
                  ) : (
                    <>
                      <span>Cash Out ${numAmount.toFixed(2)} USD</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
