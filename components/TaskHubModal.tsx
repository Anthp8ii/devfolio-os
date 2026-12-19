
import React, { useState, useEffect, useMemo } from 'react';
import { CloseIcon, CheckCircleIcon, BriefcaseIcon, BoltIcon, CalendarIcon, ReactIcon, PenToolIcon, ServerCogIcon, FileCodeIcon, BugIcon, ServerIcon, FileTextIcon } from '../constants';

interface TaskHubModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SKILLS = [
    { id: 'react', name: 'React Component Dev', icon: <ReactIcon className="w-6 h-6 text-sky-500" /> },
    { id: 'ui-ux', name: 'UI/UX Mockups', icon: <PenToolIcon className="w-6 h-6 text-purple-500" /> },
    { id: 'api', name: 'API Integration', icon: <ServerCogIcon className="w-6 h-6 text-green-500" /> },
    { id: 'content', name: 'Content/Copy Writing', icon: <FileCodeIcon className="w-6 h-6 text-orange-500" /> },
    { id: 'devops', name: 'DevOps / CI/CD', icon: <BoltIcon className="w-6 h-6 text-red-500" /> },
    { id: 'docs', name: 'Technical Documentation', icon: <FileTextIcon className="w-6 h-6 text-yellow-500" /> },
    { id: 'database', name: 'Database Design', icon: <ServerIcon className="w-6 h-6 text-blue-500" /> },
    { id: 'testing', name: 'Testing / QA', icon: <BugIcon className="w-6 h-6 text-teal-500" /> },
];

