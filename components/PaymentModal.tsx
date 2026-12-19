import React, { useState, useEffect } from 'react';
import { CloseIcon, PaymentIcon, StripeIcon, CashAppIcon, ZelleIcon } from '../constants';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type PaymentMethod = 'stripe' | 'cashapp' | 'zelle';

// Fix: Define 'stripe-buy-button' as a component variable to bypass JSX.IntrinsicElements type checking.
const StripeBuyButton: any = 'stripe-buy-button';

const TabButton: React.FC<{
    method: PaymentMethod,
    icon: React.ReactNode,
    label: string,
    activeTab: PaymentMethod,
    setActiveTab: (method: PaymentMethod) => void
}> = ({ method, icon, label, activeTab, setActiveTab }) => {
    const isActive = activeTab === method;
    const activeClasses = {
        stripe: 'border-b-indigo-500 text-indigo-600 dark:text-indigo-400',
        cashapp: 'border-b-green-500 text-green-600 dark:text-green-400',
        zelle: 'border-b-purple-500 text-purple-600 dark:text-purple-400',
    };
    return (
        <button
            onClick={() => setActiveTab(method)}
            className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-semibold border-b-2 transition-all duration-200 ${
                isActive
                    ? activeClasses[method]
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
};

const StripeContent: React.FC = () => (
    <div className="animate-fade-in flex flex-col items-center justify-center min-h-[250px] text-center">
        <StripeIcon className="w-16 h-16 text-indigo-500 mb-4" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Initial Web App Design &amp; Layout - $250</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 mb-6">This one-time payment covers the initial design phase for your web application. This includes wireframing, user flow mapping, and a high-fidelity mockup, providing a solid blueprint before development begins.</p>
        {/* Fix: Use the StripeBuyButton variable to satisfy TypeScript host element checks on lines 45 and 49. */}
        <StripeBuyButton
          buy-button-id="buy_btn_1SHQh6QTtiWdK5CNngo0s6TL"
          publishable-key="pk_live_51JJ5UHQTtiWdK5CN6udK0YWIjo1yttYeaJUZylpdMYQwNrmlvwzIOgNC2bzhUoNr2xFMJv65SgRrJYVbMWQDHIO600iSVB0dXZ"
        >
        </StripeBuyButton>
    </div>
);

const CashAppContent: React.FC = () => (
    <div className="animate-fade-in text-center min-h-[250px] flex flex-col items-center justify-center">
        <CashAppIcon className="w-16 h-16 text-green-500 mb-4" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-4">Pay with Cash App</h3>
        <img 
            src="https://storage.googleapis.com/anthp8portfolio/mycashapp.jpg" 
            alt="Cash App QR Code" 
            className="w-48 h-48 rounded-lg shadow-md border-4 border-white dark:border-slate-700"
        />
        <p className="text-slate-600 dark:text-slate-400 mt-4 text-sm">
            Scan the code above or send to <br/>
            <strong className="font-mono text-lg text-green-600 dark:text-green-400">$AnthPate</strong>
        </p>
    </div>
);

const ZelleContent: React.FC = () => (
    <div className="animate-fade-in text-center min-h-[250px] flex flex-col items-center justify-center">
        <ZelleIcon className="w-16 h-16 text-purple-600 dark:text-purple-500 mb-4" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-4">Pay with Zelle®</h3>
        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg w-full text-left">
            <div className="mb-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">Recipient Name:</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">Anthony Pate II</p>
            </div>
            <div className="space-y-3">
                <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Zelle Email:</p>
                    <p className="font-semibold font-mono text-purple-600 dark:text-purple-400">anthonypatejr@gmail.com</p>
                </div>
                <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Zelle Phone Number:</p>
                    <p className="font-semibold font-mono text-purple-600 dark:text-purple-400">678 822 4737</p>
                </div>
            </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">Send payment via your banking app using the details above.</p>
    </div>
);

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState<PaymentMethod>('stripe');

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = 'auto';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose}>
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm transform transition-all duration-300 animate-slide-up" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <PaymentIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Make a Payment</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Close modal">
                        <CloseIcon className="w-7 h-7" />
                    </button>
                </header>

                <div className="flex border-b border-slate-200 dark:border-slate-800">
                    <TabButton method="stripe" icon={<StripeIcon className="w-5 h-5" />} label="Card" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <TabButton method="cashapp" icon={<CashAppIcon className="w-5 h-5" />} label="Cash App" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <TabButton method="zelle" icon={<ZelleIcon className="w-5 h-5" />} label="Zelle" activeTab={activeTab} setActiveTab={setActiveTab} />
                </div>
                
                <div className="p-6">
                    {activeTab === 'stripe' && <StripeContent />}
                    {activeTab === 'cashapp' && <CashAppContent />}
                    {activeTab === 'zelle' && <ZelleContent />}
                </div>
            </div>
        </div>
    );
};