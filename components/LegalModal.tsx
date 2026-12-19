import React, { useState } from 'react';
import { 
  ShieldCheckIcon, 
  LockIcon, 
  XIcon, 
  CheckCircleIcon, 
  RefreshCwIcon, 
  CpuChipIcon, 
  SparklesIcon, 
  ZapIcon 
} from '../constants';
import { 
  CookiePreferences, 
  DEFAULT_COOKIE_PREFERENCES, 
  getStoredCookiePreferences, 
  saveStoredCookiePreferences 
} from '../lib/cookieConsent';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'cookies' | 'privacy' | 'terms' | 'security';
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy'
}) => {
  const [activeTab, setActiveTab] = useState<'cookies' | 'privacy' | 'terms' | 'security'>(initialTab);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Cookie settings state
  const [prefs, setPrefs] = useState<CookiePreferences>(() => {
    return getStoredCookiePreferences() || DEFAULT_COOKIE_PREFERENCES;
  });

  // Sync initial tab when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setPrefs(getStoredCookiePreferences() || DEFAULT_COOKIE_PREFERENCES);
      setSavedSuccess(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSaveCookiePreferences = () => {
    saveStoredCookiePreferences(prefs);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  const handleAcceptAllCookies = () => {
    const allEnabled: CookiePreferences = {
      essential: true,
      analytics: true,
      telemetry: true,
      personalization: true,
      aiCache: true,
      timestamp: Date.now()
    };
    setPrefs(allEnabled);
    saveStoredCookiePreferences(allEnabled);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  const handleRejectNonEssential = () => {
    const minimal: CookiePreferences = {
      essential: true,
      analytics: false,
      telemetry: false,
      personalization: false,
      aiCache: false,
      timestamp: Date.now()
    };
    setPrefs(minimal);
    saveStoredCookiePreferences(minimal);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100"
        id="legal-privacy-modal"
      >
        {/* Top Header Banner */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Trust, Security & Compliance
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold border border-emerald-500/20">
                  GDPR & CCPA Ready
                </span>
              </div>
              <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                Legal Framework & Privacy Center
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            id="legal-modal-close-btn"
            aria-label="Close legal modal"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 bg-white dark:bg-slate-900 gap-2 overflow-x-auto custom-scrollbar">
          {[
            { id: 'privacy', label: 'Privacy Policy', icon: LockIcon },
            { id: 'cookies', label: 'Cookie Settings & Consent', icon: CpuChipIcon },
            { id: 'terms', label: 'Terms of Service', icon: ShieldCheckIcon },
            { id: 'security', label: 'Security & AI Disclosures', icon: ZapIcon }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                id={`legal-tab-${tab.id}`}
                className={`flex items-center gap-2 py-3 px-4 font-bold text-xs whitespace-nowrap border-b-2 transition-all ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300 custom-scrollbar">
          
          {/* TAB 1: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Anthony Pate II / JINCX IO Privacy Commitment
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Last updated: August 2026 &bull; Compliant with global privacy standards (GDPR, CCPA/CPRA, and Zero-Trust Telemetry).
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                  Zero Third-Party Ad-Tracking
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  1. Information We Collect
                </h3>
                <p>
                  At <strong>JINCX IO</strong> (operated by Anthony Pate II), we prioritize user autonomy and extreme data minimization. Depending on how you interact with our platform, we may collect:
                </p>
                <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Account & Auth Identity:</strong> Name, verified Google email, and avatar profile when signing in via Google Firebase Authentication.</li>
                  <li><strong>Client Inquiries & Project Pitches:</strong> Contact details, project specifications, and architectural requirements submitted via our Project Pitch and Quote modules.</li>
                  <li><strong>Telemetry & Heuristic Diagnostics:</strong> Anonymized performance metrics, client errors, interactive playground inputs, and API latency measurements.</li>
                  <li><strong>Gamification & Experience XP:</strong> Local and cloud-synced learning points, solved terminal quest challenges, and milestone badges.</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  2. How We Use Collected Data
                </h3>
                <p>
                  Collected data is utilized strictly to provide, protect, and optimize your developer experience:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    <p className="font-bold text-xs text-slate-900 dark:text-white">Live AI Assistance</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Powering real-time context for the Sentient Assistant and Gemini 3.6 developer agent interactions.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    <p className="font-bold text-xs text-slate-900 dark:text-white">Community & Forum Sync</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Enabling verified discussions, peer upvoting, and code snippet reviews across the forum network.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  3. Zero Sale of Personal Data
                </h3>
                <p>
                  We <strong>never sell, rent, monetize, or broker</strong> your personal information, session recordings, or submitted intellectual property to data brokers, ad networks, or external AI model aggregators.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  4. Your Rights & Data Export
                </h3>
                <p>
                  You hold full sovereign control over your data. You may request a complete export or immediate erasure of your profile and community contributions at any time by contacting{' '}
                  <a href="mailto:anthonypatejr@gmail.com" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                    anthonypatejr@gmail.com
                  </a>.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: COOKIES & PREFERENCES */}
          {activeTab === 'cookies' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Granular Cookie & Local Storage Preference Controls
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Customize the client storage tokens and analytical daemons used during your session on JINCX IO.
                </p>
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                
                {/* 1. Essential */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">Strictly Essential System Tokens</span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase font-black">
                        Required
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Required for basic site navigation, secure Firebase token management, CSRF integrity, and authentication session states.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={true} 
                      disabled 
                      className="w-5 h-5 rounded accent-indigo-600 cursor-not-allowed opacity-70" 
                    />
                  </div>
                </div>

                {/* 2. Personalization & Theme */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">Theme, Persona & Layout Preferences</span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 uppercase font-black">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Remembers your Dark/Light mode state, selected developer persona (e.g. Architect, Founder), sidebar collapse states, and audio effects.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={prefs.personalization} 
                      onChange={(e) => setPrefs({ ...prefs, personalization: e.target.checked })}
                      className="w-5 h-5 rounded accent-indigo-600 cursor-pointer" 
                      id="cookie-toggle-personalization"
                    />
                  </div>
                </div>

                {/* 3. AI Agent Cache */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">AI Agent Response Cache & Prompt History</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Stores recent Gemini agent conversations, architecture whiteboard states, and generator outputs in local storage for fast re-hydration.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={prefs.aiCache} 
                      onChange={(e) => setPrefs({ ...prefs, aiCache: e.target.checked })}
                      className="w-5 h-5 rounded accent-indigo-600 cursor-pointer" 
                      id="cookie-toggle-aicache"
                    />
                  </div>
                </div>

                {/* 4. Analytics & Diagnostics */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">Performance Telemetry & Diagnostics</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Helps us measure page load latency, terminal quest completion rates, and detect UI rendering bugs anonymously.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={prefs.analytics} 
                      onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked, telemetry: e.target.checked })}
                      className="w-5 h-5 rounded accent-indigo-600 cursor-pointer" 
                      id="cookie-toggle-analytics"
                    />
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={handleRejectNonEssential}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                    id="cookie-btn-reject-all"
                  >
                    Reject Non-Essential
                  </button>
                  <button
                    onClick={handleAcceptAllCookies}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-700 border border-indigo-500/20 transition-colors"
                    id="cookie-btn-accept-all"
                  >
                    Accept All
                  </button>
                </div>

                <button
                  onClick={handleSaveCookiePreferences}
                  className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform active:scale-95"
                  id="cookie-btn-save-prefs"
                >
                  {savedSuccess ? (
                    <>
                      <CheckCircleIcon className="w-4 h-4 text-emerald-300" />
                      Preferences Saved
                    </>
                  ) : (
                    'Save Preferences'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: TERMS OF SERVICE */}
          {activeTab === 'terms' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Terms of Service & Usage Agreement
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  By accessing JINCX IO, DevFolio OS, or any affiliated cloud subsystems, you agree to the following terms.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  1. Proprietary Rights & Architectural Ownership
                </h3>
                <p>
                  All software engines, proprietary agent graphs, interactive virtual OS designs, visual trademarks, and written architectural guides remain the intellectual property of Anthony Pate II. Code snippets released in open tutorials are licensed under MIT unless explicitly stated otherwise.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  2. Acceptable Use Policy
                </h3>
                <p>
                  Users agree not to utilize any terminal console, chat assistant, or API endpoint for malicious activities, including denial-of-service attempts, unauthorized credential scraping, automated spamming of discussion boards, or model jailbreak distribution.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  3. Service Availability & Warranty Disclaimer
                </h3>
                <p>
                  While we strive for 99.99% system availability, all tools, sandboxes, and interactive simulators are provided &ldquo;as is&rdquo; without implied warranties.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & AI DISCLOSURES */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Autonomous AI & Zero-Trust Security Disclosure
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Transparency regarding how large language models and autonomous agents operate within this platform.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <SparklesIcon className="w-4 h-4 text-indigo-500" />
                  Gemini API Integration Guardrails
                </h3>
                <p>
                  Interactive assistants and scope estimators utilize the latest Gemini API endpoints. Prompts sent to these agents are strictly ephemeral for reasoning and are governed by Google Cloud Enterprise security and zero-retention standards.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <LockIcon className="w-4 h-4 text-emerald-500" />
                  Encrypted Credentials & Firestore Rules
                </h3>
                <p>
                  All database transactions pass through fine-grained Firestore security rules. Payment flows are handled through verified server-side tokens without client-side credential exposure.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
                <p className="font-bold text-slate-900 dark:text-white">Security Vulnerability Reporting</p>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Have a responsible disclosure or security inquiry? Please report directly to{' '}
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">anthonypatejr@gmail.com</span>.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <ShieldCheckIcon className="w-4 h-4 text-indigo-500" />
            <span>JINCX IO Security Protocol v2.6</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
            id="legal-modal-done-btn"
          >
            Close & Acknowledge
          </button>
        </div>

      </div>
    </div>
  );
};

export default LegalModal;
