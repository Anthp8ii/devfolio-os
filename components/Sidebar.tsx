import React, { useContext, useEffect, useState, useRef } from 'react';
import { 
    HomeIcon, 
    LayoutGridIcon, SunIcon, MoonIcon,
    LearningCenterIcon, DeveloperToolkitIcon, WalkthroughIcon, ProjectPitchIcon,
    TerminalQuestIcon, VirtualOSHubIcon,
    ArticleIcon, PaletteIcon, ArchitectsWhiteboardIcon, MilestoneIcon,
    LayoutTemplateIcon, BookOpenIcon, GoogleLogo,
    TrophyIcon
} from '../constants';
import { 
    PanelLeftClose, 
    PanelLeftOpen, 
    TrendingUp,
    Wand2,
    Radio,
    Fingerprint,
    X,
    Search,
    Volume2,
    VolumeX
} from 'lucide-react';
import AnimatedLogo from './AnimatedLogo';
import { JincxLogo } from './JincxLogo';
import { JincxTooltip } from './JincxTooltip';
import { ThemeContext, LayoutContext, NavigationContext, AuthContext } from '../App';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { calculateLevel } from '../lib/gamification';
import { 
    isSoundEnabled, 
    setSoundEnabled, 
    playAppFlipChord, 
    playTactileClick 
} from '../lib/soundEffects';

interface SidebarProps {
    activePage: string;
    setActivePage: (string: string) => void;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    onOpenPersonaModal: () => void;
    onOpenAboutModal?: () => void;
    onOpenQuoteModal?: (options?: {
        selectedLayout?: string;
        prefilledBudget?: string;
        prefilledMessage?: string;
        enableWeb?: boolean;
        enableMarketing?: boolean;
    }) => void;
}

interface NavItem {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
}

