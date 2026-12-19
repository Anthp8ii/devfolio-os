
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { SparklesIcon, CodeIcon, ImageIcon, ServerIcon, VisualStudioIcon } from '../constants';
import CloudFunctionSimulator from '../components/simulators/CloudFunctionSimulator';
import VSCodeSimulator from '../components/simulators/VSCodeSimulator';
import CssPlayground from '../components/simulators/apps/CssPlayground';
import ProjectGenesisSimulator from '../components/simulators/apps/ProjectGenesisSimulator';
import CodeRefactor from '../components/simulators/apps/CodeRefactor';
import NeuralEstimator from '../components/simulators/apps/NeuralEstimator';


// A generic "Terminal" or "IDE" window component for placeholders
export const ToolWindow: React.FC<{ title: string, content: React.ReactNode, hasPadding?: boolean }> = ({ title, content, hasPadding = true }) => (
  <div className="bg-slate-800 rounded-lg shadow-2xl border border-slate-700 h-full flex flex-col">
    <div className="flex items-center p-3 border-b border-slate-700 flex-shrink-0">
      <div className="flex space-x-2">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
      </div>
      <div className="flex-1 text-center text-sm text-slate-400 font-mono">
        {title}
      </div>
      <div className="w-12"></div>
    </div>
    <div className={`flex-1 font-mono text-sm text-slate-300 overflow-y-auto ${hasPadding ? 'p-4' : 'flex flex-col'}`}>
      {content}
    </div>
  </div>
);

const CodeExplainer = () => {
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAnalyze = async () => {
        if (!code.trim()) {
            setError('Please paste a code snippet to analyze.');
            return;
        }
        if (!process.env.API_KEY) {
            setError('API_KEY is not configured. This feature is disabled.');
            return;
        }
        
        setIsLoading(true);
        setError('');
        setExplanation('');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const systemInstruction = `You are an expert code analyst. Your task is to explain the following code snippet provided by a user. The language is ${language}. Provide a clear, concise, and easy-to-understand explanation. Break down the code's functionality, explain its purpose, and point out any key patterns or logic. Format your response using markdown for readability, including paragraphs and bullet points where appropriate.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Here is the code snippet:\n\`\`\`${language}\n${code}\n\`\`\``,
                config: { systemInstruction },
            });

            setExplanation(response.text);

        } catch (err) {
            console.error("Code analysis error:", err);
            setError('An error occurred while analyzing the code. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <ToolWindow title="AI Code Explainer" hasPadding={false} content={
            <div className="flex flex-col h-full">
                <div className="p-4 border-b border-slate-700 flex-shrink-0">
                     <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                             <label htmlFor="language-select" className="text-xs text-slate-400 mb-1 block">Language</label>
                             <select 
                                id="language-select" 
                                value={language} 
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                                 <option value="javascript">JavaScript</option>
                                 <option value="typescript">TypeScript</option>
                                 <option value="python">Python</option>
                                 <option value="html">HTML</option>
                                 <option value="css">CSS</option>
                                 <option value="jsx">JSX</option>
                                 <option value="sql">SQL</option>
                             </select>
                        </div>
                        <div className="flex-1 sm:flex-grow-[3]">
                             <label htmlFor="code-input" className="text-xs text-slate-400 mb-1 block">Code Snippet</label>
                             <textarea
                                id="code-input"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Paste your code snippet here..."
                                rows={1}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                             />
                        </div>
                     </div>
                     <button
                        onClick={handleAnalyze}
                        disabled={isLoading}
                        className="w-full mt-4 flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-300 disabled:bg-slate-500"
                     >
                        {isLoading ? (
                           <>
                               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                               <span>Analyzing...</span>
                           </>
                        ) : (
                            <>
                                <SparklesIcon className="w-5 h-5"/>
                                <span>Analyze Code</span>
                            </>
                        )}
                     </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                    {error && <p className="text-red-400 text-center">{error}</p>}
                    {explanation && (
                        <div className="prose prose-sm prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: explanation.replace(/\n/g, '<br/>') }}>
                        </div>
                    )}
                     {isLoading && !error && (
                         <div className="flex flex-col items-center justify-center h-full text-slate-400">
                             <CodeIcon className="w-16 h-16 animate-pulse-slow" />
                             <p className="mt-4">AI is analyzing the code...</p>
                         </div>
                    )}
                </div>
            </div>
        } />
    );
};

