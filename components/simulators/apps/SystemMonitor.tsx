import React, { useState, useEffect } from 'react';
import { Activity, Cpu, HardDrive, Network, RefreshCw, Zap } from 'lucide-react';

interface ProcessItem {
  pid: number;
  name: string;
  user: string;
  cpu: number;
  mem: number;
  status: 'running' | 'sleeping' | 'idle';
}

const INITIAL_PROCESSES: ProcessItem[] = [
  { pid: 1, name: 'systemd / init', user: 'root', cpu: 0.2, mem: 48, status: 'sleeping' },
  { pid: 320, name: 'kthreadd', user: 'root', cpu: 0.0, mem: 0, status: 'idle' },
  { pid: 842, name: 'dockerd', user: 'root', cpu: 1.4, mem: 210, status: 'running' },
  { pid: 1024, name: 'code-server (IDE)', user: 'visitor', cpu: 4.6, mem: 640, status: 'running' },
  { pid: 1410, name: 'hypervisor-guest-agent', user: 'root', cpu: 0.8, mem: 92, status: 'running' },
  { pid: 1820, name: 'zsh / bash session', user: 'visitor', cpu: 0.1, mem: 34, status: 'sleeping' },
  { pid: 2190, name: 'networkd-wireguard', user: 'system', cpu: 0.3, mem: 56, status: 'running' },
  { pid: 2840, name: 'postgres: 16-main', user: 'postgres', cpu: 0.9, mem: 340, status: 'sleeping' }
];

export const SystemMonitor: React.FC<{ osName?: string }> = ({ osName = 'Virtual VM' }) => {
  const [processes, setProcesses] = useState<ProcessItem[]>(INITIAL_PROCESSES);
  const [cpuUsage, setCpuUsage] = useState(14);
  const [memUsage, setMemUsage] = useState(38);
  const [networkRx, setNetworkRx] = useState(4.2);
  const [networkTx, setNetworkTx] = useState(1.8);

  useEffect(() => {
    const interval = setInterval(() => {
      // Dynamic slight oscillations for realism
      setCpuUsage(prev => Math.min(95, Math.max(5, prev + (Math.random() * 8 - 4))));
      setMemUsage(prev => Math.min(85, Math.max(25, prev + (Math.random() * 2 - 1))));
      setNetworkRx(prev => Number((prev + (Math.random() * 1.5 - 0.7)).toFixed(1)));
      setNetworkTx(prev => Number((prev + (Math.random() * 0.8 - 0.4)).toFixed(1)));

      setProcesses(prev => prev.map(p => ({
        ...p,
        cpu: p.status === 'running' ? Number(Math.max(0.1, p.cpu + (Math.random() * 1.2 - 0.6)).toFixed(1)) : p.cpu
      })));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full bg-slate-900 text-slate-200 flex flex-col p-4 font-mono text-xs overflow-y-auto space-y-4 select-none">
      
      {/* Top Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="font-bold text-white uppercase tracking-wider">
            {osName} &bull; Task &amp; Telemetry Manager
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-bold bg-slate-800 px-2 py-0.5 rounded">
          Hypervisor Status: OK
        </span>
      </div>

      {/* Gauges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* CPU */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> CPU Load</span>
            <span className="text-cyan-400 font-bold">{cpuUsage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full transition-all duration-1000"
              style={{ width: `${cpuUsage}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">8 vCPUs @ 3.8GHz</span>
        </div>

        {/* Memory */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-indigo-400" /> Memory</span>
            <span className="text-indigo-400 font-bold">{memUsage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-1000"
              style={{ width: `${memUsage}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">6.1 GB / 16.0 GB</span>
        </div>

        {/* Disk I/O */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5 text-amber-400" /> NVMe Array</span>
            <span className="text-amber-400 font-bold">24%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className="bg-amber-400 h-full" style={{ width: '24%' }} />
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">61.4 GB / 256 GB</span>
        </div>

        {/* Network */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="flex items-center gap-1"><Network className="w-3.5 h-3.5 text-emerald-400" /> vSwitch</span>
            <span className="text-emerald-400 font-bold">{networkRx} MB/s</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className="bg-emerald-400 h-full" style={{ width: '42%' }} />
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Tx: {networkTx} MB/s &bull; Rx: {networkRx} MB/s</span>
        </div>

      </div>

      {/* Process Table */}
      <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 p-3 flex flex-col min-h-[160px]">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-400 font-bold text-[11px]">
          <span>Active Processes ({processes.length})</span>
          <span className="text-[10px] text-slate-500">Auto-refresh: 1.5s</span>
        </div>

        <div className="overflow-x-auto flex-1 mt-2">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-500 border-b border-slate-800/80 text-[10px]">
                <th className="pb-1">PID</th>
                <th className="pb-1">NAME</th>
                <th className="pb-1">USER</th>
                <th className="pb-1">STATUS</th>
                <th className="pb-1 text-right">CPU %</th>
                <th className="pb-1 text-right">RAM (MB)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 text-[11px]">
              {processes.map(p => (
                <tr key={p.pid} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-1 text-slate-400">{p.pid}</td>
                  <td className="py-1 font-bold text-slate-200">{p.name}</td>
                  <td className="py-1 text-slate-400">{p.user}</td>
                  <td className="py-1">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                      p.status === 'running' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-1 text-right font-mono text-cyan-400">{p.cpu}%</td>
                  <td className="py-1 text-right font-mono text-slate-300">{p.mem} MB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default SystemMonitor;
