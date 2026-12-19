import React, { useState, useEffect, useRef, useContext } from 'react';
import { 
  XIcon, 
  SendIcon, 
  MessageSquareIcon, 
  SparklesIcon, 
  ShieldCheckIcon, 
  CheckCircleIcon,
  SearchIcon,
  UserIcon,
  CodeIcon,
  FlameIcon,
  TagIcon,
  GoogleLogo
} from '../constants';
import { AuthContext } from '../App';
import { CHAT_CHANNELS, ChatMessage, requestAIProfileSocialResponse } from '../lib/socialService';
import { pickAIProfileForContext } from '../lib/socialProfiles';
import JincxBotAvatar from './JincxBotAvatar';
import { awardGamificationXp } from '../lib/gamification';

interface LiveChatLoungeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialChannel?: string;
}

const INITIAL_MOCK_MESSAGES: { [channelId: string]: ChatMessage[] } = {
  'general-lounge': [
    {
      id: 'msg-1',
      channelId: 'general-lounge',
      authorUid: 'alex-vance-architect',
      authorName: 'Alexander Vance',
      authorPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@alex_vance',
      content: 'Welcome to the JINCX IO Developer Lounge! Feel free to discuss system design, ask questions about our cloud agents, or pitch collaboration ideas.',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: 'msg-2',
      channelId: 'general-lounge',
      authorUid: 'guest-982',
      authorName: 'Sarah Jenkins',
      authorPhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@sarah_j',
      content: 'The terminal quest and IT learning modules are incredible! Really love how smooth the virtual OS shell runs.',
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString()
    }
  ],
  'ai-and-agents': [
    {
      id: 'msg-ai-1',
      channelId: 'ai-and-agents',
      authorUid: 'alex-vance-architect',
      authorName: 'Alexander Vance',
      authorPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@alex_vance',
      content: 'Gemini 3.6 Flash structured schema outputs have cut our JSON decoding error rate to practically zero. What models are you running in your edge microservices?',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
    }
  ],
  'help-desk-it': [
    {
      id: 'msg-it-1',
      channelId: 'help-desk-it',
      authorUid: 'marcus-it-ops',
      authorName: 'Marcus Vance',
      authorPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@marcus_vance',
      content: 'If anyone gets stuck on the Kerberos Ticket Granting Service lab in Module 2, make sure your SPN syntax is formatted as HTTP/app.corp.local.',
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    }
  ],
  'showcase-critique': [
    {
      id: 'msg-sc-1',
      channelId: 'showcase-critique',
      authorUid: 'dev-alex',
      authorName: 'Alex Thorne',
      authorPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      authorHandle: '@alex_thorne',
      content: 'Shared my new portfolio project in the community showcase tab! Would appreciate any critique on the database indexing strategy.',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
    }
  ]
};

