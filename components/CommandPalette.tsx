
import React, { useState, useEffect, useRef, useContext } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { NavigationContext } from '../App';
import { SearchIcon, SparklesIcon, TerminalIcon, BoltIcon, ArrowLeftIcon } from '../constants';
import { Fingerprint } from 'lucide-react';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
    const navContext = useContext(NavigationContext);
    const [query, setQuery] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            setQuery('');
            setResult(null);
        }
    }, [isOpen]);

    const handleCommand = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim() || !process.env.API_KEY) return;

        setIsProcessing(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const schema = {
                type: Type.OBJECT,
                properties: {
                    action: { type: Type.STRING, enum: ['NAVIGATE', 'PERSONA', 'INFO', 'UNKNOWN'] },
                    target: { type: Type.STRING, description: 'Page ID or Persona name' },
                    message: { type: Type.STRING, description: 'A response for the user' }
                },
                required: ['action', 'target', 'message']
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Interpret command for DevFolio OS (Date: 1/26/2026): "${query}". Pages: devfolio, pulse, passport, store, forum, ecosystem, docs, process, insights, learning, toolkit, pitch, whiteboard, walkthrough, quest, virtualos, consultant. Personas: hacker, creative, professional.`,
                config: { systemInstruction: "You are the OS command core. Parse user intent and return JSON.", responseMimeType: 'application/json', responseSchema: schema }
            });

            const data = JSON.parse(response.text);
            setResult(data);

            if (data.action === 'NAVIGATE' && navContext) {
                setTimeout(() => {
                    if (data.target.toLowerCase() === 'pulse') {
                        if (navContext.openPulseApp) {
                            navContext.openPulseApp();
                        } else {
                            window.dispatchEvent(new CustomEvent('jincx-flip-to-pulse'));
                        }
                    } else {
                        navContext.setActivePage(data.target.toLowerCase());
                    }
                    onClose();
                }, 1000);
            }
        } catch (e) {
            setResult({ action: 'UNKNOWN', message: 'Core link severed. Retry handshake.' });
        } finally {
            setIsProcessing(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-[15vh] px-4 bg-slate-950/20 backdrop-blur-md animate-fade-in" onClick={onClose}>
            <div className="w-full max-w-2xl glass-morphism dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleCommand} className="relative">
                    <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Neural prompt: 'Show me docs' or 'Go to toolkit'..."
                        className="w-full pl-16 pr-20 py-6 bg-transparent outline-none text-lg font-medium text-slate-900 dark:text-white"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        {isProcessing ? (
                            <BoltIcon className="w-5 h-5 text-indigo-500 animate-spin" />
                        ) : (
                            <div className="px-2 py-1 bg-slate-100 dark:bg-white/5 rounded-md text-[10px] font-mono text-slate-400">Cmd K</div>
                        )}
                    </div>
                </form>

                {!result && (
                    <div className="p-6 border-t border-slate-100 dark:border-white/5">
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4 px-2">Knowledge_Injections</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                { cmd: "Open Developer Passport", icon: <Fingerprint className="w-4 h-4 text-cyan-400" /> },
                                { cmd: "Flip to Pulse Social (3D App)", icon: <SparklesIcon className="w-4 h-4 text-cyan-400" /> },
                                { cmd: "Show me docs", icon: <TerminalIcon className="w-4 h-4" /> },
                                { cmd: "Go to ecosystem", icon: <BoltIcon className="w-4 h-4" /> },
                                { cmd: "Change to hacker persona", icon: <SparklesIcon className="w-4 h-4" /> },
                                { cmd: "Brainstorm a new project", icon: <BoltIcon className="w-4 h-4" /> }
                            ].map((item, i) => (
                                <button 
                                    key={i}
                                    onClick={() => {
                                        setQuery(item.cmd);
                                        // Auto-execute logic could go here, but let's keep it simple
                                    }}
                                    className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:border-indigo-500/50 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left"
                                >
                                    <div className="p-2 rounded-xl bg-white dark:bg-slate-800 text-indigo-500 shadow-sm">
                                        {item.icon}
                                    </div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">{item.cmd}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {result && (
                    <div className="p-6 border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-black/20">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shrink-0">
                                <SparklesIcon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed italic">
                                    "{result.message}"
                                </p>
                                {result.action === 'NAVIGATE' && (
                                    <div className="mt-3 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Redirecting to {result.target}...</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="px-6 py-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                    <div className="flex gap-4">
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                            <span className="p-1 bg-slate-100 dark:bg-white/5 rounded">ENTER</span>
                            <span>Execute</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                            <span className="p-1 bg-slate-100 dark:bg-white/5 rounded">ESC</span>
                            <span>Halt</span>
                        </div>
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">SYS_SPOTLIGHT_v4.2</span>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
