
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ARTICLES, SparklesIcon, ShieldCheckIcon, CloudIcon, TrendingUpIcon, TerminalIcon, CpuChipIcon } from '../constants';
import { Article } from '../types';

interface IntelligenceDashboardProps {
    onSelectArticle: (article: Article) => void;
}

const SignalMeter: React.FC<{ strength: number }> = ({ strength }) => (
    <div className="flex items-end gap-0.5 h-3">
        {[...Array(5)].map((_, i) => (
            <div 
                key={i} 
                className={`w-0.5 rounded-full transition-all duration-500 ${
                    i < strength ? 'bg-indigo-500 h-full' : 'bg-slate-200 dark:bg-slate-800 h-1'
                }`} 
            />
        ))}
    </div>
);

const IntelligenceDashboard: React.FC<IntelligenceDashboardProps> = ({ onSelectArticle }) => {
    const [briefing, setBriefing] = useState<string>('');
    const [isLoadingBrief, setIsLoadingBrief] = useState(false);
    const [activeSignal, setActiveSignal] = useState<number | null>(null);

    useEffect(() => {
        const fetchBriefing = async () => {
            if (!process.env.API_KEY) return;
            setIsLoadingBrief(true);
            try {
                const ai = new GoogleGenAI({ 
                    apiKey: process.env.API_KEY,
                    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
                });
                const response = await ai.models.generateContent({
                    model: 'gemini-3.6-flash',
                    contents: "Generate a 1-sentence 'Daily Tech Intelligence Briefing' tip for a senior developer. Focus on topics like zero-trust, edge computing, or React performance. Keep it extremely punchy and authoritative.",
                });
                setBriefing(response.text || 'System standby. No new alerts.');
            } catch (err) {
                setBriefing('Secure connection established. All systems nominal.');
            } finally {
                setIsLoadingBrief(false);
            }
        };
        fetchBriefing();
    }, []);

    const categories = [
        { id: 'Security', name: 'Security', icon: <ShieldCheckIcon className="w-5 h-5 text-red-500" />, count: ARTICLES.filter(a => a.category === 'Security').length },
        { id: 'Cloud', name: 'Cloud', icon: <CloudIcon className="w-5 h-5 text-sky-500" />, count: ARTICLES.filter(a => a.category === 'Cloud').length },
        { id: 'Development', name: 'Development', icon: <TrendingUpIcon className="w-5 h-5 text-green-500" />, count: ARTICLES.filter(a => a.category === 'Development').length },
    ];

    const latestIntel = ARTICLES.slice(0, 3);

    return (
        <section className="py-24 bg-white dark:bg-slate-950 border-y border-slate-100 dark:border-slate-800 relative overflow-hidden">
            {/* Background HUD Decor */}
            <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none overflow-hidden">
                <div className="absolute top-10 left-10 w-64 h-64 border border-indigo-500 rounded-full animate-pulse"></div>
                <div className="absolute -bottom-20 -right-20 w-96 h-96 border-2 border-dashed border-indigo-500 rounded-full animate-[spin_60s_linear_infinite]"></div>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Left: Strategic Directive Hub */}
                    <div className="lg:w-1/3 flex flex-col gap-8">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-6">
                                <CpuChipIcon className="w-3 h-3 text-indigo-500 animate-pulse" />
                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Tech Focus & Briefing</span>
                            </div>
                            
                            <div className="p-8 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group border border-white/5">
                                {/* Synthetic Scanline */}
                                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(255,255,255,0.02)_50%)] bg-[length:100%_4px] opacity-20"></div>
                                
                                <div className="relative z-10">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-indigo-400">Daily Engineering Tip</h3>
                                        <div className="px-2 py-1 bg-green-500/20 border border-green-500/30 rounded text-[7px] font-mono text-green-400">ACTIVE_BRIEF</div>
                                    </div>
                                    
                                    <p className="text-slate-300 text-lg leading-tight font-medium italic min-h-[5rem]">
                                        {isLoadingBrief ? (
                                            <span className="animate-pulse">Decrypting real-time telemetry from edge clusters...</span>
                                        ) : `"${briefing}"`}
                                    </p>
                                    
                                    <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Protocol: STABLE</span>
                                        </div>
                                        <span className="text-[8px] font-mono text-slate-600">ID: ARCH_00{ARTICLES.length}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-2 px-2">Access Key Indexes</h4>
                            {categories.map(cat => (
                                <div key={cat.id} className="flex items-center justify-between p-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 transition-all hover:border-indigo-500/40 hover:-translate-y-1 group cursor-pointer shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-inner border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform">
                                            {cat.icon}
                                        </div>
                                        <div>
                                            <span className="block font-black text-[11px] text-slate-700 dark:text-slate-200 uppercase tracking-wider">{cat.name} Cluster</span>
                                            <span className="block text-[8px] font-mono text-slate-400 uppercase mt-0.5">Vector_Index: 0x{cat.count.toString(16).toUpperCase()}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800/50">{cat.count} NODES</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Retrieved Intelligence Nodes */}
                    <div className="lg:w-2/3">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <TerminalIcon className="w-4 h-4 text-indigo-500" />
                                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em]">COMMUNITY_KNOWLEDGE_FEED</span>
                                </div>
                                <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">
                                    Tech Insights <span className="text-indigo-600">&amp; Forum</span>
                                </h2>
                            </div>
                            <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div className="flex flex-col items-end">
                                    <span className="text-[8px] font-mono text-slate-400 uppercase">Hub_Status</span>
                                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">LIVE DISCUSSIONS</span>
                                </div>
                                <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[8px] font-mono text-slate-400 uppercase">Active Bounties</span>
                                    <span className="text-[10px] font-black text-amber-500 uppercase font-mono">$1,250 USD</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-6">
                            {latestIntel.map((article, index) => (
                                <button 
                                    key={article.id}
                                    onMouseEnter={() => setActiveSignal(index)}
                                    onMouseLeave={() => setActiveSignal(null)}
                                    onClick={() => onSelectArticle(article)}
                                    className="w-full text-left group flex flex-col md:flex-row items-center gap-8 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 relative overflow-hidden"
                                >
                                    {/* Holographic Overlay on Hover */}
                                    <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none`}></div>
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                                    {/* Image Node */}
                                    <div className="w-full md:w-48 aspect-video md:aspect-square rounded-3xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-800 border-2 border-slate-50 dark:border-slate-800 group-hover:border-indigo-500/20 transition-all shadow-inner relative">
                                        <img 
                                            src={article.imageUrl} 
                                            alt="" 
                                            className="w-full h-full object-cover transition-all duration-700 transform group-hover:scale-110 group-hover:rotate-2" 
                                        />
                                        <div className="absolute inset-0 bg-indigo-900/10 mix-blend-overlay"></div>
                                        {/* Dossier ID Mask */}
                                        <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded text-[7px] font-mono text-white uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                                            IMG_REF: {article.id}
                                        </div>
                                    </div>

                                    {/* Content Payload */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-4 mb-3">
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">{article.category}</span>
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[8px] font-mono text-slate-400 uppercase">Signal</span>
                                                <SignalMeter strength={activeSignal === index ? 5 : 4 - index} />
                                            </div>
                                            <span className="text-[9px] font-mono text-slate-500 uppercase bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded">0x{article.slug.length.toString(16).toUpperCase()}8F</span>
                                        </div>

                                        <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight mb-3 uppercase tracking-tighter">
                                            {article.title}
                                        </h4>
                                        
                                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-medium italic mb-6">
                                            {article.excerpt}
                                        </p>

                                        <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 group-hover:animate-ping"></div>
                                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-indigo-500 transition-colors">Initialize Decryption</span>
                                            </div>
                                            <span className="text-[10px] font-mono text-slate-400 group-hover:text-indigo-400 transition-colors">[{article.difficulty}]</span>
                                        </div>
                                    </div>

                                    {/* Retrieval Icon */}
                                    <div className="hidden lg:flex w-14 h-14 items-center justify-center rounded-[1.25rem] bg-slate-50 dark:bg-slate-800/50 text-slate-400 border border-slate-100 dark:border-white/5 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-500 group-hover:shadow-lg group-hover:shadow-indigo-500/20 transition-all duration-500 transform group-hover:rotate-12">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7l10 10M17 7v10H7"/></svg>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                            <button
                                onClick={() => window.location.hash = '#/insights'}
                                className="group relative px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    <span>Explore Tech Insights</span>
                                    <span>→</span>
                                </span>
                            </button>
                            <button
                                onClick={() => window.location.hash = '#/forum'}
                                className="group relative px-8 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/50 transition-all shadow-sm active:scale-95"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    <span>💬 Community Forum &amp; Bounties</span>
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>{`
                .animate-pulse-slow {
                    animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: .5; }
                }
                @keyframes progress {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </section>
    );
};

export default IntelligenceDashboard;
