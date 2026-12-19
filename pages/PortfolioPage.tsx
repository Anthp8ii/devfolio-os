import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, 
  Code2, 
  Cpu, 
  Bot,
  SlidersHorizontal,
  Video,
  Wallet,
  RotateCcw,
  Sliders,
  Megaphone,
  ArrowRight,
  CheckCircle2,
  Database,
  Globe,
  Radio,
  Zap
} from 'lucide-react';
import { NavigationContext } from '../App';
import Hero from '../components/Hero';
import ExperienceTimeline from '../components/ExperienceTimeline';
import TechStack from '../components/TechStack';
import ProjectShowcase from '../components/ProjectShowcase';
import { LearningWall } from '../components/LearningWall';
import ResumeTailor from '../components/ResumeTailor';
import Contact from '../components/Contact';
import Certifications from '../components/Certifications';
import IntelligenceDashboard from '../components/IntelligenceDashboard';
import SystemMonitor from '../components/SystemMonitor';
import GlobalNetwork from '../components/GlobalNetwork';
import SystemOracle from '../components/SystemOracle';
import NeuralForge from '../components/NeuralForge';
import JincxBrandShowcase from '../components/JincxBrandShowcase';
import { CustomQuotePreset } from '../components/CommercialMarketingSuite';
import { Project, Article } from '../types';

interface PortfolioPageProps {
  onOpenQuoteModal: (options?: CustomQuotePreset) => void;
  onGenerateCaseStudy: (project: Project) => void;
  onOpenDriveModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenTaskHubModal: () => void;
  onOpenPaymentModal: () => void;
  onOpenCustomerPortalModal: () => void;
  onOpenAboutModal?: () => void;
}

type TabType = 'projects' | 'pricing' | 'learning' | 'experience' | 'stack' | 'ai_lab' | 'all';

