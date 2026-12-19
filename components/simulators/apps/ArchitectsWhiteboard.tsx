import React, { useState, useMemo, useLayoutEffect, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { SparklesIcon, BlueprintIcon, CodeIcon, UserIcon, ServerIcon, CheckSquareIcon, CpuChipIcon, CheckCircleIcon } from '../../../constants';

interface ArchitectureNode {
    id: string;
    label: string;
    description: string;
}

interface ArchitectureEdge {
    from: string;
    to: string;
}

interface TechStackItem {
    category: string;
    name: string;
    reason: string;
}

interface ArchitectureResult {
    summary: string;
    userStories: string[];
    techStack: TechStackItem[];
    architecture: {
        nodes: ArchitectureNode[];
        edges: ArchitectureEdge[];
    };
    nextSteps: string[];
}

const ArchitectsWhiteboard: React.FC = () => {
    const [idea, setIdea] = useState('');
    const [result, setResult] = useState<ArchitectureResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [nodePositions, setNodePositions] = useState<{ [key: string]: { x: number, y: number } }>({});
    const nodeRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
    const diagramContainerRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (result?.architecture.nodes && diagramContainerRef.current) {
            const newPositions: { [key: string]: { x: number, y: number } } = {};
            // The timeout gives the DOM a moment to update before we measure positions
            const timer = setTimeout(() => {
                result.architecture.nodes.forEach(node => {
                    const el = nodeRefs.current[node.id];
                    if (el) {
                        newPositions[node.id] = {
                            x: el.offsetLeft + el.offsetWidth / 2,
                            y: el.offsetTop + el.offsetHeight / 2,
                        };
                    }
                });
                if (Object.keys(newPositions).length > 0) {
                    setNodePositions(newPositions);
                }
            }, 100); // Small delay to ensure rendering is complete
            return () => clearTimeout(timer);
        } else {
            // Reset positions when result is cleared
            setNodePositions({});
        }
    }, [result]);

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
        setResult(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING, description: 'A concise, 1-2 sentence summary of the project goal.' },
                    userStories: { type: Type.ARRAY, description: '3-4 key user stories following the format "As a [user type], I want to [action] so that [benefit]".', items: { type: Type.STRING } },
                    techStack: { type: Type.ARRAY, description: "A list of suggested technologies, categorized.", items: { type: Type.OBJECT, properties: { category: { type: Type.STRING }, name: { type: Type.STRING }, reason: { type: Type.STRING } }, required: ["category", "name", "reason"] } },
                    architecture: {
                        type: Type.OBJECT,
                        properties: {
                            nodes: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, label: { type: Type.STRING }, description: { type: Type.STRING } }, required: ["id", "label", "description"] } },
                            edges: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { from: { type: Type.STRING }, to: { type: Type.STRING } }, required: ["from", "to"] } }
                        },
                        required: ["nodes", "edges"]
                    },
                    nextSteps: { type: Type.ARRAY, description: 'A list of 3-5 immediate next steps for project kickoff.', items: { type: Type.STRING } }
                },
                required: ["summary", "userStories", "techStack", "architecture", "nextSteps"]
            };

            const systemInstruction = "You are a senior full-stack software architect. A user will provide a one-sentence idea for a web application. Your task is to generate a comprehensive but high-level project blueprint. The output must be a valid JSON object matching the provided schema. Be practical and choose modern, common technologies.";

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Generate a project blueprint for this idea: "${idea}"`,
                config: { systemInstruction, responseMimeType: "application/json", responseSchema },
            });

            const text = response.text;
            if (!text) throw new Error("No blueprint data returned from AI");
            setResult(JSON.parse(text));
        } catch (err) {
            console.error("Architecture generation error:", err);
            setError("Failed to generate the blueprint. The model might have refused the prompt, or there could be a network issue. Please try a different idea.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const getTechIcon = (category: string) => {
        if (category.toLowerCase().includes('frontend')) return <CodeIcon className="w-5 h-5" />;
        if (category.toLowerCase().includes('backend')) return <ServerIcon className="w-5 h-5" />;
        return <CpuChipIcon className="w-5 h-5" />;
    };

    const renderInitialState = () => (
        <div className="text-center p-8">
            <BlueprintIcon className="w-24 h-24 text-blue-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Architect's Whiteboard</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">Describe a project idea, and the AI will draft a complete technical blueprint, from user stories to architecture.</p>
        </div>
    );
    
    const renderLoadingState = () => (
        <div className="text-center p-8">
            <div className="relative w-32 h-32 mx-auto">
                 <div className="absolute inset-0 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <BlueprintIcon className="w-12 h-12 text-blue-500 animate-pulse-slow" />
                </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-6">Drafting Blueprint...</h2>
            <p className="text-slate-600 dark:text-slate-400">The AI architect is analyzing your idea and designing a solution. This may take a moment.</p>
        </div>
    );

    const renderResult = () => result && (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
            {/* Summary */}
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Project Summary</h2>
                <p className="text-slate-600 dark:text-slate-300">{result.summary}</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Stories */}
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                    <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100 mb-4"><UserIcon className="w-6 h-6"/> User Stories</h3>
                    <ul className="space-y-3">
                        {result.userStories.map((story, i) => <li key={i} className="flex items-start gap-3"><CheckSquareIcon className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" /><span className="text-slate-600 dark:text-slate-300">{story}</span></li>)}
                    </ul>
                </div>

                {/* Next Steps */}
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                     <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100 mb-4"><CheckCircleIcon className="w-6 h-6"/> Next Steps</h3>
                    <ul className="space-y-3">
                        {result.nextSteps.map((step, i) => <li key={i} className="flex items-start gap-3"><span className="font-bold text-blue-500">{i + 1}.</span><span className="text-slate-600 dark:text-slate-300">{step}</span></li>)}
                    </ul>
                </div>
            </div>

            {/* Architecture & Tech Stack */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Architecture Diagram</h3>
                    <div ref={diagramContainerRef} className="relative min-h-[300px] grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4">
                       {result.architecture.nodes.map(node => (
                           <div key={node.id} ref={el => { nodeRefs.current[node.id] = el; }} className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 text-center flex flex-col items-center justify-center shadow">
                               <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{node.label}</p>
                               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{node.description}</p>
                           </div>
                       ))}
                       <svg className="absolute inset-0 w-full h-full" style={{ zIndex: -1 }}>
                            {result.architecture.edges.map((edge, i) => {
                                const fromPos = nodePositions[edge.from];
                                const toPos = nodePositions[edge.to];
                                if (!fromPos || !toPos) return null;
                                return (
                                    <line key={i} x1={fromPos.x} y1={fromPos.y} x2={toPos.x} y2={toPos.y} strokeDasharray="5,5" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" />
                                );
                            })}
                       </svg>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                     <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Tech Stack</h3>
                     <div className="space-y-4">
                         {result.techStack.map(tech => (
                             <div key={tech.name} className="flex items-start gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-md text-slate-500 dark:text-slate-300">{getTechIcon(tech.category)}</div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{tech.name}</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">{tech.reason}</p>
                                </div>
                             </div>
                         ))}
                     </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="flex-grow overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? renderLoadingState() : (result ? renderResult() : renderInitialState())}
                </div>
            </div>
             <div className="flex-shrink-0 mt-auto p-4 sm:p-6 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-center">
                    <input 
                        value={idea}
                        onChange={e => setIdea(e.target.value)}
                        placeholder="e.g., A real-time chat application for remote teams"
                        className="w-full flex-1 p-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        disabled={isLoading}
                    />
                     <button 
                        onClick={isLoading ? () => {} : handleGenerate} 
                        disabled={isLoading}
                        className="w-full sm:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:scale-100"
                    >
                        <SparklesIcon className="w-6 h-6" />
                        <span>{isLoading ? 'Generating...' : (result ? 'Generate New Blueprint' : 'Generate Blueprint')}</span>
                    </button>
                </div>
                 {error && <p className="text-center text-red-500 text-sm mt-2 max-w-7xl mx-auto">{error}</p>}
             </div>
        </div>
    );
};

export default ArchitectsWhiteboard;