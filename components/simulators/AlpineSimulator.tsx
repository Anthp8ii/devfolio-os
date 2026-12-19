import React, { useState, useEffect, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { alpineFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';

export const AlpineSimulator: React.FC = () => {
  const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, monitor: false });
  const [focusedApp, setFocusedApp] = useState('terminal');
  const [time, setTime] = useState(new Date());
  const [wallpaper, setWallpaper] = useState('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1920&q=80');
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
    { label: 'Root Shell (sh)', onClick: () => handleOpenApp('terminal') },
    { label: 'Container Telemetry', onClick: () => handleOpenApp('monitor') },
    { label: 'Browse Micro-Root', onClick: () => handleOpenApp('files') },
  ];

  return (
    <div 
      onContextMenu={handleContextMenu}
      className="relative w-full h-full bg-cover bg-center overflow-hidden select-none font-mono" 
      style={{ backgroundImage: `url(${wallpaper})` }}
      onClick={closeContextMenu}
    >
      {/* Micro-Kernel Status Banner */}
      <header className="absolute top-0 left-0 right-0 h-6 bg-slate-950/90 backdrop-blur-md text-emerald-400 text-xs flex items-center justify-between px-4 z-20 border-b border-emerald-500/30">
        <div className="flex items-center gap-3">
          <span className="font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            ALPINE v3.20 &bull; MUSL MICRO-VM (5MB Image)
          </span>
          <span className="text-[10px] text-slate-400 hidden sm:inline">Memory: 18MB / 128MB</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span>Uptime: 14d 08h</span>
          <span className="text-white font-bold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </header>

      {/* Dock */}
      <aside className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-2 p-1.5 bg-slate-950/80 backdrop-blur-md rounded-2xl border border-emerald-500/30 shadow-2xl">
          <button 
            onClick={() => handleOpenApp('terminal')}
            className="w-12 h-12 bg-slate-900 hover:bg-slate-800 rounded-xl flex items-center justify-center border border-emerald-500/30 text-emerald-400 text-xl font-bold transition-all hover:scale-110 active:scale-95"
            title="Busybox /bin/sh"
          >
            #_
          </button>
          <button 
            onClick={() => handleOpenApp('monitor')}
            className="w-12 h-12 bg-slate-900 hover:bg-slate-800 rounded-xl flex items-center justify-center border border-emerald-500/30 text-2xl transition-all hover:scale-110 active:scale-95"
            title="Micro Monitor"
          >
            📊
          </button>
          <button 
            onClick={() => handleOpenApp('files')}
            className="w-12 h-12 bg-slate-900 hover:bg-slate-800 rounded-xl flex items-center justify-center border border-emerald-500/30 text-2xl transition-all hover:scale-110 active:scale-95"
            title="Micro Filesystem"
          >
            📁
          </button>
          <button 
            onClick={() => handleOpenApp('settings')}
            className="w-12 h-12 bg-slate-900 hover:bg-slate-800 rounded-xl flex items-center justify-center border border-emerald-500/30 text-white transition-all hover:scale-110 active:scale-95"
            title="Display Settings"
          >
            <SettingsIcon className="w-5 h-5 text-slate-300" />
          </button>
        </div>
      </aside>

      {/* Windows Container */}
      <div className="absolute inset-0 pt-6 pb-20 z-10">
        {openApps.terminal && (
          <DraggableWindow 
            id="terminal"
            title="root@alpine320: /root" 
            onClose={() => handleCloseApp('terminal')}
            onFocus={() => handleFocusApp('terminal')}
            isFocused={focusedApp === 'terminal'}
            initialPosition={{ x: 60, y: 40 }}
            headerColor="bg-slate-950 border-b border-emerald-500/40"
          >
            <div className="bg-slate-950/95 h-full text-white">
              <Terminal
                user="root"
                hostname="alpine320"
                initialPath={['root']}
                fileSystem={alpineFileSystem}
                promptSymbol="#"
                welcomeMessage="Alpine Linux v3.20 (musl libc / busybox). 100% micro-kernel virtualization ready. Type `help` or `neofetch`."
              />
            </div>
          </DraggableWindow>
        )}

        {openApps.monitor && (
          <DraggableWindow
            id="monitor"
            title="Alpine Container Resource Monitor"
            onClose={() => handleCloseApp('monitor')}
            onFocus={() => handleFocusApp('monitor')}
            isFocused={focusedApp === 'monitor'}
            initialPosition={{ x: 140, y: 70 }}
            initialSize={{ width: 680, height: 460 }}
            headerColor="bg-slate-950 border-b border-emerald-500/40"
          >
            <SystemMonitor osName="Alpine Linux Micro-VM" />
          </DraggableWindow>
        )}

        {openApps.files && (
          <DraggableWindow 
            id="files"
            title="Root Filesystem Explorer (/)" 
            onClose={() => handleCloseApp('files')}
            onFocus={() => handleFocusApp('files')}
            isFocused={focusedApp === 'files'}
            initialPosition={{ x: 200, y: 100 }}
          >
            <FileExplorerApp />
          </DraggableWindow>
        )}

        {openApps.settings && (
          <DraggableWindow 
            id="settings"
            title="Display Settings" 
            onClose={() => handleCloseApp('settings')}
            onFocus={() => handleFocusApp('settings')}
            isFocused={focusedApp === 'settings'}
            initialPosition={{ x: 240, y: 120 }}
            initialSize={{ width: 500, height: 400 }}
          >
            <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
          </DraggableWindow>
        )}
      </div>

      <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
    </div>
  );
};

export default AlpineSimulator;