interface NavSection {
    title: string;
    items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
    {
        title: 'Core Platform',
        items: [
            { id: 'devfolio', name: 'DevFolio Hub', description: 'Primary portfolio, full-stack systems & case studies', icon: <HomeIcon className="w-4 h-4" />, color: 'text-blue-500' },
            { id: 'tony-io', name: 'TONY I/O', description: 'The Future of Tech • Gaming • Tech • Streaming', icon: <img src="/tony_io_icon.jpg" alt="TONY I/O" className="w-4 h-4 rounded-full object-cover ring-1 ring-cyan-400" />, color: 'text-cyan-400' },
            { id: 'pricing', name: 'Pay Scale & Meter', description: 'Built Around Your Budget • $300 starter bridge & usage meter', icon: <TrendingUp className="w-4 h-4" />, color: 'text-emerald-500' },
            { id: 'passport', name: 'Passport Book', description: 'Interactive Sovereign Developer Passport Book & Visa Stamps', icon: <Fingerprint className="w-4 h-4" />, color: 'text-amber-500' },
            { id: 'pulse', name: 'Pulse Social', description: '100% Human Builder Mesh, Ship Rooms & Wave Capsules', icon: <Radio className="w-4 h-4" />, color: 'text-cyan-500' },
            { id: 'stream', name: 'Live Stream Studio', description: 'Video streaming hub for PRISM, OBS, YouTube Studio & SOOP', icon: <Radio className="w-4 h-4" />, color: 'text-red-500' },
            { id: 'store', name: 'Store & Rewards', description: 'Merchandise catalog & JINCX point card redemptions', icon: <TrophyIcon className="w-4 h-4" />, color: 'text-amber-500' },
            { id: 'forum', name: 'Engineering Forum', description: 'Discussion chambers, Q&A & architectural solutions', icon: <BookOpenIcon className="w-4 h-4" />, color: 'text-purple-500' },
            { id: 'ecosystem', name: 'Agent Ecosystem', description: 'Multi-agent network & tool orchestration', icon: <LayoutTemplateIcon className="w-4 h-4" />, color: 'text-indigo-500' },
        ]
    },
    {
        title: 'Knowledge & Strategy',
        items: [
            { id: 'process', name: 'Milestone Roadmap', description: 'Project phases, deliverables & engineering milestones', icon: <MilestoneIcon className="w-4 h-4" />, color: 'text-pink-500' },
            { id: 'insights', name: 'Tech Insights', description: 'Technical articles, architectural guides & live news', icon: <ArticleIcon className="w-4 h-4" />, color: 'text-cyan-500' },
            { id: 'learning', name: 'Learning Center', description: 'Interactive video learning wall & full-stack curriculum', icon: <LearningCenterIcon className="w-4 h-4" />, color: 'text-orange-500' },
        ]
    },
    {
        title: 'Workbench & Labs',
        items: [
            { id: 'ai-studio', name: 'JINCX AI Studio', description: 'Autonomous app builder & live code testing sandbox', icon: <Wand2 className="w-4 h-4" />, color: 'text-cyan-500' },
            { id: 'toolkit', name: 'Developer Toolkit', description: 'Code generators, regex testers & developer utilities', icon: <DeveloperToolkitIcon className="w-4 h-4" />, color: 'text-amber-500' },
            { id: 'pitch', name: 'Project Estimator', description: 'Interactive scope generator & timeline estimator', icon: <ProjectPitchIcon className="w-4 h-4" />, color: 'text-rose-500' },
            { id: 'whiteboard', name: 'System Canvas', description: 'Collaborative architectural diagramming whiteboard', icon: <ArchitectsWhiteboardIcon className="w-4 h-4" />, color: 'text-purple-500' },
            { id: 'walkthrough', name: 'Interactive Labs', description: 'Hands-on guided programming challenges', icon: <WalkthroughIcon className="w-4 h-4" />, color: 'text-orange-500' },
            { id: 'quest', name: 'Terminal Challenge', description: 'Interactive CLI quest with gamified system tasks', icon: <TerminalQuestIcon className="w-4 h-4" />, color: 'text-emerald-500' },
            { id: 'virtualos', name: 'Virtual Desktop', description: 'Multi-window desktop simulator', icon: <VirtualOSHubIcon className="w-4 h-4" />, color: 'text-pink-500' },
        ]
    }
];

