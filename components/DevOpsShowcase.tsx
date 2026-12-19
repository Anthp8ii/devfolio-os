
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { PIPELINE_STAGES, CloudIcon, GlobeIcon, CheckCircleIcon, SparklesIcon, TerminalIcon, CpuChipIcon, BoltIcon } from '../constants';

type StageStatus = 'pending' | 'in-progress' | 'success' | 'failed';

const StatusIndicator: React.FC<{ status: StageStatus }> = ({ status }) => {
    switch(status) {
        case 'in-progress':
            return <div className="w-4 h-4 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_#3b82f6]" title="Synchronizing"></div>;
        case 'success':
            return <div className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" title="Validated"></div>;
        case 'failed':
            return <div className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" title="Conflict"></div>;
        case 'pending':
        default:
            return <div className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-800" title="Standby"></div>
    }
}

const StageNode: React.FC<{ stage: typeof PIPELINE_STAGES[0], status: StageStatus; index: number }> = ({ stage, status, index }) => (
  <div className="flex flex-col items-center text-center p-6 group/node relative">
    {/* Background Glow */}
    <div className={`absolute inset-0 bg-indigo-500/5 rounded-[3rem] blur-xl opacity-0 group-hover/node:opacity-100 transition-opacity ${status === 'in-progress' ? 'opacity-100 animate-pulse' : ''}`}></div>
    
    <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-slate-100 dark:border-slate-800 shadow-xl transition-all group-hover/node:border-indigo-500/40">
      <div className="absolute top-3 right-3"><StatusIndicator status={status} /></div>
      <div className="absolute top-3 left-3 text-[7px] font-mono text-slate-400">#0x0{index + 1}</div>
      <div className="relative z-10">{React.cloneElement(stage.icon as React.ReactElement, { className: 'w-10 h-10 sm:w-12 sm:h-12 text-slate-700 dark:text-slate-300' })}</div>
    </div>
    
    <h3 className="text-xs font-black text-slate-900 dark:text-slate-100 mt-5 mb-2 uppercase tracking-[0.2em]">{stage.title}</h3>
    
    <div className="flex flex-wrap justify-center gap-1.5">
      {stage.tools.map(tool => (
        <span key={tool.name} className="px-2 py-0.5 rounded bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 text-[8px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-tighter">
            {tool.name}
        </span>
      ))}
    </div>
  </div>
);

const PlasmaTube: React.FC<{ status: 'active' | 'inactive' }> = ({ status }) => (
  <div className="relative h-20 w-px lg:h-px lg:w-24 bg-slate-200 dark:bg-slate-800 flex-shrink-0">
    {status === 'active' && (
        <div className="absolute inset-0 bg-indigo-500 animate-[plasma_1.5s_linear_infinite] shadow-[0_0_10px_#6366f1]"></div>
    )}
    <style>{`
        @keyframes plasma {
            0% { transform: scaleX(0); opacity: 0; transform-origin: left; }
            50% { transform: scaleX(1); opacity: 1; }
            100% { transform: scaleX(0); opacity: 0; transform-origin: right; }
        }
    `}</style>
  </div>
);

interface DevOpsShowcaseProps {
  embedded?: boolean;
}

