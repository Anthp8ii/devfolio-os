import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon, LockIcon, SettingsIcon, CheckIcon, XIcon } from '../constants';
import { 
  COOKIE_CONSENT_KEY, 
  DEFAULT_COOKIE_PREFERENCES, 
  saveStoredCookiePreferences 
} from '../lib/cookieConsent';

interface CookieBannerProps {
  onOpenCookieSettings: () => void;
  onOpenPrivacyPolicy: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  onOpenCookieSettings,
  onOpenPrivacyPolicy,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!consent) {
        // Small delay for smooth entry
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleAcceptAll = () => {
    saveStoredCookiePreferences({
      essential: true,
      analytics: true,
      telemetry: true,
      personalization: true,
      aiCache: true,
      timestamp: Date.now(),
    });
    setIsVisible(false);
  };

  const handleRejectNonEssential = () => {
    saveStoredCookiePreferences({
      essential: true,
      analytics: false,
      telemetry: false,
      personalization: false,
      aiCache: false,
      timestamp: Date.now(),
    });
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-xl z-50 animate-slideUp"
      id="cookie-consent-banner"
      role="region"
      aria-label="Cookie consent notice"
    >
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/90 rounded-2xl shadow-2xl p-5 text-slate-800 dark:text-slate-100 flex flex-col gap-4 ring-1 ring-black/5 dark:ring-white/10">
        
        {/* Header & Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex-shrink-0">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Data Governance & Privacy
                </span>
                <span className="text-[9px] px-2 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold border border-emerald-500/20">
                  Zero Ad-Trackers
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                We value your privacy & local data sovereignty
              </h4>
            </div>
          </div>

          <button
            onClick={handleRejectNonEssential}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Dismiss & keep essential only"
            aria-label="Dismiss cookie banner"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          We use strictly essential local storage tokens and optional performance telemetry to optimize your developer OS experience, preserve your persona preferences, and cache Gemini AI responses. We never sell your data or deploy third-party advertising trackers.
        </p>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCookieSettings}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              id="cookie-banner-manage-btn"
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              Manage Settings
            </button>
            <button
              onClick={onOpenPrivacyPolicy}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline underline-offset-2 px-1"
            >
              Privacy Policy
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRejectNonEssential}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              id="cookie-banner-reject-btn"
            >
              Essential Only
            </button>
            <button
              onClick={handleAcceptAll}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all transform active:scale-95"
              id="cookie-banner-accept-btn"
            >
              <CheckIcon className="w-3.5 h-3.5" />
              Accept All
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CookieBanner;
