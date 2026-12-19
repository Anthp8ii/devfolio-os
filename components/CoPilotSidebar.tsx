
import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from '@google/genai';
import { NavigationContext, PersonaContext } from '../App';
import { 
    SparklesIcon, 
    ChevronRightIcon, 
    ChevronLeftIcon, 
    CpuChipIcon, 
    TerminalIcon, 
    CodeIcon,
    LightbulbIcon,
    ZapIcon
} from '../constants';

const CoPilotSidebar: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const navContext = useContext(NavigationContext);
    const personaContext = useContext(PersonaContext);

    const activePage = navContext?.activePage || 'devfolio';

    const fetchSuggestion = async () => {
        if (!process.env.API_KEY) return;
        setIsLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `You are the AI Co-Pilot for JINCX IO. 
                Current Page: ${activePage}
                Current Persona: ${personaContext?.persona}
                Provide a short, punchy, contextual suggestion or "thought" for the user. 
                Keep it under 15 words. Be technical but helpful.`,
                config: {
                    systemInstruction: "You are a helpful OS co-pilot for JINCX IO. Provide contextual insights.",
                    temperature: 0.7,
                }
            });
            setSuggestion(response.text || "JINCX Neural link stable. Systems nominal.");
        } catch (e) {
            setSuggestion("JINCX Core active. Ready for navigation.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchSuggestion();
        }
    }, [isOpen, activePage]);

    return (
        <div className="fixed right-0 top-1/2 -translate-y-1/2 z-[100] flex items-center">
            {/* Toggle Button */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-l-xl text-white/60 hover:text-white transition-all shadow-2xl ${isOpen ? 'translate-x-0' : 'translate-x-0'}`}
            >
                {isOpen ? <ChevronRightIcon className="w-5 h-5" /> : <ChevronLeftIcon className="w-5 h-5" />}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ x: 300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 300, opacity: 0 }}
                        className="w-72 h-[400px] glass-morphism dark:bg-slate-900/40 backdrop-blur-3xl border-l border-y border-white/10 rounded-l-3xl shadow-2xl p-6 flex flex-col"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-600/20 rounded-xl">
                                <SparklesIcon className="w-5 h-5 text-indigo-400 animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Neural Co-Pilot</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-1 h-1 rounded-full bg-green-500"></span>
                                    <span className="text-[8px] font-mono text-white/40 uppercase">Context: {activePage}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex-grow space-y-4 overflow-y-auto custom-scrollbar pr-2">
                            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <LightbulbIcon className="w-3 h-3 text-amber-400" />
                                    <span className="text-[8px] font-black uppercase text-amber-400">Insight</span>
                                </div>
                                {isLoading ? (
                                    <div className="space-y-2 animate-pulse">
                                        <div className="h-2 bg-white/10 rounded w-full"></div>
                                        <div className="h-2 bg-white/10 rounded w-3/4"></div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-300 leading-relaxed italic font-medium">
                                        "{suggestion}"
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center gap-2 group">
                                    <TerminalIcon className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                                    <span className="text-[8px] font-bold uppercase text-slate-500">Debug</span>
                                </button>
                                <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center gap-2 group">
                                    <ZapIcon className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                                    <span className="text-[8px] font-bold uppercase text-slate-500">Optimize</span>
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-white/5">
                            <button 
                                onClick={fetchSuggestion}
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <CpuChipIcon className="w-3 h-3" />
                                Re-Sync Neural Link
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CoPilotSidebar;