const Sidebar: React.FC<SidebarProps> = ({
    activePage,
    setActivePage,
    isOpen,
    setIsOpen,
    onOpenPersonaModal
}) => {
    const layoutContext = useContext(LayoutContext);
    const themeContext = useContext(ThemeContext);
    const authContext = useContext(AuthContext);
    const navContext = useContext(NavigationContext);

    const isCollapsed = layoutContext?.isSidebarCollapsed || false;
    const toggleCollapse = layoutContext?.toggleSidebarCollapse || (() => {});

    const [userLevel, setUserLevel] = useState<number>(3);
    const [levelProgress, setLevelProgress] = useState<number>(45);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());

    useEffect(() => {
        const handleSoundEvent = () => setSoundOn(isSoundEnabled());
        window.addEventListener('jincx-sound-toggled', handleSoundEvent);
        return () => window.removeEventListener('jincx-sound-toggled', handleSoundEvent);
    }, []);

    useEffect(() => {
        if (!authContext?.user) return;
        try {
            const profileRef = doc(db, 'user_profiles', authContext.user.sub);
            const unsub = onSnapshot(profileRef, (snap) => {
                if (snap.exists()) {
                    const data = snap.data();
                    const xp = data.xp || 450;
                    const lvlInfo = calculateLevel(xp);
                    setUserLevel(lvlInfo.level);
                    setLevelProgress(lvlInfo.progressPercent);
                }
            });
            return () => unsub();
        } catch (e) {
            console.warn('Sidebar profile xp sync fallback', e);
        }
    }, [authContext?.user]);

    const handleNavigateItem = (itemId: string) => {
        playTactileClick('tab');
        if (itemId === 'devfolio') {
            if (navContext?.standaloneApp) {
                navContext.closeStandaloneApp();
            } else {
                setActivePage('devfolio');
            }
        } else if (itemId === 'passport' || itemId === 'profile') {
            if (navContext?.standaloneApp) {
                navContext.closeStandaloneApp();
            }
            setActivePage('passport');
        } else if (itemId === 'tony-io') {
            if (navContext?.standaloneApp) {
                navContext.closeStandaloneApp();
            }
            window.location.hash = '#/tony-io';
            setActivePage('tony-io');
        } else {
            if (navContext?.openStandaloneApp) {
                navContext.openStandaloneApp(itemId);
            } else {
                setActivePage(itemId);
            }
        }
        if (window.innerWidth < 1024) setIsOpen(false);
    };

    const handleToggleSound = () => {
        const next = !soundOn;
        setSoundEnabled(next);
        setSoundOn(next);
        if (next) {
            playAppFlipChord();
        }
    };

    const isItemActive = (itemId: string) => {
        if (navContext?.standaloneApp) {
            if (itemId === 'insights' && (navContext.standaloneApp === 'insights' || navContext.standaloneApp === 'articles')) {
                return true;
            }
            return navContext.standaloneApp === itemId;
        }
        if (itemId === 'devfolio') {
            return !navContext?.standaloneApp && activePage === 'devfolio';
        }
        if (itemId === 'passport' && (activePage === 'passport' || activePage === 'profile')) {
            return true;
        }
        if (itemId === 'insights' && (activePage === 'insights' || activePage === 'articles')) {
            return true;
        }
        return activePage === itemId;
    };

    const filteredSections = NAV_SECTIONS.map(section => ({
        ...section,
        items: section.items.filter(item =>
            !searchQuery.trim() ||
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(section => section.items.length > 0);

    return (
        <>
            {/* Mobile Backdrop */}
            <div 
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={() => setIsOpen(false)}
            />

            {/* Clean Single-Column Sidebar */}
            <aside 
                className={`fixed top-0 left-0 h-[100dvh] bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col z-40 transition-all duration-300 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 ${
                    isCollapsed ? 'lg:w-20 w-64' : 'w-64'
                }`}
            >
                {/* Header: Brand Logo & Collapse Button */}
                <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/70 dark:border-slate-800/80 shrink-0">
                    {isCollapsed ? (
                        <button
                            onClick={() => handleNavigateItem('devfolio')}
                            className="mx-auto p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                            title="Return to DevFolio Hub"
                        >
                            <JincxLogo size={28} />
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={() => handleNavigateItem('devfolio')}
                                className="scale-75 origin-left flex-1 min-w-0 text-left hover:opacity-90 transition-opacity"
                                title="Return to DevFolio Hub"
                            >
                                <AnimatedLogo />
                            </button>
                            <button
                                onClick={toggleCollapse}
                                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                                title="Collapse sidebar"
                            >
                                <PanelLeftClose className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                aria-label="Close sidebar"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </>
                    )}
                </div>

                {/* Expand Button when Collapsed on Desktop */}
                {isCollapsed && (
                    <div className="hidden lg:flex justify-center py-2 border-b border-slate-200/60 dark:border-slate-800/60">
                        <button
                            onClick={toggleCollapse}
                            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                            title="Expand sidebar"
                        >
                            <PanelLeftOpen className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Subtle Filter Input (Expanded Only) */}
                {!isCollapsed && (
                    <div className="px-3 pt-3 pb-1 shrink-0">
                        <div className="relative flex items-center">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search navigation..."
                                className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-transparent focus:border-slate-300 dark:focus:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Navigation List */}
                <nav className="flex-1 overflow-y-auto custom-scrollbar px-3 py-3 space-y-5 min-h-0">
                    {filteredSections.map((section) => (
                        <div key={section.title} className="space-y-1">
                            {!isCollapsed && (
                                <div className="px-2.5 pb-1">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        {section.title}
                                    </span>
                                </div>
                            )}

                            <div className="space-y-0.5">
                                {section.items.map((item) => {
                                    const isActive = isItemActive(item.id);
                                    const buttonEl = (
                                        <button
                                            key={item.id}
                                            onClick={() => handleNavigateItem(item.id)}
                                            data-tour-id={`nav-${item.id}`}
                                            className={`w-full flex items-center ${
                                                isCollapsed ? 'justify-center p-2.5' : 'justify-start gap-3 px-2.5 py-2'
                                            } rounded-xl text-xs font-medium transition-colors ${
                                                isActive
                                                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100'
                                            }`}
                                        >
                                            <span className={`shrink-0 ${isActive ? 'text-white' : item.color}`}>
                                                {item.icon}
                                            </span>
                                            {!isCollapsed && (
                                                <span className="truncate">{item.name}</span>
                                            )}
                                        </button>
                                    );

                                    return isCollapsed ? (
                                        <JincxTooltip
                                            key={item.id}
                                            content={item.name}
                                            description={item.description}
                                            position="right"
                                        >
                                            {buttonEl}
                                        </JincxTooltip>
                                    ) : (
                                        buttonEl
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Clean Footer: Profile Pill & Quiet Utility Controls */}
                <div className="p-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2.5 bg-slate-50/50 dark:bg-slate-900/40 shrink-0">
                    {authContext?.user ? (
                        <button 
                            onClick={() => handleNavigateItem('passport')}
                            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-1.5' : 'gap-2.5 p-2'} rounded-xl hover:bg-white dark:hover:bg-slate-900 border border-transparent hover:border-slate-200/80 dark:hover:border-slate-800 transition-all text-left`}
                            title="Open Developer Passport Book"
                        >
                            <img
                                src={authContext.user.picture}
                                alt={authContext.user.name}
                                className="w-7 h-7 rounded-full object-cover ring-1 ring-indigo-500/40 shrink-0"
                            />
                            {!isCollapsed && (
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        <span className="truncate">{authContext.user.name}</span>
                                        <span className="text-[10px] font-mono text-indigo-500 ml-1 shrink-0">
                                            LVL {userLevel}
                                        </span>
                                    </div>
                                    <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                                        <div className="h-full bg-indigo-500" style={{ width: `${levelProgress}%` }} />
                                    </div>
                                </div>
                            )}
                        </button>
                    ) : (
                        <button
                            onClick={authContext?.signIn}
                            className={`w-full flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 transition-colors`}
                            title="Google Sign-In"
                        >
                            <GoogleLogo className="w-3.5 h-3.5 shrink-0" />
                            {!isCollapsed && <span>Sign In</span>}
                        </button>
                    )}

                    {/* Utility Icons Row */}
                    <div className={`grid ${isCollapsed ? 'grid-cols-2 gap-1' : 'grid-cols-4 gap-1'}`}>
                        <button
                            onClick={handleToggleSound}
                            title={soundOn ? 'Mute Sound Effects' : 'Unmute Sound Effects'}
                            className={`flex items-center justify-center p-2 rounded-lg transition-colors ${
                                soundOn
                                    ? 'text-indigo-600 dark:text-cyan-400 bg-indigo-500/10'
                                    : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                            }`}
                        >
                            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>

                        <button
                            onClick={themeContext?.toggleTheme}
                            title="Toggle Light / Dark Theme"
                            className="flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                        >
                            {themeContext?.theme === 'light' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
                        </button>

                        <button
                            onClick={onOpenPersonaModal}
                            title="Color Theme & Gloss Persona"
                            className="flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                        >
                            <PaletteIcon className="w-4 h-4" />
                        </button>

                        <button
                            onClick={layoutContext?.toggleLayout}
                            title="Switch Virtual Desktop Layout"
                            className="flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                        >
                            <LayoutGridIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 3px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.25); border-radius: 10px; }
                .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.45); }
            `}</style>
        </>
    );
};

export default Sidebar;
