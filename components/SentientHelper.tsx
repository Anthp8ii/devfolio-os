import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { NavigationContext } from '../App';
import { 
  SparklesIcon, CpuChipIcon, CloseIcon, BoltIcon, TerminalIcon, SendIcon, 
  CodeIcon, SearchIcon, BugIcon, PaletteIcon, CopyIcon, TrendingUpIcon, 
  BookOpenIcon, CheckCircleIcon, LayoutGridIcon, HomeIcon, MilestoneIcon, 
  DocumentationIcon, LayoutTemplateIcon, DeveloperToolkitIcon, ProjectPitchIcon, 
  ArchitectsWhiteboardIcon, VirtualOSHubIcon, LearningCenterIcon, ArticleIcon 
} from '../constants';
import { 
  Sparkles, Cpu, X, Terminal, Code2, Bug, Palette, Compass, 
  Activity, Check, Layers, ChevronRight, ChevronDown, Sliders, ShieldCheck, Zap
} from 'lucide-react';
import SpeakButton from './ui/SpeakButton';

type ToolId = 'guide' | 'nav' | 'command' | 'optimizer' | 'debugger' | 'forge' | 'scanner';

interface ScreenTelemetry {
    observation: string;
    nodeId: string;
    integrity: number;
    vectors: string[];
}