export const TaskHubModal: React.FC<TaskHubModalProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        skills: [] as string[],
        experience: '',
        availability: '',
        payout: '',
        name: '',
        email: '',
        portfolio: '',
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // Reset state when modal opens
            setStep(1);
            setFormData({
                skills: [],
                experience: '',
                availability: '',
                payout: '',
                name: '',
                email: '',
                portfolio: '',
            });
            setIsLoading(false);
        }
    }, [isOpen]);

    const handleSkillChange = (skillId: string) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.includes(skillId)
                ? prev.skills.filter(s => s !== skillId)
                : [...prev.skills, skillId],
        }));
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            console.log('Task Hub Submission:', formData);
            setIsLoading(false);
            setStep(4);
        }, 1500);
    };

    const isStep1Valid = useMemo(() => formData.skills.length > 0, [formData.skills]);
    const isStep2Valid = useMemo(() => formData.experience && formData.availability, [formData.experience, formData.availability]);
    const isStep3Valid = useMemo(() => formData.payout && formData.name && formData.email.includes('@') && formData.portfolio, [formData.payout, formData.name, formData.email, formData.portfolio]);

    const progress = useMemo(() => {
        if (step === 1) return 25;
        if (step === 2) return 50;
        if (step === 3) return 75;
        if (step === 4) return 100;
        return 0;
    }, [step]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose}>
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-slide-up" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 z-10"><CloseIcon className="w-7 h-7" /></button>
                <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100 mb-4">Join the Task Hub</h2>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                <div className="p-8 flex-1 overflow-y-auto min-h-[400px] flex flex-col justify-center">
                    {step === 1 && (
                        <div className="animate-fade-in">
                            <BriefcaseIcon className="w-12 h-12 mx-auto text-green-500 mb-4" />
                            <h3 className="font-bold text-lg text-center mb-2 text-slate-800 dark:text-slate-200">Get Paid for Your Skills</h3>
                            <p className="text-center text-slate-600 dark:text-slate-400 mb-6">Select the areas you're interested in for paid, task-based work. I'll reach out when a matching opportunity comes up.</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {SKILLS.map(skill => (
                                    <label key={skill.id} className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${formData.skills.includes(skill.id) ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                        <input type="checkbox" checked={formData.skills.includes(skill.id)} onChange={() => handleSkillChange(skill.id)} className="h-5 w-5 rounded border-slate-300 text-green-600 focus:ring-green-500" />
                                        {skill.icon}
                                        <span className="font-semibold text-slate-700 dark:text-slate-300">{skill.name}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="text-right mt-8">
                                <button onClick={() => setStep(2)} disabled={!isStep1Valid} className="py-2 px-6 rounded-full bg-green-600 text-white font-semibold text-sm hover:bg-green-700 disabled:bg-slate-400">Next</button>
                            </div>
                        </div>
                    )}
                    {step === 2 && (
                        <div className="animate-fade-in">
                            <h3 className="font-bold text-lg text-center mb-6 text-slate-800 dark:text-slate-200">Your Experience & Availability</h3>
                            <div className="space-y-6">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 text-center sm:text-left">Experience Level</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        {['Junior (0-2 yrs)', 'Mid-level (2-5 yrs)', 'Senior (5+ yrs)'].map(level => (
                                            <label key={level} className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${formData.experience === level ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                                <input type="radio" name="experience" value={level} checked={formData.experience === level} onChange={handleFormChange} className="sr-only" />
                                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{level}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 text-center sm:text-left">Weekly Availability</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        {['< 10 hours', '10-20 hours', '20+ hours'].map(time => (
                                            <label key={time} className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${formData.availability === time ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                                <input type="radio" name="availability" value={time} checked={formData.availability === time} onChange={handleFormChange} className="sr-only" />
                                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{time}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-between mt-8">
                                <button type="button" onClick={() => setStep(1)} className="py-2 px-4 rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">Back</button>
                                <button onClick={() => setStep(3)} disabled={!isStep2Valid} className="py-2 px-6 rounded-full bg-green-600 text-white font-semibold text-sm hover:bg-green-700 disabled:bg-slate-400">Next</button>
                            </div>
                        </div>
                    )}
                    {step === 3 && (
                        <div className="max-w-md mx-auto animate-fade-in">
                            <h3 className="font-bold text-lg text-center mb-6 text-slate-800 dark:text-slate-200">Payout & Contact Info</h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Payout Preference</p>
                                    <div className="space-y-2">
                                        <label className={`flex items-center gap-4 p-3 border rounded-lg cursor-pointer transition-colors ${formData.payout === 'same-day' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                            <input type="radio" name="payout" value="same-day" checked={formData.payout === 'same-day'} onChange={handleFormChange} className="h-5 w-5 text-green-600 focus:ring-green-500" />
                                            <BoltIcon className="w-6 h-6 text-yellow-500" />
                                            <div>
                                                <p className="font-semibold text-slate-700 dark:text-slate-300">Same-Day Payout</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Get paid via Stripe/PayPal upon task completion.</p>
                                            </div>
                                        </label>
                                        <label className={`flex items-center gap-4 p-3 border rounded-lg cursor-pointer transition-colors ${formData.payout === 'scheduled' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                            <input type="radio" name="payout" value="scheduled" checked={formData.payout === 'scheduled'} onChange={handleFormChange} className="h-5 w-5 text-green-600 focus:ring-green-500" />
                                            <CalendarIcon className="w-6 h-6 text-blue-500" />
                                            <div>
                                                <p className="font-semibold text-slate-700 dark:text-slate-300">Scheduled Payout</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Reliable bi-weekly or monthly payments.</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="name-task" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                                    <input type="text" name="name" id="name-task" required value={formData.name} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm dark:bg-slate-800 dark:border-slate-600" />
                                </div>
                                <div>
                                    <label htmlFor="email-task" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                                    <input type="email" name="email" id="email-task" required value={formData.email} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm dark:bg-slate-800 dark:border-slate-600" />
                                </div>
                                <div>
                                    <label htmlFor="portfolio-task" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Portfolio/GitHub URL</label>
                                    <input type="url" name="portfolio" id="portfolio-task" required value={formData.portfolio} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm dark:bg-slate-800 dark:border-slate-600" />
                                </div>
                                <div className="flex items-center justify-between pt-4">
                                    <button type="button" onClick={() => setStep(2)} className="py-2 px-4 rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">Back</button>
                                    <button type="submit" disabled={!isStep3Valid || isLoading} className="py-2 px-6 rounded-full bg-green-600 text-white font-semibold text-sm hover:bg-green-700 disabled:bg-slate-400">
                                        {isLoading ? 'Joining...' : 'Join Hub'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                    {step === 4 && (
                        <div className="text-center p-8 animate-fade-in">
                            <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-4"/>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Welcome to the Hub!</h2>
                            <p className="text-slate-600 dark:text-slate-400 mb-6">Thanks for your interest! I'll review your info and reach out when a task matching your skills becomes available.</p>
                            <button onClick={onClose} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full">Done</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
