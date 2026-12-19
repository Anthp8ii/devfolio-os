import React, { useState, useMemo, useLayoutEffect, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { SparklesIcon, FileTextIcon, FolderIcon, FolderOpenIcon, CpuChipIcon } from '../../../constants';
import { ToolWindow } from '../../../pages/Toolkit';

// Data structure for the simulated file system
interface File {
    type: 'file';
    content: string;
}
interface Directory {
    type: 'directory';
    children: { [key: string]: File | Directory };
}
type FileSystemNode = File | Directory;

const syntaxHighlight = (code: string) => {
    // Simple syntax highlighter
    return code
        .replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\b(import|export|from|const|let|var|return|function|if|else|switch|case|new|typeof|async|await|switch|class|extends|super)\b/g, '<span class="text-pink-400">$&</span>')
        .replace(/\b(React|useState|useEffect|useRef|ReactDOM|GoogleGenAI)\b/g, '<span class="text-cyan-400">$&</span>')
        .replace(/('.*?'|".*?"|`.*?`)/g, '<span class="text-amber-300">$&</span>')
        .replace(/(\/\/.*)/g, '<span class="text-green-500">$&</span>')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-green-500">$&</span>')
        .replace(/({|})/g, '<span class="text-yellow-300">$&</span>')
        .replace(/(\[|\])/g, '<span class="text-purple-400">$&</span>');
};

const buildFileTreeFromPaths = (files: { path: string, content: string }[]): Directory => {
    const root: Directory = { type: 'directory', children: {} };
    if (!files) return root;

    files.forEach(file => {
        const pathParts = file.path.split('/').filter(p => p);
        let currentNode: Directory = root;

        pathParts.forEach((part, index) => {
            if (index === pathParts.length - 1) {
                // It's a file
                currentNode.children[part] = { type: 'file', content: file.content };
            } else {
                // It's a directory
                if (!currentNode.children[part]) {
                    currentNode.children[part] = { type: 'directory', children: {} };
                }
                const nextNode = currentNode.children[part];
                if (nextNode.type === 'directory') {
                    currentNode = nextNode;
                }
            }
        });
    });
    return root;
};


const FileTree: React.FC<{ node: Directory; onFileSelect: (path: string, content: string) => void; level?: number; path?: string; }> = ({ node, onFileSelect, level = 0, path = '' }) => {
    const [openDirs, setOpenDirs] = useState<{ [key: string]: boolean }>({'src': true});

    const handleToggle = (dirName: string) => {
        setOpenDirs(prev => ({ ...prev, [dirName]: !prev[dirName] }));
    };

    return (
        <div>
            {/* Fix: Add explicit types for sort and map parameters to avoid 'unknown' type error. */}
            {Object.entries(node.children).sort(([aName, a]: [string, FileSystemNode], [bName, b]: [string, FileSystemNode]) => {
                if (a.type === b.type) return aName.localeCompare(bName);
                return a.type === 'directory' ? -1 : 1;
            }).map(([name, childNode]: [string, FileSystemNode]) => {
                const currentPath = `${path}/${name}`;
                if (childNode.type === 'directory') {
                    const isOpen = openDirs[name] || level === 0;
                    return (
                        <div key={name}>
                            <button onClick={() => handleToggle(name)} className="flex items-center gap-2 w-full text-left p-1 rounded hover:bg-white/10" style={{ paddingLeft: `${level * 16 + 4}px` }}>
                                {isOpen ? <FolderOpenIcon className="w-4 h-4 text-sky-400 flex-shrink-0" /> : <FolderIcon className="w-4 h-4 text-sky-400 flex-shrink-0" />}
                                <span className="font-semibold">{name}</span>
                            </button>
                            {isOpen && <FileTree node={childNode} onFileSelect={onFileSelect} level={level + 1} path={currentPath} />}
                        </div>
                    );
                } else {
                    return (
                        <button key={name} onClick={() => onFileSelect(currentPath, childNode.content)} className="flex items-center gap-2 w-full text-left p-1 rounded hover:bg-white/10" style={{ paddingLeft: `${level * 16 + 4}px` }}>
                            <FileTextIcon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{name}</span>
                        </button>
                    );
                }
            })}
        </div>
    );
};