const DevOpsShowcase: React.FC<DevOpsShowcaseProps> = ({ embedded = false }) => {
    const [simStatus, setSimStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
    const [logs, setLogs] = useState<string[]>([]);
    const [stageStatuses, setStageStatuses] = useState<{[key: string]: StageStatus}>(
        PIPELINE_STAGES.reduce((acc, stage) => ({ ...acc, [stage.title]: 'pending' }), {})
    );
    const logContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);
    
    const addLog = (line: string) => {
        setLogs(prev => [...prev, `[LOG_${new Date().getTime().toString().slice(-4)}] ${line}`]);
    }

    const startSimulation = async () => {
        setSimStatus('running');
        setLogs(['INITIALIZING_DEPLOYMENT_SEQUENCE...']);
        setStageStatuses(PIPELINE_STAGES.reduce((acc, stage) => ({ ...acc, [stage.title]: 'pending' }), {}));
        
        if (!process.env.API_KEY) {
            addLog('SIGNAL_FAILURE: API_KEY_NOT_FOUND');
            setSimStatus('failed');
            return;
        }

        const runStage = async (stage: typeof PIPELINE_STAGES[0]) => {
            setStageStatuses(prev => ({ ...prev, [stage.title]: 'in-progress' }));
            addLog(`STAGE::${stage.title.toUpperCase()} -> HANDSHAKE_INIT`);
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const logPrompts: {[key:string]: string} = {
                'Develop & Commit': 'Generate a 1-line git commit hash log.',
                'Build & Test': 'Generate a 1-line npm test success readout.',
                'Containerize': 'Generate a 1-line Docker image layer push log.',
                'Deploy': 'Generate a 1-line Google Cloud Run traffic migration log.',
                'Monitor & Scale': 'Generate a 1-line health check heartbeat readout.'
            }

            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: logPrompts[stage.title] || `Generate a single technical log line for ${stage.title}.`,
                });
                addLog(response.text.toUpperCase());
                await new Promise(resolve => setTimeout(resolve, 1200)); 
                setStageStatuses(prev => ({ ...prev, [stage.title]: 'success' }));
                return true;
            } catch (error) {
                setStageStatuses(prev => ({ ...prev, [stage.title]: 'failed' }));
                return false;
            }
        };

        for (const stage of PIPELINE_STAGES) {
            const success = await runStage(stage);
            if (!success) {
                setSimStatus('failed');
                addLog('SEQUENCE_TERMINATED: CRITICAL_CONFLICT');
                return;
            }
        }
        
        setSimStatus('success');
        addLog('PROTOCOL_LAUNCH_COMPLETE. NODE_STABLE.');
    };

  if (embedded) {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider">
              <BoltIcon className="w-4 h-4" /> DevOps &amp; Deployment Pipeline
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
              CI/CD Simulation
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
            Interactive visualization of Anthony's production delivery workflow: continuous integration, automated testing, Docker containerization, GCP Cloud Run auto-scaling, and telemetry monitoring.
          </p>

          {/* Pipeline Stage Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {PIPELINE_STAGES.map((stage, idx) => (
              <div 
                key={stage.title}
                className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex flex-col items-center text-center relative group shadow-sm"
              >
                <div className="absolute top-2 right-2">
                  <StatusIndicator status={stageStatuses[stage.title]} />
                </div>
                <span className="text-[8px] font-mono text-slate-400 self-start mb-1">0{idx + 1}</span>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                  {React.cloneElement(stage.icon as React.ReactElement, { className: 'w-5 h-5' })}
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight mb-1">
                  {stage.title}
                </h4>
                <div className="flex flex-wrap justify-center gap-1 mt-1">
                  {stage.tools.map(tool => (
                    <span key={tool.name} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[8px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                      {tool.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Trigger Action & Terminal Feed */}
          <div className="mt-6 flex flex-col items-center">
            <button 
              onClick={startSimulation} 
              disabled={simStatus === 'running'}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 shadow-md flex items-center gap-2"
            >
              {simStatus === 'running' ? <CpuChipIcon className="w-4 h-4 animate-spin-slow" /> : <SparklesIcon className="w-4 h-4" />}
              {simStatus === 'running' ? 'Simulating Pipeline Flow...' : 'Launch Deployment Simulation'}
            </button>

            {simStatus !== 'idle' && (
              <div className="mt-4 w-full animate-fade-in">
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 shadow-inner">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800 text-[10px] font-mono text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      PIPELINE_CONSOLE_OUTPUT
                    </span>
                    <span>STATUS: {simStatus.toUpperCase()}</span>
                  </div>
                  <div ref={logContainerRef} className="h-36 overflow-y-auto custom-scrollbar font-mono text-[10px] space-y-1 text-slate-300">
                    {logs.map((log, i) => (
                      <p key={i} className={i === logs.length - 1 ? 'text-indigo-400 font-bold' : 'text-slate-400'}>
                        <span className="opacity-40 mr-1.5">&gt;</span>{log}
                      </p>
                    ))}
                    {simStatus === 'running' && (
                      <div className="inline-block w-2 h-3 bg-indigo-400 animate-pulse ml-1" />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section id="devops" className="py-32 bg-white dark:bg-slate-950 overflow-hidden border-b border-slate-100 dark:border-slate-800">
      <div className="container mx-auto px-6 relative">
        <div className="max-w-3xl mx-auto text-center mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                <BoltIcon className="w-3 h-3 text-indigo-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">CI/CD & Automation</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-6 uppercase">
              DevOps & <span className="text-indigo-600">Deployment</span> Pipeline
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto italic">
              An interactive simulation of modern continuous integration, automated testing, container build, and cloud delivery pipelines.
            </p>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-0">
             {PIPELINE_STAGES.map((stage, idx) => (
                <React.Fragment key={stage.title}>
                    <StageNode stage={stage} status={stageStatuses[stage.title]} index={idx} />
                    {idx < PIPELINE_STAGES.length - 1 && (
                        <PlasmaTube status={stageStatuses[stage.title] === 'success' ? 'active' : 'inactive'} />
                    )}
                </React.Fragment>
             ))}
        </div>

        <div className="mt-20 flex flex-col items-center">
             <button 
              onClick={startSimulation} 
              disabled={simStatus === 'running'}
              className="group relative px-12 py-5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.3em] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 overflow-hidden shadow-2xl"
            >
              <div className="absolute inset-0 bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity mix-blend-overlay"></div>
              <span className="relative z-10 flex items-center gap-3">
                  {simStatus === 'running' ? <CpuChipIcon className="w-4 h-4 animate-spin-slow" /> : <SparklesIcon className="w-4 h-4" />}
                  {simStatus === 'running' ? 'Initiating Pipeline...' : 'Deploy Protocol'}
              </span>
            </button>

            {simStatus !== 'idle' && (
                <div className="mt-12 w-full max-w-3xl animate-fade-in">
                    <div className="bg-black/90 rounded-[2rem] border border-white/5 p-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-4 right-6 flex items-center gap-1.5">
                            <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-[7px] font-mono text-slate-500 uppercase">Live_Feed_Active</span>
                        </div>
                        <div ref={logContainerRef} className="h-48 overflow-y-auto custom-scrollbar font-mono text-[10px] space-y-1 pr-4">
                            {logs.map((log, i) => (
                                <p key={i} className={`${i === logs.length - 1 ? 'text-indigo-400 font-bold' : 'text-slate-500'}`}>
                                   <span className="opacity-30 mr-2">&gt;</span>{log}
                                </p>
                            ))}
                            {simStatus === 'running' && (
                                <div className="inline-block w-2 h-4 bg-indigo-500 animate-pulse ml-2"></div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </section>
  );
};

export default DevOpsShowcase;
