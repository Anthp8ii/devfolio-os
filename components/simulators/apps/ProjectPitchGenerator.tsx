import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { SparklesIcon, LightbulbIcon } from '../../../constants';

interface Pitch {
    name: string;
    audience: string;
    features: string[];
    techStack: string[];
    logoUrl: string;
}

const ProjectPitchGenerator: React.FC = () => {
    const [idea, setIdea] = useState('');
    const [pitch, setPitch] = useState<Pitch | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!idea.trim()) {
            setError('Please enter an idea to get started.');
            return;
        }
        if (!process.env.API_KEY) {
            setError("The API_KEY is not configured. This feature is disabled.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setPitch(null);

        try {
            const ai = new GoogleGenAI({ 
                apiKey: process.env.API_KEY,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });

            // Step 1: Generate the pitch details
            const textResponseSchema = {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: 'A creative and catchy name for the project.' },
                    audience: { type: Type.STRING, description: 'The target audience for this project.' },
                    features: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of 3-5 core features.' },
                    techStack: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A suggested tech stack (e.g., "React", "Node.js", "Firebase").' },
                },
                required: ["name", "audience", "features", "techStack"],
            };
            
            const systemInstruction = "You are an expert product manager and brand strategist. Generate a concise and compelling project pitch based on the user's idea. The output must be a valid JSON object matching the provided schema.";

            const textResponse = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: `Generate a project pitch for this idea: "${idea}"`,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: textResponseSchema,
                },
            });

            const text = textResponse.text;
            if (!text) throw new Error("No text returned from AI");
            const pitchDetails = JSON.parse(text);

            // Step 2: Use the static logo URL
            const logoUrl = 'https://storage.googleapis.com/anthp8portfolio/icons/5257788_ball_baseball_game_sports_icon.png';
            
            setPitch({ ...pitchDetails, logoUrl });

        } catch (err) {
            console.error("Pitch generation error:", err);
            setError("Failed to generate the pitch. The model might have refused the prompt, or there could be a network issue. Please try a different idea.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderInitialState = () => (
        <div className="text-center p-8">
            <LightbulbIcon className="w-24 h-24 text-yellow-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Have a brilliant idea?</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">Describe your project concept in a sentence or two, and let AI build the initial pitch and branding for you.</p>
        </div>
    );
    
    const renderLoadingState = () => (
        <div className="text-center p-8">
            <div className="relative w-32 h-32 mx-auto">
                 <div className="absolute inset-0 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <SparklesIcon className="w-12 h-12 text-blue-500 animate-pulse-slow" />
                </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-6">Generating Pitch...</h2>
            <p className="text-slate-600 dark:text-slate-400">Crafting the perfect name, features, and even a logo. This might take a moment.</p>
        </div>
    );

    const renderPitchResult = () => pitch && (
         <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
            <div className="md:col-span-1 flex flex-col items-center text-center p-6 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <img src={pitch.logoUrl} alt="Generated Logo" className="w-32 h-32 rounded-full mb-4 shadow-lg bg-white" />
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-500">{pitch.name}</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2"><strong>Target Audience:</strong> {pitch.audience}</p>
            </div>
            <div className="md:col-span-2 space-y-6">
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-3">Core Features</h3>
                    <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300">
                        {pitch.features.map((feature, i) => <li key={i}>{feature}</li>)}
                    </ul>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-3">Suggested Tech Stack</h3>
                    <div className="flex flex-wrap gap-2">
                        {pitch.techStack.map(tech => (
                            <span key={tech} className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 text-sm font-medium px-3 py-1.5 rounded-full">{tech}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
    
    return (
        <div className="p-4 sm:p-8 h-full flex flex-col justify-between bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="flex-grow flex items-center justify-center overflow-y-auto">
                <div className="w-full max-w-4xl">
                    {isLoading ? renderLoadingState() : (pitch ? renderPitchResult() : renderInitialState())}
                </div>
            </div>
             <div className="flex-shrink-0 mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 max-w-4xl w-full mx-auto">
                <div className="space-y-4">
                    <textarea 
                        value={idea}
                        onChange={e => setIdea(e.target.value)}
                        placeholder="e.g., An app for tracking house plants and their watering schedules."
                        rows={2}
                        className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        disabled={isLoading}
                    />
                     <button 
                        onClick={isLoading ? () => {} : handleGenerate} 
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:scale-100"
                    >
                        <SparklesIcon className="w-6 h-6" />
                        <span>{isLoading ? 'Generating...' : (pitch ? 'Generate Another Pitch' : 'Generate Pitch')}</span>
                    </button>
                    {error && <p className="text-center text-red-500 text-sm mt-2">{error}</p>}
                </div>
             </div>
        </div>
    );
};

export default ProjectPitchGenerator;