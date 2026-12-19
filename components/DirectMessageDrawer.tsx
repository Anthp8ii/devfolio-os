import React, { useState, useEffect, useRef, useContext } from 'react';
import { 
  XIcon, 
  SendIcon, 
  MailIcon, 
  SparklesIcon, 
  CheckCircleIcon,
  SearchIcon,
  UserIcon,
  LockIcon,
  GoogleLogo
} from '../constants';
import { AuthContext } from '../App';
import { DirectMessage, requestAIProfileSocialResponse } from '../lib/socialService';
import JincxBotAvatar from './JincxBotAvatar';
import { awardGamificationXp } from '../lib/gamification';

interface DirectMessageDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser?: {
    uid: string;
    name: string;
    photo: string;
    handle: string;
    isAiProfile?: boolean;
    systemPersona?: string;
  };
}

const DEFAULT_TARGET: {
  uid: string;
  name: string;
  photo: string;
  handle: string;
  isAiProfile?: boolean;
  systemPersona?: string;
} = {
  uid: 'alex-vance-architect',
  name: 'Alexander Vance',
  photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  handle: '@alex_vance',
  isAiProfile: false,
  systemPersona: 'You are Alexander Vance, the Principal Cloud & DevOps Systems Architect. You provide sharp, concise architectural guidance.'
};

export const DirectMessageDrawer: React.FC<DirectMessageDrawerProps> = ({
  isOpen,
  onClose,
  targetUser = DEFAULT_TARGET
}) => {
  const { user, signIn } = useContext(AuthContext);
  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    try {
      const stored = localStorage.getItem('jincx_direct_messages_v1');
      return stored ? JSON.parse(stored) : [
        {
          id: 'dm-1',
          conversationId: 'alex-vance-architect_guest',
          senderUid: 'alex-vance-architect',
          senderName: 'Alexander Vance',
          senderPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          recipientUid: 'guest',
          content: "Hello! Thanks for checking out DevFolio OS. Feel free to leave a direct message here regarding architectural consulting, speaking engagements, or full-stack software development projects.",
          createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
          read: true
        }
      ];
    } catch {
      return [];
    }
  });

  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [isOpen, messages]);

  if (!isOpen) return null;

  const handleSendDM = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newDM: DirectMessage = {
      id: `dm-${Date.now()}`,
      conversationId: `${user ? user.sub : 'guest'}_${targetUser.uid}`,
      senderUid: user ? user.sub : 'guest',
      senderName: user ? user.name : 'Guest Client',
      senderPhoto: user ? user.picture : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      recipientUid: targetUser.uid,
      content: inputMessage.trim(),
      createdAt: new Date().toISOString(),
      read: true
    };

    const userMessageContent = inputMessage.trim();
    const updated = [...messages, newDM];
    setMessages(updated);
    try {
      localStorage.setItem('jincx_direct_messages_v1', JSON.stringify(updated));
    } catch (e) {
      console.warn('DM local save fallback', e);
    }

    setInputMessage('');

    // Award Gamification XP for direct peer message & play harmonic chime
    import('../lib/soundEffects').then(({ playCapsulePublishChime }) => playCapsulePublishChime()).catch(() => {});
    awardGamificationXp(
      user ? user.sub : 'guest-visitor',
      'ADD_COMMENT',
      `Direct Message to ${targetUser.name}`
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm animate-fadeIn flex justify-end">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl h-full flex flex-col animate-slideLeft text-slate-900 dark:text-slate-100"
        id="direct-message-drawer"
      >
        
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              {targetUser.isAiProfile ? (
                <JincxBotAvatar profileId={targetUser.uid} size={38} />
              ) : (
                <>
                  <img 
                    src={targetUser.photo} 
                    alt={targetUser.name} 
                    className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500" 
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                </>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-black text-slate-900 dark:text-white truncate">
                  {targetUser.name}
                </h3>
                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                  targetUser.isAiProfile 
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                }`}>
                  {targetUser.isAiProfile ? 'JINCX AI' : 'HUMAN DEV'}
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-400">
                {targetUser.handle} &bull; Active Now
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Security Notice Banner */}
        <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center gap-2 text-[10px] text-slate-600 dark:text-slate-300 font-mono">
          <LockIcon className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
          <span>Encrypted direct messaging channel to {targetUser.name}</span>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar bg-slate-100/30 dark:bg-slate-900/30">
          {messages.map((dm) => {
            const isMe = (user && dm.senderUid === user.sub) || (!user && dm.senderUid === 'guest');
            return (
              <div 
                key={dm.id} 
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fadeIn`}
              >
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                  isMe 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 rounded-bl-none'
                }`}>
                  <p className="whitespace-pre-wrap">{dm.content}</p>
                </div>
                <span className="text-[8px] font-mono text-slate-400 mt-1 px-1">
                  {new Date(dm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Area */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex-shrink-0">
          {!user && (
            <div className="mb-2 flex items-center justify-between p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[10px]">
              <span className="text-slate-500">Messaging as Guest Visitor</span>
              <button 
                onClick={signIn}
                className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 hover:underline"
              >
                <GoogleLogo className="w-3 h-3" /> Sync Google Profile
              </button>
            </div>
          )}

          <form onSubmit={handleSendDM} className="flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your direct message..."
              className="flex-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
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

export default DirectMessageDrawer;
