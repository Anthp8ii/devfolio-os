import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sliders,
  ArrowRight,
  X,
  Wallet,
  Sparkles,
  Cpu,
  Globe,
  Database,
  Radio,
  Megaphone,
  RotateCcw,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { CustomQuotePreset } from './CommercialMarketingSuite';

interface StickyConversionBarProps {
  onOpenQuoteModal: (options?: CustomQuotePreset) => void;
  onJumpToPricingMeter: () => void;
}

interface ContextualOffer {
  category: 'project' | 'ai' | 'cloud' | 'marketing' | 'general';
  clickedLabel: string;
  badgeText: string;
  headline: string;
  subheadline: string;
  recommendedTier: string;
  meterHighlight: string;
  prefilledBudget: string;
  enableMarketing: boolean;
}

const getRandomClickThreshold = () => Math.floor(Math.random() * 4) + 3; // Random 3 to 6 clicks

export const StickyConversionBar: React.FC<StickyConversionBarProps> = ({
  onOpenQuoteModal,
  onJumpToPricingMeter
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQuickHabit, setSelectedQuickHabit] = useState<'bridge300' | 'weekly' | 'monthly' | 'payg'>('bridge300');
  const [offer, setOffer] = useState<ContextualOffer>({
    category: 'general',
    clickedLabel: 'Interactive Portfolio',
    badgeText: 'FLEXIBLE PROJECT SUBSCRIPTION',
    headline: 'Built Around Your Budget. Priced for Real Growth.',
    subheadline:
      'Even if a web app costs $1,000/yr to build and run, you can launch yours today with just $300 down—covering kickoff + 3.6 months of live hosting while your project earns money.',
    recommendedTier: 'Starter Launch Web App ($1,000/yr or $300 Starter Bridge)',
    meterHighlight: 'Includes 25k AI reqs, 100k API calls, 50GB CDN, 10GB DB & 15k Comms/mo',
    prefilledBudget: '< $2k',
    enableMarketing: true
  });

  const clickCountRef = useRef<number>(0);
  const nextThresholdRef = useRef<number>(getRandomClickThreshold());
  const lastClosedAtRef = useRef<number>(0);
  const modalRef = useRef<HTMLDivElement>(null);

  const buildOfferFromClick = useCallback((rawText: string): ContextualOffer => {
    const clean = rawText.replace(/\s+/g, ' ').trim().slice(0, 48) || 'System Feature';
    const lower = clean.toLowerCase();

    if (
      lower.includes('ai') ||
      lower.includes('studio') ||
      lower.includes('oracle') ||
      lower.includes('neural') ||
      lower.includes('agent') ||
      lower.includes('bot') ||
      lower.includes('automation')
    ) {
      return {
        category: 'ai',
        clickedLabel: clean,
        badgeText: `AI & AUTOMATION SPOTLIGHT • "${clean.toUpperCase()}"`,
        headline: 'Want Custom AI & Smart Automation Built Into Your Web App?',
        subheadline:
          'Launch an AI-powered web application with 25,000+ monthly AI requests included and transparent Pay-As-You-Go usage metering ($0.002/req above base). Start with just $300 today.',
        recommendedTier: 'Growth Full-Stack & AI System ($500 Starter Bridge or $52/wk)',
        meterHighlight: 'AI Meter: 25k–100k requests included + live API & Database sync',
        prefilledBudget: '$2k – $5k',
        enableMarketing: false
      };
    }

    if (
      lower.includes('stack') ||
      lower.includes('cloud') ||
      lower.includes('whiteboard') ||
      lower.includes('canvas') ||
      lower.includes('toolkit') ||
      lower.includes('terminal') ||
      lower.includes('quest') ||
      lower.includes('architecture')
    ) {
      return {
        category: 'cloud',
        clickedLabel: clean,
        badgeText: `MANAGED CLOUD & INFRASTRUCTURE • "${clean.toUpperCase()}"`,
        headline: 'Enterprise Cloud, Database & Global CDN—Without the $10k Agency Fee',
        subheadline:
          'We build and host your full-stack web app on high-speed cloud infrastructure. Pay weekly ($22/wk), monthly ($85/mo), or start a $1,000/yr project with a $300 deposit today.',
        recommendedTier: 'Starter Launch Web App ($300 Down / 3.6 Months Runway Included)',
        meterHighlight: 'Cloud Meter: 50GB Global Edge CDN + 10GB NoSQL Storage + SSL',
        prefilledBudget: '< $2k',
        enableMarketing: false
      };
    }

    if (
      lower.includes('store') ||
      lower.includes('crypto') ||
      lower.includes('pulse') ||
      lower.includes('social') ||
      lower.includes('marketing') ||
      lower.includes('seo') ||
      lower.includes('insight') ||
      lower.includes('forum')
    ) {
      return {
        category: 'marketing',
        clickedLabel: clean,
        badgeText: `GROWTH & CUSTOMER ACQUISITION • "${clean.toUpperCase()}"`,
        headline: 'Ready to Attract More Customers & Monetize Your Brand?',
        subheadline:
          'Bundle your web application with Technical SEO, Conversion Funnels, Paid Ads (Google/Meta/TikTok), or Automated Email/SMS retention on a flexible budget.',
        recommendedTier: 'Web App + Special Marketing Growth Bundle',
        meterHighlight: 'Includes SEO Schema, Conversion Tracking & 15k Real-Time Comms/mo',
        prefilledBudget: '$2k – $5k',
        enableMarketing: true
      };
    }

    if (
      lower.includes('project') ||
      lower.includes('work') ||
      lower.includes('case') ||
      lower.includes('pitch') ||
      lower.includes('walkthrough') ||
      lower.includes('demo') ||
      lower.includes('launch')
    ) {
      return {
        category: 'project',
        clickedLabel: clean,
        badgeText: `CUSTOM PROJECT BUILDER • "${clean.toUpperCase()}"`,
        headline: `Want a High-Converting App Like "${clean}" Built Around Your Budget?`,
        subheadline:
          'If a project costs $1,000/yr to run, you only need $300 today to start a project subscription—giving you 15+ weeks of live hosted runway while your business earns revenue.',
        recommendedTier: 'Starter Launch Web App ($300 Starter Bridge / $85/mo)',
        meterHighlight: '5-Channel Usage Meter: AI, APIs, Cloud CDN, Storage & Comms Included',
        prefilledBudget: '< $2k',
        enableMarketing: true
      };
    }

    return {
      category: 'general',
      clickedLabel: clean,
      badgeText: `EXPLORING: "${clean.toUpperCase()}" • FLEXIBLE PAY SCALE`,
      headline: 'Built Around Your Budget. Priced for Real Growth.',
      subheadline:
        'Start your custom web app or marketing campaign with Pay-As-You-Go, Weekly, or Monthly billing—or use $300 today to launch a $1,000/yr project subscription.',
      recommendedTier: 'Flexible $300 Starter Bridge (Covers Kickoff + 3.6 Months)',
      meterHighlight: 'Live 5-Channel Online Service Pay Meter Included',
      prefilledBudget: '< $2k',
      enableMarketing: true
    };
  }, []);

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (isOpen) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Ignore clicks inside our own modal or other open modals
      if (modalRef.current && modalRef.current.contains(target)) return;
      if (target.closest('[role="dialog"]') || target.closest('[data-nosnippet="marketing-modal"]')) {
        return;
      }

      // Find meaningful interactive element clicked by the user
      const interactiveEl = target.closest(
        'button, a, [role="button"], input[type="range"], .cursor-pointer'
      ) as HTMLElement | null;

      if (!interactiveEl) return;

      // Ignore clicks that already directly open the pricing app or quote modal
      const rawLabel =
        interactiveEl.getAttribute('aria-label') ||
        interactiveEl.innerText ||
        interactiveEl.textContent ||
        '';
      const lowerLabel = rawLabel.toLowerCase();
      if (
        lowerLabel.includes('pay scale') ||
        lowerLabel.includes('built around your budget') ||
        lowerLabel.includes('close') ||
        lowerLabel.includes('dismiss') ||
        lowerLabel.includes('cancel')
      ) {
        return;
      }

      // Cooldown check (minimum 20 seconds after closing before another random trigger)
      const now = Date.now();
      if (lastClosedAtRef.current > 0 && now - lastClosedAtRef.current < 20000) {
        return;
      }

      clickCountRef.current += 1;

      if (clickCountRef.current >= nextThresholdRef.current) {
        const contextualOffer = buildOfferFromClick(rawLabel);
        setOffer(contextualOffer);
        setIsOpen(true);
        clickCountRef.current = 0;
        nextThresholdRef.current = getRandomClickThreshold();
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [isOpen, buildOfferFromClick]);

  const handleClose = () => {
    setIsOpen(false);
    lastClosedAtRef.current = Date.now();
    clickCountRef.current = 0;
    nextThresholdRef.current = getRandomClickThreshold();
  };

  const handleFlipToApp = () => {
    setIsOpen(false);
    lastClosedAtRef.current = Date.now();
    onJumpToPricingMeter();
  };

  const handleStartQuote = () => {
    setIsOpen(false);
    lastClosedAtRef.current = Date.now();

    const habitLabels: Record<typeof selectedQuickHabit, string> = {
      bridge300: '$300 Starter Subscription Bridge (Covers Kickoff + 3.6 Months Runway)',
      weekly: 'Weekly Flexible Subscription ($22/wk)',
      monthly: 'Monthly Predictable Subscription ($85/mo)',
      payg: 'Pay-As-You-Go Milestone Plan'
    };

    onOpenQuoteModal({
      selectedLayout: `${offer.recommendedTier} — ${habitLabels[selectedQuickHabit]}`,
      prefilledBudget: offer.prefilledBudget,
      prefilledMessage: [
        `Triggered from interest in: ${offer.clickedLabel}`,
        `Selected Payment Habit: ${habitLabels[selectedQuickHabit]}`,
        `Recommended Package: ${offer.recommendedTier}`,
        `Online Usage Meter: ${offer.meterHighlight}`,
        `Please help me launch my project around this flexible budget plan.`
      ].join('\n'),
      enableWeb: true,
      enableMarketing: offer.enableMarketing
    });
  };

  if (!isOpen) return null;

  return (
    <div
      data-nosnippet="marketing-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fadeIn"
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-slate-900 text-white border border-slate-700/90 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Top Ambient Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors z-10"
          aria-label="Close marketing offer modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Dynamic Click-Context Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold mb-4 max-w-[90%] truncate">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            <span className="truncate">{offer.badgeText}</span>
          </div>

          {/* Tailored Headline & Pitch */}
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight mb-2.5">
            {offer.headline}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            {offer.subheadline}
          </p>

          {/* Interactive Spending Habit Selector Inside Modal */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                Choose Your Flexible Payment Habit
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                No $10k Agency Upfront
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: 'bridge300' as const,
                  label: '$300 Starter',
                  sub: '3.6 Mo Runway',
                  highlight: 'Most Popular'
                },
                {
                  id: 'weekly' as const,
                  label: '$22 / Week',
                  sub: 'Weekly Sprint',
                  highlight: 'Low Commit'
                },
                {
                  id: 'monthly' as const,
                  label: '$85 / Month',
                  sub: 'Flat Monthly',
                  highlight: 'Predictable'
                },
                {
                  id: 'payg' as const,
                  label: 'Pay-As-You-Go',
                  sub: 'Per Milestone',
                  highlight: 'Flexible'
                }
              ].map((item) => {
                const active = selectedQuickHabit === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedQuickHabit(item.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                        {item.highlight}
                      </span>
                      {active && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-xs font-black text-white">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5-Channel Online Service Pay Meter Snapshot */}
          <div className="bg-slate-800/50 border border-slate-700/70 rounded-2xl p-3.5 mb-6">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                5-Channel Online Service Pay Meter Included
              </span>
              <span className="text-[10px] font-mono text-cyan-300">Transparent Usage Rates</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[
                { icon: Cpu, label: 'AI Auto', rate: '25k Free' },
                { icon: Zap, label: 'APIs', rate: '100k Free' },
                { icon: Globe, label: 'Cloud CDN', rate: '50GB Free' },
                { icon: Database, label: 'Storage', rate: '10GB Free' },
                { icon: Radio, label: 'Comms', rate: '15k Free' }
              ].map((ch) => {
                const Icon = ch.icon;
                return (
                  <div
                    key={ch.label}
                    className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 flex flex-col items-center"
                  >
                    <Icon className="w-3.5 h-3.5 text-indigo-400 mb-1" />
                    <span className="text-[10px] font-bold text-white leading-tight">{ch.label}</span>
                    <span className="text-[9px] font-mono text-emerald-400">{ch.rate}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary Actions: Flip to Standalone App Page OR Open Pre-Filled Quote */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleFlipToApp}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Flip to "Built Around Your Budget" App</span>
            </button>

            <button
              type="button"
              onClick={handleStartQuote}
              className="py-3 px-5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shrink-0"
            >
              <span>Claim {selectedQuickHabit === 'bridge300' ? '$300 Starter' : 'Plan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Megaphone className="w-3 h-3 text-amber-400" />
              Special SEO, Ads, Social & CRM Marketing bundles available inside
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="text-slate-400 hover:text-white underline font-mono"
            >
              Keep exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StickyConversionBar;