const ProjectGenesisSimulator = () => {
    const [idea, setIdea] = useState('');
    const [files, setFiles] = useState<{ path: string; content: string; }[] | null>(null);
    const [activeFile, setActiveFile] = useState<{ path: string; content: string; } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const fileTree = useMemo(() => buildFileTreeFromPaths(files || []), [files]);

    const handleFileSelect = (path: string, content: string) => {
        setActiveFile({ path, content });
    };

    const handleGenerate = async () => {
        if (!idea.trim()) {
            setError('Please enter a project idea.');
            return;
        }
        if (!process.env.API_KEY) {
            setError("The API_KEY is not configured. This feature is disabled.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setFiles(null);
        setActiveFile(null);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const schema = {
                type: Type.ARRAY,
                description: "A list of files with their full path and source code content.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING, description: "The full path for the file, e.g., 'src/App.tsx'." },
                    content: { type: Type.STRING, description: "The source code for the file." },
                  },
                  required: ["path", "content"],
                }
            };
            
            const systemInstruction = `You are a senior full-stack software architect. A user will provide a one-sentence idea for a web application. Your task is to generate a complete, but minimal, starter file structure and boilerplate code for a modern web application (React with TypeScript and Vite is a good default unless specified otherwise). Generate a list of files, including package.json, vite config, index.html, and basic React components. The output must be a valid JSON array matching the provided schema.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Generate a starter project for this idea: "${idea}"`,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: schema,
                },
            });

            const fileList = JSON.parse(response.text);
            setFiles(fileList);
            if (fileList.length > 0) {
                 const mainFile = fileList.find((f: any) => f.path.match(/App.tsx|main.tsx|index.tsx/)) || fileList[0];
                 setActiveFile(mainFile);
            }

        } catch (err) {
             console.error("Project generation error:", err);
             setError("Failed to generate project. The model may have refused the prompt, or there could be a network issue. Please try again.");
        } finally {
             setIsLoading(false);
        }
    };

    const renderContent = () => {
        if(isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-4">
                    <CpuChipIcon className="w-20 h-20 text-blue-500 animate-pulse-slow" />
                    <h3 className="text-xl font-semibold mt-4">Architecting Your Vision...</h3>
                    <p className="mt-2 max-w-sm">The AI is generating your file structure and boilerplate code. This can take a moment.</p>
                </div>
            )
        }
        if (error) {
             return (
                <div className="flex flex-col items-center justify-center h-full text-red-400 text-center">
                     <p>{error}</p>
                </div>
            )
        }

        if(!files || !activeFile) {
            return (
                 <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center p-4">
                    <CpuChipIcon className="w-20 h-20" />
                    <h3 className="text-xl font-semibold mt-4">Project Genesis</h3>
                    <p className="mt-2 max-w-sm">Enter an idea below to generate a complete starter project with AI.</p>
                </div>
            )
        }

        return (
             <div className="flex h-full text-sm">
                <div className="w-60 bg-[#252526] text-slate-300 p-2 overflow-y-auto border-r border-slate-700">
                    <h2 className="text-xs uppercase font-bold tracking-wider px-1 mb-2">Explorer</h2>
                    <FileTree node={fileTree} onFileSelect={handleFileSelect} />
                </div>
                <div className="flex-1 flex flex-col bg-[#1e1e1e]">
                    <div className="flex-shrink-0 bg-[#252526] p-2 text-slate-300 border-b border-slate-700">
                        {activeFile.path}
                    </div>
                     <div className="flex-1 p-4 font-mono overflow-auto text-slate-200"
                          dangerouslySetInnerHTML={{ __html: syntaxHighlight(activeFile.content) }} />
                </div>
            </div>
        )
    };

    return (
        <ToolWindow title="Project Genesis" hasPadding={false} content={
            <div className="h-full flex flex-col">
                <div className="flex-grow min-h-0">
                    {renderContent()}
                </div>
                <div className="flex-shrink-0 p-4 border-t border-slate-700 bg-slate-800">
                     <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <input
                            type="text"
                            value={idea}
                            onChange={(e) => setIdea(e.target.value)}
                            placeholder="e.g., A pomodoro timer app with task tracking"
                            className="w-full flex-1 p-3 bg-slate-700 text-slate-200 rounded-md border border-slate-600 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            disabled={isLoading}
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-md transition-all duration-300 disabled:bg-slate-500"
                        >
                            <SparklesIcon className="w-5 h-5"/>
                            <span>Generate Project</span>
                        </button>
                    </div>
                </div>
            </div>
        }/>
    )
}

export default ProjectGenesisSimulator;