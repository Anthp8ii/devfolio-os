
import React, { useContext } from 'react';
import MilestoneApp from '../components/MilestoneApp';
import { NavigationContext } from '../App';

interface MilestonePageProps {
    onOpenSubscriptionModal: () => void;
    onOpenPaymentModal: () => void;
    onOpenCustomerPortalModal: () => void;
}

const MilestonePage: React.FC<MilestonePageProps> = ({ 
    onOpenSubscriptionModal, 
    onOpenPaymentModal, 
    onOpenCustomerPortalModal 
}) => {
    const navContext = useContext(NavigationContext);

    const handleExit = () => {
        // Navigate to portfolio, which is the "home" page.
        navContext?.setActivePage('portfolio');
    };

    const handleNavigate = (page: string) => {
        navContext?.setActivePage(page);
    };

    return (
        <MilestoneApp 
            onExit={handleExit} 
            onNavigate={handleNavigate}
            onOpenSubscriptionModal={onOpenSubscriptionModal}
            onOpenPaymentModal={onOpenPaymentModal}
            onOpenCustomerPortalModal={onOpenCustomerPortalModal}
        />
    );
};

export default MilestonePage;
