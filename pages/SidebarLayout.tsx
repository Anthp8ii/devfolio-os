
import React, { useState, useContext, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Footer from '../components/Footer';
import JincxWatermark from '../components/JincxWatermark';
import { Project, Article } from '../types';
import PortfolioPage from './PortfolioPage';
import LearningCenterApp from './LearningCenter';
import ToolkitApp from './ToolkitPage';
import WalkthroughApp from './WalkthroughPage';
import VirtualOSHubPage from './VirtualOSHubPage';
import ProjectPitchPage from './ProjectPitchPage';
import TerminalQuestPage from './TerminalQuestPage';
import ArticlesPage from './ArticlesPage';
import InsightsPage from './InsightsPage';
import ArchitectsWhiteboardPage from './ArchitectsWhiteboardPage';
import MilestonePage from './MilestonePage';
import LiveConsultant from './LiveConsultant';
import EcosystemPage from './EcosystemPage';
import ProfilePage from './ProfilePage';
import ClientDocsPage from './ClientDocsPage';
import ForumPage from './ForumPage';
import PulseSocialFeedPage from './PulseSocialFeedPage';
import StorePage from './StorePage';
import CryptoMarketPage from './CryptoMarketPage';
import JincxAiStudioPage from './JincxAiStudioPage';
import LiveStreamPage from './LiveStreamPage';
import TonyIoPage from './TonyIoPage';
import CommercialMarketingSuite from '../components/CommercialMarketingSuite';
import { NavigationContext, LayoutContext } from '../App';

interface SidebarLayoutProps {
  onOpenQuoteModal: (options?: {
    selectedLayout?: string;
    prefilledBudget?: string;
    prefilledMessage?: string;
    enableWeb?: boolean;
    enableMarketing?: boolean;
  }) => void;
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

const PAGE_TITLES: { [key: string]: string } = {
    devfolio: 'JINCX IO | Cloud Engineering & AI Showcase',
    pricing: 'Built Around Your Budget | Commercial Pay Scale & 5-Channel Usage Meter',
    crypto: 'JINCX Crypto Market | Algorithmic Trading & Cashout',
    pulse: 'JINCX Pulse | Developer Social Mesh & Feeds',
    store: 'JINCX Store & Rewards | Points Merchandise',
    forum: 'JINCX IO FORUM | Engineering Commons & Discussions',
    ecosystem: 'AI Tools & Agent Ecosystem',
    docs: 'Client Portal & Documentation',
    process: 'Project Process & Milestones',
    insights: 'Tech Insights | Architecture Guides & News Wire',
    articles: 'Tech Insights | Architecture Guides & News Wire',
    learning: 'Learning Center & Tutorials',
    toolkit: 'Developer Toolkit & Generators',
    pitch: 'AI Scope & Project Estimator',
    whiteboard: 'System Architecture Canvas',
    walkthrough: 'Interactive Code Labs',
    quest: 'Terminal Coding Challenge',
    virtualos: 'Virtual Desktop Hub',
    consultant: 'AI Technical Consultant',
    profile: 'Developer Passport & Experience',
    passport: 'JINCX Developer Passport | Holographic ID & Credentials',
    studio: 'JINCX AI Studio | Autonomous App Builder & Code Testing Lab',
    'ai-studio': 'JINCX AI Studio | Autonomous App Builder & Code Testing Lab',
    'sentinel-lab': 'JINCX AI Studio | Autonomous App Builder & Code Testing Lab',
    lab: 'JINCX AI Studio | Autonomous App Builder & Code Testing Lab',
    stream: 'JINCX Live Studio | PRISM, OBS, YouTube Studio & SOOP',
    'tony-io': 'TONY I/O | The Future of Tech • Gaming • Tech • Streaming',
};

const SidebarLayout: React.FC<SidebarLayoutProps> = ({ 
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
    const layoutContext = useContext(LayoutContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    if (!navContext) return null; // Should not happen
    const { activePage, setActivePage } = navContext;
    const isSidebarCollapsed = layoutContext?.isSidebarCollapsed || false;

    const renderActivePage = () => {
        const props = { onOpenQuoteModal, onGenerateCaseStudy, onOpenDriveModal, onOpenSubscriptionModal, onOpenTaskHubModal, onOpenPaymentModal, onOpenCustomerPortalModal, onOpenAboutModal };
        switch(activePage) {
            case 'devfolio': return <PortfolioPage {...props} />;
            case 'pricing': return <CommercialMarketingSuite onOpenQuoteModal={onOpenQuoteModal} onOpenPaymentModal={onOpenPaymentModal} />;
            case 'crypto': return <CryptoMarketPage onOpenSubscriptionModal={onOpenSubscriptionModal} />;
            case 'pulse': return <PulseSocialFeedPage />;
            case 'store': return <StorePage />;
            case 'forum': return <ForumPage />;
            case 'ecosystem': return <EcosystemPage />;
            case 'docs': return <ClientDocsPage />;
            case 'process': return <MilestonePage onOpenSubscriptionModal={onOpenSubscriptionModal} onOpenPaymentModal={onOpenPaymentModal} onOpenCustomerPortalModal={onOpenCustomerPortalModal} />;
            case 'insights': return <InsightsPage initialArticle={initialArticle} initialTab="articles" />;
            case 'articles': return <InsightsPage initialArticle={initialArticle} initialTab="articles" />;
            case 'learning': return <LearningCenterApp />;
            case 'toolkit': return <ToolkitApp />;
            case 'pitch': return <ProjectPitchPage />;
            case 'whiteboard': return <ArchitectsWhiteboardPage />;
            case 'walkthrough': return <WalkthroughApp />;
            case 'quest': return <TerminalQuestPage />;
            case 'virtualos': return <VirtualOSHubPage />;
            case 'consultant': return <LiveConsultant />;
            case 'profile':
            case 'passport':
                return <ProfilePage />;
            case 'studio':
            case 'ai-studio':
            case 'sentinel-lab':
            case 'lab':
                return <JincxAiStudioPage />;
            case 'stream':
                return <LiveStreamPage />;
            case 'tony-io':
                return <TonyIoPage />;
            default: return <PortfolioPage {...props} />;
        }
    };


    if (activePage === 'tony-io') {
        return <TonyIoPage />;
    }

    return (
        <div className="flex min-h-[100dvh] bg-[var(--bg-primary)] relative overflow-hidden">
            <JincxWatermark opacity={0.035} />
            <Sidebar 
                activePage={activePage} 
                setActivePage={setActivePage}
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                onOpenPersonaModal={onOpenPersonaModal}
                onOpenAboutModal={onOpenAboutModal}
                onOpenQuoteModal={onOpenQuoteModal}
            />
            <div className={`flex-1 flex flex-col ${isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} transition-all duration-300 min-h-0 min-w-0 relative z-10`}>
                <Header 
                    onMenuClick={() => setIsSidebarOpen(true)}
                    pageTitle={PAGE_TITLES[activePage]}
                    onOpenAboutModal={onOpenAboutModal}
                />
                <main className="flex-1 overflow-y-auto">
                    {renderActivePage()}
                    <Footer onOpenLegalModal={onOpenLegalModal} onNavigate={setActivePage} onOpenAboutModal={onOpenAboutModal} />
                </main>
            </div>
        </div>
    );
};

export default SidebarLayout;
