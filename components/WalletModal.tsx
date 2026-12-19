import React, { useState, useEffect } from 'react';
import { 
  X, Wallet, Landmark, Coins, ArrowUpRight, ArrowDownLeft, 
  CreditCard, Plus, Clock, ShieldCheck, CheckCircle2, 
  Briefcase, Heart, RefreshCw, ChevronRight, FileText, Download,
  DollarSign, Sparkles
} from 'lucide-react';
import { 
  getUserWallet, UserWallet, getUserTransactions, 
  PaymentTransaction, getUserPayouts, PayoutRequest 
} from '../lib/paymentService';
import { getGamificationState } from '../lib/gamification';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userName?: string;
  userEmail?: string;
  onOpenTopUp: () => void;
  onOpenCashOut: () => void;
  onOpenBounties: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  userUid = 'guest_dev_user',
  userName = 'Anthony Pate',
  userEmail = 'dev@jincx.io',
  onOpenTopUp,
  onOpenCashOut,
  onOpenBounties
}) => {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [points, setPoints] = useState<number>(0);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'ledger' | 'payouts'>('overview');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen, userUid]);

  // Listen to live wallet & transaction updates
  useEffect(() => {
    const handleWalletUpdated = (e: any) => {
      if (e.detail) setWallet(e.detail);
    };
    const handleTxUpdated = () => {
      loadAllData();
    };

    window.addEventListener('jincx_wallet_updated', handleWalletUpdated);
    window.addEventListener('jincx_transactions_updated', handleTxUpdated);
    window.addEventListener('jincx_points_updated', handleTxUpdated);

    return () => {
      window.removeEventListener('jincx_wallet_updated', handleWalletUpdated);
      window.removeEventListener('jincx_transactions_updated', handleTxUpdated);
      window.removeEventListener('jincx_points_updated', handleTxUpdated);
    };
  }, [userUid]);

  const loadAllData = async () => {
    setIsLoading(true);
    const [w, g, txs, p] = await Promise.all([
      getUserWallet(userUid),
      getGamificationState(userUid),
      getUserTransactions(userUid),
      getUserPayouts(userUid)
    ]);
    setWallet(w);
    setPoints(g.points || 0);
    setTransactions(txs);
    setPayouts(p);
    setIsLoading(false);
  };

  if (!isOpen) return null;

  const defaultBank = wallet?.bankAccounts?.find(b => b.isDefault) || wallet?.bankAccounts?.[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 rounded-2xl text-white shadow-md">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Developer Wallet &amp; Payouts Hub</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage USD earnings, Points balances, and Bank ACH direct deposits
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Overview &amp; Balances
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'ledger'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Transaction Ledger ({transactions.length})
            </button>
            <button
              onClick={() => setActiveTab('payouts')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'payouts'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Bank Payouts ({payouts.length})
            </button>
          </div>

          <button
            onClick={loadAllData}
            title="Refresh Balances"
            className="p-1.5 text-slate-400 hover:text-indigo-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Dual Balance Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Real Cash Card */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-200">
                        Earned USD Cash
                      </span>
                      <div className="px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-bold">
                        Withdrawable
                      </div>
                    </div>
                    <div className="text-3xl font-black mt-2">
                      ${(wallet?.cashBalance || 0).toFixed(2)}
                      <span className="text-sm font-normal text-emerald-200 ml-1.5">USD</span>
                    </div>
                    <div className="text-xs text-emerald-100 mt-1 flex items-center gap-2">
                      <span>Total Earned: ${(wallet?.totalEarned || 0).toFixed(2)}</span>
                      <span>•</span>
                      <span>Withdrawn: ${(wallet?.totalWithdrawn || 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/15 flex gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenCashOut();
                      }}
                      className="flex-1 py-2.5 bg-white text-emerald-900 rounded-xl text-xs font-black shadow-md hover:bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      <span>Cash Out to Bank</span>
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenBounties();
                      }}
                      className="px-3.5 py-2.5 bg-emerald-700/80 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center gap-1"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Earn More</span>
                    </button>
                  </div>
                </div>

                {/* Points Card */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white shadow-xl relative overflow-hidden flex flex-col justify-between border border-indigo-500/30">
                  <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-[0.25em] text-indigo-300">
                        JINCX Points
                      </span>
                      <div className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[9px] font-bold flex items-center gap-1">
                        <Coins className="w-2.5 h-2.5" />
                        <span>Store Credit</span>
                      </div>
                    </div>
                    <div className="text-3xl font-black mt-2 text-amber-400">
                      {points.toLocaleString()}
                      <span className="text-sm font-normal text-slate-400 ml-1.5">PTS</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Spendable on hoodies, tech gear, courses &amp; prints
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenTopUp();
                      }}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-xl text-xs font-black shadow-md hover:from-amber-400 hover:to-orange-400 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Buy Points with USD</span>
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        window.location.hash = '#/store';
                      }}
                      className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold active:scale-95 transition-all"
                    >
                      Store
                    </button>
                  </div>
                </div>
              </div>

              {/* Linked Bank Account Banner */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                    <Landmark className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black">
                        {defaultBank ? defaultBank.bankName : 'No Bank Account Linked'}
                      </h4>
                      {defaultBank && (
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-500 text-[9px] font-bold uppercase rounded-full">
                          Default Direct Deposit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {defaultBank 
                        ? `Account ${defaultBank.accountNumberMasked} • ABA Routing ${defaultBank.routingNumber}` 
                        : 'Link a checking account to enable instant ACH withdrawals.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onOpenCashOut();
                  }}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-xs font-bold rounded-xl active:scale-95 transition-all"
                >
                  {defaultBank ? 'Manage Account' : 'Link Bank Account'}
                </button>
              </div>

              {/* Quick Earning Opportunities */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Ways to Earn Real Money &amp; Points
                  </span>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenBounties();
                    }}
                    className="text-xs font-bold text-indigo-500 hover:underline"
                  >
                    View All Bounties →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div 
                    onClick={() => { onClose(); onOpenBounties(); }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1"
                  >
                    <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs">
                      <Briefcase className="w-4 h-4" />
                      <span>Code Bounties</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Earn $50 to $250+ USD per verified challenge</p>
                  </div>

                  <div 
                    onClick={() => { onClose(); window.location.hash = '#/insights'; }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1"
                  >
                    <div className="flex items-center gap-2 text-rose-500 font-bold text-xs">
                      <Heart className="w-4 h-4" />
                      <span>Peer Tips &amp; Insights</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Receive cash tips from community readers</p>
                  </div>

                  <div 
                    onClick={() => { onClose(); window.location.hash = '#/store'; }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1"
                  >
                    <div className="flex items-center gap-2 text-amber-500 font-bold text-xs">
                      <Coins className="w-4 h-4" />
                      <span>Daily Matrix Spin</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Claim 150 - 500 bonus store points daily</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'ledger' && (
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No recorded transactions yet.
                </div>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${
                        tx.type === 'bounty_earned' || tx.type === 'peer_tip_received'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : tx.type === 'points_purchase'
                            ? 'bg-amber-500/10 text-amber-500'
                            : tx.type === 'bank_cashout'
                              ? 'bg-blue-500/10 text-blue-500'
                              : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {tx.type === 'bounty_earned' ? <Briefcase className="w-4 h-4" /> :
                         tx.type === 'peer_tip_received' || tx.type === 'peer_tip_sent' ? <Heart className="w-4 h-4" /> :
                         tx.type === 'points_purchase' ? <Coins className="w-4 h-4" /> :
                         tx.type === 'bank_cashout' ? <Landmark className="w-4 h-4" /> :
                         <DollarSign className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">
                          {tx.description}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          {new Date(tx.createdAt).toLocaleDateString()} at {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ID: {tx.id}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-sm font-black ${
                        tx.type === 'bounty_earned' || tx.type === 'peer_tip_received'
                          ? 'text-emerald-500'
                          : 'text-slate-900 dark:text-white'
                      }`}>
                        {tx.type === 'bounty_earned' || tx.type === 'peer_tip_received' ? '+' : ''}${tx.amountUsd.toFixed(2)} USD
                      </div>
                      <span className="text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'payouts' && (
            <div className="space-y-3">
              {payouts.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No bank payout requests dispatched yet.
                </div>
              ) : (
                payouts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-emerald-500" />
                        <span className="font-black text-xs">{p.bankName} ({p.accountMasked})</span>
                      </div>
                      <span className="text-sm font-black text-emerald-500">
                        ${p.netAmountUsd.toFixed(2)} USD
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                      <span>Ref: <strong className="font-mono text-slate-300">{p.transactionRef}</strong></span>
                      <span>ETA: <strong className="text-indigo-400">{p.estimatedArrival}</strong></span>
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[9px] font-bold uppercase rounded-full">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