export const LiveChatLoungeModal: React.FC<LiveChatLoungeModalProps> = ({
  isOpen,
  onClose,
  initialChannel = 'general-lounge'
}) => {
  const { user, signIn } = useContext(AuthContext);
  const [activeChannel, setActiveChannel] = useState(initialChannel);
  const [messages, setMessages] = useState<{ [channelId: string]: ChatMessage[] }>(() => {
    try {
      const stored = localStorage.getItem('jincx_chat_messages_v1');
      return stored ? JSON.parse(stored) : INITIAL_MOCK_MESSAGES;
    } catch {
      return INITIAL_MOCK_MESSAGES;
    }
  });

  const [inputMessage, setInputMessage] = useState('');
  const [isCodeSnippetOpen, setIsCodeSnippetOpen] = useState(false);
  const [codeSnippetInput, setCodeSnippetInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 150);
    }
  }, [isOpen, activeChannel, messages]);

  if (!isOpen) return null;

  const currentMessages = messages[activeChannel] || [];
  const currentChannelInfo = CHAT_CHANNELS.find(c => c.id === activeChannel) || CHAT_CHANNELS[0];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() && !codeSnippetInput.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: activeChannel,
      authorUid: user ? user.sub : 'guest-visitor',
      authorName: user ? user.name : 'Guest Developer',
      authorPhoto: user ? user.picture : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      authorHandle: user ? `@${user.name.toLowerCase().replace(/\s+/g, '')}` : '@guest_dev',
      content: inputMessage.trim(),
      codeSnippet: codeSnippetInput.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    const updated = {
      ...messages,
      [activeChannel]: [...(messages[activeChannel] || []), newMessage]
    };

    setMessages(updated);
    try {
      localStorage.setItem('jincx_chat_messages_v1', JSON.stringify(updated));
    } catch (e) {
      console.warn('Chat local save fallback', e);
    }

    const userText = inputMessage.trim();
    const userCode = codeSnippetInput.trim();
    const currentChannel = activeChannel;

    setInputMessage('');
    setCodeSnippetInput('');
    setIsCodeSnippetOpen(false);

    // Award Gamification XP & play harmonic transmission chime
    import('../lib/soundEffects').then(({ playCapsulePublishChime }) => playCapsulePublishChime()).catch(() => {});
    awardGamificationXp(
      user ? user.sub : 'guest-visitor',
      userCode ? 'POST_CODE_SNIPPET' : 'ADD_COMMENT',
      userCode ? 'Shared Code in Lounge Channel' : 'Lounge Discussion Message Contributed',
      { isCodeSnippet: !!userCode }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="relative w-full max-w-5xl h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden text-slate-900 dark:text-slate-100"
        id="live-chat-lounge-modal"
      >
        
        {/* Sidebar: Channel List & Online Status */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/80 flex flex-col flex-shrink-0">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <MessageSquareIcon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Tech Lounges
              </h3>
            </div>
            <span className="flex items-center gap-1 text-[9px] font-mono text-emerald-500 font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Grid
            </span>
          </div>

          {/* Channels */}
          <div className="p-3 space-y-1 overflow-y-auto flex-1 custom-scrollbar">
            <span className="text-[9px] font-mono font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 px-2">
              Active Lounges
            </span>
            {CHAT_CHANNELS.map(ch => {
              const isActive = activeChannel === ch.id;
              const chMsgCount = messages[ch.id]?.length || 0;
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="truncate min-w-0 pr-2">
                    <span className="font-mono text-xs">{ch.name}</span>
                  </div>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {chMsgCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* User Presence & Sign In Callout */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-xs">
            {user ? (
              <div className="flex items-center gap-2.5">
                <img src={user.picture} alt={user.name} className="w-7 h-7 rounded-full border border-indigo-500" />
                <div className="min-w-0">
                  <p className="font-bold truncate text-[11px] text-slate-900 dark:text-white">{user.name}</p>
                  <p className="text-[9px] text-emerald-500 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Connected
                  </p>
                </div>
              </div>
            ) : (
              <button
                onClick={signIn}
                className="w-full py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors flex items-center justify-center gap-1.5"
              >
                <GoogleLogo className="w-3 h-3" /> Sync Google Identity
              </button>
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-100/40 dark:bg-slate-900/50">
          
          {/* Channel Header Bar */}
          <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between flex-shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black font-mono text-slate-900 dark:text-white">
                  {currentChannelInfo.name}
                </h2>
                <span className="text-[9px] font-mono text-slate-400 hidden sm:inline">
                  &bull; {currentChannelInfo.desc}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
            {currentMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                <MessageSquareIcon className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs font-bold">No messages in this lounge yet.</p>
                <p className="text-[11px] text-slate-500">Be the first to transmit a message or code snippet!</p>
              </div>
            ) : (
              currentMessages.map(msg => (
                <div key={msg.id} className="flex items-start gap-3 group animate-fadeIn">
                  {msg.isAiProfile ? (
                    <div className="mt-0.5 flex-shrink-0">
                      <JincxBotAvatar profileId={msg.authorUid} size={34} />
                    </div>
                  ) : (
                    <img 
                      src={msg.authorPhoto} 
                      alt={msg.authorName} 
                      className="w-8 h-8 rounded-xl object-cover border border-slate-200 dark:border-slate-700 mt-0.5 flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {msg.authorName}
                      </span>
                      {msg.authorHandle && (
                        <span className="text-[10px] font-mono text-slate-400">
                          {msg.authorHandle}
                        </span>
                      )}
                      {msg.isAiProfile ? (
                        <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-0.5">
                          <SparklesIcon className="w-2.5 h-2.5 text-indigo-400" />
                          {msg.authorBadge || 'JINCX AI'}
                        </span>
                      ) : (
                        <span className="text-[8px] font-mono font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          HUMAN DEV
                        </span>
                      )}
                      <span className="text-[9px] font-mono text-slate-400">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200 shadow-sm max-w-2xl">
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      
                      {msg.codeSnippet && (
                        <pre className="mt-2.5 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-700">
                          <code>{msg.codeSnippet}</code>
                        </pre>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Code Snippet Drawer Input (Optional) */}
          {isCodeSnippetOpen && (
            <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 animate-slideUp">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono font-bold uppercase text-indigo-500 flex items-center gap-1">
                  <CodeIcon className="w-3.5 h-3.5" /> Attach Code Snippet
                </span>
                <button
                  onClick={() => setIsCodeSnippetOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  Cancel
                </button>
              </div>
              <textarea
                value={codeSnippetInput}
                onChange={(e) => setCodeSnippetInput(e.target.value)}
                placeholder="// Paste TypeScript, SQL, or JSON snippet..."
                rows={3}
                className="w-full bg-slate-900 text-emerald-400 font-mono text-xs p-2.5 rounded-xl border border-slate-700 focus:outline-none"
              />
            </div>
          )}

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsCodeSnippetOpen(!isCodeSnippetOpen)}
              className={`p-2 rounded-xl text-xs font-mono transition-colors ${
                isCodeSnippetOpen 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Attach Code Block"
            >
              <CodeIcon className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={`Message ${currentChannelInfo.name}...`}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() && !codeSnippetInput.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white shadow-md shadow-indigo-600/20 transition-all flex-shrink-0 active:scale-95"
            >
              <SendIcon className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};

export default LiveChatLoungeModal;
