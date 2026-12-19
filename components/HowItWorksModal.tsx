
import React from 'react';
import { CloseIcon, BookOpenIcon, LightbulbIcon, CheckSquareIcon } from '../constants';

interface HowItWorksModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl p-8 transform transition-all"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Close modal"
                >
                    <CloseIcon className="w-7 h-7" />
                </button>

                <h2 className="text-3xl font-bold text-center mb-6 text-slate-900 dark:text-slate-100">
                    How the Learning Center Works
                </h2>
                
                <div className="space-y-6 text-slate-600 dark:text-slate-300">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-500">
                            <BookOpenIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">1. Choose a Course</h3>
                            <p>Browse the available courses and click "Start Learning" on any topic that interests you. This will take you to the dedicated course page.</p>
                        </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-500">
                           <LightbulbIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">2. Learn with an AI Tutor</h3>
                            <p>On the course page, you'll find an AI Assistant. Ask it any question about the course material. It's trained to provide explanations, examples, and help you understand complex concepts.</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-500">
                            <CheckSquareIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">3. Check Your Knowledge</h3>
                            <p>When you feel confident, use the "Knowledge Check" feature. The AI will generate a unique multiple-choice question to test your understanding and provide instant feedback.</p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button
                        onClick={onClose}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-full transition-all duration-300"
                    >
                        Got It, Let's Learn!
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HowItWorksModal;