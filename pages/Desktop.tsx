
import React, { useState, useEffect, MouseEvent, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { NavigationContext, LayoutContext } from '../App';
import DraggableWindow from '../components/simulators/DraggableWindow';
import ContextMenu from '../components/simulators/ContextMenu';
import NeuralTicker from '../components/NeuralTicker';
import { Project, Article } from '../types';
import Footer from '../components/Footer';
import CoPilotSidebar from '../components/CoPilotSidebar';
import NotificationCenter from '../components/NotificationCenter';
import NeuralGraph from '../components/NeuralGraph';
import { JincxLogo } from '../components/JincxLogo';

// App Components
import PortfolioPage from './PortfolioPage';
import LearningCenterApp from './LearningCenter';
import ToolkitApp from './ToolkitPage';
import WalkthroughApp from './WalkthroughPage';
import ProjectPitchPage from './ProjectPitchPage';
import TerminalQuestPage from './TerminalQuestPage';
import VirtualOSHubPage from './VirtualOSHubPage';
import ArticlesPage from './ArticlesPage';
import InsightsPage from './InsightsPage';
import ArchitectsWhiteboardPage from './ArchitectsWhiteboardPage';
import MilestonePage from './MilestonePage';
import LiveConsultant from './LiveConsultant';
import EcosystemPage from './EcosystemPage';
import ProfilePage from './ProfilePage';
import ClientDocsPage from './ClientDocsPage';
import ForumPage from './ForumPage';
import StorePage from './StorePage';
import JincxAiStudioPage from './JincxAiStudioPage';


import PulseSocialFeedPage from './PulseSocialFeedPage';

// Constants
import { 
    HomeIcon, 
    MoonIcon, SunIcon, PaletteIcon,
    LearningCenterIcon, DeveloperToolkitIcon, WalkthroughIcon, ProjectPitchIcon,
    TerminalQuestIcon, VirtualOSHubIcon, ArticleIcon, ArchitectsWhiteboardIcon, MilestoneIcon, MicrophoneIcon, LayoutSidebarIcon, SparklesIcon, LiveArchitectIcon, LayoutTemplateIcon, BookOpenIcon, DocumentationIcon, SearchIcon, ActivityIcon, SettingsIcon,
    LayoutGridIcon,
    CpuChipIcon,
    ZapIcon
} from '../constants';
import { ThemeContext } from '../App';


interface WindowState {
    id: string;
    title: string;
    component: React.ReactNode;
    initialSize: { width: number | string, height: number | string };
    icon?: React.ReactNode;
}

interface DesktopProps {
    onOpenQuoteModal: (options?: { selectedLayout?: string }) => void;
    onGenerateCaseStudy: (project: Project) => void;
    onOpenDriveModal: () => void;
    initialArticle: Article | null;
    onOpenPersonaModal: () => void;
    onOpenSubscriptionModal: () => void;
    onOpenTaskHubModal: () => void;
    onOpenPaymentModal: () => void;
    onOpenCustomerPortalModal: () => void;
    onOpenLegalModal?: (tab?: 'cookies' | 'privacy' | 'terms' | 'security') => void;
    onOpenAboutModal?: () => void;
}

const APPS_CONFIG: { [key: string]: Omit<WindowState, 'component'> } = {
    devfolio: { id: 'devfolio', title: 'JINCX IO | Portfolio & Systems Hub', initialSize: { width: 'min(1400px, 95vw)', height: 'min(850px, 90vh)' }, icon: <JincxLogo size={28} /> },
    pulse: { id: 'pulse', title: 'JINCX Pulse | Developer Social Mesh & Feeds', initialSize: { width: 'min(1380px, 95vw)', height: 'min(880px, 90vh)' }, icon: <SparklesIcon className="w-8 h-8 text-pink-400"/> },
    store: { id: 'store', title: 'JINCX Store & Rewards | Points Merchandise', initialSize: { width: 'min(1400px, 95vw)', height: 'min(880px, 90vh)' }, icon: <ZapIcon className="w-8 h-8 text-amber-400"/> },
    forum: { id: 'forum', title: 'JINCX IO FORUM | Engineering Commons & Discussions', initialSize: { width: 'min(1300px, 95vw)', height: 'min(850px, 90vh)' }, icon: <BookOpenIcon className="w-8 h-8 text-emerald-400"/> },
    ecosystem: { id: 'ecosystem', title: 'AI Tools & Multi-Agent Showcase', initialSize: { width: 'min(1280px, 95vw)', height: 'min(850px, 90vh)' }, icon: <LayoutTemplateIcon className="w-8 h-8 text-indigo-400"/> },
    docs: { id: 'docs', title: 'Client Documents & Vault', initialSize: { width: 'min(1280px, 95vw)', height: 'min(850px, 90vh)' }, icon: <DocumentationIcon className="w-8 h-8 text-teal-400"/> },
    process: { id: 'process', title: 'Project Process & Milestones', initialSize: { width: 'min(1024px, 95vw)', height: 'min(768px, 90vh)' }, icon: <MilestoneIcon className="w-8 h-8 text-pink-400"/> },
    insights: { id: 'insights', title: 'Tech Insights | Architecture Guides & News Wire', initialSize: { width: 'min(1400px, 95vw)', height: 'min(850px, 90vh)' }, icon: <ArticleIcon className="w-8 h-8 text-purple-400"/> },
    articles: { id: 'articles', title: 'Tech Insights | Architecture Guides & News Wire', initialSize: { width: 'min(1400px, 95vw)', height: 'min(850px, 90vh)' }, icon: <ArticleIcon className="w-8 h-8 text-blue-400"/> },
    learning: { id: 'learning', title: 'Learning Center & Tutorials', initialSize: { width: 'min(1280px, 95vw)', height: 'min(800px, 90vh)' }, icon: <LearningCenterIcon className="w-8 h-8 text-green-400"/> },
    toolkit: { id: 'toolkit', title: 'Developer Workbench & Toolkit', initialSize: { width: 'min(1600px, 95vw)', height: 'min(900px, 90vh)' }, icon: <DeveloperToolkitIcon className="w-8 h-8 text-amber-400"/> },
    pitch: { id: 'pitch', title: 'Project Scope & AI Estimator', initialSize: { width: 'min(1024px, 95vw)', height: 'min(768px, 90vh)' }, icon: <ProjectPitchIcon className="w-8 h-8 text-red-400"/> },
    whiteboard: { id: 'whiteboard', title: "System Architecture Canvas", initialSize: { width: 'min(1400px, 95vw)', height: 'min(850px, 90vh)' }, icon: <ArchitectsWhiteboardIcon className="w-8 h-8 text-cyan-400"/> },
    walkthrough: { id: 'walkthrough', title: 'Interactive Code Labs', initialSize: { width: 'min(1600px, 95vw)', height: 'min(900px, 90vh)' }, icon: <WalkthroughIcon className="w-8 h-8 text-indigo-400"/> },
    quest: { id: 'quest', title: 'Terminal Coding Challenge', initialSize: { width: 'min(800px, 95vw)', height: 'min(600px, 90vh)' }, icon: <TerminalQuestIcon className="w-8 h-8 text-slate-400"/> },
    virtualos: { id: 'virtualos', title: 'Virtual OS Hub', initialSize: { width: 'min(1280px, 95vw)', height: 'min(720px, 90vh)' }, icon: <VirtualOSHubIcon className="w-8 h-8 text-blue-500"/> },
    consultant: { id: 'consultant', title: 'AI Systems Consultant', initialSize: { width: 'min(1024px, 95vw)', height: 'min(768px, 90vh)' }, icon: <LiveArchitectIcon className="w-8 h-8 text-orange-400"/> },
    profile: { id: 'profile', title: 'Developer Profile & Experience', initialSize: { width: 'min(800px, 95vw)', height: 'min(600px, 90vh)' }, icon: <ActivityIcon className="w-8 h-8 text-red-500"/> },
    neuralgraph: { id: 'neuralgraph', title: 'Interactive System Graph', initialSize: { width: 'min(1024px, 95vw)', height: 'min(768px, 90vh)' }, icon: <CpuChipIcon className="w-8 h-8 text-indigo-500"/> },
    'ai-studio': { id: 'ai-studio', title: 'JINCX AI Studio | App Builder & Test Lab', initialSize: { width: 'min(1400px, 95vw)', height: 'min(880px, 90vh)' }, icon: <ZapIcon className="w-8 h-8 text-cyan-400"/> },
    'sentinel-lab': { id: 'sentinel-lab', title: 'JINCX AI Studio | App Builder & Test Lab', initialSize: { width: 'min(1400px, 95vw)', height: 'min(880px, 90vh)' }, icon: <ZapIcon className="w-8 h-8 text-cyan-400"/> },
};

const APPS_WITH_FOOTER = ['devfolio', 'pulse', 'store', 'forum', 'ecosystem', 'process', 'insights', 'articles', 'learning', 'profile', 'docs'];

const ControlCenter: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const themeContext = useContext(ThemeContext);
    const layoutContext = useContext(LayoutContext);

    if (!isOpen) return null;

    return (
        <div className="absolute bottom-14 right-4 w-72 glass-morphism dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 dark:border-indigo-500/30 rounded-[2.5rem] shadow-2xl p-6 z-[100] animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Control Center</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
                <button 
                    onClick={themeContext?.toggleTheme}
                    className="flex flex-col items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-indigo-500/30 transition-all"
                >
                    {themeContext?.theme === 'light' ? <MoonIcon className="w-6 h-6 text-purple-500" /> : <SunIcon className="w-6 h-6 text-orange-400" />}
                    <span className="text-[9px] font-bold uppercase">{themeContext?.theme === 'light' ? 'Dark' : 'Light'}</span>
                </button>
                <button 
                    onClick={layoutContext.toggleLayout}
                    className="flex flex-col items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-indigo-500/30 transition-all"
                >
                    <LayoutGridIcon className="w-6 h-6 text-indigo-500" />
                    <span className="text-[9px] font-bold uppercase">Sidebar</span>
                </button>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-indigo-600/5 border border-indigo-500/10 rounded-xl">
                    <div className="flex items-center gap-3">
                        <ActivityIcon className="w-4 h-4 text-indigo-500" />
                        <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-300">Neural Sync</span>
                    </div>
                    <div className="w-8 h-4 bg-indigo-600 rounded-full relative">
                        <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full"></div>
                    </div>
                </div>
            </div>

            <button onClick={onClose} className="w-full mt-6 py-3 bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all">
                Dismiss Tray
            </button>
        </div>
    );
};

