import React, { useState } from 'react';
import { CreditCard, QrCode, MapPin } from 'lucide-react';
import { 
  ShieldCheckIcon, 
  LockIcon, 
  GitHubIcon,
  LinkedInIcon,
  TwitterIcon,
  MailIcon,
  ChevronRightIcon,
  SettingsIcon,
  CheckCircleIcon,
  SendIcon
} from '../constants';
import BusinessCardModal from './BusinessCardModal';

interface FooterProps {
  onOpenLegalModal?: (tab?: 'cookies' | 'privacy' | 'terms' | 'security') => void;
  onNavigate?: (pageId: string) => void;
  onOpenAboutModal?: () => void;
}

const Footer: React.FC<FooterProps> = ({ onOpenLegalModal, onNavigate, onOpenAboutModal }) => {
  const currentYear = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success'>('idle');
  const [isBusinessCardOpen, setIsBusinessCardOpen] = useState(false);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    setNewsletterStatus('success');
    setTimeout(() => {
      setNewsletterEmail('');
      setNewsletterStatus('idle');
    }, 3500);
  };

  const QUICK_LINKS = [
    { label: 'System Overview & Work', page: 'devfolio' },
    { label: 'TONY I/O (Gaming • Tech • Streaming)', page: 'tony-io' },
    { label: 'Live Stream Studio (PRISM / OBS / YouTube / SOOP)', page: 'stream' },
    { label: 'JINCX Pulse Social Feed', page: 'pulse' },
    { label: 'JINCX IO FORUM & Discussions', page: 'forum' },
    { label: 'Tech Insights & Guides', page: 'insights' },
    { label: 'Autonomous Agent Ecosystem', page: 'ecosystem' },
    { label: 'Learning Center & IT Academy', page: 'learning' },
    { label: 'Developer Toolkit & Generators', page: 'toolkit' },
    { label: 'Architecture Whiteboard', page: 'whiteboard' },
    { label: 'AI Project Estimator', page: 'pitch' },
  ];

  const LEGAL_LINKS = [
    { label: 'Privacy Policy', tab: 'privacy' as const },
    { label: 'Cookie Settings & Consent', tab: 'cookies' as const },
    { label: 'Terms of Service', tab: 'terms' as const },
    { label: 'Security & AI Disclosures', tab: 'security' as const },
  ];

  return (
    <footer className="bg-slate-900 text-slate-300 dark:bg-slate-950 dark:text-slate-300 border-t border-slate-800 relative overflow-hidden transition-colors" id="jincx-main-footer">
      {/* Background Grid & Gradient Glow */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(circle at 1px 1px, #6366f1 1px, transparent 0)', 
          backgroundSize: '32px 32px' 
        }} 
      />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
        
        {/* Top Grid: Brand & Mission + Quick Nav + Cloud Ecosystem + Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          
          {/* Column 1: Brand & Lead (5 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <ShieldCheckIcon className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black uppercase tracking-[0.25em] text-indigo-400">
                    JINCX IO OS
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono font-bold border border-emerald-500/20 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    v2.6 Live
                  </span>
                </div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  Anthony Pate II
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Full-Stack Solutions Architect & AI Systems Engineer. Pioneering autonomous agent meshes, zero-trust cloud orchestration, and interactive terminal operating systems.
            </p>

            {/* Social & Contact Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href="https://github.com/Anthp8ii"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-600/20 text-slate-300 hover:text-white border border-slate-700/60 hover:border-indigo-500/40 transition-all group"
                title="GitHub Profile"
                aria-label="GitHub Profile"
              >
                <GitHubIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="https://www.linkedin.com/in/anthpateii/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-600/20 text-slate-300 hover:text-white border border-slate-700/60 hover:border-indigo-500/40 transition-all group"
                title="LinkedIn Profile"
                aria-label="LinkedIn Profile"
              >
                <LinkedInIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="https://share.google/HoHQPqqHwBiT8kVEE"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-emerald-600/20 text-slate-300 hover:text-emerald-300 border border-slate-700/60 hover:border-emerald-500/40 transition-all group"
                title="Google Business Profile"
                aria-label="Google Business Profile"
              >
                <MapPin className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="mailto:anthonypatejr@gmail.com"
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-600/20 text-slate-300 hover:text-white border border-slate-700/60 hover:border-indigo-500/40 transition-all group"
                title="Direct Secure Dispatch"
                aria-label="Send Email"
              >
                <MailIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              {onOpenAboutModal && (
                <button
                  onClick={onOpenAboutModal}
                  className="px-3 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all"
                >
                  About &amp; Resume
                </button>
              )}
              <button
                onClick={() => setIsBusinessCardOpen(true)}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-purple-500/15 hover:from-cyan-500/25 hover:to-indigo-500/25 text-cyan-300 hover:text-white border border-cyan-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm active:scale-95 group"
                title="View Front and Back Business Card"
                id="footer-business-card-btn"
              >
                <CreditCard className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
                <span>Business Card</span>
              </button>
            </div>
          </div>

          {/* Column 2: Platform Navigation (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              Platform Hubs
            </h4>
            <ul className="space-y-2 text-xs">
              {QUICK_LINKS.map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => onNavigate && onNavigate(link.page)}
                    className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1.5 group text-left"
                  >
                    <ChevronRightIcon className="w-3 h-3 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => setIsBusinessCardOpen(true)}
                  className="text-cyan-400 hover:text-cyan-300 font-mono font-bold transition-colors flex items-center gap-1.5 group text-left pt-1"
                  id="footer-quick-business-card-btn"
                >
                  <CreditCard className="w-3 h-3 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span>Digital Business Card (3D)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Trust Framework (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Governance & Trust
            </h4>
            <ul className="space-y-2.5 text-xs">
              {LEGAL_LINKS.map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => onOpenLegalModal && onOpenLegalModal(link.tab)}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group text-left"
                    id={`footer-legal-btn-${link.tab}`}
                  >
                    <ShieldCheckIcon className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                    <span className="group-hover:underline underline-offset-4">{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <button
                onClick={() => onOpenLegalModal && onOpenLegalModal('cookies')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-indigo-400 hover:bg-slate-700/80 border border-slate-700 transition-colors"
                id="footer-cookie-settings-badge-btn"
              >
                <SettingsIcon className="w-3.5 h-3.5" />
                Cookie Preferences
              </button>
            </div>
          </div>

          {/* Column 4: Newsletter & Live System Status (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
              Developer Dispatch
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Subscribe for releases, architectural whitepapers, and new autonomous agent open-source tools.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="developer@enterprise.com"
                  required
                  className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors pr-10"
                  id="footer-newsletter-input"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center justify-center"
                  id="footer-newsletter-submit-btn"
                  aria-label="Subscribe to newsletter"
                >
                  <SendIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              {newsletterStatus === 'success' && (
                <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-mono animate-fadeIn">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  <span>Subscribed to JINCX IO developer feed</span>
                </div>
              )}
            </form>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-400 flex items-center gap-1.5">
                <LockIcon className="w-3 h-3 text-emerald-400" />
                Edge Protection:
              </span>
              <span className="text-emerald-400 font-bold uppercase tracking-wider">Active 100%</span>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright, Legal Disclaimer & System Badges */}
        <div className="border-t border-slate-800/80 pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-400 font-normal">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <span className="font-mono font-bold text-slate-300">
              &copy; {currentYear} Anthony Pate II &bull; JINCX IO
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="text-slate-400">
              All architectural blueprints, agent graphs, and neural systems reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setIsBusinessCardOpen(true)}
              className="text-cyan-400 hover:text-cyan-300 font-mono font-bold transition-colors flex items-center gap-1.5"
              id="footer-bottom-business-card-btn"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Digital Business Card</span>
            </button>
            <span className="text-slate-700">&bull;</span>
            <button
              onClick={() => onOpenLegalModal && onOpenLegalModal('privacy')}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <span className="text-slate-700">&bull;</span>
            <button
              onClick={() => onOpenLegalModal && onOpenLegalModal('cookies')}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Cookie Settings
            </button>
            <span className="text-slate-700">&bull;</span>
            <button
              onClick={() => onOpenLegalModal && onOpenLegalModal('terms')}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Terms of Service
            </button>
            <span className="text-slate-700">&bull;</span>
            <button
              onClick={() => onOpenLegalModal && onOpenLegalModal('security')}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Security Policy
            </button>
          </div>
        </div>

      </div>

      {/* Front and Back Interactive Digital Business Card Modal */}
      <BusinessCardModal
        isOpen={isBusinessCardOpen}
        onClose={() => setIsBusinessCardOpen(false)}
      />
    </footer>
  );
};

export default Footer;
