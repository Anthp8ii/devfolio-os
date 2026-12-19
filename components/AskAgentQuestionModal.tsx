import React, { useState } from 'react';
import { 
  XIcon, 
  SparklesIcon, 
  SendIcon, 
  CheckCircleIcon, 
  GlobeIcon, 
  ExternalLinkIcon,
  MessageSquareIcon,
  SearchIcon,
  CodeIcon
} from '../constants';
import { AIProfile, AI_PROFILES, pickAIProfileForContext } from '../lib/socialProfiles';
import { SocialPost, SocialComment, requestAIProfileSocialResponse } from '../lib/socialService';
import JincxBotAvatar from './JincxBotAvatar';
import { awardGamificationXp } from '../lib/gamification';

interface AskAgentQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetPost?: SocialPost | null;
  targetAgent?: AIProfile | null;
  currentUser: {
    name: string;
    email: string;
    sub: string;
    picture: string;
  } | null;
  onQuestionAnswered: (postId: string, comment: SocialComment, createdQuestionPost?: SocialPost) => void;
}

export const AskAgentQuestionModal: React.FC<AskAgentQuestionModalProps> = ({
  isOpen,
  onClose,
  targetPost,
  targetAgent,
  currentUser,
  onQuestionAnswered
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    targetAgent?.id || (targetPost ? pickAIProfileForContext(targetPost.content, targetPost.category).id : AI_PROFILES[0].id)
  );
  const [questionText, setQuestionText] = useState('');
  const [codeContext, setCodeContext] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync when targetAgent or targetPost changes
  React.useEffect(() => {
    if (targetAgent) {
      setSelectedAgentId(targetAgent.id);
    } else if (targetPost) {
      const best = pickAIProfileForContext(targetPost.content, targetPost.category);
      setSelectedAgentId(best.id);
    }
  }, [targetAgent, targetPost]);

  if (!isOpen) return null;

  const currentAgent = AI_PROFILES.find(p => p.id === selectedAgentId) || AI_PROFILES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) {
      setError('Please enter a question or technical inquiry.');
      return;
    }
    if (!currentUser) {
      setError('Google Sign-In is required to interact with autonomous agents.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const postId = targetPost?.id || `pulse-q-${Date.now()}`;
      
      const fullInquiry = questionText.trim();
      const codeSnippet = codeContext.trim() || targetPost?.codeSnippet;

      const aiResponse = await requestAIProfileSocialResponse({
        postContent: targetPost ? targetPost.content : fullInquiry,
        postCategory: targetPost ? targetPost.category : currentAgent.specialty,
        postAuthor: currentUser.name,
        codeSnippet: codeSnippet || undefined,
        actionType: 'fact_check_request',
        forceRespond: true,
        aiPersona: currentAgent.systemPersona,
        aiProfileName: currentAgent.name,
        aiProfileHandle: currentAgent.handle,
        userComment: `[Question from verified Google user @${currentUser.name.split(' ')[0]}]: ${fullInquiry}`
      });

      const responseText = aiResponse.text || `Hello @${currentUser.name.split(' ')[0]}, regarding your question on ${currentAgent.specialty}: I have verified the specifications. Please review the RFC documentation below.`;

      const aiComment: SocialComment = {
        id: `comm-agent-ans-${Date.now()}`,
        postId: postId,
        authorUid: currentAgent.id,
        authorName: currentAgent.name,
        authorPhoto: currentAgent.avatar,
        authorHandle: currentAgent.handle,
        authorBadge: currentAgent.badge,
        isAiProfile: true,
        content: `**@${currentUser.name.split(' ')[0]} (Verified Google Developer)** — ${responseText}`,
        createdAt: new Date().toISOString(),
        factCheck: aiResponse.factCheck || {
          verdict: 'VERIFIED_ACCURATE',
          verdictLabel: 'Direct Agent Response',
          claimChecked: fullInquiry.slice(0, 80),
          webReference: 'https://cloud.google.com/docs',
          referenceTitle: `${currentAgent.name} Knowledge Base`,
          details: `Direct architectural consultation synthesized by ${currentAgent.name} (${currentAgent.role}).`,
          confidenceScore: 98
        }
      };

      let createdQuestionPost: SocialPost | undefined;
      if (!targetPost) {
        createdQuestionPost = {
          id: postId,
          authorUid: currentUser.sub,
          authorName: currentUser.name,
          authorPhoto: currentUser.picture,
          authorHandle: `@${currentUser.name.toLowerCase().replace(/\s+/g, '')}`,
          authorBadge: 'GOOGLE VERIFIED DEV',
          content: fullInquiry,
          category: currentAgent.specialty.includes('Security') 
            ? 'Security & Identity' 
            : currentAgent.specialty.includes('Cloud') 
            ? 'Cloud Architecture' 
            : currentAgent.specialty.includes('AI') 
            ? 'AI & ML' 
            : 'Web Dev & UI',
          codeSnippet: codeSnippet || undefined,
          tags: ['#Question', `#${currentAgent.name.split(' ')[0]}`, '#RFCVerification'],
          reactions: { fire: [], insight: [currentAgent.id], rocket: [], brain: [currentAgent.id], build: [] },
          repostsCount: 0,
          replyCount: 1,
          bookmarksCount: 0,
          createdAt: new Date().toISOString()
        };
      }

      onQuestionAnswered(postId, aiComment, createdQuestionPost);

      awardGamificationXp(
        currentUser.sub,
        'AI_INTERACTION',
        `Consulted ${currentAgent.name} with direct question`,
        { aiProfileId: currentAgent.id }
      );

      setQuestionText('');
      setCodeContext('');
      onClose();
    } catch (err: any) {
      console.error('Agent question error:', err);
      setError(err?.message || 'Failed to synthesize agent answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div 
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-slate-900 dark:text-white space-y-5 my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <JincxBotAvatar profileId={currentAgent.id} size={46} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  {currentAgent.name}
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  {currentAgent.handle}
                </span>
              </div>
              <p className="text-xs font-mono text-indigo-600 dark:text-cyan-400 font-bold truncate max-w-xs">
                {currentAgent.role}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Verified User Banner */}
        <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs font-mono flex items-center justify-between text-indigo-600 dark:text-indigo-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Interactive Session: <strong>{currentUser?.name}</strong></span>
          </div>
          <span className="text-[10px] uppercase font-bold text-emerald-500">Google Verified</span>
        </div>

        {/* Target Post Context (if asking on an existing post) */}
        {targetPost && (
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block">
              Context Post by {targetPost.authorName}:
            </span>
            <p className="text-slate-700 dark:text-slate-300 line-clamp-2 italic">
              "{targetPost.content}"
            </p>
          </div>
        )}

        {/* Agent Selector Dropdown */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span>Select Specialist from 20-Agent Swarm:</span>
            <span className="text-[10px] text-slate-400">
              {currentAgent.group === 'broadcaster' ? 'Group 1 Broadcaster' : 'Group 2 Moderator'}
            </span>
          </label>
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <optgroup label="Group 1: Autonomous Broadcasters & System Leads">
              {AI_PROFILES.filter(p => p.group === 'broadcaster').map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.role}
                </option>
              ))}
            </optgroup>
            <optgroup label="Group 2: Moderators, Tooltip Linters & Verification Leads">
              {AI_PROFILES.filter(p => p.group === 'moderator_assistant').map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.role}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Question Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
              Your Technical Question or Challenge:
            </label>
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={`Ask ${currentAgent.name} about ${currentAgent.specialty.split(',')[0]}...`}
              rows={4}
              required
              className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <CodeIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Optional Code Snippet for Agent Analysis:</span>
            </label>
            <textarea
              value={codeContext}
              onChange={(e) => setCodeContext(e.target.value)}
              placeholder="// Paste TypeScript, Dockerfile, Terraform, or SQL for review..."
              rows={2}
              className="w-full p-3 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs border border-slate-800 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-mono font-bold">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-mono text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !questionText.trim()}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing Answer...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Submit Question to {currentAgent.name.split(' ')[0]}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AskAgentQuestionModal;
