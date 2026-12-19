
import React, { useState, useEffect, MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';
import Terminal from './Terminal';
import { ubuntuFileSystem } from './filesystem';
import ContextMenu from './ContextMenu';
import SettingsApp, { WALLPAPERS } from './apps/Settings';
import FileExplorerApp from './apps/FileExplorer';
import VSCodeSimulator from './VSCodeSimulator';
import SystemMonitor from './apps/SystemMonitor';
import { SettingsIcon } from '../../constants';


// Internal components for Ubuntu Sim
const ActivitiesView: React.FC<{ onOpenApp: (app: string) => void, openApps: any, onClose: () => void }> = ({ onOpenApp, openApps, onClose }) => (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-md z-30 flex flex-col items-center p-8 animate-fade-in-fast" onClick={onClose}>
        <div className="w-full max-w-4xl grid grid-cols-4 gap-8 mt-16">
            { openApps.terminal && (
                 <div className="bg-slate-800 border-2 border-blue-500 rounded-lg aspect-video flex items-center justify-center">
                    <p className="text-white">Terminal</p>
                </div>
            )}
             { openApps.settings && (
                 <div className="bg-slate-700 border-2 border-blue-500 rounded-lg aspect-video flex items-center justify-center">
                    <p className="text-white">Settings</p>
                </div>
            )}
             { openApps.files && (
                 <div className="bg-slate-600 border-2 border-blue-500 rounded-lg aspect-video flex items-center justify-center">
                    <p className="text-white">Files</p>
                </div>
            )}
             { openApps.vscode && (
                 <div className="bg-slate-900 border-2 border-blue-500 rounded-lg aspect-video flex items-center justify-center">
                    <p className="text-white">VS Code</p>
                </div>
            )}
        </div>

        <div className="absolute bottom-0 h-24 bg-black/30 w-full flex justify-center items-center">
            <div className="flex space-x-4 p-2 bg-white/10 rounded-lg">
                <button onClick={() => onOpenApp('terminal')} className="p-2 rounded-md hover:bg-white/20"><span className="text-4xl">🗔</span></button>
                <button onClick={() => onOpenApp('files')} className="p-2 rounded-md hover:bg-white/20"><span className="text-4xl">📁</span></button>
                <button onClick={() => onOpenApp('vscode')} className="p-2 rounded-md hover:bg-white/20"><span className="text-4xl">💻</span></button>
                <button onClick={() => onOpenApp('monitor')} className="p-2 rounded-md hover:bg-white/20"><span className="text-4xl">📊</span></button>
                <button onClick={() => onOpenApp('settings')} className="p-2 rounded-md hover:bg-white/20"><SettingsIcon className="w-12 h-12 text-white"/></button>
            </div>
        </div>
        <style>{`.animate-fade-in-fast { animation: fade-in 0.2s ease-out forwards; }`}</style>
    </div>
);

const DockIcon: React.FC<{ name: string, icon: React.ReactNode, onOpen: (app: string) => void }> = ({ name, icon, onOpen }) => (
    <button onClick={() => onOpen(name.toLowerCase())} className="flex flex-col items-center p-2 rounded-md hover:bg-white/10 transition-colors" title={name}>
        <span className="text-3xl">{icon}</span>
    </button>
);


const UbuntuSimulator = () => {
    const [openApps, setOpenApps] = useState({ terminal: true, settings: false, files: false, vscode: false, monitor: false });
    const [focusedApp, setFocusedApp] = useState('terminal');
    const [isActivitiesOpen, setIsActivitiesOpen] = useState(false);
    const [time, setTime] = useState(new Date());
    const [wallpaper, setWallpaper] = useState(WALLPAPERS[0].url);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleOpenApp = (app: string) => {
        setOpenApps(prev => ({ ...prev, [app]: true }));
        setFocusedApp(app);
        setIsActivitiesOpen(false);
        closeContextMenu();
    };

    const handleCloseApp = (app: string) => {
        setOpenApps(prev => ({ ...prev, [app]: false }));
    };

    const handleFocusApp = (app: string) => {
        setFocusedApp(app);
    };

    const handleContextMenu = (e: MouseEvent) => {
        // Prevent context menu on draggable windows
        if ((e.target as HTMLElement).closest('.draggable-window-wrapper')) return;
        e.preventDefault();
        setContextMenu({ x: e.pageX, y: e.pageY, show: true });
    };

    const closeContextMenu = () => setContextMenu(prev => ({ ...prev, show: false }));

    const contextMenuItems = [
        { label: 'Open in Terminal', onClick: () => handleOpenApp('terminal') },
        { label: 'Open VS Code IDE', onClick: () => handleOpenApp('vscode') },
        { label: 'System Monitor', onClick: () => handleOpenApp('monitor') },
        { label: 'Change Background...', onClick: () => handleOpenApp('settings') },
    ];

    return (
        <div 
            onContextMenu={handleContextMenu}
            className="relative w-full h-full bg-cover bg-center overflow-hidden select-none transition-all duration-500" 
            style={{ backgroundImage: `url(${wallpaper})` }}
        >
            {isActivitiesOpen && <ActivitiesView onOpenApp={handleOpenApp} openApps={openApps} onClose={() => setIsActivitiesOpen(false)}/>}

            {/* Top Bar */}
            <header className="absolute top-0 left-0 right-0 h-6 bg-black/70 backdrop-blur-sm text-white text-xs flex items-center justify-between px-4 z-20">
                <button onClick={() => setIsActivitiesOpen(p => !p)} className="font-semibold px-2 py-0.5 rounded hover:bg-white/20">Activities</button>
                <span className="font-semibold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <div className="flex items-center space-x-3">
                    <span title="Network">🌐</span>
                    <span title="Sound">🔊</span>
                    <span title="Power">🔋</span>
                </div>
            </header>

            {/* Dock (Desktop) */}
            <aside className="absolute left-0 top-6 bottom-0 w-16 bg-black/50 backdrop-blur-sm hidden md:flex flex-col items-center py-2 space-y-2 z-20">
                <DockIcon name="Terminal" icon="🗔" onOpen={handleOpenApp} />
                <DockIcon name="Files" icon="📁" onOpen={handleOpenApp} />
                <DockIcon name="VS Code" icon="💻" onOpen={() => handleOpenApp('vscode')} />
                <DockIcon name="Monitor" icon="📊" onOpen={() => handleOpenApp('monitor')} />
                <DockIcon name="Settings" icon={<SettingsIcon className="w-8 h-8 text-slate-300"/>} onOpen={handleOpenApp} />
            </aside>

            {/* Windows Container */}
            <div className="absolute inset-0 pt-6 md:pl-16 pb-16 md:pb-0 z-10" onClick={closeContextMenu}>
                {openApps.terminal && (
                     <DraggableWindow 
                        id="terminal"
                        title="visitor@ubuntu-devfolio: ~" 
                        onClose={() => handleCloseApp('terminal')}
                        onFocus={() => handleFocusApp('terminal')}
                        isFocused={focusedApp === 'terminal'}
                        initialPosition={{x: 50, y: 50}}
                        headerColor="bg-[#2c071a]"
                      >
                        <div className="bg-[#300a24] h-full text-white">
                            <Terminal
                                user="visitor"
                                hostname="ubuntu-devfolio"
                                initialPath={['home', 'visitor']}
                                fileSystem={ubuntuFileSystem}
                                promptSymbol="$"
                                welcomeMessage="Welcome to Ubuntu 24.04 LTS (Noble Numbat)! Type `help` or `neofetch` for commands."
                            />
                        </div>
                    </DraggableWindow>
                )}
                {openApps.vscode && (
                    <DraggableWindow
                        id="vscode"
                        title="Visual Studio Code - Ubuntu Workspace"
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
                        title="Ubuntu System Monitor"
                        onClose={() => handleCloseApp('monitor')}
                        onFocus={() => handleFocusApp('monitor')}
                        isFocused={focusedApp === 'monitor'}
                        initialPosition={{x: 150, y: 90}}
                        initialSize={{width: 680, height: 460}}
                        headerColor="bg-slate-900 border-b border-orange-500/40"
                    >
                        <SystemMonitor osName="Ubuntu Linux" />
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
                        initialSize={{width: 500, height: 400}}
                    >
                        <SettingsApp onSelectWallpaper={setWallpaper} currentWallpaper={wallpaper} />
                    </DraggableWindow>
                )}
                {openApps.files && (
                    <DraggableWindow 
                        id="files"
                        title="Files" 
                        onClose={() => handleCloseApp('files')}
                        onFocus={() => handleFocusApp('files')}
                        isFocused={focusedApp === 'files'}
                        initialPosition={{x: 250, y: 100}}
                    >
                         <FileExplorerApp />
                    </DraggableWindow>
                )}
            </div>

             {/* Mobile Dock */}
            <footer className="absolute bottom-0 left-0 right-0 h-16 bg-black/50 backdrop-blur-sm flex md:hidden items-center justify-center p-2 z-20">
                <div className="flex space-x-2 p-1 bg-white/10 rounded-lg">
                    <button onClick={() => handleOpenApp('terminal')} className="p-2 rounded-md hover:bg-white/20" title="Terminal"><span className="text-3xl">🗔</span></button>
                    <button onClick={() => handleOpenApp('files')} className="p-2 rounded-md hover:bg-white/20" title="Files"><span className="text-3xl">📁</span></button>
                    <button onClick={() => handleOpenApp('vscode')} className="p-2 rounded-md hover:bg-white/20" title="VS Code"><span className="text-3xl">💻</span></button>
                    <button onClick={() => handleOpenApp('monitor')} className="p-2 rounded-md hover:bg-white/20" title="Monitor"><span className="text-3xl">📊</span></button>
                    <button onClick={() => handleOpenApp('settings')} className="p-2 rounded-md hover:bg-white/20" title="Settings"><SettingsIcon className="w-8 h-8 text-slate-300"/></button>
                </div>
            </footer>

            <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
        </div>
    );
};

export default UbuntuSimulator;