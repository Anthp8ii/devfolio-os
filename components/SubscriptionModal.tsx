import React, { useState, useEffect, useMemo, useContext } from 'react';
import { CloseIcon, CheckCircleIcon, ShieldCheckIcon, TrendingUpIcon, UsersIcon } from '../constants';
import { 
  JINCX_SUBSCRIPTION_PLANS, 
  SubscriptionPlan, 
  subscribeToJincxPlus, 
  getUserSubscription, 
  cancelJincxPlusSubscription, 
  UserSubscription 
} from '../lib/subscriptionService';
import { AuthContext } from '../App';
import { Sparkles, Crown, Zap, Check, ArrowRight, Shield, CreditCard, Building, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose }) => {
  const authContext = useContext(AuthContext);
  const uid = authContext?.user?.sub || 'guest_dev_user';
  const userName = authContext?.user?.name || 'Developer';
  const userEmail = authContext?.user?.email || 'dev@jincx.io';

  const [activeTab, setActiveTab] = useState<'jincx_plus' | 'retainers'>('jincx_plus');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual' | 'weekly'>('monthly');
  const [currentSub, setCurrentSub] = useState<UserSubscription | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('jincx_plus_pro');
  const [paymentMethod, setPaymentMethod] = useState<'stripe_card' | 'cash_balance' | 'points'>('stripe_card');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSuccessMessage(null);
      setErrorMessage(null);
      getUserSubscription(uid).then(sub => setCurrentSub(sub));
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen, uid]);

  if (!isOpen) return null;

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const res = await subscribeToJincxPlus({
      uid,
      userName,
      userEmail,
      planId: plan.id,
      billingCycle: billingCycle === 'annual' ? 'annual' : 'monthly',
      paymentMethod
    });

    setIsLoading(false);

    if (res.success && res.subscription) {
      setCurrentSub(res.subscription);
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch (e) {
        // ignore
      }
      setSuccessMessage(`Welcome to JINCX IO+ ${plan.name}! All app discounts, 0% trading fees, and VIP features have been instantly activated.`);
    } else {
      setErrorMessage(res.error || 'Subscription transaction failed.');
    }
  };

  const handleCancelSub = async () => {
    setIsLoading(true);
    const res = await cancelJincxPlusSubscription(uid);
    setIsLoading(false);
    if (res) {
      setCurrentSub(null);
      setSuccessMessage('Your JINCX IO+ membership has been canceled.');
    } else {
      setErrorMessage('Failed to cancel subscription.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[110] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose} role="dialog" aria-modal="true">
      <div className="relative bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col text-slate-100 overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white z-20 p-2 rounded-xl bg-slate-900/80 border border-slate-800 transition-colors" aria-label="Close modal">
          <CloseIcon className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
            <Crown className="w-3.5 h-3.5" /> JINCX IO+ MEMBERSHIP &amp; TIERS
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Unlock Supercharged Perks, Discounts &amp; Trading
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Integrated across the entire OS: 0% crypto trading fees, store merchandise discounts, AI predictive signals, and bonus point cashout multipliers.
          </p>

          {/* Tab Bar: JINCX IO+ vs Retainers */}
          <div className="flex items-center gap-2 mt-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('jincx_plus')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'jincx_plus'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>JINCX IO+ Memberships</span>
            </button>
            <button
              onClick={() => setActiveTab('retainers')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'retainers'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>Engineering Retainers</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-6">
          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 shrink-0" />
                <span className="font-semibold">{successMessage}</span>
              </div>
              <button onClick={() => setSuccessMessage(null)} className="text-emerald-300 font-bold hover:underline">Dismiss</button>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ACTIVE TAB 1: JINCX IO+ */}
          {activeTab === 'jincx_plus' && (
            <div className="space-y-6">
              {/* Billing Cycle Switch */}
              <div className="flex items-center justify-center gap-3">
                <span className={`text-xs font-bold font-mono ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-500'}`}>
                  MONTHLY
                </span>
                <button
                  type="button"
                  onClick={() => setBillingCycle(b => b === 'monthly' ? 'annual' : 'monthly')}
                  className={`relative inline-flex h-6 w-12 rounded-full border border-slate-700 transition-colors cursor-pointer ${billingCycle === 'annual' ? 'bg-amber-500' : 'bg-slate-800'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-slate-950 shadow-md transition-transform duration-200 mt-0.5 ml-0.5 ${billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
                <span className={`text-xs font-bold font-mono flex items-center gap-1.5 ${billingCycle === 'annual' ? 'text-amber-400' : 'text-slate-500'}`}>
                  ANNUAL <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-black font-sans">SAVE 20%</span>
                </span>
              </div>

              {/* Payment Method Selector */}
              <div className="flex items-center justify-center gap-2 text-xs font-mono">
                <span className="text-slate-400">Payment Channel:</span>
                {(['stripe_card', 'cash_balance', 'points'] as const).map(pm => (
                  <button
                    key={pm}
                    onClick={() => setPaymentMethod(pm)}
                    className={`px-3 py-1 rounded-lg border transition-all cursor-pointer ${
                      paymentMethod === pm
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pm === 'stripe_card' ? 'Credit Card (Stripe)' : pm === 'cash_balance' ? 'USD Wallet Cash' : 'Store Points (PTS)'}
                  </button>
                ))}
              </div>

              {/* 3 IO+ Pricing Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {JINCX_SUBSCRIPTION_PLANS.map(plan => {
                  const isCurrent = currentSub?.planId === plan.id && currentSub.status === 'active';
                  const price = billingCycle === 'annual' ? plan.priceAnnualUsd : plan.priceMonthlyUsd;
                  const period = billingCycle === 'annual' ? '/yr' : '/mo';

                  return (
                    <div
                      key={plan.id}
                      className={`relative rounded-3xl p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between ${
                        plan.popular
                          ? 'bg-gradient-to-b from-slate-900 via-indigo-950/30 to-slate-950 border-amber-500/60 shadow-xl shadow-amber-500/10'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-black tracking-wider uppercase shadow-md">
                          MOST POPULAR
                        </div>
                      )}

                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl">⚡</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-indigo-500/20 text-indigo-300">
                              {plan.badge}
                            </span>
                          </div>
                          <h3 className="text-xl font-black text-white mt-2">{plan.name}</h3>
                          <p className="text-xs text-slate-400 mt-1">{plan.tagline}</p>
                        </div>

                        {/* Price */}
                        <div className="py-2 border-y border-slate-800/80">
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl sm:text-4xl font-black font-mono text-white">${price}</span>
                            <span className="text-xs text-slate-400 font-mono">{period}</span>
                          </div>
                          <span className="text-[11px] text-amber-400 font-mono font-bold mt-1 block">
                            Includes +{billingCycle === 'annual' ? plan.pointsAnnual.toLocaleString() : plan.pointsMonthly.toLocaleString()} Bonus Points
                          </span>
                        </div>

                        {/* Feature List */}
                        <ul className="space-y-2 text-xs text-slate-300">
                          {plan.perks.map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Action Button */}
                      <div className="mt-6 pt-4 border-t border-slate-800/60">
                        {isCurrent ? (
                          <div className="space-y-2">
                            <div className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold text-center">
                              Active Plan
                            </div>
                            <button
                              onClick={handleCancelSub}
                              disabled={isLoading}
                              className="w-full text-center text-[11px] text-rose-400 hover:underline cursor-pointer"
                            >
                              Cancel subscription
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleSubscribe(plan)}
                            disabled={isLoading}
                            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                              plan.popular
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-900/30'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30'
                            }`}
                          >
                            {isLoading ? (
                              <span>Processing Activation...</span>
                            ) : (
                              <>
                                <Zap className="w-4 h-4" />
                                <span>Get {plan.name}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACTIVE TAB 2: Retainers */}
          {activeTab === 'retainers' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Maintenance */}
                <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-4">
                  <div>
                    <ShieldCheckIcon className="w-8 h-8 text-blue-400" />
                    <h3 className="text-lg font-bold text-white mt-2">Maintenance</h3>
                    <p className="text-2xl font-black font-mono text-white mt-2">$299<span className="text-xs text-slate-400 font-sans">/mo</span></p>
                    <ul className="space-y-1.5 text-xs text-slate-300 mt-3">
                      <li>• Weekly Backups &amp; Security Audits</li>
                      <li>• 24/7 Uptime &amp; Error Monitoring</li>
                      <li>• Plugin &amp; Dependency Health</li>
                    </ul>
                  </div>
                  <a
                    href="https://buy.stripe.com/5kQ8wR9980SQ4582SPabK0m"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                  >
                    Subscribe to Maintenance
                  </a>
                </div>

                {/* Growth */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-indigo-500 flex flex-col justify-between space-y-4 shadow-xl">
                  <div>
                    <TrendingUpIcon className="w-8 h-8 text-indigo-400" />
                    <h3 className="text-lg font-bold text-white mt-2">Growth</h3>
                    <p className="text-2xl font-black font-mono text-white mt-2">$799<span className="text-xs text-slate-400 font-sans">/mo</span></p>
                    <ul className="space-y-1.5 text-xs text-slate-300 mt-3">
                      <li>• Everything in Maintenance</li>
                      <li>• Monthly SEO &amp; Performance Reports</li>
                      <li>• Content &amp; Code Updates (2hr/mo)</li>
                      <li>• Priority Architecture Support</li>
                    </ul>
                  </div>
                  <a
                    href="https://buy.stripe.com/6oU9AVets452458795abK0k"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                  >
                    Subscribe to Growth
                  </a>
                </div>

                {/* Partnership */}
                <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-4">
                  <div>
                    <UsersIcon className="w-8 h-8 text-purple-400" />
                    <h3 className="text-lg font-bold text-white mt-2">Partnership</h3>
                    <p className="text-2xl font-black font-mono text-white mt-2">$1,999<span className="text-xs text-slate-400 font-sans">/mo</span></p>
                    <ul className="space-y-1.5 text-xs text-slate-300 mt-3">
                      <li>• Everything in Growth</li>
                      <li>• New Feature Development &amp; CI/CD</li>
                      <li>• Cloud Cost Optimization</li>
                      <li>• Dedicated Slack Channel</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => setSuccessMessage('Your inquiry for Partnership retainers has been logged. Anthony will contact you directly.')}
                    className="block text-center py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer"
                  >
                    Inquire Partnership
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
