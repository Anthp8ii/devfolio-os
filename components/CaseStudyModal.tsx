
import React from 'react';
import { CloseIcon } from '../constants';

interface CaseStudyModalProps {
    isOpen: boolean;
    onClose: () => void;
    content: string | null;
    isLoading: boolean;
    error: string | null;
    projectTitle: string;
}

const CaseStudyModal: React.FC<CaseStudyModalProps> = ({ isOpen, onClose, content, isLoading, error, projectTitle }) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xl z-50 flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/15 rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] w-full max-w-3xl max-h-[90vh] flex flex-col transform transition-all duration-300 animate-slide-up overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-white/10 flex-shrink-0 bg-slate-50/50 dark:bg-black/30">
                    <div>
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-500">
                            SYSTEM DOSSIER &amp; ARCHITECTURAL ANALYSIS
                        </span>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            {projectTitle}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors" aria-label="Close modal">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </header>

                <div className="flex-grow p-6 sm:p-8 overflow-y-auto custom-scrollbar">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-center py-12">
                            <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider font-mono">Synthesizing Dossier...</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-xs font-mono mt-1">Extracting architectural trade-offs, system boundaries, and code structures.</p>
                        </div>
                    )}
                    {error && (
                        <div className="text-center text-red-400 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl font-mono text-xs">
                            <h3 className="font-bold mb-1">Decryption Interrupt</h3>
                            <p>{error}</p>
                        </div>
                    )}
                    {content && (
                        <div
                            className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    )}
                </div>
                 <footer className="flex-shrink-0 p-4 bg-slate-50 dark:bg-black/40 rounded-b-3xl border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">● PROTOCOL AUTHENTICATED</span>
                    <button onClick={onClose} className="py-2 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-black uppercase tracking-wider transition-all shadow-md">
                        Acknowledge
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default CaseStudyModal;