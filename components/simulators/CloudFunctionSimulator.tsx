import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ToolWindow } from '../../pages/Toolkit';
import { SparklesIcon, BugIcon, CpuChipIcon, LightbulbIcon } from '../../constants';

const defaultCode = `// This function takes a JSON object with a 'name' property
// and returns a greeting string.
// Try changing the name in the Test Input and run it!

module.exports = (data) => {
  if (!data || !data.name) {
    return "Hello, mysterious stranger!";
  }
  return \`Hello, \${data.name}!\`;
};
`;

const defaultTestInput = `{
  "name": "World"
}`;

const CloudFunctionSimulator: React.FC = () => {
    const [code, setCode] = useState<string>(defaultCode);
    const [testInput, setTestInput] = useState<string>(defaultTestInput);
    const [testOutput, setTestOutput] = useState<string>('');
    const [aiPrompt, setAiPrompt] = useState<string>('');
    const [aiResponse, setAiResponse] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleRunTest = () => {
        setIsLoading(true);
        setError('');
        setAiResponse('');
        setTestOutput('');

        setTimeout(() => { // Simulate execution time
            try {
                const codeToRun = `let module = { exports: null };\n${code}\nreturn module.exports;`;
                const func = new Function(codeToRun)();
                
                if (typeof func !== 'function') {
                    throw new Error("Code does not export a function. Ensure you have a 'module.exports = ...;' line.");
                }

                const input = JSON.parse(testInput);
                const result = func(input);
                setTestOutput(`✅ Success:\n${JSON.stringify(result, null, 2)}`);

            } catch (e: any) {
                const errorMessage = e instanceof Error ? e.message : String(e);
                setError(`Test execution failed: ${errorMessage}`);
                setTestOutput(`❌ Error:\n${errorMessage}`);
            } finally {
                setIsLoading(false);
            }
        }, 300);
    };

    const handleAIAssist = async (mode: 'generate' | 'debug' | 'explain') => {
        if (!process.env.API_KEY) {
            setError("API_KEY is not configured. This feature is disabled.");
            return;
        }
        if (mode === 'generate' && !aiPrompt) {
            setError("Please enter a prompt to generate a function.");
            return;
        }

        setIsLoading(true);
        setError('');
        setAiResponse('');

        let systemInstruction = '';
        let userPrompt = '';

        switch (mode) {
            case 'generate':
                systemInstruction = "You are a JavaScript expert. Write a single Node.js-style function based on the user's prompt. The function should be assigned to 'module.exports'. Do not include any text other than the code and comments.";
                userPrompt = aiPrompt;
                break;
            case 'debug':
                systemInstruction = "You are a JavaScript debugging expert. The user provides code and an error message. Explain the bug and provide the corrected code. Format your response with a '### Bug Explanation' section and a '### Corrected Code' section with the full, corrected code in a JS markdown block.";
                userPrompt = `Code:\n\`\`\`javascript\n${code}\n\`\`\`\n\nError: ${testOutput}`;
                break;
            case 'explain':
                systemInstruction = "You are a JavaScript code explanation expert. Explain the provided code snippet clearly and concisely. Format your response with markdown.";
                userPrompt = `Explain this code:\n\`\`\`javascript\n${code}\n\`\`\``;
                break;
        }
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: userPrompt,
                config: { systemInstruction },
            });
            
            if (mode === 'generate') {
                setCode(response.text);
            } else {
                setAiResponse(response.text);
            }
        } catch (err) {
            console.error("AI Assist Error:", err);
            setError("An error occurred with the AI assistant. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <ToolWindow
            title="Cloud Function Sandbox (Node.js)"
            hasPadding={false}
            content={
                <div className="flex flex-col md:flex-row h-full">
                    {/* Left Panel: Code Editor */}
                    <div className="flex-1 flex flex-col min-w-0 border-r border-slate-700">
                        <div className="p-2 border-b border-slate-700 text-xs text-slate-400">Editor: function.js</div>
                        <textarea
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="flex-1 w-full h-full bg-[#1e1e1e] p-4 text-slate-200 outline-none resize-none font-mono text-sm leading-relaxed"
                            placeholder="module.exports = (data) => { ... };"
                        />
                    </div>

                    {/* Right Panel */}
                    <div className="w-full md:w-2/5 flex flex-col">
                        {/* Top Right: Test Runner */}
                        <div className="flex-1 flex flex-col border-b border-slate-700">
                            <div className="p-2 border-b border-slate-700 text-xs text-slate-400">Test Runner</div>
                            <div className="flex-1 p-4 space-y-3">
                                <div>
                                    <label className="text-sm font-semibold block mb-1 text-slate-300">Test Input (JSON)</label>
                                    <textarea 
                                        value={testInput} 
                                        onChange={(e) => setTestInput(e.target.value)}
                                        rows={4}
                                        className="w-full bg-slate-900/50 p-2 rounded-md font-mono text-sm border border-slate-600 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                                <button onClick={handleRunTest} disabled={isLoading} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-md transition-colors disabled:bg-slate-500">
                                    {isLoading ? 'Running...' : 'Run Test'}
                                </button>
                                 <div>
                                    <label className="text-sm font-semibold block mb-1 text-slate-300">Output</label>
                                    <pre className={`w-full bg-slate-900/50 p-2 rounded-md font-mono text-xs border border-slate-600 min-h-[60px] whitespace-pre-wrap ${error ? 'text-red-400' : 'text-green-400'}`}>
                                        {isLoading ? <span className="text-slate-400">Executing...</span> : testOutput || <span className="text-slate-500">Output will appear here...</span>}
                                    </pre>
                                </div>
                            </div>
                        </div>
                        {/* Bottom Right: AI Assistant */}
                        <div className="flex-1 flex flex-col">
                            <div className="p-2 border-b border-slate-700 text-xs text-slate-400 flex items-center gap-2">
                               <SparklesIcon className="w-4 h-4 text-blue-400"/> AI Assistant
                            </div>
                            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                                {/* Generate */}
                                <div className="bg-slate-700/50 p-3 rounded-lg">
                                    <label className="text-sm font-semibold block mb-2 text-slate-300">Generate Function</label>
                                    <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="e.g., a function that sorts an array of numbers" rows={2} className="w-full bg-slate-900/50 p-2 rounded-md font-mono text-sm border border-slate-600 focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
                                    <button onClick={() => handleAIAssist('generate')} disabled={isLoading} className="w-full mt-2 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md text-sm transition-colors disabled:bg-slate-500">
                                       <CpuChipIcon className="w-4 h-4"/> Generate with AI
                                    </button>
                                </div>
                                 {/* Debug / Explain */}
                                <div className="flex gap-3">
                                    <button onClick={() => handleAIAssist('debug')} disabled={isLoading || !error} className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 rounded-md text-sm transition-colors disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed">
                                        <BugIcon className="w-4 h-4"/> Debug
                                    </button>
                                    <button onClick={() => handleAIAssist('explain')} disabled={isLoading} className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 rounded-md text-sm transition-colors disabled:bg-slate-500">
                                        <LightbulbIcon className="w-4 h-4"/> Explain
                                    </button>
                                </div>
                                {aiResponse && (
                                    <div className="prose prose-sm prose-invert max-w-none p-3 bg-slate-900/50 rounded-md border border-slate-700" dangerouslySetInnerHTML={{ __html: aiResponse.replace(/```javascript/g, '<pre class="bg-slate-800 p-2 rounded-md"><code>').replace(/```/g, '</code></pre>').replace(/\n/g, '<br />') }} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            }
        />
    );
};

export default CloudFunctionSimulator;
