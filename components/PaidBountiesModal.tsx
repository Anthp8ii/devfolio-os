import React, { useState, useEffect } from 'react';
import { 
  X, Briefcase, Plus, CheckCircle2, DollarSign, Coins, 
  Tag, ExternalLink, Clock, ShieldCheck, ArrowRight, 
  Send, Sparkles, AlertCircle, Filter, UserCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  BountyTask, getBountyTasks, claimBountyTask, 
  submitBountyTask, createBountyTask 
} from '../lib/paymentService';

interface PaidBountiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  userName?: string;
  onOpenWallet?: () => void;
}

export const PaidBountiesModal: React.FC<PaidBountiesModalProps> = ({
  isOpen,
  onClose,
  userUid = 'guest_dev_user',
  userName = 'Anthony Pate',
  onOpenWallet
}) => {
  const [bounties, setBounties] = useState<BountyTask[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse');
  
  // Submission modal state
  const [submittingBounty, setSubmittingBounty] = useState<BountyTask | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New bounty creation form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newRewardUsd, setNewRewardUsd] = useState('50.00');
  const [newCategory, setNewCategory] = useState<'frontend' | 'backend' | 'security' | 'ai' | 'devops'>('frontend');
  const [newDifficulty, setNewDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Hardcore'>('Intermediate');
  const [newReqs, setNewReqs] = useState('TypeScript strict mode\nUnit test coverage\nClean responsive styling');
  const [newTags, setNewTags] = useState('React, Tailwind, Performance');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadBounties();
    }
  }, [isOpen]);

  const loadBounties = async () => {
    const data = await getBountyTasks();
    setBounties(data);
  };

  if (!isOpen) return null;

  const handleClaim = async (bountyId: string) => {
    const updated = await claimBountyTask(bountyId, userUid, userName);
    setBounties(updated);
  };

  const handleCompleteSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingBounty) return;

    setIsSubmitting(true);
    const res = await submitBountyTask({
      bountyId: submittingBounty.id,
      userUid,
      userName,
      submissionUrl,
      submissionNotes
    });

    setIsSubmitting(false);

    if (res.success) {
      setBounties(res.updatedTasks);
      setSubmittingBounty(null);
      setSubmissionUrl('');
      setSubmissionNotes('');

      try {
        confetti({
          particleCount: 140,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const handleCreateBounty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    const requirements = newReqs.split('\n').map(s => s.trim()).filter(Boolean);
    const tags = newTags.split(',').map(s => s.trim()).filter(Boolean);

    await createBountyTask({
      title: newTitle,
      description: newDesc,
      requirements,
      rewardUsd: parseFloat(newRewardUsd) || 25,
      category: newCategory,
      difficulty: newDifficulty,
      creatorUid: userUid,
      creatorName: userName,
      tags
    });

    setIsCreating(false);
    setActiveTab('browse');
    loadBounties();
  };

  const filteredBounties = selectedCategory === 'all'
    ? bounties
    : bounties.filter(b => b.category === selectedCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl text-white shadow-md">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Paid Developer Bounties &amp; Tasks</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Solve real coding challenges to earn USD cash and redeemable store points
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

        {/* Tab & Filter Bar */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('browse')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'browse'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Browse Open Bounties ({bounties.filter(b => b.status === 'open').length})
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'create'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post New Paid Task</span>
            </button>
          </div>

          {activeTab === 'browse' && (
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-[10px] font-black uppercase text-slate-400 mr-1">Filter:</span>
              {['all', 'frontend', 'backend', 'security', 'ai', 'devops'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition-all ${
                    selectedCategory === cat
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'browse' ? (
            <div className="space-y-4">
              {filteredBounties.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No tasks currently matching category "{selectedCategory}".
                </div>
              ) : (
                filteredBounties.map((task) => {
                  const isClaimedByMe = task.claimedByUid === userUid;
                  const isCompleted = task.status === 'completed';

                  return (
                    <div
                      key={task.id}
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm hover:border-indigo-500/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                    >
                      {/* Left info */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                            task.difficulty === 'Beginner' ? 'bg-emerald-500/20 text-emerald-500' :
                            task.difficulty === 'Intermediate' ? 'bg-blue-500/20 text-blue-500' :
                            task.difficulty === 'Advanced' ? 'bg-amber-500/20 text-amber-500' :
                            'bg-red-500/20 text-red-500'
                          }`}>
                            {task.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {task.category}
                          </span>
                          {task.status === 'open' && (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-green-500/20 text-green-500">
                              Open for Claim
                            </span>
                          )}
                          {task.status === 'claimed' && (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-amber-500/20 text-amber-500">
                              In Progress ({task.claimedByName})
                            </span>
                          )}
                          {task.status === 'completed' && (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-indigo-500/20 text-indigo-500 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Paid &amp; Completed
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-black text-slate-900 dark:text-white">
                          {task.title}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {task.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {task.tags.map(t => (
                            <span key={t} className="text-[10px] text-slate-400 font-mono">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right: Reward & Actions */}
                      <div className="flex md:flex-col items-end justify-between w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 gap-3">
                        <div className="text-left md:text-right">
                          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <span>${task.rewardUsd.toFixed(2)}</span>
                            <span className="text-xs text-slate-400 font-normal">USD</span>
                          </div>
                          <div className="text-[10px] font-bold text-amber-500 flex items-center md:justify-end gap-1">
                            <Coins className="w-3 h-3" />
                            <span>+{task.rewardPoints.toLocaleString()} PTS</span>
                          </div>
                        </div>

                        <div>
                          {task.status === 'open' && (
                            <button
                              onClick={() => handleClaim(task.id)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
                            >
                              Claim Task
                            </button>
                          )}

                          {task.status === 'claimed' && isClaimedByMe && (
                            <button
                              onClick={() => setSubmittingBounty(task)}
                              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-1.5"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Submit &amp; Claim ${task.rewardUsd.toFixed(2)}</span>
                            </button>
                          )}

                          {task.status === 'completed' && (
                            <div className="text-xs text-emerald-500 font-mono font-bold">
                              Reward Cleared
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Create Bounty Form */
            <form onSubmit={handleCreateBounty} className="space-y-4 max-w-2xl mx-auto">
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">Post a Funded Developer Task</span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Funded tasks allow you to crowdsource features, bugfixes, or audits from peer engineers. Reward funds are held in escrow until completed.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Implement WebRTC Screen Sharing with Audio Echo Cancellation"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Description &amp; Context
                </label>
                <textarea
                  required
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe the challenge, expected architecture, and validation requirements..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Cash Reward ($USD)
                  </label>
                  <input
                    type="number"
                    min="10.00"
                    step="5.00"
                    required
                    value={newRewardUsd}
                    onChange={(e) => setNewRewardUsd(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-black bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                    <option value="security">Security</option>
                    <option value="ai">AI / LLM</option>
                    <option value="devops">DevOps</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Hardcore">Hardcore</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Deliverable Requirements (One per line)
                </label>
                <textarea
                  rows={2}
                  value={newReqs}
                  onChange={(e) => setNewReqs(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="React, TypeScript, WebRTC"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('browse')}
                  className="px-4 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
                >
                  {isCreating ? 'Publishing Task...' : `Publish & Fund Task ($${newRewardUsd})`}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Task Solution Submission Modal */}
        {submittingBounty && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm">Submit Solution for Reward</h3>
                <button
                  onClick={() => setSubmittingBounty(null)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs">
                <span className="font-bold text-emerald-500">{submittingBounty.title}</span>
                <p className="text-slate-400 mt-0.5">Completing this task awards <strong>${submittingBounty.rewardUsd.toFixed(2)} USD</strong> directly to your wallet + {submittingBounty.rewardPoints} Points.</p>
              </div>

              <form onSubmit={handleCompleteSubmission} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    GitHub PR URL / Code Sandbox / Demo Link
                  </label>
                  <input
                    type="url"
                    required
                    value={submissionUrl}
                    onChange={(e) => setSubmissionUrl(e.target.value)}
                    placeholder="https://github.com/developer/repo/pull/42"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Implementation Notes &amp; Verification Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    placeholder="Summarize the implementation, performance metrics, and test coverage..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittingBounty(null)}
                    className="px-3 py-2 text-xs font-bold border rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                  >
                    {isSubmitting ? 'Verifying & Depositing...' : `Verify & Credit $${submittingBounty.rewardUsd.toFixed(2)} USD`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