const Desktop: React.FC<DesktopProps> = ({ 
    onOpenQuoteModal, 
    onGenerateCaseStudy, 
    onOpenDriveModal, 
    initialArticle, 
    onOpenPersonaModal, 
    onOpenSubscriptionModal, 
    onOpenTaskHubModal, 
    onOpenPaymentModal, 
    onOpenCustomerPortalModal,
    onOpenLegalModal,
    onOpenAboutModal 
}) => {
    const navContext = useContext(NavigationContext);
    const themeContext = useContext(ThemeContext);
    const layoutContext = useContext(LayoutContext);
    
    const [time, setTime] = useState(new Date());
    const [uptime, setUptime] = useState(0);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });
    const [isControlTrayOpen, setIsControlTrayOpen] = useState(false);
    const [isMissionControlOpen, setIsMissionControlOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
            setUptime(prev => prev + 1);
        }, 1000);

        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.altKey && e.key === 'w') {
                e.preventDefault();
                setIsMissionControlOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            clearInterval(timer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    if (!navContext) return null; 
    const { activePage, setActivePage, isWindowOpen, setIsWindowOpen } = navContext;

    const AppComponents: { [key: string]: React.ReactNode } = {
        devfolio: <PortfolioPage onOpenQuoteModal={onOpenQuoteModal} onGenerateCaseStudy={onGenerateCaseStudy} onOpenDriveModal={onOpenDriveModal} onOpenSubscriptionModal={onOpenSubscriptionModal} onOpenTaskHubModal={onOpenTaskHubModal} onOpenPaymentModal={onOpenPaymentModal} onOpenCustomerPortalModal={onOpenCustomerPortalModal} onOpenAboutModal={onOpenAboutModal} />,
        pulse: <PulseSocialFeedPage />,
        store: <StorePage />,
        forum: <ForumPage />,
        ecosystem: <EcosystemPage />,
        docs: <ClientDocsPage />,
        process: <MilestonePage onOpenSubscriptionModal={onOpenSubscriptionModal} onOpenPaymentModal={onOpenPaymentModal} onOpenCustomerPortalModal={onOpenCustomerPortalModal} />,
        insights: <InsightsPage initialArticle={initialArticle} initialTab="articles" />,
        articles: <InsightsPage initialArticle={initialArticle} initialTab="articles" />,
        learning: <LearningCenterApp />,
        toolkit: <ToolkitApp />,
        pitch: <ProjectPitchPage />,
        whiteboard: <ArchitectsWhiteboardPage />,
        walkthrough: <WalkthroughApp />,
        quest: <TerminalQuestPage />,
        virtualos: <VirtualOSHubPage />,
        consultant: <LiveConsultant />,
        profile: <ProfilePage />,
        neuralgraph: <NeuralGraph />,
        'ai-studio': <JincxAiStudioPage />,
        'sentinel-lab': <JincxAiStudioPage />,
    };

    const handleContextMenu = (e: MouseEvent) => {
        if ((e.target as HTMLElement).closest('.draggable-window-wrapper')) return;
        e.preventDefault();
        setContextMenu({ x: e.pageX, y: e.pageY, show: true });
    };

    const closeContextMenu = () => setContextMenu(prev => ({ ...prev, show: false }));

    const contextMenuItems = [
        { label: 'About Anthony & Resume', onClick: () => onOpenAboutModal?.() },
        { label: 'Mission Control', onClick: () => setIsMissionControlOpen(true) },
        { label: 'Refresh Grid', onClick: () => window.location.reload() },
    ];

    const TaskbarButton = ({ icon, name, appId, tourId, onClick }: { icon: React.ReactNode; name: string; appId?: string, tourId?: string, onClick?: () => void }) => (
        <button
            data-tour-id={tourId}
            onClick={onClick ? onClick : () => {
                if (appId === 'pulse') {
                    if (navContext.openPulseApp) {
                        navContext.openPulseApp();
                    } else {
                        setActivePage('pulse');
                    }
                    return;
                }
                if (appId) {
                    setActivePage(appId)
                    if(!isWindowOpen) setIsWindowOpen(true);
                }
            }}
            className={`flex-shrink-0 flex items-center justify-center p-2 h-full w-12 hover:bg-black/20 relative after:absolute after:bottom-0 after:h-0.5 after:w-4/5 after:bg-blue-400 after:rounded-full after:transition-transform after:duration-200 ${isWindowOpen && activePage === appId ? 'after:scale-x-100' : 'after:scale-x-0'}`}
            title={name}
        >
            {icon}
        </button>
    );

    const activeAppConfig = APPS_CONFIG[activePage];
    const ActiveAppComponent = AppComponents[activePage];
    const showFooter = APPS_WITH_FOOTER.includes(activePage);

    const formatUptime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs > 0 ? hrs + 'h ' : ''}${mins > 0 ? mins + 'm ' : ''}${secs}s`;
    };

    return (
        <div 
            onContextMenu={handleContextMenu}
            onClick={() => {
                closeContextMenu();
                setIsControlTrayOpen(false);
            }}
            className="relative w-full h-[100dvh] hero-gradient overflow-hidden select-none flex items-center justify-center p-4" 
        >
            <AnimatePresence>
                {isWindowOpen && activeAppConfig && ActiveAppComponent && !isMissionControlOpen && (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.8, opacity: 0, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="w-full h-full flex items-center justify-center p-8 pb-20"
                    >
                        <DraggableWindow
                            key={activeAppConfig.id}
                            id={activeAppConfig.id}
                            title={activeAppConfig.title}
                            onClose={() => setIsWindowOpen(false)}
                            onMinimize={() => setIsWindowOpen(false)}
                            onFocus={() => {}}
                            isFocused={true}
                            isDesktopShell={true}
                            initialSize={activeAppConfig.initialSize}
                        >
                            {showFooter ? (
                                <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
                                    <div className="flex-grow">
                                        {ActiveAppComponent}
                                    </div>
                                    <Footer onOpenLegalModal={onOpenLegalModal} onNavigate={setActivePage} />
                                </div>
                            ) : (
                                ActiveAppComponent
                            )}
                        </DraggableWindow>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mission Control Overlay */}
            <AnimatePresence>
                {isMissionControlOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-2xl p-12 overflow-y-auto"
                        onClick={() => setIsMissionControlOpen(false)}
                    >
                        <div className="max-w-7xl mx-auto">
                            <div className="flex justify-between items-center mb-12">
                                <div>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Mission Control</h2>
                                    <p className="text-slate-400 font-mono text-xs mt-2 uppercase tracking-widest">Active System Overview</p>
                                </div>
                                <button 
                                    onClick={() => setIsMissionControlOpen(false)}
                                    className="p-4 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all"
                                >
                                    <ZapIcon className="w-8 h-8" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {Object.values(APPS_CONFIG).map((app) => (
                                    <motion.div
                                        key={app.id}
                                        whileHover={{ scale: 1.05, y: -10 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsMissionControlOpen(false);
                                            if (app.id === 'pulse') {
                                                if (navContext.openPulseApp) {
                                                    navContext.openPulseApp();
                                                } else {
                                                    setActivePage('pulse');
                                                }
                                                return;
                                            }
                                            setActivePage(app.id);
                                            setIsWindowOpen(true);
                                        }}
                                        className={`relative aspect-video rounded-3xl overflow-hidden border-2 transition-all cursor-pointer group ${activePage === app.id && isWindowOpen ? 'border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.4)]' : 'border-white/10 hover:border-white/30'}`}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800"></div>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                            <div className="p-4 bg-white/5 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                                                {app.icon}
                                            </div>
                                            <h3 className="text-lg font-black text-white uppercase tracking-tight">{app.title}</h3>
                                            <span className="text-[10px] font-mono text-slate-500 mt-2 uppercase tracking-widest">{app.id}</span>
                                        </div>
                                        {activePage === app.id && isWindowOpen && (
                                            <div className="absolute top-4 right-4 px-3 py-1 bg-indigo-600 rounded-full text-[8px] font-black text-white uppercase tracking-widest">Active</div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <CoPilotSidebar />
            <ContextMenu {...contextMenu} items={contextMenuItems} onClose={closeContextMenu} />
            <ControlCenter isOpen={isControlTrayOpen} onClose={() => setIsControlTrayOpen(false)} />
            
            <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 h-14 w-[95%] max-w-5xl glass-morphism dark:bg-slate-900/40 border border-white/20 rounded-2xl flex items-center justify-between px-4 z-[90] shadow-2xl">
                <div className="flex items-center h-full overflow-hidden taskbar-scroll-container gap-1">
                    <TaskbarButton tourId="nav-devfolio" icon={<JincxLogo size={22} />} name="JINCX IO Nexus" appId="devfolio" />
                    <TaskbarButton tourId="nav-pulse" icon={<SparklesIcon className="w-6 h-6 text-pink-400"/>} name="JINCX Pulse Social" appId="pulse" />
                    <TaskbarButton tourId="nav-store" icon={<ZapIcon className="w-6 h-6 text-amber-400"/>} name="Store & Rewards" appId="store" />
                    <TaskbarButton tourId="nav-spotlight" icon={<SearchIcon className="w-6 h-6 text-indigo-400"/>} name="Global Search (Cmd+K)" onClick={() => {
                        const event = new KeyboardEvent('keydown', { metaKey: true, key: 'k' });
                        window.dispatchEvent(event);
                    }} />
                    <TaskbarButton tourId="nav-mission" icon={<LayoutGridIcon className="w-6 h-6 text-amber-400"/>} name="Mission Control (Cmd+Alt+W)" onClick={() => setIsMissionControlOpen(true)} />
                    <div className="flex-shrink-0 w-px h-6 bg-white/20 mx-1"></div>
                    <TaskbarButton tourId="nav-ecosystem" icon={<LayoutTemplateIcon className="w-6 h-6 text-indigo-400"/>} name="Ecosystem" appId="ecosystem" />
                    <TaskbarButton tourId="nav-docs" icon={<DocumentationIcon className="w-6 h-6 text-teal-400"/>} name="Docs" appId="docs" />
                    <TaskbarButton tourId="nav-process" icon={<MilestoneIcon className="w-6 h-6 text-pink-400"/>} name="Milestone" appId="process" />
                    <TaskbarButton tourId="nav-insights" icon={<BookOpenIcon className="w-6 h-6 text-purple-400"/>} name="Insights" appId="insights" />
                    <TaskbarButton tourId="nav-neural" icon={<CpuChipIcon className="w-6 h-6 text-indigo-500"/>} name="Neural Graph" appId="neuralgraph" />
                </div>

                <NeuralTicker />

                <div className="hidden lg:flex items-center gap-4 px-4 border-l border-white/10 h-full text-white/60 text-[10px] font-mono">
                    <NotificationCenter />
                    <div className="flex flex-col items-end border-l border-white/10 pl-4">
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            <span>AI CORE: ACTIVE</span>
                        </div>
                        <div>UPTIME: {formatUptime(uptime)}</div>
                    </div>
                    <div className="flex flex-col items-end border-l border-white/10 pl-4">
                        <div className="text-white/80 font-bold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        <div>Jan 26, 2026</div>
                    </div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsControlTrayOpen(!isControlTrayOpen); }}
                        className={`p-2 rounded-lg transition-colors ${isControlTrayOpen ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-white/60'}`}
                    >
                        <SettingsIcon className="w-5 h-5" />
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default Desktop;
