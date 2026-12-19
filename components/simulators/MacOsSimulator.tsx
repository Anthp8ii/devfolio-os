import React, { useState, useEffect, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { macOsFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import VSCodeSimulator from './VSCodeSimulator';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';

const MacOsSimulator = () => {
    const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, vscode: false, monitor: false });
    const [focusedApp, setFocusedApp] = useState('terminal');
    const [time, setTime] = useState(new Date());
    const [wallpaper, setWallpaper] = useState(WALLPAPERS[2].url); 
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
        { label: 'New Terminal Window', onClick: () => handleOpenApp('terminal') },
        { label: 'Activity Monitor', onClick: () => handleOpenApp('monitor') },
        { label: 'VS Code for Mac', onClick: () => handleOpenApp('vscode') },
        { label: 'Change Desktop Wallpaper...', onClick: () => handleOpenApp('settings') },
    ];

    return (
        <div
            onContextMenu={handleContextMenu}
            className="relative w-full h-full bg-cover bg-center overflow-hidden select-none transition-all duration-500 font-sans" 
            style={{ backgroundImage: `url(${wallpaper})` }}
            onClick={closeContextMenu}
        >
            {/* macOS Menu Bar */}
            <header className="absolute top-0 left-0 right-0 h-6 bg-slate-900/60 dark:bg-black/60 backdrop-blur-xl text-white text-xs flex items-center justify-between px-4 z-20 border-b border-white/10">
                <div className="flex items-center gap-4">
                    <div className="text-base font-bold select-none cursor-pointer"></div>
                    <div className="font-bold tracking-tight">
                        {focusedApp === 'terminal' ? 'Terminal' : focusedApp === 'vscode' ? 'Code' : focusedApp === 'monitor' ? 'Activity Monitor' : focusedApp === 'files' ? 'Finder' : 'System Settings'}
                    </div>
                    <div className="hidden sm:flex items-center gap-3 text-slate-300 text-[11px]">
                        <span className="hover:text-white cursor-pointer">File</span>
                        <span className="hover:text-white cursor-pointer">Edit</span>
                        <span className="hover:text-white cursor-pointer">View</span>
                        <span className="hover:text-white cursor-pointer">Window</span>
                        <span className="hover:text-white cursor-pointer">Help</span>
                    </div>
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-200">
                    <span title="Wi-Fi Connected">📶</span>
                    <span title="Battery 100%">🔋 100%</span>
                    <span className="hidden sm:inline text-slate-300 font-medium">
                        {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                    <span className="font-semibold">
                        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </header>

            {/* Windows Container */}
            <div className="absolute inset-0 pt-6 pb-20 z-10">
                {openApps.terminal && (
                     <DraggableWindow 
                        id="terminal"
                        title="visitor@MacBook-Pro: ~ (zsh)" 
                        onClose={() => handleCloseApp('terminal')}
                        onFocus={() => handleFocusApp('terminal')}
                        isFocused={focusedApp === 'terminal'}
                        initialPosition={{x: 60, y: 40}}
                        headerColor="bg-slate-900 border-b border-purple-500/40"
                      >
                        <div className="bg-[#1e1e1e] h-full text-white font-mono">
                            <Terminal
                                user="visitor"
                                hostname="MacBook-Pro"
                                initialPath={['Users', 'visitor']}
                                fileSystem={macOsFileSystem}
                                promptSymbol="$"
                                welcomeMessage={`Last login: ${new Date().toDateString()} on ttys001\nmacOS Sequoia 15.3 (Darwin 24.0.0 arm64). Type \`help\` or \`neofetch\`.`}
                            />
                        </div>
                    </DraggableWindow>
                )}

                {openApps.vscode && (
                    <DraggableWindow
                        id="vscode"
                        title="Visual Studio Code - macOS Darwin Workspace"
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
                        title="Activity Monitor - Apple Silicon Unified Memory"
                        onClose={() => handleCloseApp('monitor')}
                        onFocus={() => handleFocusApp('monitor')}
                        isFocused={focusedApp === 'monitor'}
                        initialPosition={{x: 140, y: 80}}
                        initialSize={{width: 680, height: 460}}
                        headerColor="bg-slate-900 border-b border-purple-500/40"
                    >
                        <SystemMonitor osName="macOS Sequoia 15.3 (M3 Max)" />
                    </DraggableWindow>
                )}

                {openApps.settings && (
                    <DraggableWindow 
                        id="settings"
                        title="System Settings" 
                        onClose={() => handleCloseApp('settings')}
                        onFocus={() => handleFocusApp('settings')}
                        isFocused={focusedApp === 'settings'}
                        initialPosition={{x: 200, y: 140}} 
                        initialSize={{width: 500, height: 400}}
                    >
                        <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
                    </DraggableWindow>
                )}

                {openApps.files && (
                    <DraggableWindow 
                        id="files"
                        title="Finder - Macintosh HD" 
                        onClose={() => handleCloseApp('files')}
                        onFocus={() => handleFocusApp('files')}
                        isFocused={focusedApp === 'files'}
                        initialPosition={{x: 240, y: 100}}
                    >
                         <FileExplorerApp />
                    </DraggableWindow>
                )}
            </div>
            
            {/* macOS Floating Dock */}
            <footer className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20">
                <div className="flex items-end gap-2 p-2 bg-white/20 dark:bg-black/30 backdrop-blur-2xl rounded-2xl border border-white/20 shadow-2xl">
                    <button onClick={() => handleOpenApp('files')} className="w-12 h-12 bg-gradient-to-b from-blue-500 to-blue-400 rounded-xl flex items-center justify-center text-3xl shadow-md transition-all hover:scale-110 active:scale-95" title="Finder">😀</button>
                    <button onClick={() => handleOpenApp('terminal')} className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center border border-white/10 shadow-md transition-all hover:scale-110 active:scale-95" title="Terminal">
                        <span className="text-xl font-mono text-cyan-400 font-bold">&gt;_</span>
                    </button>
                    <button onClick={() => handleOpenApp('vscode')} className="w-12 h-12 bg-blue-950 rounded-xl flex items-center justify-center border border-blue-400/30 text-2xl shadow-md transition-all hover:scale-110 active:scale-95" title="VS Code">💻</button>
                    <button onClick={() => handleOpenApp('monitor')} className="w-12 h-12 bg-emerald-950 rounded-xl flex items-center justify-center border border-emerald-400/30 text-2xl shadow-md transition-all hover:scale-110 active:scale-95" title="Activity Monitor">📊</button>
                    <button onClick={() => handleOpenApp('settings')} className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center border border-white/10 shadow-md transition-all hover:scale-110 active:scale-95" title="System Settings"><SettingsIcon className="w-6 h-6 text-white" /></button>
                </div>
            </footer>

            <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
        </div>
    );
};

export default MacOsSimulator;
