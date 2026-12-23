import React from 'react';
import StandaloneAppContainer from './StandaloneAppContainer';
import { Article, Project } from '../types';

// Sub-page components
import PulseSocialFeedPage from '../pages/PulseSocialFeedPage';
import StorePage from '../pages/StorePage';
import ForumPage from '../pages/ForumPage';
import EcosystemPage from '../pages/EcosystemPage';
import ClientDocsPage from '../pages/ClientDocsPage';
import MilestonePage from '../pages/MilestonePage';
import InsightsPage from '../pages/InsightsPage';
import LearningCenterApp from '../pages/LearningCenter';
import ToolkitApp from '../pages/ToolkitPage';
import ProjectPitchPage from '../pages/ProjectPitchPage';
import ArchitectsWhiteboardPage from '../pages/ArchitectsWhiteboardPage';
import WalkthroughApp from '../pages/WalkthroughPage';
import TerminalQuestPage from '../pages/TerminalQuestPage';
import VirtualOSHubPage from '../pages/VirtualOSHubPage';
import LiveConsultant from '../pages/LiveConsultant';
import ProfilePage from '../pages/ProfilePage';
import JincxAiStudioPage from '../pages/JincxAiStudioPage';
import CryptoMarketPage from '../pages/CryptoMarketPage';
import LiveStreamPage from '../pages/LiveStreamPage';
import TonyIoPage from '../pages/TonyIoPage';
import CommercialMarketingSuite, { CustomQuotePreset } from './CommercialMarketingSuite';

interface StandaloneAppRendererProps {
  pageId: string;
  onFlipBack: () => void;
  onSwitchApp: (targetPageId: string) => void;
  isFlipping?: boolean;
  initialArticle: Article | null;
  onOpenQuoteModal?: (options?: CustomQuotePreset) => void;
  onGenerateCaseStudy?: (project: Project) => void;
  onOpenDriveModal?: () => void;
  onOpenSubscriptionModal?: () => void;
  onOpenTaskHubModal?: () => void;
  onOpenPaymentModal?: () => void;
  onOpenCustomerPortalModal?: () => void;
  onOpenAboutModal?: () => void;
  onOpenLegalModal?: (tab?: 'cookies' | 'privacy' | 'terms' | 'security') => void;
}

export const StandaloneAppRenderer: React.FC<StandaloneAppRendererProps> = ({
  pageId,
  onFlipBack,
  onSwitchApp,
  isFlipping = false,
  initialArticle,
  onOpenQuoteModal,
  onGenerateCaseStudy,
  onOpenDriveModal,
  onOpenSubscriptionModal,
  onOpenTaskHubModal,
  onOpenPaymentModal,
  onOpenCustomerPortalModal,
  onOpenAboutModal,
  onOpenLegalModal,
}) => {
  const renderAppContent = () => {
    switch (pageId) {
      case 'pricing':
        return (
          <CommercialMarketingSuite
            onOpenQuoteModal={onOpenQuoteModal || (() => {})}
            onOpenPaymentModal={onOpenPaymentModal}
          />
        );
      case 'pulse':
        return <PulseSocialFeedPage isCompact={false} />;
      case 'store':
        return <StorePage />;
      case 'forum':
        return <ForumPage />;
      case 'ecosystem':
        return <EcosystemPage />;
      case 'docs':
        return <ClientDocsPage isCompact={false} />;
      case 'process':
        return (
          <MilestonePage 
            onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})} 
            onOpenPaymentModal={onOpenPaymentModal || (() => {})} 
            onOpenCustomerPortalModal={onOpenCustomerPortalModal || (() => {})} 
          />
        );
      case 'insights':
      case 'articles':
        return <InsightsPage initialArticle={initialArticle} initialTab="articles" />;
      case 'learning':
        return <LearningCenterApp />;
      case 'toolkit':
        return <ToolkitApp />;
      case 'pitch':
        return <ProjectPitchPage />;
      case 'whiteboard':
        return <ArchitectsWhiteboardPage />;
      case 'walkthrough':
        return <WalkthroughApp />;
      case 'quest':
        return <TerminalQuestPage />;
      case 'virtualos':
        return <VirtualOSHubPage />;
      case 'consultant':
        return <LiveConsultant />;
      case 'profile':
      case 'passport':
        return <ProfilePage />;
      case 'crypto':
        return <CryptoMarketPage onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})} />;
      case 'studio':
      case 'ai-studio':
      case 'sentinel-lab':
      case 'lab':
        return <JincxAiStudioPage />;
      case 'stream':
        return <LiveStreamPage />;
      case 'tony-io':
        return <TonyIoPage />;
      default:
        return <PulseSocialFeedPage isCompact={false} />;
    }
  };

  return (
    <StandaloneAppContainer
      pageId={pageId}
      onFlipBack={onFlipBack}
      onSwitchApp={onSwitchApp}
      isFlipping={isFlipping}
    >
      {renderAppContent()}
    </StandaloneAppContainer>
  );
};

export default StandaloneAppRenderer;
