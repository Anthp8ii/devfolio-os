import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FileTextIcon, FolderIcon, FolderOpenIcon, SparklesIcon, CloseIcon, GitIcon, JavascriptIcon } from '../../constants';
import ContextMenu from './ContextMenu';
import { ToolWindow } from '../../pages/Toolkit';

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

// Simplified file structure of the portfolio project itself
const portfolioFileTree: Directory = {
    type: 'directory',
    children: {
        'public': {
            type: 'directory',
            children: { 'index.html': { type: 'file', content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>DevFolio OS</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>` } }
        },
        'src': {
            type: 'directory',
            children: {
                'components': {
                    type: 'directory',
                    children: {
                        'Hero.tsx': { type: 'file', content: `import React from 'react';

const Hero = () => (
  <section>
    <h1>Anthony Pate II</h1>
    <p>Creative Developer</p>
  </section>
);

export default Hero;` },
                        'ProjectCard.tsx': { type: 'file', content: `import React from 'react';

const ProjectCard = ({ project }) => (
  <div>
    <h3>{project.title}</h3>
    <p>{project.description}</p>
  </div>
);

export default ProjectCard;` },
                    }
                },
                'pages': {
                    type: 'directory',
                    children: {
                        'Desktop.tsx': { type: 'file', content: `import React from 'react';

const Desktop = () => (
  <div>
    {/* Desktop UI and windows will be rendered here */}
  </div>
);

export default Desktop;` },
                    }
                },
                'App.tsx': {
                    type: 'file', content: `import React, { useState } from 'react';
import Desktop from './pages/Desktop';
import SidebarLayout from './pages/SidebarLayout';

const App = () => {
    const [layout, setLayout] = useState('desktop');

    return layout === 'desktop' ? <Desktop /> : <SidebarLayout />;
}

export default App;`
                },
                'index.tsx': {
                    type: 'file', content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);`
                },
            }
        },
        'package.json': {
            type: 'file', content: `{
  "name": "devfolio-os",
  "version": "1.0.0",
  "dependencies": {
    "react": "^19.1.0",
    "@google/genai": "latest"
  }
}`
        }
    }
};

const syntaxHighlight = (code: string) => {
    return code
        .replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\b(import|export|from|const|let|var|return|function|if|else|switch|case|new|typeof|async|await|switch)\b/g, '<span class="text-pink-400">$&</span>')
        .replace(/\b(React|useState|useEffect|useRef|ReactDOM|GoogleGenAI)\b/g, '<span class="text-cyan-400">$&</span>')
        .replace(/('.*?'|".*?")/g, '<span class="text-amber-300">$&</span>')
        .replace(/(\/\/.*)/g, '<span class="text-green-500">$&</span>')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-green-500">$&</span>')
        .replace(/({|})/g, '<span class="text-yellow-300">$&</span>')
        .replace(/(\[|\])/g, '<span class="text-purple-400">$&</span>');
};

const FileTree: React.FC<{ node: FileSystemNode; onFileSelect: (path: string, content: string) => void; level?: number; path?: string; }> = ({ node, onFileSelect, level = 0, path = '' }) => {
    if (node.type === 'file') {
        return (
            <button onClick={() => onFileSelect(path, node.content)} className="flex items-center gap-2 w-full text-left p-1 rounded hover:bg-white/10" style={{ paddingLeft: `${level * 16 + 4}px` }}>
                <FileTextIcon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="truncate">{path.split('/').pop()}</span>
            </button>
        );
    }
    
    // It must be a directory
    const [isOpen, setIsOpen] = useState(level < 2);
    const handleToggle = () => setIsOpen(!isOpen);

    return (
        <div>
            <button onClick={handleToggle} className="flex items-center gap-2 w-full text-left p-1 rounded hover:bg-white/10" style={{ paddingLeft: `${level * 16 + 4}px` }}>
                {isOpen ? <FolderOpenIcon className="w-4 h-4 text-sky-400 flex-shrink-0" /> : <FolderIcon className="w-4 h-4 text-sky-400 flex-shrink-0" />}
                <span className="font-semibold">{path.split('/').pop() || 'src'}</span>
            </button>
            {isOpen && (
                <div>
                    {/* Fix: Add explicit types for sort parameters to avoid 'unknown' type error. */}
                    {Object.entries(node.children).sort(([aName, a]: [string, FileSystemNode], [bName, b]: [string, FileSystemNode]) => {
                        if (a.type === b.type) return aName.localeCompare(bName);
                        return a.type === 'directory' ? -1 : 1;
                    }).map(([name, childNode]) => (
                        <FileTree key={name} node={childNode} onFileSelect={onFileSelect} level={level + 1} path={`${path}/${name}`} />
                    ))}
                </div>
            )}
        </div>
    );
};

