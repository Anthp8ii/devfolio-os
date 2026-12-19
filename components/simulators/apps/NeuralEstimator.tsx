
import React, { useState } from 'react';
import { ToolWindow } from '../../../pages/Toolkit';
import { SparklesIcon, CpuChipIcon, CheckCircleIcon, TrendingUpIcon } from '../../../constants';

interface EstimationResult {
    projectTitle: string;
    complexityScore: number;
    hourlyEstimate: {
        frontend: number;
        backend: number;
        devops: number;
    };
    infrastructureCosts: {
        monthly: string;
        reasoning: string;
    };
    timelineWeeks: number;
    recommendedSprintFocus: string[];
}

const NeuralEstimator: React.FC = () => {
    const [projectDesc, setProjectDesc] = useState('');
    const [result, setResult] = useState<EstimationResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleEstimate = async () => {
        if (!projectDesc.trim()) {
            setError("Please define project scope.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        setTimeout(() => {
            const wordCount = projectDesc.split(/\s+/).length;
            const complexity = Math.min(95, Math.max(35, Math.floor(wordCount * 2.5 + 40)));
            const frontendHours = Math.round(complexity * 1.2);
            const backendHours = Math.round(complexity * 1.5);
            const devopsHours = Math.round(complexity * 0.6);
            const timeline = Math.max(2, Math.round((frontendHours + backendHours + devopsHours) / 35));

            setResult({
                projectTitle: projectDesc.slice(0, 40) + (projectDesc.length > 40 ? '...' : ''),
                complexityScore: complexity,
                hourlyEstimate: {
                    frontend: frontendHours,
                    backend: backendHours,
                    devops: devopsHours
                },
                infrastructureCosts: {
                    monthly: `$${Math.round(complexity * 1.8 + 25)}/mo`,
                    reasoning: 'Serverless Cloud Run containers, PostgreSQL auto-scale pool, and distributed edge cache.'
                },
                timelineWeeks: timeline,
                recommendedSprintFocus: [
                    'Sprint 1: Schema architecture, auth token contracts & API mocks',
                    'Sprint 2: Core microservices implementation & database migrations',
                    'Sprint 3: High-fidelity responsive frontend & state telemetry',
                    'Sprint 4: CI/CD automation, security hardening & load testing'
                ]
            });
            setIsLoading(false);
        }, 400);
    };

    return (
        <ToolWindow title="Neural Resource Estimator" hasPadding={false} content={
            <div className="flex flex-col h-full bg-slate-900">
                <div className="flex-1 overflow-y-auto p-6">
                    {!result && !isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                            <TrendingUpIcon className="w-16 h-16 text-indigo-500 opacity-20" />
                            <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Initialize Project Analysis</h3>
                            <p className="text-sm text-slate-400 max-w-sm">Paste your project requirements below to generate a comprehensive resource breakdown.</p>
                        </div>
                    ) : isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-6">
                            <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 animate-[progress_2s_ease-in-out_infinite]"></div>
                            </div>
                            <p className="text-[10px] font-mono text-indigo-400 uppercase tracking-[0.3em] animate-pulse">Calculating_Silico_Directives</p>
                        </div>
                    ) : result ? (
                        <div className="space-y-8 animate-fade-in">
                            <header className="flex justify-between items-start border-b border-white/5 pb-6">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tight">{result.projectTitle}</h3>
                                    <p className="text-xs text-indigo-400 font-mono mt-1">ESTIMATION_ID: {Math.random().toString(16).slice(2,8).toUpperCase()}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-black text-slate-500 uppercase block">Complexity</span>
                                    <span className="text-3xl font-black text-indigo-500">{result.complexityScore}</span>
                                </div>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase mb-4">Engineering Hours</h4>
                                    <div className="space-y-3">
                                        {Object.entries(result.hourlyEstimate).map(([role, hours]) => (
                                            <div key={role}>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="capitalize text-slate-300">{role}</span>
                                                    <span className="font-bold text-white">{hours}h</span>
                                                </div>
                                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                                    {/* Fix: Cast 'hours' to number for arithmetic operations. */}
                                                    <div className="h-full bg-indigo-500" style={{ width: `${((hours as number) / 200) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase mb-4">Cloud Infrastructure</h4>
                                    <p className="text-2xl font-black text-white mb-2">{result.infrastructureCosts.monthly}</p>
                                    <p className="text-[10px] text-slate-400 leading-relaxed italic">"{result.infrastructureCosts.reasoning}"</p>
                                </div>

                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase mb-4">Sprint Forecast</h4>
                                    <p className="text-2xl font-black text-white mb-2">{result.timelineWeeks} Weeks</p>
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {result.recommendedSprintFocus.map(focus => (
                                            <span key={focus} className="px-2 py-1 bg-indigo-500/10 text-indigo-400 text-[9px] font-bold uppercase rounded-md border border-indigo-500/20">{focus}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="p-4 border-t border-white/5 bg-black/40">
                    <div className="flex gap-4">
                        <textarea
                            value={projectDesc}
                            onChange={e => setProjectDesc(e.target.value)}
                            placeholder="Describe your project goals (e.g. A marketplace for digital art with NFT integration...)"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-200 focus:border-indigo-500 outline-none resize-none h-20 transition-all"
                        />
                        <button
                            onClick={handleEstimate}
                            disabled={isLoading || !projectDesc.trim()}
                            className="px-8 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-black uppercase tracking-widest text-[10px] flex flex-col items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-600/20"
                        >
                            <CpuChipIcon className="w-5 h-5" />
                            Run Analysis
                        </button>
                    </div>
                    {error && <p className="text-red-400 text-[10px] font-mono mt-2 text-center">{error}</p>}
                </div>
            </div>
        } />
    );
};

export default NeuralEstimator;
