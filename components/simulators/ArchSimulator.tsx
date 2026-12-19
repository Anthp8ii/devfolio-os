import React, { useState, useEffect, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { archFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import VSCodeSimulator from './VSCodeSimulator';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';

export const ArchSimulator: React.FC = () => {
  const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, vscode: false, monitor: false });
  const [focusedApp, setFocusedApp] = useState('terminal');
  const [time, setTime] = useState(new Date());
  const [wallpaper, setWallpaper] = useState('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80');
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleOpenApp = (app: string) => {
    setOpenApps(prev => ({ ...prev, [app]: true }));
    setFocusedApp(app);
    closeContextMenu();
  };

  const handleCloseApp = (app: string) => {
    setOpenApps(prev => ({ ...prev, [app]: false }));
  };

  const handleFocusApp = (app: string) => {
    setFocusedApp(app);
  };

  const handleContextMenu = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('.draggable-window-wrapper')) return;
    e.preventDefault();
    setContextMenu({ x: e.pageX, y: e.pageY, show: true });
  };

  const closeContextMenu = () => setContextMenu(prev => ({ ...prev, show: false }));

  const contextMenuItems = [
    { label: 'Open Kitty Terminal', onClick: () => handleOpenApp('terminal') },
    { label: 'Launch NeoVim / VS Code', onClick: () => handleOpenApp('vscode') },
    { label: 'System Monitor (Htop)', onClick: () => handleOpenApp('monitor') },
    { label: 'Change Wallpaper...', onClick: () => handleOpenApp('settings') },
  ];

  return (
    <div 
      onContextMenu={handleContextMenu}
      className="relative w-full h-full bg-cover bg-center overflow-hidden select-none" 
      style={{ backgroundImage: `url(${wallpaper})` }}
      onClick={closeContextMenu}
    >
      {/* Waybar Top Status Header */}
      <header className="absolute top-0 left-0 right-0 h-7 bg-slate-950/85 backdrop-blur-md text-slate-300 font-mono text-[11px] flex items-center justify-between px-3 z-20 border-b border-cyan-500/30">
        <div className="flex items-center gap-3">
          <span className="text-cyan-400 font-black flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            ARCH // HYPRLAND (Zen 6.10)
          </span>
          <div className="hidden sm:flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/10 text-[10px]">
            <span className="text-cyan-300 font-bold">[1:dev]</span>
            <span className="text-slate-500">[2:sec]</span>
            <span className="text-slate-500">[3:ops]</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-emerald-400 font-bold">CPU: 12% &bull; RAM: 3.4G</span>
          <span className="text-slate-200 font-bold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          <div className="flex items-center gap-2">
            <span title="WireGuard VPN">🛡️</span>
            <span title="Sound Volume">🔊 85%</span>
            <span title="Battery">⚡ 100%</span>
          </div>
        </div>
      </header>

      {/* Floating Bottom Dock */}
      <aside className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-2 p-2 bg-slate-950/80 backdrop-blur-xl rounded-2xl border border-cyan-500/40 shadow-2xl">
          <button 
            onClick={() => handleOpenApp('terminal')} 
            className="w-12 h-12 bg-slate-900 hover:bg-slate-800 rounded-xl flex items-center justify-center border border-cyan-500/30 text-cyan-400 text-lg font-mono font-bold transition-all hover:scale-110 active:scale-95 shadow-md"
            title="Kitty Terminal (zsh)"
          >
            &gt;_
          </button>
          <button 
            onClick={() => handleOpenApp('vscode')} 
            className="w-12 h-12 bg-blue-950/60 hover:bg-blue-900/60 rounded-xl flex items-center justify-center border border-blue-500/30 text-2xl transition-all hover:scale-110 active:scale-95 shadow-md"
            title="VS Code IDE"
          >
            💻
          </button>
          <button 
            onClick={() => handleOpenApp('files')} 
            className="w-12 h-12 bg-amber-950/60 hover:bg-amber-900/60 rounded-xl flex items-center justify-center border border-amber-500/30 text-2xl transition-all hover:scale-110 active:scale-95 shadow-md"
            title="File Explorer (Thunar)"
          >
            📁
          </button>
          <button 
            onClick={() => handleOpenApp('monitor')} 
            className="w-12 h-12 bg-emerald-950/60 hover:bg-emerald-900/60 rounded-xl flex items-center justify-center border border-emerald-500/30 text-2xl transition-all hover:scale-110 active:scale-95 shadow-md"
            title="System Monitor / Htop"
          >
            📊
          </button>
          <button 
            onClick={() => handleOpenApp('settings')} 
            className="w-12 h-12 bg-slate-800/60 hover:bg-slate-700/60 rounded-xl flex items-center justify-center border border-white/10 text-white transition-all hover:scale-110 active:scale-95 shadow-md"
            title="System Settings"
          >
            <SettingsIcon className="w-6 h-6 text-slate-300" />
          </button>
        </div>
      </aside>

      {/* Windows Container */}
      <div className="absolute inset-0 pt-7 pb-20 z-10">
        {openApps.terminal && (
          <DraggableWindow 
            id="terminal"
            title="zen@arch-hypr: ~ (zsh)" 
            onClose={() => handleCloseApp('terminal')}
            onFocus={() => handleFocusApp('terminal')}
            isFocused={focusedApp === 'terminal'}
            initialPosition={{ x: 60, y: 40 }}
            headerColor="bg-slate-950 border-b border-cyan-500/40"
          >
            <div className="bg-slate-950/95 h-full text-white font-mono">
              <Terminal
                user="zen"
                hostname="zen"
                initialPath={['home', 'zen']}
                fileSystem={archFileSystem}
                promptSymbol="$"
                welcomeMessage="Arch Linux (Linux 6.10.4-zen1). Bleeding-edge Zen kernel active. Type `help` or `neofetch`."
              />
            </div>
          </DraggableWindow>
        )}

        {openApps.vscode && (
          <DraggableWindow
            id="vscode"
            title="Visual Studio Code - Arch Linux Workspace"
            onClose={() => handleCloseApp('vscode')}
            onFocus={() => handleFocusApp('vscode')}
            isFocused={focusedApp === 'vscode'}
            initialPosition={{ x: 120, y: 60 }}
            initialSize={{ width: 780, height: 500 }}
            headerColor="bg-slate-900 border-b border-blue-500/40"
          >
            <div className="h-full bg-[#1e1e1e]">
              <VSCodeSimulator />
            </div>
          </DraggableWindow>
        )}

        {openApps.monitor && (
          <DraggableWindow
            id="monitor"
            title="Arch System Monitor &amp; Kernel Diagnostics"
            onClose={() => handleCloseApp('monitor')}
            onFocus={() => handleFocusApp('monitor')}
            isFocused={focusedApp === 'monitor'}
            initialPosition={{ x: 180, y: 90 }}
            initialSize={{ width: 680, height: 460 }}
            headerColor="bg-slate-950 border-b border-emerald-500/40"
          >
            <SystemMonitor osName="Arch Linux (Zen Kernel)" />
          </DraggableWindow>
        )}

        {openApps.files && (
          <DraggableWindow 
            id="files"
            title="File Manager - Thunar" 
            onClose={() => handleCloseApp('files')}
            onFocus={() => handleFocusApp('files')}
            isFocused={focusedApp === 'files'}
            initialPosition={{ x: 220, y: 110 }}
          >
            <FileExplorerApp />
          </DraggableWindow>
        )}

        {openApps.settings && (
          <DraggableWindow 
            id="settings"
            title="Arch Settings &amp; Display Manager" 
            onClose={() => handleCloseApp('settings')}
            onFocus={() => handleFocusApp('settings')}
            isFocused={focusedApp === 'settings'}
            initialPosition={{ x: 260, y: 130 }}
            initialSize={{ width: 520, height: 420 }}
          >
            <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
          </DraggableWindow>
        )}
      </div>

      <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
    </div>
  );
};

export default ArchSimulator;
