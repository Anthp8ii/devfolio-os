import React, { useState } from 'react';
import { 
  XIcon, 
  CheckIcon, 
  ExternalLinkIcon, 
  SparklesIcon, 
  CopyIcon,
  TwitterIcon,
  LinkedInIcon
} from '../constants';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  summary?: string;
  url?: string;
  badge?: string;
  author?: string;
  category?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  title,
  summary = 'Check out this architectural solution and developer showcase on DevFolio OS / JINCX IO!',
  url,
  badge = 'JINCX IO v2.6',
  author = 'Alexander Vance',
  category = 'Cloud Systems & AI'
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || window.location.href;

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent(`⚡ ${title}\n\n${summary.slice(0, 140)}...\n\nvia @anthp8 #DevFolio #JINCXIO #CloudDev`);
    const shareHref = `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`;
    window.open(shareHref, '_blank', 'noopener,noreferrer');
  };

  const shareToLinkedIn = () => {
    const shareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(shareHref, '_blank', 'noopener,noreferrer');
  };

  const shareToReddit = () => {
    const shareHref = `https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}`;
    window.open(shareHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <SparklesIcon className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                1-Click Social Dispatch
              </span>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Share Across Developer Networks
              </h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Preview Card (Visual OG Card) */}
        <div className="p-6 space-y-5">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-xl relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-md bg-indigo-500/30 text-indigo-300 border border-indigo-400/30 font-bold">
                  {badge}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {category}
                </span>
              </div>
              <h4 className="text-sm font-black text-white leading-snug line-clamp-2">
                {title}
              </h4>
              <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                {summary}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>By {author}</span>
                <span className="text-emerald-400 font-bold">JINCX.IO</span>
              </div>
            </div>
          </div>

          {/* Social Channels Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={shareToTwitter}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/40 transition-all group"
            >
              <TwitterIcon className="w-5 h-5 text-sky-400 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">X / Twitter</span>
            </button>

            <button
              onClick={shareToLinkedIn}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-700 hover:border-blue-500/40 transition-all group"
            >
              <LinkedInIcon className="w-5 h-5 text-blue-500 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">LinkedIn</span>
            </button>

            <button
              onClick={shareToReddit}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-orange-50 dark:hover:bg-orange-950/40 border border-slate-200 dark:border-slate-700 hover:border-orange-500/40 transition-all group"
            >
              <ExternalLinkIcon className="w-5 h-5 text-orange-500 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Reddit</span>
            </button>
          </div>

          {/* Copy Link Input Bar */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-500 dark:text-slate-400">
              Direct Link
            </label>
            <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="w-full bg-transparent px-3 text-xs text-slate-800 dark:text-slate-200 focus:outline-none truncate font-mono"
              />
              <button
                onClick={handleCopyLink}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 flex-shrink-0 transition-all shadow-md shadow-indigo-600/20 active:scale-95"
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-3.5 h-3.5 text-emerald-300" />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ShareModal;
