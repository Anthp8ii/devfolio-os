import React, { useState, useEffect, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { windowsFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import VSCodeSimulator from './VSCodeSimulator';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';

// Start Menu Component
const StartMenu: React.FC<{ onClose: () => void, onOpenApp: (app: string) => void }> = ({ onClose, onOpenApp }) => {
    return (
        <>
            <div className="absolute inset-0 z-40" onClick={onClose}></div>
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-full max-w-lg h-[460px] bg-slate-900/90 backdrop-blur-2xl rounded-2xl z-50 p-6 flex flex-col border border-white/10 shadow-2xl animate-slide-up-fast text-white">
                <input 
                    type="text" 
                    placeholder="Type here to search apps, files, settings..." 
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />

                <div className="mt-6 flex-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-4">
                        Pinned Applications
                    </span>
                    <div className="grid grid-cols-4 gap-4">
                        <button onClick={() => onOpenApp('terminal')} className="flex flex-col items-center p-3 hover:bg-white/10 rounded-xl transition-all group">
                            <span className="text-3xl group-hover:scale-110 transition-transform">💻</span>
                            <span className="text-xs mt-1.5 font-medium">PowerShell</span>
                        </button>
                        <button onClick={() => onOpenApp('vscode')} className="flex flex-col items-center p-3 hover:bg-white/10 rounded-xl transition-all group">
                            <span className="text-3xl group-hover:scale-110 transition-transform">📝</span>
                            <span className="text-xs mt-1.5 font-medium">VS Code</span>
                        </button>
                        <button onClick={() => onOpenApp('monitor')} className="flex flex-col items-center p-3 hover:bg-white/10 rounded-xl transition-all group">
                            <span className="text-3xl group-hover:scale-110 transition-transform">📊</span>
                            <span className="text-xs mt-1.5 font-medium">Task Manager</span>
                        </button>
                        <button onClick={() => onOpenApp('files')} className="flex flex-col items-center p-3 hover:bg-white/10 rounded-xl transition-all group">
                            <span className="text-3xl group-hover:scale-110 transition-transform">📁</span>
                            <span className="text-xs mt-1.5 font-medium">File Explorer</span>
                        </button>
                        <button onClick={() => onOpenApp('settings')} className="flex flex-col items-center p-3 hover:bg-white/10 rounded-xl transition-all group">
                            <SettingsIcon className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform"/>
                            <span className="text-xs mt-1.5 font-medium">Settings</span>
                        </button>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">V</div>
                        <span className="font-semibold text-slate-200">Visitor Enterprise</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">VM ACTIVE</span>
                </div>

                 <style>{`
                    @keyframes slide-up-fast {
                        from { transform: translate(-50%, 20px); opacity: 0; }
                        to { transform: translate(-50%, 0); opacity: 1; }
                    }
                    .animate-slide-up-fast { animation: slide-up-fast 0.2s ease-out forwards; }
                `}</style>
            </div>
        </>
    );
};

const TaskbarIcon: React.FC<{ icon: string, name: string, onClick: () => void, isActive?: boolean }> = ({ icon, name, onClick, isActive }) => (
    <button 
        onClick={onClick} 
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            isActive ? 'bg-white/20 shadow-inner' : 'hover:bg-white/10'
        }`} 
        title={name}
    >
        <span className="text-xl">{icon}</span>
    </button>
);

const WindowsSimulator = () => {
    const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, vscode: false, monitor: false });
    const [focusedApp, setFocusedApp] = useState('terminal');
    const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
    const [time, setTime] = useState(new Date());
    const [wallpaper, setWallpaper] = useState(WALLPAPERS[1].url);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleOpenApp = (app: string) => {
        setOpenApps(prev => ({ ...prev, [app]: true }));
        setFocusedApp(app);
        setIsStartMenuOpen(false);
        setContextMenu({ x: 0, y: 0, show: false });
    };

    const handleCloseApp = (app: string) => {
        setOpenApps(prev => ({ ...prev, [app]: false }));
    };

    const handleFocusApp = (app: string) => {
        setFocusedApp(app);
    };
    
    const handleContextMenu = (e: MouseEvent) => {
        e.preventDefault();
        setContextMenu({ x: e.pageX, y: e.pageY, show: true });
    };
    
    const closeContextMenu = () => setContextMenu(prev => ({ ...prev, show: false }));

    const contextMenuItems = [
        { label: 'Open Terminal', onClick: () => handleOpenApp('terminal') },
        { label: 'Open Task Manager', onClick: () => handleOpenApp('monitor') },
        { label: 'Open VS Code', onClick: () => handleOpenApp('vscode') },
        { label: 'Change Background', onClick: () => handleOpenApp('settings') },
    ];

    return (
        <div 
            onContextMenu={handleContextMenu}
            className="relative w-full h-full bg-cover bg-center overflow-hidden select-none transition-all duration-500" 
            style={{ backgroundImage: `url(${wallpaper})` }}
        >
             {/* Windows Container */}
             <div className="absolute inset-0 pb-12 z-10" onClick={() => {
                 setIsStartMenuOpen(false);
                 closeContextMenu();
             }}>
                {openApps.terminal && (
                     <DraggableWindow 
                        id="terminal"
                        title="Windows Terminal (PowerShell 7.4)" 
                        onClose={() => handleCloseApp('terminal')} 
                        onFocus={() => handleFocusApp('terminal')}
                        isFocused={focusedApp === 'terminal'}
                        initialPosition={{ x: 100, y: 50 }}
                        headerColor="bg-[#012456]"
                        >
                         <div className="bg-[#012456] h-full text-white font-mono">
                            <Terminal
                                user="Visitor"
                                hostname="win-enterprise"
                                initialPath={['C:', 'Users', 'Visitor']}
                                fileSystem={windowsFileSystem}
                                promptSymbol=">"
                                welcomeMessage={"Windows PowerShell 7.4.2 Enterprise\nCopyright (C) Microsoft Corporation. All rights reserved.\nType `help` or `neofetch` to inspect system."}
                            />
                        </div>
                    </DraggableWindow>
                )}
                {openApps.vscode && (
                    <DraggableWindow
                        id="vscode"
                        title="Visual Studio Code - Windows Workspace"
                        onClose={() => handleCloseApp('vscode')}
                        onFocus={() => handleFocusApp('vscode')}
                        isFocused={focusedApp === 'vscode'}
                        initialPosition={{ x: 140, y: 70 }}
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
                        title="Task Manager - Windows 11 Enterprise"
                        onClose={() => handleCloseApp('monitor')}
                        onFocus={() => handleFocusApp('monitor')}
                        isFocused={focusedApp === 'monitor'}
                        initialPosition={{ x: 180, y: 100 }}
                        initialSize={{ width: 680, height: 460 }}
                        headerColor="bg-slate-900 border-b border-blue-500/40"
                    >
                        <SystemMonitor osName="Windows 11 Pro Enterprise" />
                    </DraggableWindow>
                )}
                {openApps.settings && (
                    <DraggableWindow 
                        id="settings"
                        title="Settings" 
                        onClose={() => handleCloseApp('settings')}
                        onFocus={() => handleFocusApp('settings')}
                        isFocused={focusedApp === 'settings'}
                        initialPosition={{ x: 220, y: 140 }} 
                        initialSize={{ width: 500, height: 400 }}
                    >
                        <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
                    </DraggableWindow>
                )}
                {openApps.files && (
                    <DraggableWindow 
                        id="files"
                        title="File Explorer (C:)" 
                        onClose={() => handleCloseApp('files')} 
                        onFocus={() => handleFocusApp('files')}
                        isFocused={focusedApp === 'files'}
                        initialPosition={{ x: 260, y: 100 }}
                    >
                        <FileExplorerApp />
                    </DraggableWindow>
                )}
            </div>

            <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />

            {isStartMenuOpen && <StartMenu onClose={() => setIsStartMenuOpen(false)} onOpenApp={handleOpenApp} />}

            {/* Centered Windows 11 Taskbar */}
            <footer className="absolute bottom-0 left-0 right-0 h-12 bg-slate-950/80 backdrop-blur-2xl flex items-center justify-between px-4 z-20 border-t border-white/10">
                <div className="flex-1" />
                
                <div className="flex items-center space-x-1.5">
                    <TaskbarIcon icon="🪟" name="Start Menu" onClick={() => setIsStartMenuOpen(p => !p)} isActive={isStartMenuOpen} />
                    <TaskbarIcon icon="💻" name="PowerShell" onClick={() => handleOpenApp('terminal')} isActive={openApps.terminal} />
                    <TaskbarIcon icon="📝" name="VS Code" onClick={() => handleOpenApp('vscode')} isActive={openApps.vscode} />
                    <TaskbarIcon icon="📊" name="Task Manager" onClick={() => handleOpenApp('monitor')} isActive={openApps.monitor} />
                    <TaskbarIcon icon="📁" name="File Explorer" onClick={() => handleOpenApp('files')} isActive={openApps.files} />
                </div>

                <div className="flex-1 flex justify-end items-center gap-3 text-xs text-slate-300 font-mono">
                    <span className="hidden sm:inline text-slate-400">ENG US</span>
                    <div className="text-right leading-tight">
                        <div className="font-bold">{time.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}</div>
                        <div className="text-[10px] text-slate-400">{time.toLocaleDateString()}</div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default WindowsSimulator;
