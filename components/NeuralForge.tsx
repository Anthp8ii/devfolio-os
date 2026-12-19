import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { SparklesIcon, BoltIcon, CpuChipIcon, TerminalIcon } from '../constants';

const NeuralForge: React.FC = () => {
    const [primitive, setPrimitive] = useState('');
    const [forgedLogic, setForgedLogic] = useState('');
    const [isForging, setIsForging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startForge = async () => {
        if (!primitive.trim() || !import.meta.env.VITE_GEMINI_API_KEY) return;
        setIsForging(true);
        setError(null);
        setForgedLogic('');


        try {
            const ai = new GoogleGenAI({
                apiKey: import.meta.env.VITE_GEMINI_API_KEY || "",
                httpOptions: { headers: { "User-Agent": "aistudio-build" } }
            });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Generate a clean, high-performance TypeScript implementation for this concept: "${primitive}". Include professional documentation comments explaining the logic. Wrap it in a markdown code block. Also include a 1-sentence 'Technical Analysis'.`
            });
            setForgedLogic(response.text || "Synthesis failure. Please try again.");
        } catch (err) {
            setError("Connection failed. Please check your API key configuration.");
        } finally {
            setIsForging(false);
        }
    };

    return (
        <section className="py-20 bg-slate-950 text-white overflow-hidden relative">
            {/* Ambient Background Particles */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 blur-[120px] rounded-full animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/30 blur-[120px] rounded-full animate-pulse [animation-delay:2s]"></div>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-5xl mx-auto">
                    <div className="flex flex-col lg:flex-row gap-12 items-center">
                        <div className="lg:w-1/3">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full mb-6">
                                <CpuChipIcon className="w-4 h-4 text-purple-400" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300">Code Synthesis Core</span>
                            </div>
                            <h2 className="text-4xl font-bold tracking-tight leading-tight mb-6">
                                Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400">Logic Forge</span>
                            </h2>
                            <p className="text-slate-400 text-sm leading-relaxed mb-8">
                                Transform architectural primitives into production-ready logic clusters. Our AI engine generates robust patterns optimized for modern edge-compute environments.
                            </p>
                            
                            <div className="space-y-4">
                                <div className="relative">
                                    <TerminalIcon className="absolute left-3 top-3 w-4 h-4 text-purple-500" />
                                    <textarea 
                                        value={primitive}
                                        onChange={(e) => setPrimitive(e.target.value)}
                                        placeholder="Enter primitive (e.g. Distributed Lock, Edge Cache)"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-3 pl-10 text-sm font-mono focus:border-purple-500/50 focus:ring-0 outline-none min-h-[100px] transition-all"
                                    />
                                </div>
                                <button 
                                    onClick={startForge}
                                    disabled={isForging || !primitive.trim()}
                                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-purple-900/20 flex items-center justify-center gap-3 transition-all"
                                >
                                    {isForging ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <BoltIcon className="w-4 h-4" />}
                                    {isForging ? 'Synthesizing...' : 'Initialize Forge'}
                                </button>
                            </div>
                            {error && <p className="mt-4 text-red-400 text-[10px] font-mono uppercase text-center">{error}</p>}
                        </div>

                        <div className="lg:w-2/3 w-full">
                            <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-6 h-[450px] flex flex-col relative group overflow-hidden">
                                {/* Forge Scanline */}
                                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-0 bg-[length:100%_4px,4px_100%] opacity-30"></div>
                                
                                <div className="flex items-center justify-between mb-4 relative z-10">
                                    <div className="flex gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">FORGE_OUTPUT_STREAM</span>
                                </div>

                                <div className="flex-1 overflow-auto font-mono text-xs text-purple-300 relative z-10 custom-scrollbar">
                                    {isForging ? (
                                        <div className="flex flex-col items-center justify-center h-full opacity-50 animate-pulse">
                                            <SparklesIcon className="w-12 h-12 mb-4" />
                                            <p className="uppercase tracking-[0.3em]">Atomic Reconstruction in Progress...</p>
                                        </div>
                                    ) : forgedLogic ? (
                                        <div className="prose prose-invert prose-xs" dangerouslySetInnerHTML={{ 
                                            __html: forgedLogic.replace(/```typescript\n|```/g, '').replace(/\n/g, '<br/>') 
                                        }} />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-700">
                                            <TerminalIcon className="w-12 h-12 mb-4 opacity-10" />
                                            <p className="uppercase tracking-[0.2em] text-[10px]">Awaiting Core Directives</p>
                                        </div>
                                    )}
                                </div>
                                
                                {forgedLogic && (
                                    <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                            <span className="text-[9px] text-slate-500 uppercase">Architecture Validated</span>
                                        </div>
                                        <button className="text-[9px] font-bold text-purple-400 hover:text-purple-300 uppercase">Export Module</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(168, 85, 247, 0.2); border-radius: 10px; }
            `}</style>
        </section>
    );
};

export default NeuralForge;