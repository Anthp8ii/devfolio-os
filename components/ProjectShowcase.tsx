
import React, { useState, useMemo } from 'react';
import { PROJECTS, SparklesIcon, TerminalIcon, SearchIcon, CodeIcon } from '../constants';
import ProjectCard from './ui/ProjectCard';
import { Project } from '../types';
import { Layers, ArrowUpRight, Cpu } from 'lucide-react';

interface ProjectShowcaseProps {
  onGenerateCaseStudy: (project: Project) => void;
}

const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ onGenerateCaseStudy }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    PROJECTS.forEach(project => {
      project.tags.forEach(tag => tags.add(tag));
    });
    return ['All', ...Array.from(tags)];
  }, []);

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter(project => {
      const matchesFilter = activeFilter === 'All' || project.tags.includes(activeFilter);
      const matchesSearch = searchQuery.trim() === '' || 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const handleFilterChange = (tag: string) => {
    setIsScanning(true);
    setActiveFilter(tag);
    setTimeout(() => setIsScanning(false), 300);
  };

  return (
    <section id="projects" className="py-24 relative overflow-hidden bg-slate-50/70 dark:bg-slate-950/80 transition-colors">
      {/* Sentient Background Grid & HUD */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.07] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_2px_2px,rgba(99,102,241,0.6)_1px,transparent_0)] bg-[length:32px_32px]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-indigo-500 rounded-full animate-[spin_60s_linear_infinite]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border border-dashed border-indigo-500 rounded-full animate-[spin_120s_linear_infinite_reverse]"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/30 rounded-full mb-4 backdrop-blur-md">
                <SparklesIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 animate-pulse" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-indigo-600 dark:text-cyan-300">
                  Featured Portfolio &amp; Systems
                </span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight uppercase font-mono mb-4">
              Featured <span className="text-indigo-600 dark:text-indigo-400">Projects</span> &amp; Hub
            </h2>
            
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-sans max-w-2xl mx-auto leading-relaxed">
              Explore bespoke full-stack architectures, autonomous AI agents, enterprise cloud solutions, and reactive client dashboards engineered for performance and scalability.
            </p>
        </div>

        {/* Filter Bar & Interactive Search */}
        <div className="max-w-4xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Tag Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto">
            {allTags.slice(0, 7).map(tag => (
              <button
                key={tag}
                onClick={() => handleFilterChange(tag)}
                className={`group relative px-4 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-200 border ${
                  activeFilter === tag
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/25 scale-105'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                <span className="relative z-10">{tag}</span>
              </button>
            ))}
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-64">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects & tags..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Projects Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-all duration-300 ${isScanning ? 'opacity-60 scale-[0.99]' : 'opacity-100 scale-100'}`}>
          {filteredProjects.map((project, idx) => (
            <div key={project.id} className="relative">
                {/* Reference ID Pill */}
                <div className="absolute -top-3.5 left-6 z-20 px-3 py-0.5 bg-slate-900/90 text-indigo-300 rounded-md text-[8.5px] font-mono border border-indigo-500/30 shadow-md backdrop-blur-md">
                   <span className="opacity-60">NODE_0x{idx.toString(16).padStart(2, '0')}</span>
                </div>
                <ProjectCard project={project} onGenerateCaseStudy={onGenerateCaseStudy} />
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-md mx-auto">
            <CodeIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h4 className="text-base font-mono font-bold text-slate-900 dark:text-white uppercase mb-1">No matching projects</h4>
            <p className="text-xs text-slate-500 mb-4">Try selecting another filter or adjusting your search term.</p>
            <button
              onClick={() => { setActiveFilter('All'); setSearchQuery(''); }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-indigo-500 transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
        
        {/* Status Bar */}
        <div className="mt-16 flex justify-center">
            <div className="px-6 py-3 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm backdrop-blur-md flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[9px] font-mono font-bold text-slate-600 dark:text-slate-300 uppercase">Live_Repositories</span>
                </div>
                <div className="h-3 w-px bg-slate-200 dark:bg-slate-700"></div>
                <div className="flex items-center gap-2">
                    <TerminalIcon className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="text-[9px] font-mono text-slate-600 dark:text-slate-300 uppercase">Active Nodes: {filteredProjects.length} / {PROJECTS.length}</span>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectShowcase;
