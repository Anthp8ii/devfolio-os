import React, { useState, useMemo } from 'react';
import InteractiveCoder from '../components/simulators/InteractiveCoder';
import { 
  WalkthroughIcon, 
  ArrowLeftIcon, 
  WALKTHROUGH_PROJECTS, 
  CodeIcon, 
  SparklesIcon, 
  SearchIcon, 
  CheckCircleIcon,
  PlayIcon,
  CpuChipIcon,
  ShieldCheckIcon,
  TerminalIcon,
  ZapIcon
} from '../constants';
import { awardGamificationXp } from '../lib/gamification';

interface WalkthroughProjectMeta {
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estTime: string;
  xpReward: number;
  tags: string[];
}

const PROJECT_META_MAP: Record<string, WalkthroughProjectMeta> = {
  'todo-app': {
    category: 'React & Frontend',
    difficulty: 'Beginner',
    estTime: '15 min',
    xpReward: 120,
    tags: ['React', 'Hooks', 'State Management', 'UI']
  },
  'node-health-api': {
    category: 'Node.js & Backend',
    difficulty: 'Intermediate',
    estTime: '20 min',
    xpReward: 180,
    tags: ['Express', 'Node.js', 'OS Telemetry', 'REST API']
  },
  'jwt-zero-trust': {
    category: 'Security & Auth',
    difficulty: 'Advanced',
    estTime: '25 min',
    xpReward: 250,
    tags: ['Zero-Trust', 'JWT', 'Cryptographic Auth', 'RBAC']
  }
};

const CATEGORIES = ['All', 'React & Frontend', 'Node.js & Backend', 'Security & Auth'];

const WalkthroughApp: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<(typeof WALKTHROUGH_PROJECTS)[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [completedProjects, setCompletedProjects] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('jincx_walkthrough_completed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleStartProject = (project: (typeof WALKTHROUGH_PROJECTS)[0]) => {
    setSelectedProject(project);
    awardGamificationXp('guest_dev_user', 'WALKTHROUGH_STEP', 'Started Walkthrough: ' + project.title);
  };

  const filteredProjects = useMemo(() => {
    return WALKTHROUGH_PROJECTS.filter(project => {
      const meta = PROJECT_META_MAP[project.id] || {
        category: 'Development',
        difficulty: 'Intermediate',
        estTime: '20 min',
        xpReward: 100,
        tags: []
      };

      const matchesCategory = activeCategory === 'All' || meta.category === activeCategory;
      const matchesSearch = 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        meta.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory]);

  if (selectedProject) {
    const meta = PROJECT_META_MAP[selectedProject.id] || {
      category: 'Development',
      difficulty: 'Intermediate',
      estTime: '20 min',
      xpReward: 100,
      tags: []
    };

    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
        <div className="container mx-auto py-6 px-4 sm:px-6 h-full flex flex-col">
          {/* Top Sub-Header Bar */}
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
            <button 
              onClick={() => setSelectedProject(null)}
              className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-black uppercase text-xs tracking-wider group transition-all"
            >
              <ArrowLeftIcon className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Exit Walkthrough Suite</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-mono font-bold">
                {meta.category} • {meta.difficulty}
              </span>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-lg text-xs font-mono font-black flex items-center gap-1">
                <ZapIcon className="w-3.5 h-3.5" /> +{meta.xpReward} XP
              </span>
            </div>
          </div>

          <div className="flex-grow min-h-0">
            <InteractiveCoder project={selectedProject} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <section id="walkthrough-page" className="min-h-full py-12 px-4 sm:px-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 relative overflow-hidden">
      {/* Background Subtle Tech Mesh */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '36px 36px' }}></div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/30 rounded-full mb-4 text-indigo-600 dark:text-indigo-400 text-xs font-mono font-black uppercase tracking-widest">
            <SparklesIcon className="w-3.5 h-3.5" /> Interactive Guided Coding Labs
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-tight mb-4">
            Hands-on Engineering <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">Walkthroughs</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            Step through real-world architectural scenarios, inspect live state machines, execute microservices, and solve mission-critical developer quests in an interactive sandbox.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Field */}
          <div className="relative w-full md:w-72">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search walkthrough labs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(project => {
            const meta = PROJECT_META_MAP[project.id] || {
              category: 'Development',
              difficulty: 'Intermediate',
              estTime: '20 min',
              xpReward: 100,
              tags: []
            };

            const isDone = completedProjects.includes(project.id);

            return (
              <div 
                key={project.id}
                className="group relative flex flex-col justify-between bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-500/40 hover:-translate-y-1"
              >
                <div>
                  {/* Top Bar: Icon + Difficulty Badge */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/80 group-hover:scale-105 transition-transform">
                      {project.icon}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${
                        meta.difficulty === 'Beginner'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : meta.difficulty === 'Intermediate'
                          ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
                          : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'
                      }`}>
                        {meta.difficulty}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {meta.estTime}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase leading-snug mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 mb-4">
                    {project.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {meta.tags.map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono rounded-md border border-slate-200 dark:border-slate-700/50">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-black text-amber-500">
                    <ZapIcon className="w-3.5 h-3.5" /> +{meta.xpReward} XP
                  </div>

                  <button
                    onClick={() => handleStartProject(project)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm hover:shadow transition-all group-hover:scale-[1.02]"
                  >
                    <PlayIcon className="w-3.5 h-3.5" />
                    <span>Launch Lab</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
            <CpuChipIcon className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-mono text-slate-500">No walkthrough labs matching current query.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default WalkthroughApp;