const PortfolioPage: React.FC<PortfolioPageProps> = ({ 
    onOpenQuoteModal, 
    onGenerateCaseStudy, 
    onOpenDriveModal, 
    onOpenSubscriptionModal, 
    onOpenTaskHubModal, 
    onOpenPaymentModal, 
    onOpenCustomerPortalModal,
    onOpenAboutModal
}) => {
  const navContext = useContext(NavigationContext);
  const [activeTab, setActiveTab] = useState<TabType>('projects');

  const handleSelectArticle = (article: Article) => {
    window.location.hash = `#/articles/${article.slug}`;
    if (navContext) {
        navContext.setActivePage('articles');
        navContext.setIsWindowOpen(true);
    }
  };

  const handleFlipToPricingApp = () => {
    if (navContext?.openStandaloneApp) {
      navContext.openStandaloneApp('pricing');
    } else if (navContext?.setActivePage) {
      navContext.setActivePage('pricing');
    }
  };

  const tabs = [
    { id: 'projects' as TabType, label: 'Featured Work', icon: Code2, count: '6+ Apps' },
    { id: 'pricing' as TabType, label: 'Pay Scale & Meter', icon: Wallet, count: '⟲ 3D App' },
    { id: 'learning' as TabType, label: 'Learning Wall', icon: Video, count: 'Masterclasses' },
    { id: 'experience' as TabType, label: 'Career & Certs', icon: Briefcase, count: '5+ Years' },
    { id: 'stack' as TabType, label: 'Tech Stack & Cloud', icon: Cpu, count: 'Enterprise' },
    { id: 'ai_lab' as TabType, label: 'AI & Tools Lab', icon: Bot, count: 'Interactive' },
    { id: 'all' as TabType, label: 'View All', icon: SlidersHorizontal, count: 'Full Stream' },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
      {/* Hero Section */}
      <Hero 
        onOpenQuoteModal={() => onOpenQuoteModal()} 
        onOpenDriveModal={onOpenDriveModal} 
        onOpenSubscriptionModal={onOpenSubscriptionModal} 
        onOpenTaskHubModal={onOpenTaskHubModal}
        onOpenPaymentModal={onOpenPaymentModal}
        onOpenCustomerPortalModal={onOpenCustomerPortalModal}
        onOpenAboutModal={onOpenAboutModal}
      />

      {/* Portfolio Command Hub */}
      <div id="portfolio-hub" className="relative z-20 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-3 sm:p-4 shadow-xl mb-10 sm:mb-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-3 border-b border-slate-100 dark:border-slate-800/80 px-2">
            <div>
              <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                Portfolio &amp; Commercial Directory
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Explore Work, Flexible Pay Scales &amp; Live Usage Meters
              </h2>
            </div>
            <button
              type="button"
              onClick={handleFlipToPricingApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 transition-all shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Flip to "Built Around Your Budget" App ($300 Starter) →</span>
            </button>
          </div>

          {/* Segmented Tab Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2 pt-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isPricingFlipTab = tab.id === 'pricing';
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (isPricingFlipTab) {
                      handleFlipToPricingApp();
                    } else {
                      setActiveTab(tab.id);
                    }
                  }}
                  className={`flex flex-col items-start p-3 rounded-2xl transition-all relative overflow-hidden text-left border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25 scale-[1.02]'
                      : isPricingFlipTab
                        ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 border-emerald-500/30 hover:border-emerald-500'
                        : 'bg-slate-100/70 dark:bg-slate-800/50 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : isPricingFlipTab ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
                    <span className={`text-[9px] font-mono ${
                      isActive ? 'text-indigo-100' : isPricingFlipTab ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                    }`}>
                      {tab.count}
                    </span>
                  </div>
                  <span className="text-xs font-bold block truncate w-full">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Section Rendering with Smooth Animations */}
        <AnimatePresence mode="wait">
          {/* TAB 1: FEATURED WORK */}
          {(activeTab === 'projects' || activeTab === 'all') && (
            <motion.div
              key="projects-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              <ProjectShowcase onGenerateCaseStudy={onGenerateCaseStudy} />
              <LearningWall />
            </motion.div>
          )}

          {/* TAB: LEARNING WALL STANDALONE */}
          {activeTab === 'learning' && (
            <motion.div
              key="learning-wall-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              <LearningWall />
            </motion.div>
          )}

          {/* TAB 2: CAREER & CERTS */}
          {(activeTab === 'experience' || activeTab === 'all') && (
            <motion.div
              key="experience-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              <ExperienceTimeline />
              <Certifications />
            </motion.div>
          )}

          {/* TAB 3: TECH STACK & SYSTEM METRICS */}
          {(activeTab === 'stack' || activeTab === 'all') && (
            <motion.div
              key="stack-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              <TechStack />
              <SystemMonitor />
              <GlobalNetwork />
            </motion.div>
          )}

          {/* TAB 4: AI LAB & TOOLS */}
          {(activeTab === 'ai_lab' || activeTab === 'all') && (
            <motion.div
              key="ai-lab-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              <div className="py-8 bg-slate-50 dark:bg-slate-950">
                <div className="max-w-4xl mx-auto">
                  <SystemOracle />
                </div>
              </div>
              <NeuralForge />
              <ResumeTailor />
              <IntelligenceDashboard onSelectArticle={handleSelectArticle} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================================================================== */}
      {/* "BUILT AROUND YOUR BUDGET. PRICED FOR REAL GROWTH." 3D APP LAUNCHER  */}
      {/* Selecting this card flips the viewport into its own standalone app   */}
      {/* ==================================================================== */}
      <section id="pricing-and-pay-meter" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
        <div
          onClick={handleFlipToPricingApp}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlipToPricingApp();
            }
          }}
          className="group relative cursor-pointer rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white border border-slate-800 hover:border-emerald-500/60 p-6 sm:p-10 shadow-2xl transition-all duration-300 hover:shadow-emerald-500/10 overflow-hidden"
        >
          {/* Ambient Glows */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/25 transition-all" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/25 transition-all" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold mb-4">
                <RotateCcw className="w-3.5 h-3.5 group-hover:-rotate-180 transition-transform duration-500" />
                <span>STANDALONE 3D APP • CLICK TO FLIP INTO FULL INTERACTIVE SUITE</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.08] mb-4">
                Built Around Your Budget.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                  Priced for Real Growth.
                </span>
              </h2>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Select this card to flip into the dedicated <strong>Commercial Pay Scale &amp; Live Usage Meter App</strong>. Explore Pay-As-You-Go, Weekly, and Monthly plans—or see how a <strong>$300 starter deposit</strong> launches a $1,000/yr web app with 3.6 months of runway while your project earns money.
              </p>

              {/* Highlights Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold mb-1">
                    <Wallet className="w-4 h-4" />
                    <span>$300 Starter Bridge</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Launch a $1,000/yr project with $300 today (covers kickoff + 15+ weeks runway).
                  </p>
                </div>

                <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold mb-1">
                    <Sliders className="w-4 h-4" />
                    <span>5-Channel Pay Meter</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Live usage sliders for AI, APIs, Cloud CDN, Storage &amp; Real-Time Comms.
                  </p>
                </div>

                <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold mb-1">
                    <Megaphone className="w-4 h-4" />
                    <span>Special Marketing</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Add Technical SEO, Funnels, Paid Ads, Social Launch &amp; Email/SMS CRM.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/20 group-hover:scale-[1.02] transition-transform">
                  <RotateCcw className="w-4 h-4" />
                  <span>Flip to Pay Scale &amp; Usage Meter App</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Includes Brand Preview Sandbox &amp; Instant .ICS Call Scheduler
                </span>
              </div>
            </div>

            {/* Right Interactive Preview Card */}
            <div className="w-full lg:w-96 bg-slate-950/90 border border-slate-800 rounded-2xl p-5 shrink-0">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-300">
                  LIVE 5-CHANNEL METER PREVIEW
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                  ⟲ Click to Open App
                </span>
              </div>

              <div className="space-y-2.5 mb-4">
                {[
                  { icon: Cpu, name: 'AI & Smart Automation', allowance: '25k reqs/mo included', rate: '$0.002/req' },
                  { icon: Zap, name: 'APIs & Webhooks', allowance: '100k calls/mo included', rate: '$0.35/10k' },
                  { icon: Globe, name: 'Cloud Network & CDN', allowance: '50 GB/mo included', rate: '$0.08/GB' },
                  { icon: Database, name: 'Database & Storage', allowance: '10 GB/mo included', rate: '$0.18/GB' },
                  { icon: Radio, name: 'Compute & Comms', allowance: '15k events/mo included', rate: '$0.75/1k' }
                ].map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <div
                      key={ch.name}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800/90 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <div className="truncate">
                          <div className="font-bold text-white truncate">{ch.name}</div>
                          <div className="text-[10px] text-emerald-400 font-mono">{ch.allowance}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                        {ch.rate}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-300">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Weekly ($22/wk) or $300 Bridge
                </span>
                <span className="font-mono text-[11px] text-cyan-300 group-hover:underline">
                  Open Calculator →
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JINCX IO Nexus Brand Showcase */}
      <JincxBrandShowcase onOpenQuoteModal={onOpenQuoteModal} onOpenAboutModal={onOpenAboutModal} />

      {/* Clean Contact & Consultation Section */}
      <Contact 
        onOpenTaskHubModal={onOpenTaskHubModal} 
        onOpenCustomerPortalModal={onOpenCustomerPortalModal}
        onOpenQuoteModal={onOpenQuoteModal}
      />
    </div>
  );
};

export default PortfolioPage;