const AIImageGenerator = () => {
    const [prompt, setPrompt] = useState('A photorealistic image of a futuristic city skyline at dusk, with flying vehicles and neon lights.');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }
        if (!process.env.API_KEY) {
            setError('API_KEY is not configured. This feature is disabled.');
            return;
        }

        setIsLoading(true);
        setError('');
        setGeneratedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                  parts: [{ text: prompt }],
                },
                config: {
                  imageConfig: {
                    aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
                  },
                },
            });

            const candidate = response.candidates?.[0];
            if (candidate?.content?.parts) {
                const imagePart = candidate.content.parts.find(part => part.inlineData);
                if (imagePart?.inlineData?.data) {
                    const base64EncodeString: string = imagePart.inlineData.data;
                    const imageUrl = `data:image/png;base64,${base64EncodeString}`;
                    setGeneratedImage(imageUrl);
                } else {
                    setError('The AI did not return an image part. This might be due to a safety filter or temporary issue.');
                }
            } else {
                setError('The AI did not return any candidates. Please try a different prompt.');
            }

        } catch (err) {
            console.error("Image generation error:", err);
            setError('An error occurred while generating the image. Please try again with a different prompt.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <ToolWindow title="AI Image Generator" hasPadding={false} content={
            <div className="flex flex-col h-full">
                <div className="p-4 border-b border-slate-700 flex-shrink-0">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="prompt-input" className="text-xs text-slate-400 mb-1 block">Prompt</label>
                            <textarea
                                id="prompt-input"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., A cute cat wearing a wizard hat"
                                rows={2}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label htmlFor="aspect-ratio-select" className="text-xs text-slate-400 mb-1 block">Aspect Ratio</label>
                            <select 
                                id="aspect-ratio-select" 
                                value={aspectRatio} 
                                onChange={(e) => setAspectRatio(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                disabled={isLoading}
                            >
                                <option value="1:1">Square (1:1)</option>
                                <option value="16:9">Widescreen (16:9)</option>
                                <option value="9:16">Portrait (9:16)</option>
                                <option value="4:3">Landscape (4:3)</option>
                                <option value="3:4">Portrait (3:4)</option>
                            </select>
                        </div>
                    </div>
                     <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="w-full mt-4 flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-300 disabled:bg-slate-500"
                     >
                        {isLoading ? (
                           <>
                               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                               <span>Generating...</span>
                           </>
                        ) : (
                            <>
                                <SparklesIcon className="w-5 h-5"/>
                                <span>Generate Image</span>
                            </>
                        )}
                     </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto flex items-center justify-center bg-slate-900/50 relative">
                    {isLoading && (
                        <div className="w-full h-full max-w-lg mx-auto bg-slate-800 rounded-md flex items-center justify-center">
                            <div className="w-full h-full bg-slate-700 animate-pulse"></div>
                        </div>
                    )}
                    {error && (
                        <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-md border border-red-500/30">
                            <p className="font-bold">Generation Failed</p>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && !generatedImage && (
                        <div className="text-center text-slate-500">
                            <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                            <h4 className="text-lg font-semibold">Your generated image will appear here.</h4>
                            <p className="text-sm">Enter a prompt and click "Generate Image" to start.</p>
                        </div>
                    )}
                    {generatedImage && (
                        <div className="relative group w-full h-full flex items-center justify-center">
                            <img src={generatedImage} alt={prompt} className="max-w-full max-h-full object-contain rounded-md shadow-lg" />
                            <a
                                href={generatedImage}
                                download={`ai-generated-${Date.now()}.png`}
                                className="absolute bottom-4 right-4 bg-slate-900/70 text-white py-2 px-4 rounded-lg flex items-center gap-2 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-label="Download Image"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                Download
                            </a>
                        </div>
                    )}
                </div>
            </div>
        }/>
    );
};

const Toolkit: React.FC = () => {
    const [activeTab, setActiveTab] = useState('neural-estimator');

    const tools = [
        { id: 'neural-estimator', name: 'Neural Estimator', component: <NeuralEstimator /> },
        { id: 'code-refactor', name: 'AI Code Refactor', component: <CodeRefactor /> },
        { id: 'project-genesis', name: 'Project Genesis', component: <ProjectGenesisSimulator /> },
        { id: 'function-sandbox', name: 'Cloud Function Sandbox', component: <CloudFunctionSimulator /> },
        { id: 'vscode-simulator', name: 'VS Code Simulator', component: <VSCodeSimulator /> },
        { id: 'css-playground', name: 'CSS Component Playground', component: <CssPlayground /> },
        { id: 'image-generator', name: 'AI Image Generator', component: <AIImageGenerator /> },
        { id: 'code-explainer', name: 'AI Code Explainer', component: <CodeExplainer /> },
    ];

    const activeTool = tools.find(tool => tool.id === activeTab);

    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col">
            <div className="flex flex-wrap items-center justify-center border-b border-slate-200 dark:border-slate-700 mb-8 flex-shrink-0">
                {tools.map(tool => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTab(tool.id)}
                        className={`px-4 sm:px-6 py-3 text-sm sm:text-base font-medium border-b-2 transition-colors duration-200 focus:outline-none ${
                            activeTab === tool.id
                                ? 'border-blue-500 text-slate-900 dark:text-white'
                                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                        {tool.name}
                    </button>
                ))}
            </div>

            <div className="flex-grow min-h-0">
                {activeTool && activeTool.component}
            </div>
             <style>{`
                .prose { color: #d1d5db; }
                .prose h1, .prose h2, .prose h3, .prose h4, .prose strong { color: #f8fafc; }
                .prose blockquote { border-left-color: #475569; color: #94a3b8; }
                .prose code { color: #f8fafc; background-color: #1e293b; padding: .2em .4em; border-radius: 0.25rem; }
                .prose pre { background-color: #0f172a; padding: 1rem; border-radius: 0.5rem; }
                .prose a { color: #60a5fa; }
                .prose ul > li::before { background-color: #475569; }

                .prose-invert {
                    --tw-prose-body: #d1d5db;
                    --tw-prose-headings: #f8fafc;
                    --tw-prose-lead: #94a3b8;
                    --tw-prose-links: #60a5fa;
                    --tw-prose-bold: #f8fafc;
                    --tw-prose-counters: #6b7280;
                    --tw-prose-bullets: #4b5563;
                    --tw-prose-hr: #374151;
                    --tw-prose-quotes: #e5e7eb;
                    --tw-prose-quote-borders: #4b5563;
                    --tw-prose-captions: #9ca3af;
                    --tw-prose-code: #f8fafc;
                    --tw-prose-pre-code: #d1d5db;
                    --tw-prose-pre-bg: #1f2937;
                    --tw-prose-th-borders: #4b5563;
                    --tw-prose-td-borders: #374151;
                }
             `}</style>
        </div>
    );
};

export default Toolkit;
