
import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { NavigationContext } from '../App';
import { Activity, ChevronDown, ChevronUp, Cpu, Sparkles, X, RefreshCw } from 'lucide-react';

const NeuralTicker: React.FC = () => {
    const navContext = useContext(NavigationContext);
    const [thought, setThought] = useState('ALL_SERVICES_NOMINAL');
    const [isThinking, setIsThinking] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [enableStreamMarquee, setEnableStreamMarquee] = useState(false);
    const lastFocus = useRef<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const generateThought = useCallback(async (node: string) => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) return;
        setIsThinking(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Current workspace node: ${node}. Generate a brief 4-7 word technical status log. UPPERCASE with underscores.`,
            });
            const cleanText = response.text?.trim().toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '') || 'NODE_CONNECTED';
            setThought(cleanText);
        } catch (e) {
            setThought('SIGNAL_STANDBY');
        } finally {
            setIsThinking(false);
        }
    }, []);

    // Only fetch on deliberate user interaction or initial mount, avoid thrashing on every fast click
    useEffect(() => {
        if (isExpanded && navContext?.activePage && navContext.activePage !== lastFocus.current) {
            lastFocus.current = navContext.activePage;
            generateThought(navContext.activePage);
        }
    }, [isExpanded, navContext?.activePage, generateThought]);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsExpanded(false);
            }
        };
        if (isExpanded) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isExpanded]);

    return (
        <div ref={containerRef} className="relative flex items-center">
            {/* Minimalist Capsule */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-full border transition-all duration-300 text-xs font-mono font-medium ${
                    isExpanded 
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-400 text-indigo-700 dark:text-indigo-300 shadow-md ring-2 ring-indigo-500/20'
                        : 'bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-white/10 hover:border-indigo-400 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 shadow-xs backdrop-blur-md'
                }`}
                title="Click to expand/collapse Sentient Telemetry"
            >
                <span className={`w-2 h-2 rounded-full shrink-0 ${isThinking ? 'bg-amber-400 animate-ping' : 'bg-emerald-500 shadow-[0_0_6px_#10b981]'}`} />
                <span className="font-bold text-[10px] tracking-wider uppercase text-slate-900 dark:text-white">
                    CORE: {navContext?.activePage ? navContext.activePage.toUpperCase() : 'NOMINAL'}
                </span>
                <span className="hidden lg:inline text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                    | 99.9% Latency
                </span>
                {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
            </button>

            {/* Expandable Telemetry Drawer / Popover */}
            {isExpanded && (
                <div className="absolute top-full left-0 mt-2 z-50 w-80 sm:w-96 p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 shadow-2xl shadow-black/40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 mb-3">
                        <div className="flex items-center gap-2">
                            <Cpu className="w-4 h-4 text-indigo-500" />
                            <span className="text-xs font-mono font-bold tracking-wider text-slate-800 dark:text-white uppercase">
                                Sentient Telemetry
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => navContext?.activePage && generateThought(navContext.activePage)}
                                disabled={isThinking}
                                className="p-1 rounded-md text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title="Refresh telemetry"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${isThinking ? 'animate-spin' : ''}`} />
                            </button>
                            <button
                                onClick={() => setIsExpanded(false)}
                                className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* Telemetry Stats Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mb-3">
                        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 block text-[9px]">FOCUS_NODE</span>
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                {navContext?.activePage ? navContext.activePage.toUpperCase() : 'ROOT'}
                            </span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 block text-[9px]">BANDWIDTH</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">1.21 GBPS</span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 block text-[9px]">AI MODEL</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">GEMINI 2.5 FLASH</span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                            <span className="text-slate-400 block text-[9px]">RUNTIME</span>
                            <span className="font-bold text-cyan-600 dark:text-cyan-400">REACT 19 + VITE</span>
                        </div>
                    </div>

                    {/* Consciousness Stream Observation */}
                    <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/20 text-[10px] font-mono text-indigo-900 dark:text-indigo-200 mb-3 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 mt-0.5 shrink-0" />
                        <span className="break-all font-semibold">
                            {isThinking ? 'SYNTHESIZING_INTENT...' : thought}
                        </span>
                    </div>

                    {/* Expendable Feature: Optional Marquee Stream */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        <span>Live Stream Animation:</span>
                        <button
                            onClick={() => setEnableStreamMarquee(!enableStreamMarquee)}
                            className={`px-2 py-0.5 rounded-full font-bold transition-colors ${
                                enableStreamMarquee 
                                    ? 'bg-indigo-600 text-white' 
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            {enableStreamMarquee ? 'ACTIVE' : 'MUTED (MINIMAL)'}
                        </button>
                    </div>

                    {enableStreamMarquee && (
                        <div className="mt-2.5 overflow-hidden py-1 border border-indigo-500/20 rounded-lg bg-black/40">
                            <p className="text-[9px] font-mono text-indigo-400 whitespace-nowrap animate-marquee uppercase tracking-wider">
                                {thought} || FOCUS: {navContext?.activePage.toUpperCase()} || NOMINAL || BANDWIDTH: 1.21GBPS
                            </p>
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes marquee {
                    0% { transform: translateX(100%); }
                    100% { transform: translateX(-100%); }
                }
                .animate-marquee {
                    display: inline-block;
                    animation: marquee 12s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default NeuralTicker;
