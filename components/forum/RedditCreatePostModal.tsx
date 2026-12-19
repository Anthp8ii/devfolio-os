import React, { useState } from 'react';
import { SUBREDDITS, SubredditInfo, RedditPost } from './redditData';
import { validateAndSanitizeSubmission } from '../../lib/moderation';
import JincxTooltip from '../JincxTooltip';
import { 
  FileText, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Code2, 
  BarChart2, 
  X, 
  Sparkles, 
  ShieldCheck, 
  HelpCircle, 
  Shield, 
  Plus, 
  Trash2,
  AlertTriangle
} from 'lucide-react';

interface RedditCreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubredditId?: string;
  onSubmitPost: (postPayload: Partial<RedditPost>) => Promise<void>;
}

export const RedditCreatePostModal: React.FC<RedditCreatePostModalProps> = ({
  isOpen,
  onClose,
  defaultSubredditId = 'all',
  onSubmitPost
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'text' | 'image' | 'link' | 'code' | 'poll'>('text');
  const [selectedSubredditId, setSelectedSubredditId] = useState(defaultSubredditId === 'all' ? 'webdev' : defaultSubredditId);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedFlairId, setSelectedFlairId] = useState<string>('');
  const [tags, setTags] = useState('');
  
  // Tab specific fields
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  
  // Badges
  const [isOc, setIsOc] = useState(true);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isNsfw, setIsNsfw] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moderationError, setModerationError] = useState<string | null>(null);

  const currentSubreddit = SUBREDDITS.find(s => s.id === selectedSubredditId) || SUBREDDITS[1];

  const handleAddPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (idx: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== idx));
    }
  };

  const handlePollOptionChange = (idx: number, val: string) => {
    const updated = [...pollOptions];
    updated[idx] = val;
    setPollOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setModerationError(null);

    // Validate using moderation sentinels
    const parsedTags = tags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean);
    const validation = validateAndSanitizeSubmission({
      title: title.trim(),
      content: content.trim() || title.trim(),
      imageUrl: imageUrl.trim() || undefined,
      codeSnippet: codeSnippet.trim() || undefined,
      tags: parsedTags,
      category: currentSubreddit.category
    });

    if (!validation.isValid) {
      setModerationError(validation.errorMessage || 'Submission rejected by safety sentinels.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Find selected flair
      const flairObj = currentSubreddit.flairs.find(f => f.id === selectedFlairId);

      // Extract domain if link
      let linkDomain = '';
      if (linkUrl.trim()) {
        try {
          const u = new URL(linkUrl.trim());
          linkDomain = u.hostname.replace('www.', '');
        } catch {
          linkDomain = 'external.link';
        }
      }

      // Build poll if poll tab
      let pollPayload = undefined;
      if (activeTab === 'poll' && pollQuestion.trim()) {
        const validOpts = pollOptions.filter(o => o.trim().length > 0);
        if (validOpts.length >= 2) {
          pollPayload = {
            question: pollQuestion.trim(),
            options: validOpts.map((opt, i) => ({
              id: `opt-${i + 1}`,
              text: opt.trim(),
              votes: 0,
              votedUids: []
            })),
            totalVotes: 0
          };
        }
      }

      const postPayload: Partial<RedditPost> = {
        subreddit: selectedSubredditId,
        title: validation.sanitizedTitle || title.trim(),
        content: validation.sanitizedContent || content.trim(),
        postType: activeTab,
        flair: flairObj,
        isOc,
        isSpoiler,
        isNsfw,
        tags: validation.sanitizedTags || parsedTags,
        ...(activeTab === 'link' && linkUrl.trim() ? { linkUrl: linkUrl.trim(), linkDomain } : {}),
        ...(activeTab === 'image' && imageUrl.trim() ? { imageUrl: validation.sanitizedImageUrl || imageUrl.trim() } : {}),
        ...(activeTab === 'code' && codeSnippet.trim() ? { codeSnippet: validation.sanitizedCode || codeSnippet.trim(), codeLanguage } : {}),
        ...(activeTab === 'poll' && pollPayload ? { poll: pollPayload } : {})
      };

      await onSubmitPost(postPayload);
      onClose();
    } catch (err) {
      console.error('Failed to submit post:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 my-8 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#FF4500]/20 text-[#FF4500] flex items-center justify-center font-bold text-lg">
              r/
            </span>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Create a Community Post</h3>
              <p className="text-xs text-slate-500 font-mono">Publish to DevFolio developer subreddits</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-xs font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Moderation Error Alert */}
        {moderationError && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-400 text-xs font-mono flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <div>
              <strong className="block font-bold">SAFETY_SENTINEL_TRIGGER:</strong>
              <span>{moderationError}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Subreddit Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="text-xs font-mono font-bold uppercase text-slate-400 shrink-0">
              Choose a community:
            </label>
            <select
              value={selectedSubredditId}
              onChange={(e) => setSelectedSubredditId(e.target.value)}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              {SUBREDDITS.filter(s => s.id !== 'all').map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.icon} {sub.name} — {sub.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Reddit Post Type Tabs (5 Tabs) */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl text-xs font-mono font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('text')}
              className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'text' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-md' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Post</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('image')}
              className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'image' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-md' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Images</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('link')}
              className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'link' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-md' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Link</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'code' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-md' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Code</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('poll')}
              className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'poll' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-md' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Poll</span>
            </button>
          </div>

          {/* Title Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">
                Title *
              </label>
              <JincxTooltip
                assistantAction="syntax"
                content="Syntax Advice"
                description="Keep titles descriptive, specific, and technical (e.g. including framework or CVE code)."
                position="left"
              >
                <span className="text-[10px] text-indigo-400 font-mono cursor-help flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" /> Syntax Advice
                </span>
              </JincxTooltip>
            </div>
            <input
              type="text"
              required
              maxLength={300}
              placeholder="Title (e.g., Architecting 3ms Cold-Starts: WebAssembly Edge vs Containerized Microservices)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Tab Specific Content Panels */}
          {activeTab === 'text' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Text / Markdown Content
                </label>
                <JincxTooltip
                  assistantAction="secret_leak"
                  content="Secret Leak Sentry"
                  description="Secret Leak Sentry monitors inputs to block accidental paste of API keys, private tokens, or secrets."
                  position="left"
                >
                  <span className="text-[10px] text-rose-400 font-mono cursor-help flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Secret Leak Sentry Active
                  </span>
                </JincxTooltip>
              </div>
              <textarea
                rows={6}
                placeholder="Share your architectural insight, breakdown, technical question, or benchmarks..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 resize-none font-sans"
              />
            </div>
          )}

          {activeTab === 'image' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-1 block">
                  Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              {imageUrl && (
                <div className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-950 max-h-48 overflow-hidden flex items-center justify-center">
                  <img src={imageUrl} alt="Preview" className="max-h-44 object-contain rounded-lg" />
                </div>
              )}
              <textarea
                rows={3}
                placeholder="Optional image caption or context writeup..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {activeTab === 'link' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-1 block">
                  URL / Documentation Link *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2025-8812"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Explain why this resource is valuable for the community..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Code Snippet
                </label>
                <select
                  value={codeLanguage}
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1 text-xs font-mono font-bold text-indigo-400"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="rust">Rust</option>
                  <option value="go">Go</option>
                  <option value="bash">Bash / Shell</option>
                  <option value="sql">SQL / Postgres</option>
                </select>
              </div>
              <textarea
                rows={7}
                placeholder="// Enter code snippet here..."
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              />
              <textarea
                rows={3}
                placeholder="Add explanation or review questions for the code above..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {activeTab === 'poll' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-1 block">
                  Poll Question *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Which serverless edge runtime are you standardizing on?"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold block">
                  Options (2 - 6)
                </label>
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 w-6">#{idx + 1}</span>
                    <input
                      type="text"
                      required
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                      className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        className="p-2 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                {pollOptions.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddPollOption}
                    className="flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-400 hover:underline pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Poll Option
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Post Flair Selector */}
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-1.5 block">
              Add Flair (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {currentSubreddit.flairs.map((flair) => (
                <button
                  key={flair.id}
                  type="button"
                  onClick={() => setSelectedFlairId(selectedFlairId === flair.id ? '' : flair.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider border transition-all ${
                    selectedFlairId === flair.id
                      ? `${flair.bg} ${flair.text} ${flair.border} ring-2 ring-indigo-500`
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 border-slate-200 dark:border-slate-700 hover:text-white'
                  }`}
                >
                  {flair.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags & Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-1 block">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                placeholder="React, ZeroTrust, Architecture"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Badges Checkboxes */}
            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOc}
                  onChange={(e) => setIsOc(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-0"
                />
                <span>Verified Origin (OC)</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSpoiler}
                  onChange={(e) => setIsSpoiler(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-0"
                />
                <span>Classified / Spoiler</span>
              </label>
            </div>
          </div>

          {/* Submission Bar */}
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5">
            <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>JINCX AI Moderation Sentinels Active</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-500/25 transition-all active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? 'Transmitting...' : 'Transmit Protocol Post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RedditCreatePostModal;
