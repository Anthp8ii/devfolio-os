import React, { useState, useEffect } from 'react';
import { CpuChipIcon, BoltIcon, ShieldCheckIcon, SparklesIcon } from '../constants';
import MaintenanceLog from './MaintenanceLog';

const ResourceGauge: React.FC<{ label: string; value: number; status: string; colorClass: string }> = ({ label, value, status, colorClass }) => (
  <div className="flex flex-col gap-2">
    <div className="flex justify-between items-end px-1">
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">{label}</span>
      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border border-current/20 ${colorClass}`}>{status}</span>
    </div>
    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 p-[1px]">
      <div 
        className={`h-full transition-all duration-1000 ease-out rounded-full ${colorClass.replace('text', 'bg')}`}
        style={{ width: `${value}%` }}
      ></div>
    </div>
    <div className="flex justify-between text-[8px] font-mono text-slate-400 px-1">
      <span>LOAD: {value}%</span>
      <span>THREAD: ACTIVE</span>
    </div>
  </div>
);

const EntropyGraph: React.FC = () => {
    const [points, setPoints] = useState<number[]>(Array(10).fill(40));

    useEffect(() => {
        const interval = setInterval(() => {
            setPoints(prev => [...prev.slice(1), Math.random() * 80 + 10]);
        }, 1500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-end gap-1 h-12 w-full px-2 opacity-50">
            {points.map((p, i) => (
                <div 
                    key={i} 
                    className="flex-1 bg-indigo-500/40 rounded-t-sm transition-all duration-1000"
                    style={{ height: `${p}%` }}
                />
            ))}
        </div>
    );
};

const SystemMonitor: React.FC = () => {
  return (
    <section className="py-12 bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-900 relative group/monitor">
      {/* Dynamic Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,24,38,0)_50%,rgba(0,0,0,0.01)_50%)] bg-[length:100%_2px] opacity-20"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Node 01: Core Logic */}
          <div className="p-6 rounded-[2.5rem] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex flex-col justify-between group hover:border-indigo-500/30 transition-all shadow-sm">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-inner">
                    <CpuChipIcon className="w-5 h-5 text-indigo-500 group-hover:rotate-90 transition-transform duration-500" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">Neural Processor</h3>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Cognitive clusters synchronized with <span className="text-indigo-500 font-bold">V8 Engines</span> and <span className="text-blue-500 font-bold">React Fiber</span> reconciliation loops.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                  <span>COGNITIVE_ENTROPY</span>
                  <span className="text-indigo-400">NOMINAL</span>
              </div>
              <EntropyGraph />
            </div>
          </div>

          {/* Node 02: Execution Matrix */}
          <div className="lg:col-span-2 p-6 rounded-[2.5rem] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover/monitor:opacity-[0.05] transition-opacity pointer-events-none">
              <BoltIcon className="w-48 h-48" />
            </div>
            <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                        Sentient Resource Allocation
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500">SYS_UPTIME: 99.998%</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 mb-8">
                  <ResourceGauge label="UI Synthesis" value={98} status="OPTIMIZED" colorClass="text-indigo-500" />
                  <ResourceGauge label="Protocol Hardening" value={94} status="SECURE" colorClass="text-red-500" />
                  <ResourceGauge label="Cloud Scalability" value={91} status="SCALING" colorClass="text-sky-500" />
                  <ResourceGauge label="Logic Integration" value={87} status="EVOLVING" colorClass="text-purple-500" />
                </div>
                <div className="flex-1 min-h-[110px]">
                    <MaintenanceLog />
                </div>
            </div>
          </div>

          {/* Node 03: Security Daemon */}
          <div className="p-6 rounded-[2.5rem] bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent)]"></div>
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                   <ShieldCheckIcon className="w-8 h-8 text-indigo-200" />
                   <div className="flex gap-1">
                      <div className="w-1 h-1 rounded-full bg-white animate-bounce"></div>
                      <div className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:0.4s]"></div>
                   </div>
                </div>
                <h4 className="text-lg font-black uppercase tracking-tighter leading-tight mb-1">Defense Daemon</h4>
                <p className="text-[10px] text-indigo-100 font-bold opacity-80 uppercase tracking-widest">Active Surveillance</p>
                <div className="mt-8 space-y-2">
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-white w-3/4 animate-pulse"></div>
                    </div>
                    <p className="text-[8px] font-mono opacity-60">ENCRYPTION_STRENGTH: AES-256-GCM</p>
                </div>
            </div>
            <button className="mt-6 w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border border-white/10 relative z-10">
                Audit Active Streams
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};

export default SystemMonitor;