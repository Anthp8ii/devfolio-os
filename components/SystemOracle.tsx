import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { SparklesIcon, BlueprintIcon, TerminalIcon } from '../constants';

const SystemOracle: React.FC = () => {
    const [stack, setStack] = useState('');
    const [prophecy, setProphecy] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const consultOracle = async () => {
        if (!stack.trim() || !process.env.API_KEY) return;
        setIsLoading(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey: process.env.API_KEY,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Predict the architectural future of this tech stack: ${stack}. Provide a 2-sentence 'prophecy' that sounds technical, authoritative, and slightly futuristic.`,
            });
            setProphecy(response.text || 'The signals are clouded. Recalibrating...');
        } catch (err) {
            setProphecy('Oracle offline. Connection to the future severed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-8 rounded-[3rem] bg-slate-900 text-white border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 pointer-events-none bg-[length:100%_2px,3px_100%]"></div>
            
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
                        <BlueprintIcon className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tighter">Cognitive System Oracle <span className="text-indigo-500 font-mono text-xs opacity-50">v2.0</span></h3>
                </div>

                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                    Input a technical stack or concept to receive an <span className="text-indigo-400 font-bold uppercase tracking-widest">Architectural Prophecy</span> derived from current neural trends.
                </p>

                <div className="space-y-4">
                    <div className="relative">
                        <TerminalIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input 
                            value={stack}
                            onChange={(e) => setStack(e.target.value)}
                            placeholder="e.g., Rust + WebAssembly"
                            className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm font-mono focus:border-indigo-500/50 outline-none transition-all"
                        />
                    </div>
                    <button 
                        onClick={consultOracle}
                        disabled={isLoading || !stack.trim()}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-xs font-black uppercase tracking-[0.3em] rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                    >
                        {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <SparklesIcon className="w-4 h-4" />}
                        {isLoading ? 'Consulting Core...' : 'Query Future'}
                    </button>
                </div>

                {prophecy && (
                    <div className="mt-8 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl animate-fade-in">
                        <p className="text-xs font-mono text-indigo-300 leading-relaxed italic">
                            &gt; {prophecy}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SystemOracle;