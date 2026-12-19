import React, { useState, useEffect, useMemo } from 'react';
import { CloseIcon, CheckCircleIcon, BlueprintIcon, SparklesIcon, UsersIcon, BoltIcon, ArrowLeftIcon, LayoutTemplateIcon, CheckIcon } from '../constants';
import ProjectDiscoveryChat from './ProjectDiscoveryChat';

interface QuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialOptions?: {
        selectedLayout?: string;
        prefilledBudget?: string;
        prefilledMessage?: string;
        enableWeb?: boolean;
        enableMarketing?: boolean;
    };
}

interface ProjectBrief {
    summary: string;
    services: string[];
    features: string[];
    layout: string;
    idea?: string;
    fullBrief?: any;
}

const initialFormData = {
    services: {
        web: false,
        marketing: false,
        learning: false,
    },
    webDetails: {
        projectType: '',
        features: [] as string[],
        baseLayout: '',
        designState: '',
        projectSize: '',
    },
    marketingDetails: {
        goals: [] as string[],
    },
    learningDetails: {
        moduleFeatures: [] as string[],
    },
    projectInfo: {
        budget: '',
        timeline: '',
    },
    contact: {
        name: '',
        email: '',
        company: '',
        phone: '',
        message: '',
    },
};

export const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose, initialOptions }) => {
    const [step, setStep] = useState(-1); // Start at -1 for Intent Selection
    const [formData, setFormData] = useState(initialFormData);
    const [isLoading, setIsLoading] = useState(false);
    const [projectBrief, setProjectBrief] = useState<ProjectBrief | null>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';

            const newFormData = JSON.parse(JSON.stringify(initialFormData));
            let startStep = -1;

            if (initialOptions?.selectedLayout) {
                newFormData.services.web = initialOptions.enableWeb ?? true;
                newFormData.services.marketing = initialOptions.enableMarketing ?? false;
                newFormData.webDetails.baseLayout = initialOptions.selectedLayout;
                if (initialOptions.prefilledBudget) {
                    newFormData.projectInfo.budget = initialOptions.prefilledBudget;
                }
                if (initialOptions.prefilledMessage) {
                    newFormData.contact.message = initialOptions.prefilledMessage;
                    startStep = 3; // Jump straight to contact & confirmation when full pay meter breakdown is pre-filled
                } else {
                    startStep = 2;
                }
            }

            setFormData(newFormData);
            setStep(startStep);
            setProjectBrief(null);

        } else {
             document.body.style.overflow = 'auto';
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'auto';
        };
    }, [isOpen, initialOptions, onClose]);
    
    const handleClose = () => {
        onClose();
    };

    const handleDiscoveryComplete = (brief: ProjectBrief) => {
        setProjectBrief(brief);
        // Pre-fill the form based on the AI's analysis
        setFormData(prev => {
            const newFormData = { ...prev };
            // Pre-select services
            brief.services.forEach(service => {
                if (service in newFormData.services) {
                    (newFormData.services as any)[service] = true;
                }
            });
            // Pre-select web features
            if (newFormData.services.web) {
                newFormData.webDetails.features = brief.features;
                newFormData.webDetails.baseLayout = brief.layout;
            }
            return newFormData;
        });
        setStep(2); // Move to the details step, skipping service selection
    };

    const handleServiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({...prev, services: {...prev.services, [name]: checked }}));
    };

    const handleDetailChange = (type: 'webDetails' | 'marketingDetails' | 'learningDetails' | 'projectInfo', key: string, value: any) => {
        setFormData(prev => ({ ...prev, [type]: { ...prev[type], [key]: value } }));
    };
    
    const handleCheckboxGroupChange = (type: 'webDetails' | 'marketingDetails' | 'learningDetails', key: 'features' | 'goals' | 'moduleFeatures', value: string) => {
        const currentValues = formData[type][key] as string[];
        const newValues = currentValues.includes(value) 
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value];
        handleDetailChange(type, key, newValues);
    };

    const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, contact: {...prev.contact, [name]: value }}));
    }

    const [submissionResult, setSubmissionResult] = useState<{ referenceId?: string; emailDispatch?: any } | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        const payload = {
            contact: formData.contact,
            services: formData.services,
            projectInfo: formData.projectInfo,
            webDetails: formData.webDetails,
            marketingDetails: formData.marketingDetails,
            learningDetails: formData.learningDetails,
            message: formData.contact.message,
            projectBrief
        };

        try {
            const response = await fetch("/api/quote", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (response.ok && result.success) {
                setSubmissionResult({
                    referenceId: result.referenceId,
                    emailDispatch: result.emailDispatch
                });
                setStep(4); // Success step
            } else {
                console.error('API /api/quote error:', result);
                alert(result.message || 'There was a problem submitting your request. Please try again.');
            }
        } catch (error) {
            console.error('Network error submitting quote:', error);
            alert('A network error occurred while connecting to the email service pipeline. Please check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    }

    const isStep1Valid = useMemo(() => Object.values(formData.services).some(s => s), [formData.services]);
    const isStep3Valid = useMemo(() => formData.contact.name && formData.contact.email.includes('@'), [formData.contact]);


    const progress = useMemo(() => {
        if (step === -1) return 10;
        if (step === 0) return 30;
        if (step === 1) return 50;
        if (step === 2) return 70;
        if (step === 3) return 90;
        if (step === 4) return 100;
        return 0;
    }, [step]);

    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" onClick={handleClose} role="dialog" aria-modal="true">
            <div className="relative bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-slide-up border border-slate-200 dark:border-white/10 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <button onClick={handleClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-20" aria-label="Close modal">
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                {step === 4 ? (
                    <div className="p-10 text-center">
                        <div className="w-20 h-20 bg-green-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                            <CheckCircleIcon className="w-10 h-10 text-green-500"/>
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Transmission Received</h2>
                        <p className="text-xs font-mono text-indigo-500 font-bold uppercase tracking-widest mb-6">
                            REFERENCE_ID: <span className="bg-indigo-500/10 px-3 py-1 rounded-md text-indigo-600 dark:text-indigo-400">{submissionResult?.referenceId || 'PRJ-RECORDED'}</span>
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto font-medium leading-relaxed">
                            Your project journey data has been captured and routed through the SendGrid / Twilio integration pipeline. Expect a response within 1 sync cycle (24h).
                        </p>
                        
                        <div className="p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl mb-8 text-left max-w-md mx-auto space-y-2 text-xs font-mono">
                            <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                <span>PIPELINE_STATUS:</span>
                                <span className="text-green-500 font-bold">DISPATCHED</span>
                            </div>
                            <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                <span>EMAIL_GATEWAY:</span>
                                <span className="text-slate-700 dark:text-slate-200 uppercase font-bold">{submissionResult?.emailDispatch?.provider || 'SENDGRID/TWILIO'}</span>
                            </div>
                        </div>

                        <button onClick={handleClose} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-xs py-4 px-10 rounded-full shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">Close & Return to Hub</button>
                    </div>
                ) : (
                    <div className="flex flex-col h-full max-h-[90vh]">
                        <div className="p-8 pb-4">
                            <div className="flex items-center gap-4 mb-6">
                                {step > -1 && (
                                    <button onClick={() => setStep(step === 0 ? -1 : step === 3 && formData.services.web === false && formData.services.marketing === false && formData.services.learning === false ? -1 : step - 1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                                        <ArrowLeftIcon className="w-5 h-5" />
                                    </button>
                                )}
                                <div className="flex-1">
                                    <h2 className="text-xs font-black text-indigo-500 uppercase tracking-[0.3em]">Project_Init_Sequence</h2>
                                    <div className="w-full bg-slate-100 dark:bg-white/5 rounded-full h-1 mt-2 overflow-hidden">
                                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-1 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-10 pb-10 flex-1 overflow-y-auto no-scrollbar">
                           {step === -1 && (
                                <div className="animate-fade-in space-y-6">
                                    <div className="text-left mb-6">
                                        <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Start Your Project</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">How would you like to begin? Configure your flexible budget &amp; usage meter or message Anthony directly.</p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3.5">
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                onClose();
                                                window.dispatchEvent(new CustomEvent('jincx-open-standalone-app', { detail: { appId: 'pricing' } }));
                                            }}
                                            className="group relative flex items-center gap-5 p-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border-2 border-emerald-500/40 rounded-[2.5rem] hover:border-emerald-500 hover:from-emerald-500/20 hover:to-indigo-500/20 transition-all text-left shadow-lg shadow-emerald-500/5"
                                        >
                                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform shrink-0">
                                                <BoltIcon className="w-8 h-8" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Built Around Your Budget (Pay Scale &amp; Meter)</h4>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest">⟲ 3D App</span>
                                                </div>
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-bold">START FROM $300 • PAY-AS-YOU-GO, WEEKLY OR MONTHLY</p>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Flip into the interactive Pay Scale, $300 Starter Bridge, 5-Channel Usage Meter &amp; Brand Sandbox to build your project plan.</p>
                                            </div>
                                        </button>

                                        <button 
                                            type="button" 
                                            onClick={() => setStep(0)}
                                            className="group relative flex items-center gap-6 p-5 bg-indigo-50 dark:bg-white/5 border-2 border-indigo-100 dark:border-white/10 rounded-[2.5rem] hover:border-indigo-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left"
                                        >
                                            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform shrink-0">
                                                <SparklesIcon className="w-8 h-8" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Help Me Brainstorm</h4>
                                                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 font-bold">BEST FOR: Vague ideas or new concepts</p>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Chat with our interactive scope assistant to turn your rough vision into a specific project plan.</p>
                                            </div>
                                        </button>
                                        
                                        <button 
                                            type="button" 
                                            onClick={() => setStep(1)}
                                            className="group relative flex items-center gap-6 p-5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2.5rem] hover:border-blue-500/50 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left"
                                        >
                                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform shrink-0">
                                                <BlueprintIcon className="w-8 h-8" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">I Have a Requirement</h4>
                                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5 font-bold">BEST FOR: Specific business needs</p>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Select the exact web application features and marketing services you need.</p>
                                            </div>
                                        </button>

                                        <button 
                                            type="button" 
                                            onClick={() => setStep(3)}
                                            className="group relative flex items-center gap-6 p-5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2.5rem] hover:border-purple-500/50 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left"
                                        >
                                            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform shrink-0">
                                                <UsersIcon className="w-8 h-8" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Talk to a Human</h4>
                                                <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5 font-bold">BEST FOR: Deep consulting or custom work</p>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Send a direct message and schedule a consultation call.</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                           )}

                           {step === 0 && (
                                <ProjectDiscoveryChat 
                                    onComplete={handleDiscoveryComplete}
                                    onSkip={() => setStep(1)}
                                />
                           )}
                           
                            {step === 1 && (
                                <div className="animate-fade-in">
                                    {projectBrief && (
                                        <div className="mb-8 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-[2rem] relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                                            <h4 className="flex items-center gap-2 font-black text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3"><SparklesIcon className="w-4 h-4"/> Neural_Snapshot</h4>
                                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{projectBrief.summary}</p>
                                        </div>
                                    )}
                                    <h3 className="font-black text-xl mb-6 text-slate-900 dark:text-white uppercase tracking-tighter">Select Foundations</h3>
                                    <div className="grid grid-cols-1 gap-3">
                                        <label className="group flex items-center p-5 border-2 rounded-[2rem] cursor-pointer transition-all border-slate-100 dark:border-white/5 hover:border-indigo-500/30 has-[:checked]:bg-indigo-500/5 has-[:checked]:border-indigo-500 shadow-sm">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${formData.services.web ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                                                <BoltIcon className="w-5 h-5" />
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <span className="block font-bold text-sm text-slate-900 dark:text-white">Web App Engineering</span>
                                                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-mono">PORTAL_ECOSYSTEM</span>
                                            </div>
                                            <input type="checkbox" name="web" checked={formData.services.web} onChange={handleServiceChange} className="hidden"/>
                                            <div className={`w-5 h-5 rounded-full border-2 transition-all ${formData.services.web ? 'bg-indigo-500 border-indigo-500' : 'border-slate-300 dark:border-white/10'}`}>
                                                {formData.services.web && <CheckIcon className="w-4 h-4 text-white" />}
                                            </div>
                                        </label>

                                        <label className="group flex items-center p-5 border-2 rounded-[2rem] cursor-pointer transition-all border-slate-100 dark:border-white/5 hover:border-blue-500/30 has-[:checked]:bg-blue-500/5 has-[:checked]:border-blue-500 shadow-sm">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${formData.services.marketing ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                                                <LayoutTemplateIcon className="w-5 h-5" />
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <span className="block font-bold text-sm text-slate-900 dark:text-white">Marketing Analytics Hub</span>
                                                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-mono">GROWTH_ENGINE</span>
                                            </div>
                                            <input type="checkbox" name="marketing" checked={formData.services.marketing} onChange={handleServiceChange} className="hidden"/>
                                            <div className={`w-5 h-5 rounded-full border-2 transition-all ${formData.services.marketing ? 'bg-blue-500 border-blue-500' : 'border-slate-300 dark:border-white/10'}`}>
                                                {formData.services.marketing && <CheckIcon className="w-4 h-4 text-white" />}
                                            </div>
                                        </label>

                                        <label className="group flex items-center p-5 border-2 rounded-[2rem] cursor-pointer transition-all border-slate-100 dark:border-white/5 hover:border-purple-500/30 has-[:checked]:bg-purple-500/5 has-[:checked]:border-purple-500 shadow-sm">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${formData.services.learning ? 'bg-purple-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                                                <SparklesIcon className="w-5 h-5" />
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <span className="block font-bold text-sm text-slate-900 dark:text-white">AI Learning Architecture</span>
                                                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-mono">KNOWLEDGE_BASE</span>
                                            </div>
                                            <input type="checkbox" name="learning" checked={formData.services.learning} onChange={handleServiceChange} className="hidden"/>
                                            <div className={`w-5 h-5 rounded-full border-2 transition-all ${formData.services.learning ? 'bg-purple-500 border-purple-500' : 'border-slate-300 dark:border-white/10'}`}>
                                                {formData.services.learning && <CheckIcon className="w-4 h-4 text-white" />}
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="animate-fade-in space-y-8">
                                    <h3 className="font-black text-xl mb-6 text-slate-900 dark:text-white uppercase tracking-tighter">Specify Directives</h3>
                                    {formData.webDetails.baseLayout && (
                                         <div className="bg-indigo-500/10 p-4 rounded-[1.5rem] border border-indigo-500/20 flex items-center gap-3">
                                            <div className="p-2 bg-indigo-500 text-white rounded-lg">
                                                <BlueprintIcon className="w-4 h-4" />
                                            </div>
                                            <p className="font-bold text-xs text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">Suggested: {formData.webDetails.baseLayout}</p>
                                        </div>
                                    )}

                                    <form className="space-y-8">
                                    {formData.services.web && (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-3">
                                                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                                <h4 className="font-black text-xs text-slate-400 uppercase tracking-[0.2em]">Web_Parameters</h4>
                                            </div>
                                             <div>
                                                <p className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-wider mb-4">Project Magnitude</p>
                                                <div className="space-y-2">
                                                    {['Small (1-5 pages)', 'Medium (5-15 pages)', 'Large (SaaS / Enterprise)'].map(type => (
                                                        <label key={type} className="flex items-center gap-3 cursor-pointer group">
                                                            <div className="relative">
                                                                <input type="radio" name="projectSize" value={type} checked={formData.webDetails.projectSize === type} onChange={(e) => handleDetailChange('webDetails', 'projectSize', e.target.value)} className="peer sr-only" />
                                                                <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-white/10 peer-checked:border-indigo-500 peer-checked:bg-indigo-500 transition-all"></div>
                                                                <div className="absolute inset-0 w-4 h-4 rounded-full bg-indigo-500 scale-0 peer-checked:scale-50 transition-transform"></div>
                                                            </div>
                                                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{type}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                             
                                            <div>
                                                <p className="text-xs font-black text-slate-800 dark:text-slate-300 uppercase tracking-wider mb-4">Included Experiences</p>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {[
                                                        { id: 'Auth', label: 'User Login' },
                                                        { id: 'Payment', label: 'Payments' },
                                                        { id: 'Dashboard', label: 'Admin Portal' },
                                                        { id: 'Real-time', label: 'Live Chat' },
                                                        { id: 'AI-Logic', label: 'Smart Engine' },
                                                        { id: 'CMS', label: 'Editor Mode' }
                                                    ].map(feature => (
                                                        <label key={feature.id} className="flex items-center gap-3 cursor-pointer group">
                                                            <input type="checkbox" checked={formData.webDetails.features.includes(feature.id)} onChange={() => handleCheckboxGroupChange('webDetails', 'features', feature.id)} className="peer sr-only" />
                                                            <div className="w-10 h-10 rounded-2xl border-2 border-slate-100 dark:border-white/5 peer-checked:border-indigo-500/50 peer-checked:bg-indigo-500 transition-all flex items-center justify-center relative overflow-hidden group/box shrink-0">
                                                                <div className="absolute inset-0 bg-indigo-500 opacity-0 peer-checked:opacity-20 animate-pulse"></div>
                                                                <CheckIcon className="w-5 h-5 text-slate-300 dark:text-white/20 peer-checked:text-white scale-75 peer-checked:scale-110 transition-transform relative z-10" />
                                                            </div>
                                                            <div className="flex flex-col gap-0.5 items-start">
                                                                <span className="text-[10px] font-black group-hover:text-indigo-500 transition-colors uppercase tracking-widest leading-none">{feature.label}</span>
                                                                <span className={`text-[8px] font-bold uppercase tracking-[0.2em] opacity-40 peer-checked:opacity-100 ${formData.webDetails.features.includes(feature.id) ? 'text-indigo-500' : 'text-slate-400'}`}>
                                                                    {formData.webDetails.features.includes(feature.id) ? 'NODE_LOCKED' : 'AVAILABLE'}
                                                                </span>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-3">
                                            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                                            <h4 className="font-black text-xs text-slate-400 uppercase tracking-[0.2em]">Budget_Matrix</h4>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['< $2k', '$2k - $10k', '$10k - $25k', '$25k+'].map(budget => (
                                                <label key={budget} className={`flex items-center justify-center p-3 border-2 rounded-2xl cursor-pointer transition-all text-[10px] font-black uppercase tracking-widest ${formData.projectInfo.budget === budget ? 'bg-purple-500 border-purple-500 text-white' : 'border-slate-100 dark:border-white/5 text-slate-500 hover:border-purple-500/30'}`}>
                                                    <input type="radio" name="budget" value={budget} checked={formData.projectInfo.budget === budget} onChange={(e) => handleDetailChange('projectInfo', 'budget', e.target.value)} className="sr-only" />
                                                    {budget}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    </form>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="animate-fade-in space-y-8">
                                    <div className="text-left mb-6">
                                        <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Auth Gateway</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Identify yourself to finalize the sync.</p>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="group">
                                            <label htmlFor="name" className="block text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 ml-4 transition-colors group-focus-within:text-indigo-500">Subject_Name</label>
                                            <input type="text" name="name" id="name" required value={formData.contact.name} onChange={handleContactChange} className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 p-4 rounded-2xl text-sm focus:border-indigo-500 outline-none transition-all dark:text-white font-medium" placeholder="E.G. JOHN DOE" />
                                        </div>
                                        <div className="group">
                                            <label htmlFor="email" className="block text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 ml-4 transition-colors group-focus-within:text-indigo-500">Comms_Uplink</label>
                                            <input type="email" name="email" id="email" required value={formData.contact.email} onChange={handleContactChange} className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 p-4 rounded-2xl text-sm focus:border-indigo-500 outline-none transition-all dark:text-white font-medium" placeholder="SUBJECT@DOMAIN.COM" />
                                        </div>
                                        <div className="group">
                                            <label htmlFor="message" className="block text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 ml-4 transition-colors group-focus-within:text-indigo-500">Additional_Context</label>
                                            <textarea name="message" id="message" rows={3} value={formData.contact.message} onChange={handleContactChange} className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 p-4 rounded-2xl text-sm focus:border-indigo-500 outline-none transition-all dark:text-white font-medium resize-none" placeholder="OPTIONAL_DIRECTIVES..."></textarea>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-8 bg-slate-50/50 dark:bg-white/5 mt-auto border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
                            {step > -1 && (
                                <button type="button" onClick={() => setStep(s => s - 1)} className="py-4 px-8 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 transition-all">Back</button>
                            )}
                            <div className="flex-1"></div>
                            {step > -1 && step < 3 && (
                                <button type="button" onClick={() => setStep(s => s + 1)} disabled={(step === 1 && !isStep1Valid)} className="py-4 px-12 rounded-full bg-indigo-600 text-white font-black uppercase tracking-[0.2em] text-[10px] hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:bg-slate-300 dark:disabled:bg-white/5 active:scale-95 transition-all">Continue</button>
                            )}
                            {step === 3 && (
                                <button onClick={(e) => { e.preventDefault(); handleSubmit(e as any); }} disabled={!isStep3Valid || isLoading} className="py-4 px-12 rounded-full bg-emerald-600 text-white font-black uppercase tracking-[0.2em] text-[10px] hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 disabled:bg-slate-300 dark:disabled:bg-white/5 active:scale-95 transition-all">
                                    {isLoading ? 'SYNCING...' : 'INIT_PROJECT'}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};