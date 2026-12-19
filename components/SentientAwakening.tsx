
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CpuChipIcon, BoltIcon, SparklesIcon, ShieldCheckIcon, LockIcon } from '../constants';
import { ClientProject } from '../constants';
import { JincxLogo } from './JincxLogo';

interface SentientAwakeningProps {
    project: ClientProject;
    onComplete: () => void;
    onBack: () => void;
}

const SentientAwakening: React.FC<SentientAwakeningProps> = ({ project, onComplete, onBack }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stage, setStage] = useState(0);
    const [progress, setProgress] = useState(0);
    const [glitchText, setGlitchText] = useState('VAULT_LOCKED');
    const [aiLogs, setAiLogs] = useState<string[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;

        const setup = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
            const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            const alphabet = katakana + latin;
            const fontSize = 16;
            const columns = canvas.width / fontSize;
            const rainDrops: number[] = [];
            for (let x = 0; x < columns; x++) rainDrops[x] = Math.random() * -100;

            const draw = () => {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.font = fontSize + 'px monospace';
                for (let i = 0; i < rainDrops.length; i++) {
                    const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                    ctx.fillStyle = Math.random() > 0.98 ? '#4f46e5' : '#c7d2fe';
                    ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
                    if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) rainDrops[i] = 0;
                    rainDrops[i]++;
                }
            };

            const animate = () => {
                draw();
                animationFrameId = window.requestAnimationFrame(animate);
            };
            animate();
        };

        setup();
        window.addEventListener('resize', setup);

        const initSequence = async () => {
            await new Promise(r => setTimeout(r, 400));
            setStage(1);
            setGlitchText(`RETRIEVING_DOCUMENT: ${project.id.toUpperCase()}`);
            await new Promise(r => setTimeout(r, 600));
            setStage(2);
            fetchVaultLogs();
            
            const timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setGlitchText('ACCESS_GRANTED');
                        setTimeout(onComplete, 800);
                        return 100;
                    }
                    return prev + Math.random() * 8;
                });
            }, 100);
        };
        initSequence();

        return () => {
            window.cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', setup);
        };
    }, [project, onComplete]);

    const fetchVaultLogs = async () => {
        setAiLogs([
            'Establishing secure connection...',
            'Verifying permissions...',
            'Accessing workspace node...',
            `Loading project assets for ${project.id}...`,
            'Finalizing document stream...'
        ]);
        if (import.meta.env.VITE_GEMINI_API_KEY) {
            try {
                const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: `Generate 4 short professional document loading status logs for project: ${project.id}. Format: "Loading [module]..." or "Verifying [asset]...".`,
                });
                const lines = response.text?.split('\n').filter(l => l.trim()) || [];
                setAiLogs(prev => [...prev, ...lines]);
            } catch (e) {}
        }
    };

    return (
        <div className={`fixed inset-0 z-[10000] bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center overflow-hidden animate-fade-in text-slate-900 dark:text-white`}>
            {/* Soft Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-white dark:from-slate-900 dark:to-slate-950 pointer-events-none"></div>
            <div className="relative z-10 w-full max-w-lg px-8 text-center">
                <div className={`mb-8 transition-all duration-1000 transform ${stage >= 1 ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
                    <div className="relative inline-block">
                        <div className="absolute inset-[-30px] rounded-full border border-dashed border-indigo-500/20 dark:border-indigo-500/30 animate-[spin_10s_linear_infinite]"></div>
                        <div className="w-28 h-28 rounded-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-indigo-500/20 flex items-center justify-center shadow-xl backdrop-blur-xl">
                            <JincxLogo size={84} className="drop-shadow-lg" />
                        </div>
                    </div>
                </div>
                <div className={`h-40 mb-10 overflow-hidden relative transition-opacity duration-1000 bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-indigo-500/20 rounded-3xl p-6 shadow-lg ${stage >= 2 ? "opacity-100" : "opacity-0"}`}>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-slate-950/80 pointer-events-none z-10"></div>
                    <div className="space-y-2 text-[11px] text-slate-500 dark:text-slate-400 text-left font-medium">
                        {aiLogs.map((log, i) => (
                            <div key={i} className="flex gap-3">
                                <span className="text-indigo-500 font-semibold opacity-80">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                                <span className="flex-1 truncate">{log}</span>
                            </div>
                        ))}
                        {progress < 100 && (
                            <div className="flex items-center gap-2 pt-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                                <span className="animate-pulse font-bold text-indigo-500">Retrieving secure document... {Math.floor(progress)}%</span>
                            </div>
                        )}
                        {progress >= 100 && (
                            <div className="flex items-center gap-2 pt-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                <span className="font-bold text-emerald-500">Access Granted</span>
                            </div>
                        )}
                    </div>
                </div>
                <div className={`transition-all duration-700 transform ${stage >= 2 ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 font-mono">{glitchText}</h1>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-8 border border-slate-300 dark:border-white/10">
                        <div 
                            className="h-full bg-indigo-500 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                        <button 
                            onClick={onComplete} 
                            className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-all font-mono shadow-md hover:scale-105"
                        >
                            ⚡ Instant Access (Skip)
                        </button>
                        <button 
                            onClick={onBack} 
                            className="py-2.5 px-6 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-white/10 rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-all font-mono shadow-sm"
                        >
                            Cancel Access
                        </button>
                    </div>
                </div>
            </div>
            <div className="fixed bottom-10 left-10 text-[8px] font-mono text-slate-400 uppercase tracking-widest font-bold vertical-text select-none">
                SECURE WORKSPACE v2.0
            </div>
            <style>{`
                .vertical-text { writing-mode: vertical-rl; transform: rotate(180deg); }
                .vertical-text { writing-mode: vertical-rl; transform: rotate(180deg); }
            `}</style>
        </div>
    );
};

export default SentientAwakening;
