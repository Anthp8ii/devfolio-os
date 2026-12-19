import React, { useEffect } from 'react';
import { CloseIcon } from '../constants';

interface CustomerPortalModalProps {
    isOpen: boolean;
    onClose: () => void;
}

// Fix: Define 'stripe-pricing-table' as a component variable to bypass JSX.IntrinsicElements type checking.
const StripePricingTable: any = 'stripe-pricing-table';

const CustomerPortalModal: React.FC<CustomerPortalModalProps> = ({ isOpen, onClose }) => {
    useEffect(() => {
        if (!isOpen) return;

        // Load Stripe's pricing table script
        const scriptId = 'stripe-pricing-table-script';
        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = "https://js.stripe.com/v3/pricing-table.js";
            script.async = true;
            document.body.appendChild(script);
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'auto';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col transform transition-all duration-300 animate-slide-up"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        Customer Portal
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Close modal">
                        <CloseIcon className="w-7 h-7" />
                    </button>
                </header>
                <div className="flex-grow overflow-auto p-8">
                    {/* Fix: Use the StripePricingTable variable to satisfy TypeScript host element checks on lines 59 and 63. */}
                    <StripePricingTable
                        pricing-table-id="prctbl_1SHlFQQTtiWdK5CNEebrWcu4"
                        publishable-key="pk_live_51JJ5UHQTtiWdK5CN6udK0YWIjo1yttYeaJUZylpdMYQwNrmlvwzIOgNC2bzhUoNr2xFMJv65SgRrJYVbMWQDHIO600iSVB0dXZ"
                    >
                    </StripePricingTable>
                </div>
            </div>
        </div>
    );
};

export default CustomerPortalModal;