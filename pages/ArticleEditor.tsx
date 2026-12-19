import React, { useState, useEffect } from 'react';
import { CheckCircleIcon, ShieldCheckIcon, TerminalIcon } from '../constants';
import { Article } from '../types';
import { DEVELOPER_AUTHOR_EMAIL, DEVELOPER_NAME, DEVELOPER_AVATAR } from '../lib/articlesService';

interface ArticleEditorProps {
    onSave: (article: Article) => void | Promise<void>;
    onCancel: () => void;
    articleToEdit?: Article | null;
}

const CATEGORIES = ['Security', 'Cloud', 'Frontend', 'Development', 'AI', 'Operating Systems'] as const;
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Deep Dive'] as const;

const ArticleEditor: React.FC<ArticleEditorProps> = ({ onSave, onCancel, articleToEdit }) => {
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [tagsInput, setTagsInput] = useState('');
    const [category, setCategory] = useState<Article['category']>('Development');
    const [difficulty, setDifficulty] = useState<Article['difficulty']>('Deep Dive');
    const [readingTime, setReadingTime] = useState('6 min read');
    const [isSaving, setIsSaving] = useState(false);
    
    const [showExport, setShowExport] = useState(false);
    const [exportCode, setExportCode] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (articleToEdit) {
            setTitle(articleToEdit.title || '');
            setExcerpt(articleToEdit.excerpt || '');
            setContent(articleToEdit.content || '');
            setImageUrl(articleToEdit.imageUrl || '');
            setTagsInput(articleToEdit.tags?.join(', ') || '');
            setCategory(articleToEdit.category || 'Development');
            setDifficulty(articleToEdit.difficulty || 'Deep Dive');
            setReadingTime(articleToEdit.readingTime || '6 min read');
        }
    }, [articleToEdit]);

    const handleInsertStandardTemplate = () => {
        const articleTitle = title.trim() || 'Production System Protocol';
        setContent(`
<h2>1. Architectural Overview & System Goals</h2>
<p>Deploying resilient systems requires deterministic contracts, state isolation, and minimal operational overhead. This protocol outlines standard production designs for <strong>${articleTitle}</strong>.</p>

<h3>2. Core Implementation Strategy</h3>
<p>Ensure that all client and server boundaries are verified with cryptographically secure assertions and end-to-end telemetry.</p>

<pre><code>export interface SystemProtocol {
  version: "3.4.0";
  state: "authoritative";
  verified: true;
}</code></pre>

<h3>3. Security & Telemetry Baselines</h3>
<ul>
  <li>Zero-trust perimeter verification on all ingress gateways.</li>
  <li>Real-time telemetry aggregation with sub-10ms alerting thresholds.</li>
  <li>Automated health checks and automated circuit breakers.</li>
</ul>
        `.trim());

        if (!excerpt.trim()) {
            setExcerpt(`Production architecture guide and implementation manual for ${articleTitle}.`);
        }
    };

    const handleGenerateExport = () => {
        const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
        const articleData = {
            id: articleToEdit?.id || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
            slug: articleToEdit?.slug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
            title,
            publishDate: articleToEdit?.publishDate || now,
            updatedDate: now,
            excerpt,
            content,
            imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop',
            category,
            difficulty,
            readingTime,
            authorEmail: DEVELOPER_AUTHOR_EMAIL,
            isOfficial: true,
            tags,
            author: {
                name: DEVELOPER_NAME,
                avatarUrl: DEVELOPER_AVATAR,
            },
        };
        setExportCode(JSON.stringify(articleData, null, 2));
        setShowExport(true);
    };

    const handleCopyExport = () => {
        navigator.clipboard.writeText(exportCode);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSave = async () => {
        if (!title.trim() || !excerpt.trim() || !content.trim()) {
            setError("Title, Excerpt, and Content must all be filled out.");
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

            const newArticle: Article = {
                id: articleToEdit?.id || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
                slug: articleToEdit?.slug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
                title,
                publishDate: articleToEdit?.publishDate || now,
                updatedDate: now,
                excerpt,
                content,
                imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop',
                category,
                difficulty,
                readingTime,
                authorEmail: DEVELOPER_AUTHOR_EMAIL,
                isOfficial: true,
                tags,
                author: {
                    name: DEVELOPER_NAME,
                    avatarUrl: DEVELOPER_AVATAR,
                },
            };

            await onSave(newArticle);
        } catch (err: any) {
            console.error("Failed to save article:", err);
            setError("Error saving article to Firestore. Check permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="py-12 px-4 sm:px-6 bg-white dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white">
            <div className="container mx-auto max-w-4xl">
                <header className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-cyan-400">
                            <ShieldCheckIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                {articleToEdit ? 'Edit Developer Protocol' : 'Author New Technical Guide'}
                            </h2>
                            <p className="text-xs font-mono text-cyan-500 dark:text-cyan-400 font-bold">
                                Live Firestore Synchronization // Anthony Pate II
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={handleGenerateExport}
                            className="hidden sm:inline-flex text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-widest hover:underline"
                        >
                            Sync Payload
                        </button>
                        <button 
                            onClick={onCancel} 
                            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold rounded-xl transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </header>

                {/* Quick Structure Toolbar */}
                <div className="bg-slate-50 dark:bg-slate-900/70 p-5 rounded-3xl mb-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="flex items-center gap-2 text-sm font-black text-slate-800 dark:text-slate-200 font-mono uppercase">
                            <TerminalIcon className="w-4 h-4 text-cyan-400"/>
                            Architecture Specification Template
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Insert an authoritative zero-trust technical blueprint skeleton into the editor.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleInsertStandardTemplate}
                        className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-cyan-500/40 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95"
                    >
                        <TerminalIcon className="w-4 h-4" />
                        <span>Insert Architecture Skeleton</span>
                    </button>
                </div>

                {/* Main Form */}
                <div className="space-y-6">
                    {/* Metadata Row: Category, Difficulty, Read Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                Domain Category
                            </label>
                            <select 
                                value={category} 
                                onChange={e => setCategory(e.target.value as Article['category'])}
                                className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                            >
                                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                Difficulty Level
                            </label>
                            <select 
                                value={difficulty} 
                                onChange={e => setDifficulty(e.target.value as Article['difficulty'])}
                                className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                            >
                                {DIFFICULTIES.map(diff => <option key={diff} value={diff}>{diff}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                Est. Read Time
                            </label>
                            <input 
                                type="text" 
                                value={readingTime} 
                                onChange={e => setReadingTime(e.target.value)}
                                placeholder="e.g. 7 min read"
                                className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                            />
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                            Article Title
                        </label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Zero-Trust Mesh & Ephemeral Identity Verification..."
                            className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl text-lg font-black text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                        />
                    </div>

                    {/* Excerpt */}
                    <div>
                        <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                            Executive Summary / Teaser Excerpt
                        </label>
                        <textarea 
                            value={excerpt} 
                            onChange={e => setExcerpt(e.target.value)} 
                            rows={3}
                            placeholder="A concise 2-sentence summary of the architectural concepts and practical takeaways..."
                            className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                        />
                    </div>

                    {/* Banner Image URL & Tags */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                Hero Banner Image URL (Unsplash or direct)
                            </label>
                            <input 
                                type="text" 
                                value={imageUrl} 
                                onChange={e => setImageUrl(e.target.value)}
                                placeholder="https://images.unsplash.com/photo-..."
                                className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                Tags (comma-separated)
                            </label>
                            <input 
                                type="text" 
                                value={tagsInput} 
                                onChange={e => setTagsInput(e.target.value)}
                                placeholder="Cloud, Kubernetes, Security, Zero-Trust"
                                className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                            />
                        </div>
                    </div>

                    {/* Body Content (HTML / Markdown) */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Article Body Content (HTML formatting)
                            </label>
                            <span className="text-[10px] font-mono text-slate-400">
                                Supports &lt;h2&gt;, &lt;h3&gt;, &lt;p&gt;, &lt;pre&gt;&lt;code&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;strong&gt;
                            </span>
                        </div>
                        <div className="relative">
                            <textarea 
                                value={content} 
                                onChange={e => setContent(e.target.value)} 
                                rows={16}
                                placeholder="<h2>System Overview</h2><p>Write your detailed technical guide here...</p><pre><code>// Example code snippet</code></pre>"
                                className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 leading-relaxed"
                            />
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mt-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono text-xs text-center">
                        {error}
                    </div>
                )}

                {/* Action Controls */}
                <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-[11px] font-mono text-slate-400">
                        Author: <strong className="text-white">Anthony Pate II</strong> ({DEVELOPER_AUTHOR_EMAIL})
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button 
                            type="button"
                            onClick={onCancel} 
                            className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                        >
                            Discard
                        </button>
                        <button 
                            type="button"
                            onClick={handleSave} 
                            disabled={isSaving}
                            className="flex-1 sm:flex-none px-8 py-3.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-2xl font-mono text-xs font-black uppercase tracking-wider shadow-xl shadow-indigo-500/25 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                        >
                            <CheckCircleIcon className="w-4 h-4 text-cyan-300" />
                            <span>{isSaving ? 'Publishing to Firestore...' : articleToEdit ? 'Save Changes to Firestore' : 'Publish Article to Firestore'}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Export Overlay */}
            {showExport && (
                <div className="fixed inset-0 bg-black/80 z-[600] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
                    <div className="relative bg-slate-900 border border-white/10 rounded-[2rem] w-full max-w-2xl p-8 shadow-2xl animate-slide-up">
                        <button onClick={() => setShowExport(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white">
                            <CloseIcon className="w-6 h-6" />
                        </button>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-500/20 rounded-xl">
                                <TerminalIcon className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Firestore Article Payload</h3>
                                <p className="text-[10px] text-slate-500 font-mono">ID: {JSON.parse(exportCode).id}</p>
                            </div>
                        </div>
                        <pre className="bg-black/60 p-4 rounded-xl text-[10px] font-mono text-indigo-300 overflow-auto max-h-64 border border-white/5">
                            {exportCode}
                        </pre>
                        <div className="mt-4 flex justify-end">
                            <button 
                                onClick={handleCopyExport}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2"
                            >
                                {isCopied ? <CheckCircleIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                                {isCopied ? 'Copied' : 'Copy JSON'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ArticleEditor;
