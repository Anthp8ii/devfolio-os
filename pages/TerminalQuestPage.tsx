import React, { useState } from 'react';
import TerminalQuest from '../components/simulators/apps/TerminalQuest';
import { TerminalIcon, SparklesIcon, ZapIcon, ShieldCheckIcon, HelpCircleIcon } from '../constants';
import { awardGamificationXp } from '../lib/gamification';

const TerminalQuestPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'quest' | 'guide'>('quest');

  return (
    <section id="terminal-quest-page" className="min-h-full flex flex-col bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto w-full flex-grow flex flex-col">
        {/* Top Quest Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <TerminalIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                  Terminal <span className="text-emerald-400">Quest</span>
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-400 font-bold">
                  AI_DUNGEON_v3
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Interactive Text Adventure Engine Powered by Generative AI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-amber-400">
              <ZapIcon className="w-3.5 h-3.5" />
              <span>+75 XP per Clue</span>
            </div>
            <button
              onClick={() => setActiveTab(activeTab === 'quest' ? 'guide' : 'quest')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-mono text-slate-300 transition-colors"
            >
              {activeTab === 'quest' ? 'Cheat Sheet' : 'Return to Terminal'}
            </button>
          </div>
        </div>

        {activeTab === 'guide' ? (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 animate-fade-in">
            <h2 className="text-lg font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <SparklesIcon className="w-5 h-5" /> Adventurer's Terminal Guide & Useful Commands
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Use natural language to command your protagonist. The AI Game Master will evaluate the room physics, item states, and inventory consequences dynamically.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">look around</span>
                <span className="text-xs text-slate-400">Scan the current environment for hidden anomalies and points of interest.</span>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">examine [object]</span>
                <span className="text-xs text-slate-400">Get granular visual details on desks, bookshelves, rugs, or terminals.</span>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">open book / read text</span>
                <span className="text-xs text-slate-400">Discover concealed passwords, cipher keys, or ancient inscriptions.</span>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">take [item]</span>
                <span className="text-xs text-slate-400">Place items like keys, vials, or magnetic cards into your inventory.</span>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">unlock chest with key</span>
                <span className="text-xs text-slate-400">Combine inventory items with environment obstacles to solve the quest.</span>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">check inventory</span>
                <span className="text-xs text-slate-400">Review all currently held artifacts and cryptographic keys.</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('quest')}
              className="mt-6 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all"
            >
              Resume Game
            </button>
          </div>
        ) : (
          <div className="flex-grow flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <TerminalQuest />
          </div>
        )}
      </div>
    </section>
  );
};

export default TerminalQuestPage;