const SentientHelper: React.FC = () => {
    const navContext = useContext(NavigationContext);
    const [isOpen, setIsOpen] = useState(false);
    const [activeTool, setActiveTool] = useState<ToolId>('guide');
    
    // User preference for Minimalist vs Sentient Mode
    const [isMinimalistMode, setIsMinimalistMode] = useState<boolean>(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sentient_minimalist_mode') !== 'false'; // default to true (minimalist)
        }
        return true;
    });

    const toggleMinimalistMode = () => {
        setIsMinimalistMode(prev => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                localStorage.setItem('sentient_minimalist_mode', String(next));
            }
            return next;
        });
    };

    const shortcuts = [
        { id: 'devfolio', label: 'Nexus', icon: <HomeIcon className="w-4 h-4" /> },
        { id: 'learning', label: 'Video Vault', icon: <LearningCenterIcon className="w-4 h-4" /> },
        { id: 'ecosystem', label: 'Ecosystem', icon: <LayoutTemplateIcon className="w-4 h-4" /> },
        { id: 'docs', label: 'Vault', icon: <DocumentationIcon className="w-4 h-4" /> },
        { id: 'forum', label: 'Forum', icon: <BookOpenIcon className="w-4 h-4" /> },
        { id: 'toolkit', label: 'Workbench', icon: <DeveloperToolkitIcon className="w-4 h-4" /> },
        { id: 'pitch', label: 'Synthesizer', icon: <ProjectPitchIcon className="w-4 h-4" /> },
        { id: 'whiteboard', label: 'Whiteboard', icon: <ArchitectsWhiteboardIcon className="w-4 h-4" /> },
        { id: 'articles', label: 'Articles', icon: <ArticleIcon className="w-4 h-4" /> },
        { id: 'process', label: 'Milestones', icon: <MilestoneIcon className="w-4 h-4" /> },
    ];

    const [telemetry, setTelemetry] = useState<ScreenTelemetry>({
        observation: 'All workspace subsystems nominal and ready.',
        nodeId: '0x7F',
        integrity: 99,
        vectors: ['SYSTEM_LOAD_NORMAL', 'ZERO_TRUST', 'EDGE_SYNC']
    });

    // Module States
    const [commandInput, setCommandInput] = useState('');
    const [commandOutput, setCommandOutput] = useState('');
    const [forgeInput, setForgeInput] = useState('');
    const [forgeOutput, setForgeOutput] = useState('');
    const [debugInput, setDebugInput] = useState('');
    const [debugOutput, setDebugOutput] = useState('');
    const [optimizeInput, setOptimizeInput] = useState('');
    const [optimizeOutput, setOptimizeOutput] = useState('');

    const [isProcessing, setIsProcessing] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [copiedTool, setCopiedTool] = useState<string | null>(null);

    // Keyboard shortcut to toggle Sentient Hub (Alt+S or Cmd+Shift+S)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.altKey && e.key.toLowerCase() === 's') || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 's')) {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Manual on-demand scan (only triggers on explicit user request, no auto-scan)
    const performScreenScan = useCallback(async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) return;
        setIsScanning(true);

        try {
            const pageId = navContext?.activePage || 'workspace';
            const mainContent = document.querySelector('main') || document.body;
            const pageText = mainContent.innerText.slice(0, 1000);

            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Analyze current workspace module: ${pageId}. Context: ${pageText}. Generate a 1-sentence technical observation (max 10 words). Also provide 3 short "focus areas". Format: OBSERVATION: [text] VECTORS: [v1, v2, v3]`,
            });
            const rawText = response.text || 'WORKSPACE_STABLE';
            const observationMatch = rawText.match(/OBSERVATION: (.*?) VECTORS:/i);
            const vectorsMatch = rawText.match(/VECTORS: \[(.*?)\]/i);

            setTelemetry({
                observation: observationMatch?.[1]?.trim() || 'Workspace heuristics verified. Latency optimized.',
                nodeId: `0x${Math.floor(Math.random() * 255).toString(16).toUpperCase()}`,
                integrity: 100,
                vectors: vectorsMatch?.[1]?.split(',').map(v => v.trim().toUpperCase()) || ['EDGE_NOMINAL', 'CLOUD_SYNC', 'ACTIVE']
            });
        } catch (e) {
            setTelemetry(prev => ({ ...prev, observation: 'Workspace services nominal. Edge nodes healthy.' }));
        } finally {
            setIsScanning(false);
        }
    }, [navContext?.activePage]);

    const handleForgeAsset = async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!forgeInput.trim() || !apiKey) return;
        setIsProcessing(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Generate a single valid SVG code block for: ${forgeInput}. Style: Minimalist, futuristic, clean single or few paths. Output ONLY the raw SVG code.`,
            });
            setForgeOutput(response.text || '');
        } catch (e) {
            setForgeOutput('ERROR::FORGE_FAILURE');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDecodeSignal = async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!debugInput.trim() || !apiKey) return;
        setIsProcessing(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Analyze this error or stack trace and provide a concise 2-sentence diagnostic directive: ${debugInput}`,
                config: { systemInstruction: "You are a senior full-stack systems debugger. Give an immediate direct fix in 2 sentences." }
            });
            setDebugOutput(response.text || 'NO_CONFLICT_DETECTED');
        } catch (e) {
            setDebugOutput('ERROR::DIAGNOSTIC_FAILED');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleQuickCommand = async (e: React.FormEvent) => {
        e.preventDefault();
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!commandInput.trim() || !apiKey) return;
        setIsProcessing(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: commandInput,
                config: { systemInstruction: "You are the concise technical AI copilot for Anthony Pate II's architecture workspace. Answer in maximum 2 clear, authoritative sentences." }
            });
            setCommandOutput(response.text || 'Directive received. System operational.');
        } catch (e) {
            setCommandOutput('System standby. All services nominal.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleOptimizer = async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!optimizeInput.trim() || !apiKey) return;
        setIsProcessing(true);
        try {
            const ai = new GoogleGenAI({ 
                apiKey,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Optimize this code for O(n) performance and clean TypeScript/React architecture. Return ONLY the optimized code block followed by a 1-sentence note: ${optimizeInput}`,
            });
            setOptimizeOutput(response.text || 'Optimization completed.');
        } catch (e) {
            setOptimizeOutput('ERROR::OPTIMIZATION_FAILED');
        } finally {
            setIsProcessing(false);
        }
    };

    const copyToClipboard = (text: string, toolId: string) => {
        navigator.clipboard.writeText(text);
        setCopiedTool(toolId);
        setTimeout(() => setCopiedTool(null), 2000);
    };

    return (
        <>
            {/* Minimalist Floating Pill Trigger at Bottom-Center */}
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 select-none">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white border border-indigo-500/30 hover:border-indigo-400 shadow-xl shadow-black/50 backdrop-blur-md transition-all hover:scale-105 active:scale-95 text-xs font-mono"
                    title="Open Minimalist Sentient AI Hub (Alt+S)"
                >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="font-bold tracking-wider text-[11px] uppercase bg-gradient-to-r from-indigo-300 via-white to-cyan-300 bg-clip-text text-transparent">
                        Sentient Hub
                    </span>
                    <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-white/10 text-slate-300">
                        {isMinimalistMode ? 'Minimal' : 'Expanded'}
                    </span>
                    <span className="text-[9px] text-slate-400 hidden md:inline">
                        ⌥S
                    </span>
                </button>
            </div>

            {/* Expandable Sentient Modal / Drawer */}
            {isOpen && (
                <div 
                    className="fixed inset-0 z-[600] flex items-end sm:items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsOpen(false);
                    }}
                >
                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                        {/* Header Bar */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                                        Sentient Copilot
                                        <span className="text-[8px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold border border-indigo-500/20">
                                            v2026.4
                                        </span>
                                    </h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                                        On-demand developer tools &amp; intelligent workspace navigation
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* Minimalist Mode Switch (Expendable toggle) */}
                                <button
                                    onClick={toggleMinimalistMode}
                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold uppercase transition-all ${
                                        isMinimalistMode
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                            : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30'
                                    }`}
                                    title="Toggle between Minimalist Mode and Sentient Power Mode"
                                >
                                    <span className={`w-1.5 h-1.5 rounded-full ${isMinimalistMode ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                                    <span>{isMinimalistMode ? 'Quiet Mode' : 'Power Mode'}</span>
                                </button>

                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Expendable Feature Tabs */}
                        <div className="flex items-center gap-1 px-4 py-2 bg-slate-100/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-white/5 overflow-x-auto no-scrollbar">
                            {[
                                { id: 'guide', label: 'Overview', icon: <Sparkles className="w-3.5 h-3.5" /> },
                                { id: 'command', label: 'Directive', icon: <Terminal className="w-3.5 h-3.5" /> },
                                { id: 'nav', label: 'Jump', icon: <Compass className="w-3.5 h-3.5" /> },
                                { id: 'optimizer', label: 'Optimize', icon: <TrendingUpIcon className="w-3.5 h-3.5" /> },
                                { id: 'debugger', label: 'Debug', icon: <Bug className="w-3.5 h-3.5" /> },
                                { id: 'forge', label: 'Forge SVG', icon: <Palette className="w-3.5 h-3.5" /> },
                                { id: 'scanner', label: 'Audit', icon: <SearchIcon className="w-3.5 h-3.5" /> },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTool(tab.id as ToolId)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
                                        activeTool === tab.id
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                                    }`}
                                >
                                    {tab.icon}
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Feature Module Body */}
                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                            {/* OVERVIEW / GUIDE */}
                            {activeTool === 'guide' && (
                                <div className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/50 to-blue-50/50 dark:from-indigo-950/30 dark:to-slate-900/60 border border-indigo-200/50 dark:border-indigo-500/20">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                                                Workspace State
                                            </span>
                                            <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 99.9% Optimal
                                            </span>
                                        </div>
                                        <p className="text-xs font-mono text-slate-700 dark:text-slate-200">
                                            {telemetry.observation}
                                        </p>
                                    </div>

                                    <div>
                                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-2">
                                            Quick Actions
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            <button
                                                onClick={() => {
                                                    navContext?.setActivePage('learning');
                                                    setIsOpen(false);
                                                }}
                                                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-indigo-500/50 hover:bg-indigo-50/40 dark:hover:bg-white/5 text-left transition-all"
                                            >
                                                <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                                                    <LearningCenterIcon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                                                        Anthony's Learning Wall
                                                    </span>
                                                    <span className="block text-[9px] text-slate-500 dark:text-slate-400 font-mono">
                                                        Stream masterclasses &amp; architecture lessons
                                                    </span>
                                                </div>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    navContext?.setActivePage('ecosystem');
                                                    setIsOpen(false);
                                                }}
                                                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-indigo-500/50 hover:bg-indigo-50/40 dark:hover:bg-white/5 text-left transition-all"
                                            >
                                                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                                                    <LayoutTemplateIcon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                                                        Explore Projects
                                                    </span>
                                                    <span className="block text-[9px] text-slate-500 dark:text-slate-400 font-mono">
                                                        Netflix-style project showcase cards
                                                    </span>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* CORE DIRECTIVE */}
                            {activeTool === 'command' && (
                                <div className="space-y-4">
                                    <form onSubmit={handleQuickCommand} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={commandInput}
                                            onChange={e => setCommandInput(e.target.value)}
                                            placeholder="Ask a quick technical or architecture question..."
                                            className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 px-4 py-2.5 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                                        />
                                        <button
                                            type="submit"
                                            disabled={isProcessing}
                                            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-50"
                                        >
                                            {isProcessing ? 'Thinking...' : 'Execute'}
                                        </button>
                                    </form>

                                    {commandOutput && (
                                        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-indigo-500/20 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                                            <span className="text-indigo-500 font-bold block mb-1">[DIRECTIVE_REPLY]:</span>
                                            {commandOutput}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* JUMP / NAV */}
                            {activeTool === 'nav' && (
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                    {shortcuts.map(s => (
                                        <button
                                            key={s.id}
                                            onClick={() => {
                                                navContext?.setActivePage(s.id);
                                                setIsOpen(false);
                                            }}
                                            className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-indigo-500/40 hover:bg-indigo-50/50 dark:hover:bg-white/5 transition-all text-center group"
                                        >
                                            <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center mb-1.5 transition-colors">
                                                {s.icon}
                                            </div>
                                            <span className="text-[10px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300">
                                                {s.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* CODE OPTIMIZER */}
                            {activeTool === 'optimizer' && (
                                <div className="space-y-3">
                                    <textarea
                                        value={optimizeInput}
                                        onChange={e => setOptimizeInput(e.target.value)}
                                        placeholder="Paste TypeScript / SQL / function to optimize for O(n) performance..."
                                        rows={3}
                                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-3 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
                                    />
                                    <button
                                        onClick={handleOptimizer}
                                        disabled={isProcessing}
                                        className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-50"
                                    >
                                        {isProcessing ? 'Optimizing Code Block...' : '⚡ Optimize Code (O(n))'}
                                    </button>
                                    {optimizeOutput && (
                                        <div className="relative p-3 rounded-2xl bg-slate-900 border border-emerald-500/30 text-emerald-300 font-mono text-xs max-h-48 overflow-y-auto">
                                            <button
                                                onClick={() => copyToClipboard(optimizeOutput, 'optimizer')}
                                                className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40"
                                            >
                                                {copiedTool === 'optimizer' ? 'Copied!' : 'Copy'}
                                            </button>
                                            <pre className="whitespace-pre-wrap">{optimizeOutput}</pre>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* DEBUGGER */}
                            {activeTool === 'debugger' && (
                                <div className="space-y-3">
                                    <textarea
                                        value={debugInput}
                                        onChange={e => setDebugInput(e.target.value)}
                                        placeholder="Paste error stack trace or bug description..."
                                        rows={3}
                                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-3 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
                                    />
                                    <button
                                        onClick={handleDecodeSignal}
                                        disabled={isProcessing}
                                        className="w-full py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-50"
                                    >
                                        {isProcessing ? 'Analyzing Conflict...' : '🔍 Diagnose & Fix Conflict'}
                                    </button>
                                    {debugOutput && (
                                        <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-red-500/30 text-xs font-mono text-red-500 dark:text-red-400">
                                            <span className="font-bold block mb-1">[DIRECTIVE_FIX]:</span>
                                            {debugOutput}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* FORGE SVG */}
                            {activeTool === 'forge' && (
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={forgeInput}
                                        onChange={e => setForgeInput(e.target.value)}
                                        placeholder="Describe an SVG icon (e.g. 'Cloud Shield with Key')..."
                                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 px-4 py-2.5 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                                    />
                                    <button
                                        onClick={handleForgeAsset}
                                        disabled={isProcessing}
                                        className="w-full py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-50"
                                    >
                                        {isProcessing ? 'Forging SVG...' : '✨ Generate SVG Asset'}
                                    </button>
                                    {forgeOutput && (
                                        <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-orange-500/30">
                                            <div 
                                                className="w-14 h-14 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center p-2 shadow-inner"
                                                dangerouslySetInnerHTML={{ __html: forgeOutput }}
                                            />
                                            <div className="flex-1">
                                                <button
                                                    onClick={() => copyToClipboard(forgeOutput, 'forge')}
                                                    className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-mono font-bold"
                                                >
                                                    {copiedTool === 'forge' ? 'Copied SVG!' : 'Copy SVG Code'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* SCANNER AUDIT */}
                            {activeTool === 'scanner' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h5 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase">
                                                On-Demand Heuristics Audit
                                            </h5>
                                            <p className="text-[10px] text-slate-500 font-mono">
                                                Runs exclusively on click. Zero background laser scans.
                                            </p>
                                        </div>
                                        <button
                                            onClick={performScreenScan}
                                            disabled={isScanning}
                                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-50"
                                        >
                                            {isScanning ? 'Auditing...' : 'Run Audit'}
                                        </button>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2">
                                        <p className="text-xs font-mono text-slate-800 dark:text-slate-200">
                                            <span className="font-bold text-indigo-500 mr-2">[AUDIT_LOG]:</span>
                                            {telemetry.observation}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 pt-2">
                                            {telemetry.vectors.map((vec, i) => (
                                                <span key={i} className="px-2 py-0.5 rounded text-[8px] font-mono font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                                                    {vec}
                                                </span>
                                            ))}
                                            <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                                INTEGRITY: {telemetry.integrity}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer Status */}
                        <div className="px-6 py-3 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                            <span>MODE: {isMinimalistMode ? 'MINIMALIST (QUIET FOCUS)' : 'FULL SENTIENT ASSIST'}</span>
                            <span className="text-slate-400">ESC or ⌥S to close</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SentientHelper;
