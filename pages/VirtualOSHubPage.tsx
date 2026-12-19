import React, { useState, useMemo } from 'react';
import UbuntuSimulator from '../components/simulators/UbuntuSimulator';
import WindowsSimulator from '../components/simulators/WindowsSimulator';
import MacOsSimulator from '../components/simulators/MacOsSimulator';
import KaliSimulator from '../components/simulators/KaliSimulator';
import ArchSimulator from '../components/simulators/ArchSimulator';
import AlpineSimulator from '../components/simulators/AlpineSimulator';
import { 
  UbuntuIcon, 
  WindowsIcon, 
  MacOsIcon, 
  KaliLinuxIcon, 
  CloseIcon, 
  SparklesIcon, 
  CpuChipIcon, 
  ShieldCheckIcon,
  ZapIcon,
  PlayIcon,
  ActivityIcon
} from '../constants';
import { 
  Server, 
  Cpu, 
  HardDrive, 
  Terminal, 
  Settings2, 
  Layers, 
  Search, 
  Sliders, 
  Camera, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  Filter, 
  Sparkles,
  CheckCircle2,
  Share2,
  Box,
  Flame,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { awardGamificationXp } from '../lib/gamification';

interface OSDefinition {
  id: string;
  name: string;
  codename: string;
  kernel: string;
  category: 'cloud' | 'security' | 'enterprise' | 'creative' | 'minimal' | 'container';
  categoryLabel: string;
  icon: React.ReactNode;
  description: string;
  tools: string[];
  specs: {
    cores: string;
    ram: string;
    disk: string;
    vSwitch: string;
  };
  colorTheme: string;
  accentBorder: string;
  badgeColor: string;
}

const OS_CARDS: OSDefinition[] = [
  { 
    id: 'ubuntu', 
    name: 'Ubuntu Linux 24.04 LTS', 
    codename: 'Noble Numbat',
    kernel: 'Linux 6.8.0-generic',
    category: 'cloud',
    categoryLabel: 'Cloud & Systems Engineering',
    icon: <UbuntuIcon className="w-12 h-12 text-orange-500" />, 
    description: 'Enterprise developer workstation with native Bash, systemd diagnostics, containerized Docker toolchains, and VS Code IDE.',
    tools: ['Terminal', 'VS Code IDE', 'Docker Engine', 'System Monitor', 'Python 3.12'],
    specs: { cores: '8 vCPUs', ram: '16 GB LPDDR5', disk: '256 GB NVMe', vSwitch: '10 Gbps VirtIO' },
    colorTheme: 'from-orange-500/15 via-amber-500/10 to-transparent',
    accentBorder: 'hover:border-orange-500/60',
    badgeColor: 'bg-orange-500/15 text-orange-400 border-orange-500/30'
  },
  { 
    id: 'kali', 
    name: 'Kali Linux 2026.1', 
    codename: 'Cyber Recon Rolling',
    kernel: 'Linux 6.6.9-kali1-amd64',
    category: 'security',
    categoryLabel: 'Offensive Security & Pen-Testing',
    icon: <KaliLinuxIcon className="w-12 h-12 text-cyan-400" />, 
    description: 'High-security penetration testing sandbox with preloaded forensic analyzers, network sniffers, and packet decoders.',
    tools: ['Nmap', 'Wireshark', 'Metasploit', 'VS Code IDE', 'System Monitor'],
    specs: { cores: '8 vCPUs', ram: '32 GB ECC', disk: '512 GB Encrypted', vSwitch: '10 Gbps Airgapped' },
    colorTheme: 'from-cyan-500/15 via-blue-500/10 to-transparent',
    accentBorder: 'hover:border-cyan-500/60',
    badgeColor: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
  },
  { 
    id: 'arch', 
    name: 'Arch Linux (Zen Kernel)', 
    codename: 'Hyprland Bleeding-Edge',
    kernel: 'Linux 6.10.4-zen1 (x86_64)',
    category: 'minimal',
    categoryLabel: 'Power-User & Minimalist Distro',
    icon: <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-black text-xl">A</div>, 
    description: 'Ultra-fast rolling release with Hyprland tiling window manager, pacman package manager, Kitty terminal, and Neovim.',
    tools: ['Kitty Terminal', 'VS Code', 'Pacman CLI', 'Htop Monitor', 'Rust Compiler'],
    specs: { cores: '16 vCPUs', ram: '32 GB DDR5', disk: '512 GB Btrfs', vSwitch: '10 Gbps VirtIO' },
    colorTheme: 'from-cyan-400/15 via-teal-500/10 to-transparent',
    accentBorder: 'hover:border-cyan-400/60',
    badgeColor: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30'
  },
  { 
    id: 'windows', 
    name: 'Windows 11 Enterprise', 
    codename: '24H2 Copilot+ Edition',
    kernel: 'NT Kernel 10.0.26100',
    category: 'enterprise',
    categoryLabel: 'Enterprise Productivity & Active Directory',
    icon: <WindowsIcon className="w-12 h-12 text-blue-500" />, 
    description: 'Corporate workstation configured with PowerShell 7, Azure CLI, Edge Dev, File Explorer, and native Task Manager telemetry.',
    tools: ['PowerShell 7', 'VS Code', 'Task Manager', 'File Explorer', 'Registry'],
    specs: { cores: '8 vCPUs', ram: '16 GB RAM', disk: '512 GB SSD', vSwitch: '10 Gbps Azure VNet' },
    colorTheme: 'from-blue-500/15 via-indigo-500/10 to-transparent',
    accentBorder: 'hover:border-blue-500/60',
    badgeColor: 'bg-blue-500/15 text-blue-400 border-blue-500/30'
  },
  { 
    id: 'macos', 
    name: 'macOS Sequoia 15.3', 
    codename: 'Apple Silicon Darwin v24',
    kernel: 'Darwin 24.0.0 (arm64)',
    category: 'creative',
    categoryLabel: 'Creative Design & Apple Silicon UX',
    icon: <MacOsIcon className="w-12 h-12 text-purple-400" />, 
    description: 'Refined UNIX environment with zsh terminal, Activity Monitor, VS Code IDE, Finder, and fluid window management.',
    tools: ['zsh Terminal', 'Finder', 'VS Code', 'Activity Monitor', 'Xcode Tools'],
    specs: { cores: '12 vCPUs', ram: '36 GB Unified', disk: '1 TB APFS', vSwitch: '10 Gbps VirtIO' },
    colorTheme: 'from-purple-500/15 via-pink-500/10 to-transparent',
    accentBorder: 'hover:border-purple-500/60',
    badgeColor: 'bg-purple-500/15 text-purple-400 border-purple-500/30'
  },
  { 
    id: 'alpine', 
    name: 'Alpine Linux v3.20', 
    codename: 'Musl Micro-Container VM',
    kernel: 'Linux 6.6.32-0-virt',
    category: 'container',
    categoryLabel: 'Micro-Kernel Edge Container',
    icon: <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-black text-xl">^</div>, 
    description: 'Ultra-lightweight 5MB musl/busybox container environment optimized for microservices, Redis caching, and edge daemon execution.',
    tools: ['Busybox /bin/sh', 'Apk Manager', 'Docker Compose', 'Micro Monitor', 'Redis'],
    specs: { cores: '2 vCPUs', ram: '512 MB Musl', disk: '20 GB Storage', vSwitch: '10 Gbps EdgeTAP' },
    colorTheme: 'from-emerald-500/15 via-teal-500/10 to-transparent',
    accentBorder: 'hover:border-emerald-500/60',
    badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
  }
];

const OSSimulatorWrapper: React.FC<{ 
  os: string; 
  onExit: () => void;
  onSwitchOS: (newOs: string) => void;
}> = ({ os, onExit, onSwitchOS }) => {
  const [snapshotToast, setSnapshotToast] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleTakeSnapshot = () => {
    setSnapshotToast(true);
    setTimeout(() => setSnapshotToast(false), 3000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  let simulator;
  switch (os) {
    case 'ubuntu': simulator = <UbuntuSimulator />; break;
    case 'windows': simulator = <WindowsSimulator />; break;
    case 'macos': simulator = <MacOsSimulator />; break;
    case 'kali': simulator = <KaliSimulator />; break;
    case 'arch': simulator = <ArchSimulator />; break;
    case 'alpine': simulator = <AlpineSimulator />; break;
    default: return null;
  }

  const currentDef = OS_CARDS.find(c => c.id === os) || OS_CARDS[0];

  return (
    <div className="fixed inset-0 z-[100] animate-fade-in bg-black flex flex-col">
      {/* Enhanced VM Hypervisor Navigation Top Bar */}
      <div className="h-10 bg-slate-950/95 backdrop-blur-xl border-b border-indigo-500/30 flex items-center justify-between px-4 z-[9999] select-none font-mono text-xs">
        
        {/* Left: VM Identity & Live State */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold text-white uppercase tracking-wider">
              {currentDef.name}
            </span>
            <span className="text-[10px] text-slate-400 hidden sm:inline">
              [{currentDef.kernel}]
            </span>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          {/* Quick OS Switcher Dropdown */}
          <div className="hidden md:flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500 uppercase">Switch VM:</span>
            <select
              value={os}
              onChange={(e) => onSwitchOS(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded px-2 py-0.5 text-[10px] text-slate-300 font-bold focus:outline-none focus:border-indigo-500"
            >
              {OS_CARDS.map(item => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Center / Toast */}
        {snapshotToast && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full text-[10px] animate-fade-in">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Virtual Memory Snapshot Saved! Checkpoint created.</span>
          </div>
        )}

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleTakeSnapshot}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] transition-all"
            title="Create VM State Snapshot"
          >
            <Camera className="w-3 h-3 text-cyan-400" />
            <span>Snapshot</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onExit}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md transition-all hover:scale-105 active:scale-95 border border-red-400/40"
            aria-label="Exit Simulation"
          >
            <CloseIcon className="w-3.5 h-3.5" />
            <span>Exit VM</span>
          </button>
        </div>

      </div>

      {/* The Simulator Workspace */}
      <div className="flex-1 relative overflow-hidden">
        {simulator}
      </div>
    </div>
  );
};

const VirtualOSHubPage: React.FC = () => {
  const [activeOS, setActiveOS] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [configuredSpecs, setConfiguredSpecs] = useState<{ [osId: string]: { cores: number; ram: number } }>({});
  const [configuringOsId, setConfiguringOsId] = useState<string | null>(null);

  const handleLaunchOS = (osId: string, osName: string) => {
    setActiveOS(osId);
    awardGamificationXp('guest_dev_user', 'SIMULATOR_BOOT', `Launched Virtual OS: ${osName}`);
  };

  // Filtered OS list
  const filteredOS = useMemo(() => {
    return OS_CARDS.filter(os => {
      const matchesCategory = selectedCategory === 'all' || os.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        os.name.toLowerCase().includes(q) ||
        os.codename.toLowerCase().includes(q) ||
        os.kernel.toLowerCase().includes(q) ||
        os.tools.some(t => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  if (activeOS) {
    return (
      <OSSimulatorWrapper 
        os={activeOS} 
        onExit={() => setActiveOS(null)} 
        onSwitchOS={(newOs) => {
          setActiveOS(newOs);
          awardGamificationXp('guest_dev_user', 'SIMULATOR_BOOT', `Hot-Swapped to VM: ${newOs}`);
        }}
      />
    );
  }

  return (
    <div className="min-h-full py-10 px-4 sm:px-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 relative overflow-hidden transition-colors">
      
      {/* Background Hypervisor Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #6366f1 1px, transparent 0)', backgroundSize: '36px 36px' }}></div>
      </div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        
        {/* Header Title Section */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/30 rounded-full mb-4 text-indigo-600 dark:text-cyan-400 text-xs font-mono font-black uppercase tracking-widest shadow-xs">
            <CpuChipIcon className="w-4 h-4 text-indigo-500 dark:text-cyan-400 animate-pulse" />
            <span>Next-Gen WebAssembly Kernel Hypervisor v3.4</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-tight mb-4">
            Virtual OS <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400">Hub</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            Launch fully interactive client-side operating system instances directly inside your browser. Run native terminal commands, write and compile code in VS Code, inspect processes, and test penetration toolchains with zero server configuration.
          </p>
        </div>

        {/* Live Hypervisor Cluster Telemetry Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
                  HYPERVISOR ACTIVE // JIT CLIENT ENGINE READY
                </span>
              </div>
              <h2 className="text-lg font-black text-white">
                AMD EPYC 9654 Virtual Fabric &bull; 6 Available VM Environments
              </h2>
              <p className="text-xs text-slate-400">
                Sandboxed isolation guarantees zero host footprint. All filesystem mutations persist in memory and local IndexedDB.
              </p>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
              <div className="p-3 rounded-2xl bg-black/40 border border-indigo-500/20">
                <span className="text-[10px] text-slate-400 uppercase block">Compute Pool</span>
                <span className="text-base font-black text-cyan-300">64 vCPUs</span>
                <span className="text-[9px] text-slate-500 block">3.8 GHz Turbo</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-indigo-500/20">
                <span className="text-[10px] text-slate-400 uppercase block">Memory Fabric</span>
                <span className="text-base font-black text-indigo-300">128 GB</span>
                <span className="text-[9px] text-slate-500 block">DDR5 ECC Mesh</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-indigo-500/20">
                <span className="text-[10px] text-slate-400 uppercase block">vSwitch Network</span>
                <span className="text-base font-black text-emerald-400">10 Gbps</span>
                <span className="text-[9px] text-slate-500 block">Zero-Trust TAP</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-indigo-500/20">
                <span className="text-[10px] text-slate-400 uppercase block">Storage Pool</span>
                <span className="text-base font-black text-amber-400">2.4 TB</span>
                <span className="text-[9px] text-slate-500 block">NVMe ZFS Array</span>
              </div>
            </div>

          </div>
        </div>

        {/* Filter Bar & Search Input */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All VMs (6)' },
              { id: 'cloud', label: 'Cloud & DevOps' },
              { id: 'security', label: 'Offensive Security' },
              { id: 'minimal', label: 'Bleeding-Edge Arch' },
              { id: 'enterprise', label: 'Enterprise Windows' },
              { id: 'creative', label: 'macOS Sequoia' },
              { id: 'container', label: 'Micro-Container' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools, kernels, distros..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

        </div>

        {/* OS Cards Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOS.map(os => (
            <div
              key={os.id}
              className={`group relative flex flex-col justify-between bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 ${os.accentBorder} hover:-translate-y-1 overflow-hidden`}
            >
              {/* Subtle Gradient Glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${os.colorTheme} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}></div>

              <div className="relative z-10 space-y-4">
                
                {/* Header: Icon + Kernel & Category Info */}
                <div className="flex items-start justify-between gap-3">
                  <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700/80 group-hover:scale-105 transition-transform">
                    {os.icon}
                  </div>

                  <div className="text-right space-y-1">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold uppercase border block ${os.badgeColor}`}>
                      {os.categoryLabel}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      {os.kernel}
                    </span>
                  </div>
                </div>

                {/* OS Name & Codename */}
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {os.name}
                  </h2>
                  <p className="text-xs font-mono text-indigo-600 dark:text-cyan-400 font-bold uppercase tracking-wider">
                    [{os.codename}]
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed min-h-[48px]">
                  {os.description}
                </p>

                {/* Toolchain Badges */}
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1.5 font-bold">
                    Preloaded Toolchains:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {os.tools.map((tool, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-[10px] font-mono rounded-md border border-slate-200 dark:border-slate-700/60"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Simulated Hardware Specs */}
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/40 text-center">
                  <div>
                    <span className="text-[9px] font-mono text-slate-400 uppercase block">Compute</span>
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                      {configuredSpecs[os.id]?.cores ? `${configuredSpecs[os.id].cores} vCPUs` : os.specs.cores}
                    </span>
                  </div>
                  <div className="border-x border-slate-200/60 dark:border-slate-700/40">
                    <span className="text-[9px] font-mono text-slate-400 uppercase block">Memory</span>
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                      {configuredSpecs[os.id]?.ram ? `${configuredSpecs[os.id].ram} GB` : os.specs.ram}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-slate-400 uppercase block">Storage</span>
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">{os.specs.disk}</span>
                  </div>
                </div>

              </div>

              {/* Bottom Action Buttons */}
              <div className="relative z-10 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-amber-500">
                  <ZapIcon className="w-3.5 h-3.5" />
                  <span>+50 XP</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConfiguringOsId(os.id)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                    title="Customize VM Hardware Specs"
                    aria-label="Configure Specs"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleLaunchOS(os.id, os.name)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase font-mono tracking-wider shadow-md hover:shadow-lg transition-all group-hover:scale-105 active:scale-95"
                  >
                    <PlayIcon className="w-3.5 h-3.5" />
                    <span>Boot VM</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Empty state if search returns nothing */}
        {filteredOS.length === 0 && (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <Server className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Virtual Machines Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No VM matches "{searchQuery}". Try searching for "Docker", "Nmap", "Sequoia", or clear the search query.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-mono font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Hardware Spec Configurator Modal */}
      {configuringOsId && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" onClick={() => setConfiguringOsId(null)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5" onClick={e => e.stopPropagation()}>
            
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase">
                  VM Hardware Configurator
                </h3>
              </div>
              <button onClick={() => setConfiguringOsId(null)} className="text-slate-400 hover:text-white">
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              
              {/* vCPUs */}
              <div className="space-y-1.5">
                <label className="text-slate-600 dark:text-slate-400 font-bold block">
                  vCPU Allocation:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[2, 4, 8, 16].map(cores => (
                    <button
                      key={cores}
                      onClick={() => setConfiguredSpecs(prev => ({
                        ...prev,
                        [configuringOsId]: { ...(prev[configuringOsId] || { ram: 16 }), cores }
                      }))}
                      className={`py-2 rounded-xl text-center font-bold border transition-all ${
                        (configuredSpecs[configuringOsId]?.cores || 8) === cores
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cores} Cores
                    </button>
                  ))}
                </div>
              </div>

              {/* RAM */}
              <div className="space-y-1.5">
                <label className="text-slate-600 dark:text-slate-400 font-bold block">
                  RAM Allocation:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[4, 8, 16, 32].map(ram => (
                    <button
                      key={ram}
                      onClick={() => setConfiguredSpecs(prev => ({
                        ...prev,
                        [configuringOsId]: { ...(prev[configuringOsId] || { cores: 8 }), ram }
                      }))}
                      className={`py-2 rounded-xl text-center font-bold border transition-all ${
                        (configuredSpecs[configuringOsId]?.ram || 16) === ram
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ram} GB
                    </button>
                  ))}
                </div>
              </div>

              {/* Boot Mode */}
              <div className="space-y-1.5">
                <label className="text-slate-600 dark:text-slate-400 font-bold block">
                  Virtual BIOS / Boot Mode:
                </label>
                <select className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-800 dark:text-slate-200">
                  <option>UEFI SecureBoot (Fast JIT Dispatch)</option>
                  <option>SeaBIOS Legacy Fallback</option>
                  <option>Minimal Headless CLI Mode</option>
                </select>
              </div>

            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-emerald-500">Virtual Host: Validated</span>
              <button
                onClick={() => setConfiguringOsId(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold font-mono"
              >
                Apply Hardware Specs
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default VirtualOSHubPage;
