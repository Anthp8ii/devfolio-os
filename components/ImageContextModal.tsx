
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CloseIcon, SparklesIcon, CpuChipIcon } from '../constants';

interface ImageContextModalProps {
    isOpen: boolean;
    onClose: () => void;
    query: string;
}

const ImageContextModal: React.FC<ImageContextModalProps> = ({ isOpen, onClose, query }) => {
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [statusLog, setStatusLog] = useState<string>('IDLE');

    useEffect(() => {
        if (isOpen && query) {
            generateContextVisual();
        } else {
            setGeneratedImage(null);
            setError(null);
            setStatusLog('IDLE');
        }
    }, [isOpen, query]);

    const generateContextVisual = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setStatusLog('UPLINK_INITIATED');

        if (!process.env.API_KEY) {
            setError("API_KEY not configured. Neural visualization offline.");
            setIsLoading(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            setStatusLog('QUERYING_NEURAL_CORE');
            const prompt = `A professional, high-fidelity technical visualization of: "${query}". Style: Clean modern enterprise software, minimalist UI, slightly futuristic aesthetic, high-contrast. No human faces. 16:9 aspect ratio. Focus on clarity and technical accuracy.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                  parts: [{ text: prompt }],
                },
                config: {
                  imageConfig: {
                    aspectRatio: '16:9',
                  },
                },
            });

            setStatusLog('RENDERING_SYNTHETIC_SIGNAL');
            const candidate = response.candidates?.[0];
            if (candidate?.content?.parts) {
                const imagePart = candidate.content.parts.find(part => part.inlineData);
                if (imagePart?.inlineData?.data) {
                    const base64EncodeString: string = imagePart.inlineData.data;
                    setGeneratedImage(`data:image/png;base64,${base64EncodeString}`);
                    setStatusLog('SYNTHESIS_COMPLETE');
                } else {
                    throw new Error("EMPTY_DATA_PART");
                }
            } else {
                throw new Error("CANDIDATE_REJECTION");
            }

        } catch (err) {
            console.error("Neural Visualization Error:", err);
            setError("The visual signal could not be synthesized. Please try another context.");
            setStatusLog('ERROR_STATE');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-[1000] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="relative bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-200 dark:border-indigo-500/30 transform transition-all animate-slide-up"
                onClick={e => e.stopPropagation()}
            >
                <div className="absolute top-6 right-8 z-20">
                    <button onClick={onClose} className="p-2 bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 rounded-full transition-colors">
                        <CloseIcon className="w-6 h-6 text-slate-800 dark:text-white" />
                    </button>
                </div>

                <div className="flex flex-col lg:flex-row h-full">
                    {/* Visual Area */}
                    <div className="lg:w-2/3 aspect-video bg-slate-100 dark:bg-black relative flex items-center justify-center group">
                        {isLoading ? (
                            <div className="flex flex-col items-center gap-6">
                                <div className="relative">
                                    <div className="w-24 h-24 border-2 border-indigo-500/20 rounded-full animate-[spin_3s_linear_infinite]"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <SparklesIcon className="w-10 h-10 text-indigo-500 animate-pulse" />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-black uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400">Synthesizing Intel</p>
                                    <p className="text-[10px] font-mono text-slate-400 mt-2">ALLOCATING_NEURAL_RESOURCES...</p>
                                </div>
                            </div>
                        ) : generatedImage ? (
                            <>
                                <img src={generatedImage} alt={query} className="w-full h-full object-cover animate-fade-in" />
                                <div className="absolute bottom-4 left-6 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg text-[9px] font-mono text-white/70 uppercase tracking-widest border border-white/10">
                                    Source: JINCX_NEURAL_FORGE_GEN_2.5
                                </div>
                            </>
                        ) : error ? (
                            <div className="text-center px-10">
                                <CpuChipIcon className="w-16 h-16 text-red-500/50 mx-auto mb-4" />
                                <p className="text-red-500 font-bold uppercase tracking-widest text-sm">{error}</p>
                            </div>
                        ) : null}
                    </div>

                    {/* Detail Area */}
                    <div className="lg:w-1/3 p-8 flex flex-col justify-between bg-slate-50 dark:bg-slate-900 border-l border-slate-200 dark:border-indigo-500/20">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-6">
                                <SparklesIcon className="w-3 h-3 text-indigo-500" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Contextual_Visual</span>
                            </div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase leading-tight mb-4 tracking-tighter">
                                {query}
                            </h3>
                            <div className="h-px w-full bg-slate-200 dark:bg-white/10 mb-6"></div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                                "This technical sample demonstrates the architectural implementation of the discussed protocol. Intel is synthesized using active learning clusters to ensure 2026-standard visual parity."
                            </p>
                        </div>

                        <div className="mt-8">
                             <div className="flex justify-between text-[8px] font-mono text-slate-400 uppercase mb-2">
                                <span>Kernel_Log</span>
                                <span className={error ? 'text-red-500' : 'text-green-500'}>{statusLog}</span>
                            </div>
                            <div className="h-1 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-700 ${error ? 'bg-red-500' : 'bg-indigo-500'}`} 
                                    style={{ width: isLoading ? '70%' : (error ? '100%' : (generatedImage ? '100%' : '0%')) }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageContextModal;
