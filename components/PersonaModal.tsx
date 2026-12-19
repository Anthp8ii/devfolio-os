import React, { useContext } from 'react';
import { PersonaContext } from '../App';
import { CloseIcon, SparklesIcon, CpuChipIcon } from '../constants';

const PersonaModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const personaContext = useContext(PersonaContext);
    
    if (!isOpen) return null;

    const handleSelectPersona = (persona: string) => {
        personaContext?.changePersona(persona);
    };
    
    const personas = [
        { name: 'Professional Gloss', value: 'professional', description: 'Luminous sapphire & indigo glass finish for executive clarity.', swatch: 'from-indigo-500 via-blue-500 to-cyan-400' },
        { name: 'Cyberpunk Neon', value: 'hacker', description: 'High-gloss matrix phosphor, glitch optics, and neon bevels.', swatch: 'from-emerald-400 via-green-500 to-teal-500' },
        { name: 'Minimalist Pearl', value: 'creative', description: 'Pure porcelain gloss, crisp specular edges, and zero distraction.', swatch: 'from-slate-700 via-slate-900 to-black' },
        { name: 'Retro Amber CRT', value: 'retro', description: 'Warm amber vacuum-tube glow with vintage glass curvature.', swatch: 'from-amber-400 via-orange-500 to-yellow-500' },
        { name: 'Deep Crystal Glass', value: 'glass', description: 'Frosted multi-layer refraction, deep blurs, and cyan highlights.', swatch: 'from-cyan-400 via-sky-500 to-indigo-600' },
    ];

    return (
        <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" 
            onClick={onClose} 
            role="dialog" 
            aria-modal="true"
        >
            <div 
                className="relative glass-morphism bg-[var(--bg-secondary)] rounded-3xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-slide-up border border-[var(--border-primary)] overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Top Specular Gloss Highlight Bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-purple-500 opacity-90" />

                <button 
                    onClick={onClose} 
                    className="absolute top-5 right-5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] z-10" 
                    aria-label="Close modal"
                >
                    <CloseIcon className="w-7 h-7" />
                </button>
                <div className="p-8">
                     <h2 className="text-2xl font-black text-center text-[var(--text-primary)] mb-2">Select Gloss Color Theme &amp; Persona</h2>
                     <p className="text-xs text-center text-[var(--text-secondary)] mb-6">Each theme applies custom specular highlights, ambient light refraction, and surface gloss.</p>
                     
                     {personaContext?.isPersonaLoading ? (
                        <div className="flex flex-col items-center justify-center h-48">
                            <CpuChipIcon className="w-16 h-16 text-[var(--text-accent)] animate-pulse-slow" />
                            <p className="mt-4 text-[var(--text-secondary)]">Applying glossy theme shaders...</p>
                        </div>
                     ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {personas.map(p => (
                                <button 
                                    key={p.value}
                                    onClick={() => handleSelectPersona(p.value)}
                                    className={`relative overflow-hidden p-5 border-2 rounded-2xl text-left transition-all duration-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] hover:-translate-y-0.5
                                        ${personaContext?.persona === p.value 
                                            ? 'border-[var(--accent-primary)] bg-[var(--bg-tertiary)] shadow-lg' 
                                            : 'border-[var(--border-primary)] hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-tertiary)]'
                                        }`}
                                >
                                    <div className={`w-10 h-3 rounded-full bg-gradient-to-r ${p.swatch} mb-3 shadow-inner`} />
                                    <h3 className="font-bold text-sm text-[var(--text-primary)]">{p.name}</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{p.description}</p>
                                </button>
                            ))}
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default PersonaModal;