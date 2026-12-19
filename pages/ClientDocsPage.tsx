
import React, { useState, useMemo } from 'react';
import { CLIENT_PROJECTS, ClientProject, ShieldCheckIcon, SparklesIcon, FileTextIcon, ArrowLeftIcon, CpuChipIcon, TerminalIcon, LayoutTemplateIcon, ServerCogIcon, FileCodeIcon, GlobeIcon, BoltIcon, UserIcon, SearchIcon } from '../constants';
import SentientAwakening from '../components/SentientAwakening';

const DossierHeader: React.FC<{ project: ClientProject }> = ({ project }) => (
    <div className="relative mb-12 p-8 rounded-[2.5rem] bg-slate-900 border border-indigo-500/30 overflow-hidden shadow-2xl group">
        {/* Animated Background HUD */}
        <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[length:32px_32px]"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-indigo-500 rounded-full animate-[spin_60s_linear_infinite]"></div>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="w-24 h-24 rounded-3xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/40 border border-white/20 shrink-0">
                <FileCodeIcon className="w-12 h-12 text-white" />
            </div>
            
            <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Secure_Project_Dossier</span>
                    <div className="h-1 w-1 rounded-full bg-slate-700"></div>
                    <span className="text-[10px] font-mono text-slate-500">REF_ID: {project.id.toUpperCase()}</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none mb-4 italic">
                    {project.projectName}
                </h1>
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-6">
                    <div className="flex items-center gap-2">
                        {/* Fix: UserIcon was missing from imports */}
                        <UserIcon className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-bold text-slate-300 uppercase">{project.clientName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <GlobeIcon className="w-4 h-4 text-green-500 animate-pulse" />
                        <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Protocol: STABLE_SYNC</span>
                    </div>
                </div>
            </div>

            <div className="hidden lg:flex flex-col items-end gap-2 text-right border-l border-white/10 pl-8">
                <span className="text-[8px] font-mono text-slate-500 uppercase">Version_Control</span>
                <span className="text-sm font-black text-white font-mono">v2.4.0_LATEST</span>
                <div className="flex gap-1 mt-2">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < 4 ? 'bg-indigo-500' : 'bg-slate-800'}`}></div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const MetaSidebar: React.FC<{ project: ClientProject }> = ({ project }) => (
    <div className="space-y-6">
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <BoltIcon className="w-3 h-3 text-amber-500" /> Deployment Logic
            </h4>
            <div className="space-y-4">
                {[
                    { label: 'Edge Nodes', value: '08 Active', color: 'text-indigo-500' },
                    { label: 'Compliance', value: 'ISO-2026', color: 'text-green-500' },
                    { label: 'Cloud Core', value: 'GCP_WEST1', color: 'text-blue-500' }
                ].map(item => (
                    <div key={item.label} className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-white/5 last:border-0 last:pb-0">
                        <span className="text-xs font-medium text-slate-500">{item.label}</span>
                        <span className={`text-xs font-black font-mono ${item.color}`}>{item.value}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="p-6 bg-slate-950 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <SparklesIcon className="w-20 h-20 text-indigo-500" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-4">Neural Feedback</h4>
            <p className="text-[11px] text-slate-400 font-medium italic leading-relaxed relative z-10">
                "Synchronized architecture detected. All logic clusters for node {project.id} are operating within peak efficiency parameters."
            </p>
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[8px] font-mono text-slate-600">SOURCE: SYS_ORACLE</span>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            </div>
        </div>
    </div>
);

interface ClientDocsPageProps {
    isCompact?: boolean;
}

const ClientDocsPage: React.FC<ClientDocsPageProps> = ({ isCompact = false }) => {
    const [selectedProject, setSelectedProject] = useState<ClientProject | null>(null);
    const [isSynchronized, setIsSynchronized] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredProjects = useMemo(() => {
        return CLIENT_PROJECTS.filter(p => 
            p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.clientName.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    const handleSelectProject = (project: ClientProject) => {
        setSelectedProject(project);
        setIsSynchronized(false);
    };

    const handleBack = () => {
        if (isSynchronized) {
            setIsSynchronized(false);
        } else {
            setSelectedProject(null);
        }
    };

    return (
        <div className={`min-h-full relative overflow-hidden transition-all ${
            isCompact ? 'p-3 sm:p-5' : 'bg-slate-50 dark:bg-slate-950 p-6 sm:p-12'
        }`}>
            {/* Background HUD */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {!selectedProject ? (
                    <div className="animate-fade-in">
                        <header className={`${isCompact ? 'mb-6 text-left sm:text-center' : 'mb-20 text-center'} flex flex-col ${isCompact ? 'items-start sm:items-center' : 'items-center'}`}>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-3">
                                <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-400">Neural_Vault_Access</span>
                            </div>
                            <h2 className={`${isCompact ? 'text-2xl sm:text-4xl mb-2' : 'text-4xl md:text-7xl mb-6'} font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none italic`}>
                                Client <span className="text-indigo-600">Vault</span>
                            </h2>
                            <p className={`${isCompact ? 'text-xs mb-4' : 'text-xl mb-10 max-w-2xl'} text-slate-600 dark:text-slate-400 font-medium italic`}>
                                Authenticated portal for technical blueprints and strategic documentation.
                            </p>

                            <div className="w-full max-w-xl relative group">
                                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="Filter nodes..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={`w-full pl-11 pr-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-sm ${
                                        isCompact ? 'py-2.5' : 'py-5 rounded-[2rem] text-sm'
                                    }`}
                                />
                            </div>
                        </header>

                        <div className={`grid ${isCompact ? 'grid-cols-1 sm:grid-cols-2 gap-3.5' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'}`}>
                            {filteredProjects.map(project => (
                                <button
                                    key={project.id}
                                    onClick={() => handleSelectProject(project)}
                                    className={`group relative futuristic-card text-left flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 hover:shadow-xl transition-all duration-300 overflow-hidden ${
                                        isCompact ? 'p-4 sm:p-5 rounded-2xl' : 'p-10 rounded-3xl'
                                    }`}
                                >
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                    
                                    <div className={`flex justify-between items-start ${isCompact ? 'mb-4' : 'mb-10'}`}>
                                        <div className={`bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 group-hover:scale-105 transition-all ${
                                            isCompact ? 'p-2.5' : 'p-4 rounded-2xl'
                                        }`}>
                                            <LayoutTemplateIcon className={`${isCompact ? 'w-5 h-5' : 'w-8 h-8'} text-indigo-500`} />
                                        </div>
                                        <div className="text-right">
                                            <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest mb-1">NODE_PROTOCOL</span>
                                            <div className="flex gap-0.5">
                                                {[...Array(3)].map((_, i) => (
                                                    <div key={i} className="w-2.5 h-1 rounded-full bg-indigo-500/20 group-hover:bg-indigo-500 transition-colors" style={{ transitionDelay: `${i * 100}ms` }}></div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <h3 className={`${isCompact ? 'text-base font-bold' : 'text-2xl font-black'} text-slate-900 dark:text-white uppercase leading-tight mb-1 tracking-tight`}>
                                        {project.projectName}
                                    </h3>
                                    <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">
                                        {project.clientName}
                                    </p>
                                    
                                    <div className="mt-auto pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[8px] font-mono">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                            <span className="text-slate-500 uppercase">ACCESS_READY</span>
                                        </div>
                                        <span className="text-slate-400 uppercase italic">UPDATED: {project.lastUpdate}</span>
                                    </div>
                                </button>
                            ))}
                            
                            {filteredProjects.length === 0 && (
                                <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem]">
                                    <CpuChipIcon className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                    <p className="text-slate-400 font-medium italic">No nodes matching current frequency.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : !isSynchronized ? (
                    <SentientAwakening 
                        project={selectedProject} 
                        onComplete={() => setIsSynchronized(true)} 
                        onBack={() => setSelectedProject(null)} 
                    />
                ) : (
                    <div className="animate-fade-in max-w-6xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <button
                                onClick={handleBack}
                                className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline font-black uppercase text-xs tracking-widest group"
                            >
                                <ArrowLeftIcon className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                                Return to Vault
                            </button>
                            <div className="flex items-center gap-3 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                                <ShieldCheckIcon className="w-4 h-4 text-green-500" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-green-600 dark:text-green-400">Node_Synchronized</span>
                            </div>
                        </div>

                        <DossierHeader project={selectedProject} />

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                            <div className="lg:col-span-3">
                                <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[3rem] p-8 md:p-16 shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                                        <SparklesIcon className="w-64 h-64 text-indigo-500" />
                                    </div>
                                    
                                    <div 
                                        className="prose prose-lg dark:prose-invert max-w-none 
                                        prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight
                                        prose-p:text-slate-600 dark:prose-p:text-slate-400 prose-p:leading-relaxed
                                        prose-li:text-slate-600 dark:prose-li:text-slate-400
                                        prose-pre:bg-slate-950 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl
                                        prose-code:text-indigo-500 dark:prose-code:text-indigo-400
                                        prose-table:border prose-table:border-slate-100 dark:prose-table:border-white/5 prose-table:rounded-xl
                                        prose-th:bg-slate-50 dark:prose-th:bg-white/5 prose-th:p-4
                                        prose-td:p-4"
                                        dangerouslySetInnerHTML={{ __html: selectedProject.content }}
                                    />

                                    <div className="mt-16 pt-10 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <ServerCogIcon className="w-5 h-5 text-slate-400" />
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">End of Document Stream</span>
                                        </div>
                                        <button 
                                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                            className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline"
                                        >
                                            [RETURN_TO_TOP]
                                        </button>
                                    </div>
                                </article>
                            </div>

                            <div className="lg:col-span-1">
                                <MetaSidebar project={selectedProject} />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientDocsPage;