const VSCodeSimulator: React.FC = () => {
    const [activeFile, setActiveFile] = useState({ path: 'src/App.tsx', content: ((portfolioFileTree.children.src as Directory).children['App.tsx'] as File).content });
    const [selectedText, setSelectedText] = useState('');
    const [aiExplanation, setAiExplanation] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiError, setAiError] = useState('');
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean }>({ x: 0, y: 0, show: false });
    const editorRef = useRef<HTMLDivElement>(null);

    const handleFileSelect = (path: string, content: string) => {
        setActiveFile({ path: path.substring(1), content });
    };

    const handleMouseUp = () => {
        const selection = window.getSelection()?.toString() || '';
        if (selection.trim().length > 10) { // Only allow selections of meaningful length
            setSelectedText(selection);
        } else {
            setSelectedText('');
        }
    };
    
    const handleContextMenu = (e: React.MouseEvent) => {
        if(selectedText) {
            e.preventDefault();
            setContextMenu({ x: e.pageX, y: e.pageY, show: true });
        }
    };

    const handleExplainCode = async () => {
        if (!selectedText) return;
        if (!process.env.API_KEY) {
            setAiError('API_KEY is not configured. This feature is disabled.');
            return;
        }

        setIsAiLoading(true);
        setAiError('');
        setAiExplanation('');
        
        const systemInstruction = "You are an expert code analyst integrated into a VS Code simulator. A user has selected a snippet of code from a file and asked for an explanation. Provide a concise, clear, and easy-to-understand explanation of what the selected code does. Focus on its purpose and functionality. Format your response with simple markdown.";

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Explain the following code snippet from the file '${activeFile.path}':\n\n\`\`\`javascript\n${selectedText}\n\`\`\``,
                config: { systemInstruction },
            });
            setAiExplanation(response.text);

        } catch (err) {
            console.error("Code explanation error:", err);
            setAiError('An error occurred while analyzing the code. Please try again.');
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const contextMenuItems = [
        { label: 'Explain with AI', onClick: handleExplainCode, disabled: isAiLoading }
    ];

    return (
        <ToolWindow title={`DevFolio OS - Visual Studio Code`} hasPadding={false} content={
            <div className="flex h-full text-sm">
                {/* Activity Bar */}
                <div className="bg-[#333333] p-2 flex flex-col items-center gap-4">
                    <FileTextIcon className="w-7 h-7 text-white" />
                    <svg className="w-7 h-7 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <GitIcon className="w-7 h-7 text-slate-500" />
                </div>
                {/* Sidebar */}
                <div className="w-56 bg-[#252526] text-slate-300 p-2 overflow-y-auto">
                    <h2 className="text-xs uppercase font-bold tracking-wider px-1 mb-2">Explorer</h2>
                    <FileTree node={portfolioFileTree.children.src as Directory} onFileSelect={handleFileSelect} path="/src"/>
                </div>
                {/* Main Content */}
                <div className="flex-1 flex flex-col bg-[#1e1e1e]">
                    <div className="flex-shrink-0 bg-[#252526]">
                        <div className="inline-flex items-center gap-2 p-2 bg-[#1e1e1e] text-slate-300">
                           <JavascriptIcon className="w-4 h-4 text-yellow-400" /> 
                           <span>{activeFile.path.split('/').pop()}</span>
                           <button className="ml-2 text-slate-500 hover:text-white">&times;</button>
                        </div>
                    </div>
                    <div 
                        ref={editorRef} 
                        className="flex-1 p-4 font-mono overflow-auto text-slate-200" 
                        onMouseUp={handleMouseUp} 
                        onContextMenu={handleContextMenu}
                        dangerouslySetInnerHTML={{ __html: syntaxHighlight(activeFile.content) }}
                    />
                    <div className="h-6 bg-[#007acc] flex items-center justify-end px-4 text-white text-xs">
                        <span>Ln 1, Col 1</span>
                    </div>
                </div>

                {/* AI Explanation Overlay */}
                {(isAiLoading || aiExplanation || aiError) && (
                    <div className="absolute bottom-8 right-8 w-96 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl z-20 animate-slide-up-fast">
                        <div className="flex items-center justify-between p-3 border-b border-slate-700">
                            <h4 className="flex items-center gap-2 font-semibold text-white"><SparklesIcon className="w-5 h-5 text-indigo-400" /> AI Code Explanation</h4>
                            <button onClick={() => { setAiExplanation(''); setAiError(''); }} className="text-slate-400 hover:text-white"><CloseIcon className="w-5 h-5" /></button>
                        </div>
                        <div className="p-4 max-h-60 overflow-y-auto">
                            {isAiLoading && <p className="text-slate-400">AI is thinking...</p>}
                            {aiError && <p className="text-red-400">{aiError}</p>}
                            {aiExplanation && <div className="prose prose-sm prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: aiExplanation.replace(/\n/g, '<br/>') }}></div>}
                        </div>
                    </div>
                )}
                
                <ContextMenu {...contextMenu} items={contextMenuItems} onClose={() => setContextMenu({ x: 0, y: 0, show: false })} />

            </div>
        }/>
    );
};

export default VSCodeSimulator;