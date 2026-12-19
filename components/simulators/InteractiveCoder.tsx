import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { WALKTHROUGH_PROJECTS } from '../../constants';
import { FileTextIcon, JavascriptIcon, NodeJsIcon, SparklesIcon, BugIcon, LightbulbIcon, CheckCircleIcon } from '../../constants';

type Project = (typeof WALKTHROUGH_PROJECTS)[0];

interface InteractiveCoderProps {
    project: Project;
}

const normalizeCode = (str: string) => str.replace(/\s/g, '');

const InteractiveCoder: React.FC<InteractiveCoderProps> = ({ project }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [files, setFiles] = useState<{ [key: string]: string }>({});
    const [activeFile, setActiveFile] = useState('');
    const [terminalLines, setTerminalLines] = useState<React.ReactNode[]>([]);
    const [aiResponse, setAiResponse] = useState('');
    const [isChecking, setIsChecking] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [error, setError] = useState('');
    const terminalEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initialFiles: { [key: string]: string } = {};
        // Fix: Add explicit type annotation for the 'data' parameter to resolve implicit 'any' type.
        Object.entries(project.initialFiles).forEach(([name, data]: [string, { code: string }]) => {
            initialFiles[name] = data.code;
        });
        setFiles(initialFiles);
        setActiveFile(Object.keys(project.initialFiles)[0]);
        setCurrentStep(0);
        setTerminalLines([`Project loaded: ${project.title}. Follow the guide to start.`]);
        setAiResponse('');
    }, [project]);

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [terminalLines]);

    const handleCodeChange = (newCode: string) => {
        setFiles(prev => ({ ...prev, [activeFile]: newCode }));
    };

    const handleCheckWork = () => {
        setIsChecking(true);
        setTerminalLines(prev => [...prev, `> Checking work for Step ${currentStep + 1}...`]);

        const step = project.steps[currentStep];
        const userCode = files[step.file];
        
        if (normalizeCode(userCode) === normalizeCode(step.solution)) {
            setTimeout(() => {
                setTerminalLines(prev => [...prev, <span className="text-green-400">✅ Step {currentStep + 1} complete! Well done.</span>]);
                if (currentStep < project.steps.length - 1) {
                    setCurrentStep(prev => prev + 1);
                }
                setIsChecking(false);
            }, 500);
        } else {
            setTimeout(() => {
                setTerminalLines(prev => [...prev, <span className="text-red-400">❌ Not quite right. Review the instructions and your code, then try again.</span>]);
                setIsChecking(false);
            }, 500);
        }
    };

    const handleAIAssist = async (mode: 'explain' | 'debug' | 'hint') => {
        if (!process.env.API_KEY) {
            setError("API_KEY is not configured. This feature is disabled.");
            return;
        }

        setIsAiLoading(true);
        setError('');
        setAiResponse('');

        const step = project.steps[currentStep];
        let systemInstruction = "You are an expert programming tutor for a beginner-level interactive tutorial.";
        let userPrompt = '';

        switch(mode) {
            case 'explain':
                systemInstruction += " Your task is to explain the user's code snippet clearly and concisely. Focus on the concepts relevant to a beginner.";
                userPrompt = `Explain this code:\n\`\`\`javascript\n${files[activeFile]}\n\`\`\``;
                break;
            case 'debug':
                systemInstruction += " The user's code is not passing a check. The goal is to match a specific solution. Help them find the bug by comparing their code to the tutorial's objective. Explain the error and provide the corrected code snippet.";
                userPrompt = `I am stuck. The step instruction is: "${step.instruction}". My current code is:\n\`\`\`javascript\n${files[activeFile]}\n\`\`\`\nPlease help me debug it.`;
                break;
            case 'hint':
                systemInstruction += " The user is asking for a hint to complete a step in a tutorial. Do not give the full answer. Provide a small, targeted hint to guide them in the right direction.";
                userPrompt = `I am stuck on this step: "${step.instruction}". My current code is:\n\`\`\`javascript\n${files[activeFile]}\n\`\`\`\nPlease give me a hint.`;
                break;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: userPrompt,
                config: { systemInstruction },
            });
            const htmlResponse = response.text
                .replace(/```javascript/g, '<pre class="bg-slate-800 p-2 rounded-md text-sm"><code>')
                .replace(/```/g, '</code></pre>')
                .replace(/\n/g, '<br />');

            setAiResponse(htmlResponse);
        } catch (err) {
            console.error("AI Assist Error:", err);
            setError("An error occurred with the AI assistant.");
            setAiResponse(`<p class="text-red-400">${error}</p>`);
        } finally {
            setIsAiLoading(false);
        }
    }
    
    const isFinalStep = currentStep === project.steps.length - 1;

    return (
        <div className="flex flex-col md:flex-row bg-[#1e1e1e] border border-slate-700 rounded-lg overflow-hidden shadow-2xl h-full">
            {/* File Explorer */}
            <div className="w-full md:w-48 bg-[#252526] text-[#cccccc] p-2 border-b md:border-b-0 md:border-r border-slate-700 flex-shrink-0">
                <h3 className="text-xs uppercase font-bold tracking-wider px-2 mb-2">Files</h3>
                <div className="flex flex-col gap-1">
                    {Object.keys(files).map(name => (
                        <button key={name} onClick={() => setActiveFile(name)} className={`flex items-center gap-2 p-1.5 rounded text-sm text-left w-full ${activeFile === name ? 'bg-[#37373d]' : 'hover:bg-[#2a2d2e]'}`}>
                            {name.endsWith('.js') ? <JavascriptIcon className="w-4 h-4 text-yellow-500" /> : <FileTextIcon className="w-4 h-4 text-slate-400" />}
                            <span>{name}</span>
                        </button>
                    ))}
                </div>
            </div>
            
            {/* Main Panel */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Editor */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="p-2 border-b border-slate-700 text-sm text-slate-400 bg-[#333333]">{activeFile}</div>
                    <textarea 
                        value={files[activeFile] || ''}
                        onChange={(e) => handleCodeChange(e.target.value)}
                        className="flex-1 w-full h-full bg-[#1e1e1e] p-4 text-slate-200 outline-none resize-none font-mono text-sm leading-relaxed"
                    />
                </div>
                {/* Terminal */}
                <div className="h-40 md:h-32 flex flex-col bg-[#1e1e1e] border-t border-slate-700">
                     <div className="p-2 border-b border-slate-700 text-xs text-slate-400">TERMINAL</div>
                     <div className="p-2 font-mono text-xs overflow-y-auto flex-1">
                        {terminalLines.map((line, i) => <div key={i}>{line}</div>)}
                        <div ref={terminalEndRef}></div>
                     </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="w-full md:w-80 lg:w-96 bg-[#252526] flex flex-col border-t md:border-t-0 md:border-l border-slate-700">
                {/* Guide */}
                <div className="p-4 border-b border-slate-700">
                    <h3 className="text-lg font-bold text-blue-400 mb-2">{`Step ${currentStep + 1}: ${project.steps[currentStep].title}`}</h3>
                    <p className="text-sm text-slate-300 mb-4">{project.steps[currentStep].instruction}</p>
                    <button onClick={handleCheckWork} disabled={isChecking || isFinalStep} className="w-full flex items-center justify-center gap-2 p-2 bg-green-600 text-white rounded font-bold transition-colors hover:bg-green-700 disabled:bg-slate-500 disabled:cursor-not-allowed">
                        {isChecking ? "Checking..." : (isFinalStep ? "Project Complete!" : "Check My Work")}
                        {!isFinalStep && <CheckCircleIcon className="w-5 h-5"/>}
                    </button>
                </div>
                {/* AI Assistant */}
                <div className="flex-1 flex flex-col p-4 min-h-0">
                    <h3 className="flex items-center gap-2 text-md font-bold text-slate-200 mb-2"><SparklesIcon className="w-5 h-5 text-indigo-400" /> AI Assistant</h3>
                    <div className="flex gap-2 mb-3">
                        <button onClick={() => handleAIAssist('explain')} disabled={isAiLoading} className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-1.5 rounded text-xs transition-colors disabled:bg-slate-700">
                            <LightbulbIcon className="w-4 h-4"/> Explain
                        </button>
                        <button onClick={() => handleAIAssist('debug')} disabled={isAiLoading} className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-1.5 rounded text-xs transition-colors disabled:bg-slate-700">
                            <BugIcon className="w-4 h-4"/> Debug
                        </button>
                         <button onClick={() => handleAIAssist('hint')} disabled={isAiLoading} className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-1.5 rounded text-xs transition-colors disabled:bg-slate-700">
                            <SparklesIcon className="w-4 h-4"/> Hint
                        </button>
                    </div>
                    <div className="flex-1 bg-[#1e1e1e] p-3 rounded-md overflow-y-auto text-sm text-slate-300 prose prose-sm prose-invert max-w-none">
                        {isAiLoading && <p>AI is thinking...</p>}
                        {error && <p className="text-red-400">{error}</p>}
                        {aiResponse ? <div dangerouslySetInnerHTML={{ __html: aiResponse }} /> : <p className="text-slate-500">Ask the AI for help when you're stuck.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InteractiveCoder;