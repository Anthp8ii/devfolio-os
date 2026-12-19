
import React from 'react';
import { GlobeIcon, SparklesIcon } from '../constants';

const NeuralNode: React.FC<{ x: string; y: string; label: string; delay: string }> = ({ x, y, label, delay }) => (
    <div className="absolute group" style={{ left: x, top: y }}>
        <div className="relative">
            <div className={`w-3 h-3 bg-indigo-500 rounded-full animate-ping absolute inset-0 opacity-40`} style={{ animationDelay: delay }}></div>
            <div className="w-3 h-3 bg-indigo-600 dark:bg-indigo-400 rounded-full relative z-10 border-2 border-white dark:border-slate-900 shadow-lg"></div>
            
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-all pointer-events-none transform translate-y-2 group-hover:translate-y-0 z-20">
                <div className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-2xl whitespace-nowrap border border-white/10">
                    <span className="text-indigo-400">Node:</span> {label}
                </div>
            </div>
        </div>
    </div>
);

const GlobalNetwork: React.FC = () => {
    return (
        <section className="py-20 bg-slate-50 dark:bg-slate-950 overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    
                    <div className="lg:w-1/2">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl mb-6 border border-indigo-200 dark:border-indigo-800">
                            <SparklesIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-700 dark:text-indigo-300">Global Neural Grid</span>
                        </div>
                        <h2 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-6">
                            Scalable <span className="text-indigo-600">Architectures</span>, Global Impact.
                        </h2>
                        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mb-10">
                            My cloud environments aren't static. They are living clusters deployed across <span className="text-indigo-500 font-bold">Google Cloud's</span> global infrastructure, ensuring sub-100ms latency for users regardless of coordinate.
                        </p>
                        
                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                                <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-1">08</h4>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest">Active Edge Nodes</p>
                            </div>
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                                <h4 className="text-2xl font-black text-indigo-600 mb-1">99.9%</h4>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest">Uptime Precision</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:w-1/2 relative">
                        {/* The Sentient Map */}
                        <div className="relative aspect-[16/10] w-full bg-slate-200/50 dark:bg-slate-800/20 rounded-[3rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-inner group">
                            {/* SVG World Map Placeholder Pattern */}
                            <div className="absolute inset-0 opacity-10 dark:opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
                            
                            {/* Neural Nodes */}
                            <NeuralNode x="20%" y="30%" label="us-west1 (Oregon)" delay="0s" />
                            <NeuralNode x="25%" y="45%" label="us-central1 (Iowa)" delay="0.5s" />
                            <NeuralNode x="48%" y="32%" label="europe-west1 (Belgium)" delay="1.2s" />
                            <NeuralNode x="75%" y="65%" label="asia-east1 (Taiwan)" delay="0.8s" />
                            <NeuralNode x="82%" y="40%" label="asia-northeast1 (Tokyo)" delay="2s" />
                            
                            {/* Sentient Connectivity Lines */}
                            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 625">
                                <path d="M200 187 Q 350 100 480 200" fill="none" stroke="url(#line-grad)" strokeWidth="1" strokeDasharray="5,5" className="opacity-40 animate-pulse" />
                                <path d="M480 200 Q 600 350 750 406" fill="none" stroke="url(#line-grad)" strokeWidth="1" strokeDasharray="5,5" className="opacity-40 animate-pulse [animation-delay:1s]" />
                                <defs>
                                    <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#4f46e5" />
                                        <stop offset="100%" stopColor="#818cf8" />
                                    </linearGradient>
                                </defs>
                            </svg>

                            <div className="absolute bottom-6 right-8 flex items-center gap-3">
                                <div className="flex flex-col items-end">
                                    <span className="text-[8px] font-mono text-slate-400 uppercase">Signal Strength</span>
                                    <div className="flex gap-0.5 mt-1">
                                        <div className="w-1 h-2 bg-green-500"></div>
                                        <div className="w-1 h-3 bg-green-500"></div>
                                        <div className="w-1 h-4 bg-green-500"></div>
                                        <div className="w-1 h-5 bg-green-500"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default GlobalNetwork;
