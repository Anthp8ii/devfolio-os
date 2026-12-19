import React, { useState, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { kaliFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import VSCodeSimulator from './VSCodeSimulator';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';

const KaliSimulator = () => {
    const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, vscode: false, monitor: false });
    const [focusedApp, setFocusedApp] = useState('terminal');
    const [wallpaper, setWallpaper] = useState(WALLPAPERS.find(w => w.name === 'Kali Linux')?.url || WALLPAPERS[0].url);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });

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
        { label: 'Open Terminal Here', onClick: () => handleOpenApp('terminal') },
        { label: 'Security IDE (VS Code)', onClick: () => handleOpenApp('vscode') },
        { label: 'System Monitor', onClick: () => handleOpenApp('monitor') },
        { label: 'Change Background...', onClick: () => handleOpenApp('settings') },
    ];

    return (
        <div 
            onContextMenu={handleContextMenu}
            className="relative w-full h-full bg-cover bg-center overflow-hidden select-none" 
            style={{ backgroundImage: `url(${wallpaper})` }}
            onClick={closeContextMenu}
        >
            <aside className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20">
                 <div className="flex items-end gap-2 p-1.5 bg-black/50 backdrop-blur-lg rounded-2xl border border-cyan-500/30 shadow-2xl">
                    <button onClick={() => handleOpenApp('terminal')} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center border border-cyan-500/30 shadow-md transition-transform hover:-translate-y-1" title="Terminal">
                        <span className="text-xl font-mono text-cyan-400 font-bold">&gt;_</span>
                    </button>
                    <button onClick={() => handleOpenApp('vscode')} className="w-12 h-12 bg-blue-950/80 hover:bg-blue-900 rounded-xl flex items-center justify-center text-2xl shadow-md transition-transform hover:-translate-y-1 border border-blue-500/30" title="Security Code Editor">💻</button>
                    <button onClick={() => handleOpenApp('monitor')} className="w-12 h-12 bg-emerald-950/80 hover:bg-emerald-900 rounded-xl flex items-center justify-center text-2xl shadow-md transition-transform hover:-translate-y-1 border border-emerald-500/30" title="System Monitor">📊</button>
                    <button onClick={() => handleOpenApp('files')} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-2xl shadow-md transition-transform hover:-translate-y-1 border border-white/10" title="Files">📁</button>
                    <button onClick={() => handleOpenApp('settings')} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center border border-white/10 shadow-md transition-transform hover:-translate-y-1" title="Settings"><SettingsIcon className="w-6 h-6 text-white" /></button>
                </div>
            </aside>

            {/* Windows Container */}
            <div className="absolute inset-0 z-10 pb-20">
                {openApps.terminal && (
                     <DraggableWindow 
                        id="terminal"
                        title="root@kali-recon: ~ (bash)" 
                        onClose={() => handleCloseApp('terminal')}
                        onFocus={() => handleFocusApp('terminal')}
                        isFocused={focusedApp === 'terminal'}
                        initialPosition={{x: 50, y: 50}}
                        headerColor="bg-slate-900 border-b border-cyan-500/40"
                      >
                        <div className="bg-black/90 h-full text-white font-mono">
                            <Terminal
                                user="root"
                                hostname="kali"
                                initialPath={['root']}
                                fileSystem={kaliFileSystem}
                                promptSymbol="#"
                                welcomeMessage="Kali GNU/Linux Rolling 2026. Offensive security sandbox ready. Type `help` or `nmap`."
                            />
                        </div>
                    </DraggableWindow>
                )}
                {openApps.vscode && (
                    <DraggableWindow
                        id="vscode"
                        title="Visual Studio Code - Kali Pen-Testing Suite"
                        onClose={() => handleCloseApp('vscode')}
                        onFocus={() => handleFocusApp('vscode')}
                        isFocused={focusedApp === 'vscode'}
                        initialPosition={{x: 100, y: 60}}
                        initialSize={{width: 780, height: 500}}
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
                        title="Kali Recon &amp; Process Monitor"
                        onClose={() => handleCloseApp('monitor')}
                        onFocus={() => handleFocusApp('monitor')}
                        isFocused={focusedApp === 'monitor'}
                        initialPosition={{x: 150, y: 90}}
                        initialSize={{width: 680, height: 460}}
                        headerColor="bg-slate-900 border-b border-emerald-500/40"
                    >
                        <SystemMonitor osName="Kali Linux (Rolling)" />
                    </DraggableWindow>
                )}
                 {openApps.settings && (
                    <DraggableWindow 
                        id="settings"
                        title="Settings" 
                        onClose={() => handleCloseApp('settings')}
                        onFocus={() => handleFocusApp('settings')}
                        isFocused={focusedApp === 'settings'}
                        initialPosition={{x: 200, y: 150}}
                    >
                        <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
                    </DraggableWindow>
                )}
                {openApps.files && (
                    <DraggableWindow 
                        id="files"
                        title="Files - root" 
                        onClose={() => handleCloseApp('files')}
                        onFocus={() => handleFocusApp('files')}
                        isFocused={focusedApp === 'files'}
                        initialPosition={{x: 250, y: 100}}
                    >
                        <FileExplorerApp />
                    </DraggableWindow>
                )}
            </div>

            <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
        </div>
    );
};

export default KaliSimulator;
