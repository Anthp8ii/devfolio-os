import React, { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { CloseIcon } from '../constants';

export interface TourStep {
    targetId: string;
    title: string;
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
}

interface TourGuideProps {
    isOpen: boolean;
    onClose: () => void;
    steps: TourStep[];
}

const TourGuide: React.FC<TourGuideProps> = ({ isOpen, onClose, steps }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const [style, setStyle] = useState<React.CSSProperties>({
        opacity: 0,
        transform: 'scale(0.95)',
        visibility: 'hidden',
        transition: 'all 0.3s ease-in-out'
    });
    const popoverRef = useRef<HTMLDivElement>(null);

    const step = steps[currentStep];
    const isLastStep = currentStep === steps.length - 1;

    useLayoutEffect(() => {
        if (!isOpen || !step) return;

        const targetElement = document.querySelector(`[data-tour-id="${step.targetId}"]`);
        
        const updatePosition = () => {
            if (!popoverRef.current) return;
            
            const newTargetRect = targetElement?.getBoundingClientRect() || null;
            setTargetRect(newTargetRect);

            const popover = popoverRef.current;
            const popoverRect = popover.getBoundingClientRect();
            
            const margin = 16;
            const { innerWidth: vw, innerHeight: vh } = window;
            const isMobile = vw < 768;
            
            let top, left;

            if (isMobile && newTargetRect) {
                // On mobile, force to top or bottom for better visibility
                 if (newTargetRect.top > vh / 2) {
                    top = margin; // target is low, popover goes high
                } else {
                    top = vh - popoverRect.height - margin; // target is high, popover goes low
                }
                left = vw / 2 - popoverRect.width / 2;

            } else {
                // Desktop positioning
                const position = step.position || 'bottom';
                if (newTargetRect) {
                    switch (position) {
                        case 'top':
                            top = newTargetRect.top - popoverRect.height - margin;
                            left = newTargetRect.left + newTargetRect.width / 2 - popoverRect.width / 2;
                            break;
                        case 'bottom':
                            top = newTargetRect.bottom + margin;
                            left = newTargetRect.left + newTargetRect.width / 2 - popoverRect.width / 2;
                            break;
                        case 'left':
                            top = newTargetRect.top + newTargetRect.height / 2 - popoverRect.height / 2;
                            left = newTargetRect.left - popoverRect.width - margin;
                            break;
                        case 'right':
                        default:
                            top = newTargetRect.top + newTargetRect.height / 2 - popoverRect.height / 2;
                            left = newTargetRect.right + margin;
                            break;
                    }
                } else {
                    // Fallback to center of screen if no target element
                    top = vh / 2 - popoverRect.height / 2;
                    left = vw / 2 - popoverRect.width / 2;
                }
            }
            
            // Universal boundary checks
            if (left < margin) left = margin;
            if (left + popoverRect.width > vw - margin) left = vw - margin - popoverRect.width;
            if (top < margin) top = margin;
            if (top + popoverRect.height > vh - margin) top = vh - margin - popoverRect.height;
            
            setStyle(s => ({ ...s, top: `${top}px`, left: `${left}px`, opacity: 1, transform: 'scale(1)', visibility: 'visible' }));
        };
        
        setStyle(s => ({ ...s, opacity: 0, transform: 'scale(0.95)' }));

        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
            // Wait for scroll animation to finish before positioning
            const timer = setTimeout(updatePosition, 300);
            return () => clearTimeout(timer);
        } else {
            // If no element, position immediately
            updatePosition();
        }

    }, [isOpen, currentStep, step]);


    const handleNext = () => {
        if (!isLastStep) {
            setCurrentStep(s => s + 1);
        } else {
            handleClose();
        }
    };
    
    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(s => s - 1);
        }
    }

    const handleClose = () => {
        setStyle(s => ({...s, opacity: 0, transform: 'scale(0.95)'}));
        setTimeout(onClose, 300);
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[1000]">
            <div
                className="absolute inset-0 bg-black/60 animate-fade-in transition-all duration-300"
                onClick={handleClose}
                style={{
                    clipPath: targetRect
                        ? `path(evenodd, 'M0 0 H ${window.innerWidth} V ${window.innerHeight} H 0 Z M ${targetRect.left - 8} ${targetRect.top - 8} H ${targetRect.right + 8} V ${targetRect.bottom + 8} H ${targetRect.left - 8} Z')`
                        : 'none'
                }}
            />
            <div
                ref={popoverRef}
                className="fixed z-[1002] bg-white dark:bg-slate-800 rounded-lg shadow-xl w-[calc(100vw-2rem)] sm:w-80 max-w-sm p-6"
                style={style}
            >
                <button onClick={handleClose} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><CloseIcon className="w-6 h-6" /></button>
                <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{step.content}</p>
                <div className="flex justify-between items-center mt-6">
                    <span className="text-xs text-slate-500">{currentStep + 1} / {steps.length}</span>
                     <div>
                        {currentStep > 0 &&
                            <button onClick={handleBack} className="text-slate-600 dark:text-slate-400 font-bold py-2 px-4 rounded-md text-sm hover:bg-slate-100 dark:hover:bg-slate-700 mr-2">
                                Back
                            </button>
                        }
                        <button onClick={handleNext} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md text-sm hover:bg-blue-700">
                            {isLastStep ? 'Finish Tour' : 'Next'}
                        </button>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
             `}</style>
        </div>
    );
};

export default TourGuide;