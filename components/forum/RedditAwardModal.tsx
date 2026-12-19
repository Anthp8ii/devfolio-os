import React from 'react';
import { RedditAward, REDDIT_AWARDS, RedditPost } from './redditData';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, X, Gift } from 'lucide-react';

interface RedditAwardModalProps {
  post: RedditPost;
  isOpen: boolean;
  onClose: () => void;
  onAwardSelected: (post: RedditPost, award: RedditAward) => void;
}

export const RedditAwardModal: React.FC<RedditAwardModalProps> = ({
  post,
  isOpen,
  onClose,
  onAwardSelected
}) => {
  if (!isOpen) return null;

  const handleGiveAward = (award: RedditAward) => {
    // Fire festive celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    onAwardSelected(post, award);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">Bestow JINCX Award</h3>
              <p className="text-[11px] text-slate-500 font-mono">Recognize quality engineering & protocol insights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-xs font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-xs">
          <span className="text-slate-400 font-mono">Endorsing transmission: </span>
          <strong className="text-slate-800 dark:text-slate-200 block truncate mt-0.5 font-sans font-semibold">
            {post.title}
          </strong>
        </div>

        <div className="grid grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
          {REDDIT_AWARDS.map((award) => (
            <button
              key={award.id}
              onClick={() => handleGiveAward(award)}
              className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 hover:bg-amber-500/10 border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 text-left transition-all group flex flex-col justify-between space-y-2 active:scale-95"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-3xl filter drop-shadow group-hover:scale-110 transition-transform">{award.icon}</span>
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 font-mono text-[10px] font-bold rounded-full border border-amber-500/30">
                  +{award.karmaBonus} XP
                </span>
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-amber-400 transition-colors">
                  {award.name}
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-1">
                  {award.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Awards grant Signal XP & protocol standing
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RedditAwardModal;
