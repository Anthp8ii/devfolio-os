import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  X, 
  Sparkles, 
  Play, 
  BookOpen, 
  Terminal, 
  ArrowRight, 
  Flame, 
  History, 
  Check, 
  Copy,
  ChevronRight,
  TrendingUp,
  Monitor,
  Upload,
  Layers,
  SlidersHorizontal
} from 'lucide-react';
import { Course, LearningVideo, VideoTutorial } from '../../types';
import { VIDEO_CATEGORIES } from '../../lib/learningVideosData';

interface ModernLearningSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  courses: Course[];
  videos: LearningVideo[];
  tutorials: VideoTutorial[];
  activeTab: 'wall' | 'courses' | 'videos';
  onTabChange: (tab: 'wall' | 'courses' | 'videos') => void;
  selectedVideoCategory: string;
  onSelectVideoCategory: (category: string) => void;
  selectedTrack: string;
  onSelectTrack: (track: string) => void;
  selectedLevel: string;
  onLevelChange: (level: string) => void;
  isAuthorAdmin?: boolean;
  onUploadVideo?: () => void;
  onSelectCourse: (course: Course) => void;
  onPlayVideo: (video: LearningVideo) => void;
  onSelectTutorial: (tutorial: VideoTutorial) => void;
  selectedScope: 'all' | 'wall' | 'courses' | 'videos';
  onScopeChange: (scope: 'all' | 'wall' | 'courses' | 'videos') => void;
  onTriggerAiSynth?: (prompt: string) => void;
}

const COURSE_TRACKS = [
  'All Tracks',
  'Help Desk',
  'IT Operations',
  'Desktop Analyst',
  'Computer Basics',
  'Web Development',
  'Systems & Cloud'
];

const POPULAR_SEARCH_TOPICS = [
  { label: 'Active Directory', category: 'IT Operations', icon: '🏢' },
  { label: 'Cloud Architecture', category: 'Systems & Cloud', icon: '☁️' },
  { label: 'Docker & Containers', category: 'Systems & Cloud', icon: '🐳' },
  { label: 'Zero-Trust Security', category: 'Cybersecurity', icon: '🛡️' },
  { label: 'CompTIA A+', category: 'Computer Basics', icon: '💻' },
  { label: 'Help Desk Triage', category: 'Help Desk', icon: '🎧' },
  { label: 'Cisco CCNA & VLANs', category: 'Networking', icon: '🌐' },
  { label: 'Sysinternals Diagnostics', category: 'Desktop Analyst', icon: '⚡' },
  { label: 'TypeScript & React', category: 'Web Development', icon: '⚛️' },
  { label: 'PowerShell Automation', category: 'IT Operations', icon: '🐚' },
];

export const ModernLearningSearch: React.FC<ModernLearningSearchProps> = ({
  searchQuery,
  onSearchChange,
  courses,
  videos,
  tutorials,
  activeTab,
  onTabChange,
  selectedVideoCategory,
  onSelectVideoCategory,
  selectedTrack,
  onSelectTrack,
  selectedLevel,
  onLevelChange,
  isAuthorAdmin,
  onUploadVideo,
  onSelectCourse,
  onPlayVideo,
  onSelectTutorial,
  selectedScope,
  onScopeChange,
  onTriggerAiSynth,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('jincx_learning_recent_searches');
        return stored ? JSON.parse(stored) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [copiedCheat, setCopiedCheat] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredItem, setHoveredItem] = useState<{
    type: 'video' | 'course' | 'tutorial' | 'cheat';
    data: any;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener: Cmd+K / Ctrl+K or '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === '/' && !isInput) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Save to recent searches
  const recordRecentSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const next = [trimmed, ...prev.filter(item => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8);
      try {
        localStorage.setItem('jincx_learning_recent_searches', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const handleClearRecent = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem('jincx_learning_recent_searches');
    } catch (e) {}
  };

  const handleRemoveSingleRecent = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    setRecentSearches(prev => {
      const next = prev.filter(r => r !== item);
      try {
        localStorage.setItem('jincx_learning_recent_searches', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const handleSelectQuery = (query: string) => {
    onSearchChange(query);
    recordRecentSearch(query);
    setIsOpen(true);
  };

  // Extract Terminal Cheats from courses
  const allTerminalCheats = useMemo(() => {
    const list: { command: string; description: string; courseTitle: string; course: Course }[] = [];
    courses.forEach(c => {
      if (c.labCheatSheet && c.labCheatSheet.length > 0) {
        c.labCheatSheet.forEach(cheat => {
          const parts = cheat.split(' - ');
          list.push({
            command: parts[0] || cheat,
            description: parts[1] || 'Diagnostic execution command',
            courseTitle: c.title,
            course: c
          });
        });
      }
    });
    return list;
  }, [courses]);

  // Filtered Results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        matchedVideos: [],
        matchedCourses: [],
        matchedTutorials: [],
        matchedCheats: [],
        totalCount: 0
      };
    }

    const matchedVideos = videos.filter(v => {
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        (v.tags || []).some(t => t.toLowerCase().includes(q))
      );
    });

    const matchedCourses = courses.filter(c => {
      if (selectedLevel !== 'ALL' && c.level && c.level.toUpperCase() !== selectedLevel) {
        return false;
      }
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.skills || []).some(s => s.toLowerCase().includes(q)) ||
        (c.modules || []).some(m => m.title.toLowerCase().includes(q) || m.summary.toLowerCase().includes(q))
      );
    });

    const matchedTutorials = tutorials.filter(t => 
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );

    const matchedCheats = allTerminalCheats.filter(tc => 
      tc.command.toLowerCase().includes(q) ||
      tc.description.toLowerCase().includes(q)
    );

    const totalCount = matchedVideos.length + matchedCourses.length + matchedTutorials.length + matchedCheats.length;

    return {
      matchedVideos,
      matchedCourses,
      matchedTutorials,
      matchedCheats,
      totalCount
    };
  }, [searchQuery, videos, courses, tutorials, allTerminalCheats, selectedLevel]);

  // Flat list for keyboard navigation
  const flatResultItems = useMemo(() => {
    const items: { type: 'video' | 'course' | 'tutorial' | 'cheat'; data: any }[] = [];
    if (selectedScope === 'all' || selectedScope === 'wall') {
      searchResults.matchedVideos.slice(0, 5).forEach(v => items.push({ type: 'video', data: v }));
    }
    if (selectedScope === 'all' || selectedScope === 'courses') {
      searchResults.matchedCourses.slice(0, 5).forEach(c => items.push({ type: 'course', data: c }));
      searchResults.matchedCheats.slice(0, 4).forEach(ch => items.push({ type: 'cheat', data: ch }));
    }
    if (selectedScope === 'all' || selectedScope === 'videos') {
      searchResults.matchedTutorials.slice(0, 3).forEach(t => items.push({ type: 'tutorial', data: t }));
    }
    return items;
  }, [searchResults, selectedScope]);

  // Sync active hover item when flat results change
  useEffect(() => {
    if (flatResultItems.length > 0) {
      if (selectedIndex >= 0 && selectedIndex < flatResultItems.length) {
        setHoveredItem(flatResultItems[selectedIndex]);
      } else {
        setSelectedIndex(0);
        setHoveredItem(flatResultItems[0]);
      }
    } else {
      setHoveredItem(null);
    }
  }, [flatResultItems, selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => {
        const next = prev < flatResultItems.length - 1 ? prev + 1 : 0;
        setHoveredItem(flatResultItems[next] || null);
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => {
        const next = prev > 0 ? prev - 1 : flatResultItems.length - 1;
        setHoveredItem(flatResultItems[next] || null);
        return next;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < flatResultItems.length) {
        const item = flatResultItems[selectedIndex];
        executeItemAction(item);
      } else if (searchQuery.trim()) {
        recordRecentSearch(searchQuery);
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const executeItemAction = (item: { type: 'video' | 'course' | 'tutorial' | 'cheat'; data: any }) => {
    recordRecentSearch(searchQuery || item.data.title || item.data.command);
    setIsOpen(false);

    if (item.type === 'video') {
      onPlayVideo(item.data);
    } else if (item.type === 'course') {
      onSelectCourse(item.data);
    } else if (item.type === 'tutorial') {
      onSelectTutorial(item.data);
    } else if (item.type === 'cheat') {
      copyToClipboard(item.data.command);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedCheat(text);
    setTimeout(() => setCopiedCheat(null), 2500);
  };

  // Helper to highlight matching text
  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 font-bold rounded px-0.5">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const isMac = typeof window !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  const searchPlaceholder = useMemo(() => {
    if (activeTab === 'wall') return 'Search video masterclasses, instructors, or topics...';
    if (activeTab === 'courses') return 'Search interactive AI courses, technical skills, or lab modules...';
    return 'Search hands-on tutorials, terminal diagnostics, or labs...';
  }, [activeTab]);

  return (
    <div ref={containerRef} className="relative w-full z-40 mb-10">
      
      {/* ==================================================================== */}
      {/* UNIFIED INTEGRATED SEARCH & NAVIGATION CONSOLE                      */}
      {/* ==================================================================== */}
      <div className="bg-white/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-3 sm:p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300">
        
        {/* ROW 1: PRIMARY VIEW SWITCHER (VIDEO WALL vs COURSES vs TUTORIALS) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar font-mono text-xs">
            <button
              onClick={() => onTabChange('wall')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl font-bold uppercase tracking-wider transition-all ${
                activeTab === 'wall'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/25 scale-[1.02]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Flame className="w-4 h-4 fill-current text-white animate-pulse" />
              <span>Video Learning Wall ({videos.length})</span>
            </button>

            <button
              onClick={() => onTabChange('courses')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl font-bold uppercase tracking-wider transition-all ${
                activeTab === 'courses'
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-600/25 scale-[1.02]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>AI-Powered Courses ({courses.length})</span>
            </button>

            <button
              onClick={() => onTabChange('videos')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl font-bold uppercase tracking-wider transition-all ${
                activeTab === 'videos'
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/25 scale-[1.02]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Hands-On Tutorials</span>
            </button>
          </div>

          {/* Quick Scope Filter (Desktop) */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl text-[10px] font-mono">
            {[
              { id: 'all', label: 'All Formats' },
              { id: 'wall', label: 'Videos' },
              { id: 'courses', label: 'Labs' },
            ].map(scope => (
              <button
                key={scope.id}
                onClick={() => onScopeChange(scope.id as any)}
                className={`px-2.5 py-1 rounded-xl transition-all font-semibold ${
                  selectedScope === scope.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>
        </div>

        {/* ROW 2: COMMAND SEARCH BAR WITH AMBIENT NEON GLOW */}
        <div className="relative group">
          <div className={`absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 rounded-3xl opacity-30 group-hover:opacity-60 blur-md transition duration-500 pointer-events-none ${
            isOpen ? 'opacity-80 blur-lg' : ''
          }`} />

          <div className={`relative flex items-center rounded-2xl sm:rounded-3xl border transition-all duration-300 backdrop-blur-2xl ${
            isOpen
              ? 'bg-white/95 dark:bg-slate-900/95 border-cyan-400 dark:border-cyan-500 shadow-2xl shadow-cyan-500/15 ring-2 ring-cyan-500/20'
              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-inner'
          }`}>
            
            {/* Animated Search Icon */}
            <div className="pl-4 sm:pl-5 pr-3 flex items-center justify-center shrink-0 pointer-events-none">
              <div className="relative flex items-center justify-center">
                <Search className={`w-5 h-5 transition-transform duration-300 ${
                  isOpen ? 'text-cyan-500 scale-110' : 'text-slate-400 dark:text-slate-500'
                }`} />
                {isOpen && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                )}
              </div>
            </div>

            {/* Main Search Input */}
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={e => {
                onSearchChange(e.target.value);
                if (!isOpen) setIsOpen(true);
                setSelectedIndex(0);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={searchPlaceholder}
              className="flex-1 py-3.5 sm:py-4 bg-transparent text-xs sm:text-sm font-sans font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none min-w-0"
            />

            {/* Clear Button */}
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  inputRef.current?.focus();
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-1.5"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Hotkey Badge */}
            <div className="px-2 hidden sm:flex items-center shrink-0">
              <kbd 
                onClick={() => {
                  inputRef.current?.focus();
                  setIsOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shadow-xs cursor-pointer hover:border-cyan-400 hover:text-cyan-500 transition-colors"
              >
                <span className="text-[11px]">{isMac ? '⌘' : 'Ctrl'}</span>
                <span>K</span>
              </kbd>
            </div>

            {/* Integrated Action: Upload Video Button (for admin on video wall) */}
            {activeTab === 'wall' && isAuthorAdmin && onUploadVideo && (
              <div className="pr-3 pl-1 flex items-center shrink-0">
                <button
                  type="button"
                  onClick={onUploadVideo}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center gap-1.5 shadow-md shadow-red-600/25 hover:scale-105 active:scale-95 transition-all"
                  title="Upload Video Masterclass"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Upload Video</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ROW 3: INTEGRATED CATEGORY & TRACK PILLS (DYNAMICALLY ADAPTS TO ACTIVE TAB) */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* A: Video Learning Wall Categories */}
          {activeTab === 'wall' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar font-mono text-xs w-full">
              {VIDEO_CATEGORIES.map(category => {
                const isSelected = selectedVideoCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => onSelectVideoCategory(category)}
                    className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border text-xs ${
                      isSelected
                        ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/25 scale-105'
                        : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-red-500/40 hover:text-red-500'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}

          {/* B: AI Courses Tracks & Level Selector */}
          {activeTab === 'courses' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full font-mono text-xs">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {COURSE_TRACKS.map(track => {
                  const isSelected = selectedTrack === track;
                  const count = track === 'All Tracks' 
                    ? courses.length 
                    : courses.filter(c => c.category === track).length;
                  return (
                    <button
                      key={track}
                      onClick={() => onSelectTrack(track)}
                      className={`px-3.5 py-1.5 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap border text-xs ${
                        isSelected
                          ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white border-indigo-500 shadow-md shadow-indigo-600/25 scale-105'
                          : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-cyan-400/40 hover:text-cyan-400'
                      }`}
                    >
                      <span>{track}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Difficulty Level Selector */}
              <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shrink-0 font-mono text-[10px] shadow-xs">
                {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] as const).map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => onLevelChange(lvl)}
                    className={`px-2.5 py-1 rounded-lg transition-all font-bold ${
                      selectedLevel === lvl
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* C: Hands-On Tutorials Quick Filters */}
          {activeTab === 'videos' && (
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-cyan-500 font-bold uppercase text-[11px]">Interactive Step-by-Step Hands-On Scenarios</span>
              <span>•</span>
              <span>Total Available: {tutorials.length} Tutorials</span>
            </div>
          )}

        </div>

        {/* ROW 4: POPULAR TOPICS BAR */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-mono">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-500" />
            <span>Popular:</span>
          </span>
          <div className="flex items-center gap-1.5">
            {POPULAR_SEARCH_TOPICS.map((topic, i) => (
              <button
                key={i}
                onClick={() => handleSelectQuery(topic.label)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] whitespace-nowrap transition-all border flex items-center gap-1 ${
                  searchQuery.toLowerCase() === topic.label.toLowerCase()
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-600 dark:text-cyan-400 font-bold'
                    : 'bg-white/60 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{topic.icon}</span>
                <span>{topic.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* ==================================================================== */}
      {/* INSTANT LIVE SEARCH RESULTS & SPOTLIGHT DROPDOWN                     */}
      {/* ==================================================================== */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl shadow-indigo-950/30 overflow-hidden z-50 animate-in fade-in-50 slide-in-from-top-3 duration-200 max-h-[80vh] flex flex-col">
          
          {/* Top Scope / Level Quick Selectors inside dropdown */}
          <div className="px-5 py-3 bg-slate-50/90 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Format:</span>
              {[
                { id: 'all', label: 'All Items' },
                { id: 'wall', label: '🎬 Videos' },
                { id: 'courses', label: '🎓 AI Labs' },
                { id: 'videos', label: '📺 Tutorials' }
              ].map(scope => (
                <button
                  key={scope.id}
                  onClick={() => onScopeChange(scope.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] transition-all whitespace-nowrap font-bold ${
                    selectedScope === scope.id
                      ? 'bg-cyan-600 text-white shadow-xs scale-105'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-200/50 dark:bg-slate-800/60'
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Level:</span>
              {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => onLevelChange(lvl)}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${
                    selectedLevel === lvl
                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto p-4 sm:p-6 flex-1 custom-scrollbar">

            {/* CASE 1: EMPTY SEARCH -> SHOW RECENT & HIGHLIGHTS DISCOVERY */}
            {!searchQuery.trim() && (
              <div className="space-y-6">
                
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="flex items-center gap-1.5 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                        <History className="w-3.5 h-3.5 text-cyan-500" />
                        <span>Recent Searches</span>
                      </span>
                      <button
                        onClick={handleClearRecent}
                        className="text-[10px] text-slate-400 hover:text-rose-500 underline transition-colors"
                      >
                        Clear History
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((term, i) => (
                        <div
                          key={i}
                          onClick={() => handleSelectQuery(term)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 text-xs font-mono transition-all flex items-center gap-2 group cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-500" />
                          <span>{term}</span>
                          <button
                            onClick={(e) => handleRemoveSingleRecent(e, term)}
                            className="p-0.5 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-700 ml-1"
                            title="Remove"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular Topics Matrix */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-slate-400 font-mono font-bold uppercase tracking-wider text-[11px]">
                    <Flame className="w-4 h-4 text-amber-500" />
                    <span>Explore Academy Technical Domains</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {POPULAR_SEARCH_TOPICS.map((topic, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectQuery(topic.label)}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 hover:border-cyan-500/50 text-left transition-all group flex flex-col justify-between"
                      >
                        <div className="text-xl mb-1">{topic.icon}</div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white font-mono group-hover:text-cyan-500 transition-colors">
                          {topic.label}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {topic.category}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Shortcuts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div 
                    onClick={() => {
                      onTabChange('wall');
                      setIsOpen(false);
                    }}
                    className="p-3.5 rounded-2xl bg-red-500/5 dark:bg-red-500/10 border border-red-500/20 hover:border-red-500/50 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-red-600 text-white shadow-md shadow-red-600/25 group-hover:scale-105 transition-transform">
                        <Flame className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white font-mono group-hover:text-red-500 transition-colors">Video Learning Wall</h4>
                        <p className="text-[10px] text-slate-500">{videos.length} Masterclasses</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>

                  <div 
                    onClick={() => {
                      onTabChange('courses');
                      setIsOpen(false);
                    }}
                    className="p-3.5 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/50 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white font-mono group-hover:text-indigo-400 transition-colors">Interactive AI Courses</h4>
                        <p className="text-[10px] text-slate-500">{courses.length} Hands-On Labs</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>

                  <div 
                    onClick={() => {
                      if (onTriggerAiSynth) {
                        onTriggerAiSynth('');
                        setIsOpen(false);
                      }
                    }}
                    className="p-3.5 rounded-2xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/20 hover:border-cyan-500/50 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white shadow-md shadow-cyan-600/25 group-hover:scale-105 transition-transform">
                        <Sparkles className="w-4 h-4 text-cyan-200" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white font-mono group-hover:text-cyan-400 transition-colors">AI Course Synthesizer</h4>
                        <p className="text-[10px] text-slate-500">Generate on any topic</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

              </div>
            )}

            {/* CASE 2: ACTIVE QUERY RESULTS BREAKDOWN */}
            {searchQuery.trim() && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Categorized Results List */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Results Count & Shortcut Notice */}
                  <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">
                      Query: <strong className="text-cyan-600 dark:text-cyan-400">"{searchQuery}"</strong> • Found <span className="font-bold text-slate-900 dark:text-white">{searchResults.totalCount} matches</span>
                    </span>
                    <span className="text-[10px] text-slate-400 hidden sm:inline">
                      ↑↓ to browse • ↵ to launch
                    </span>
                  </div>

                  {/* 1. Masterclasses Matches */}
                  {(selectedScope === 'all' || selectedScope === 'wall') && searchResults.matchedVideos.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-red-500" />
                          <span>Video Masterclasses ({searchResults.matchedVideos.length})</span>
                        </span>
                        <button
                          onClick={() => {
                            onTabChange('wall');
                            setIsOpen(false);
                          }}
                          className="text-[10px] text-red-500 hover:underline lowercase font-normal"
                        >
                          view in wall →
                        </button>
                      </div>

                      <div className="space-y-2">
                        {searchResults.matchedVideos.slice(0, 4).map(video => {
                          const isHovered = hoveredItem?.type === 'video' && hoveredItem.data.id === video.id;
                          return (
                            <div
                              key={video.id}
                              onMouseEnter={() => setHoveredItem({ type: 'video', data: video })}
                              onClick={() => {
                                recordRecentSearch(searchQuery);
                                onPlayVideo(video);
                                setIsOpen(false);
                              }}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3.5 items-start ${
                                isHovered
                                  ? 'bg-red-500/10 border-red-500/50 shadow-md shadow-red-500/10'
                                  : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-700/60'
                              }`}
                            >
                              <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                                <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                  <Play className="w-4 h-4 text-white fill-current" />
                                </div>
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-md bg-red-500/15 text-red-500 text-[9px] font-mono font-bold uppercase">
                                    {video.category}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">⏱️ {video.duration}</span>
                                </div>

                                <h5 className="text-xs font-bold text-slate-900 dark:text-white font-mono truncate mt-1">
                                  {highlightMatch(video.title, searchQuery)}
                                </h5>
                                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                  {video.description}
                                </p>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onPlayVideo(video);
                                  setIsOpen(false);
                                }}
                                className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white self-center shrink-0 shadow-sm"
                                title="Play Masterclass"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2. Interactive AI Courses Matches */}
                  {(selectedScope === 'all' || selectedScope === 'courses') && searchResults.matchedCourses.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Interactive AI Courses &amp; Labs ({searchResults.matchedCourses.length})</span>
                        </span>
                        <button
                          onClick={() => {
                            onTabChange('courses');
                            setIsOpen(false);
                          }}
                          className="text-[10px] text-indigo-500 hover:underline lowercase font-normal"
                        >
                          view in courses →
                        </button>
                      </div>

                      <div className="space-y-2">
                        {searchResults.matchedCourses.slice(0, 4).map(course => {
                          const isHovered = hoveredItem?.type === 'course' && hoveredItem.data.id === course.id;
                          return (
                            <div
                              key={course.id}
                              onMouseEnter={() => setHoveredItem({ type: 'course', data: course })}
                              onClick={() => {
                                recordRecentSearch(searchQuery);
                                onSelectCourse(course);
                                setIsOpen(false);
                              }}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3.5 items-start ${
                                isHovered
                                  ? 'bg-indigo-500/10 border-indigo-500/50 shadow-md shadow-indigo-500/10'
                                  : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-700/60'
                              }`}
                            >
                              <div className="text-2xl p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
                                {course.icon || '🎓'}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-500 dark:text-cyan-400 text-[9px] font-mono font-bold uppercase">
                                    {course.category || 'General IT'}
                                  </span>
                                  <span className="text-[10px] font-mono text-amber-500 font-bold">
                                    {course.level || 'Intermediate'}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    • {course.modules?.length || 3} Modules
                                  </span>
                                </div>

                                <h5 className="text-xs font-bold text-slate-900 dark:text-white font-mono truncate mt-1">
                                  {highlightMatch(course.title, searchQuery)}
                                </h5>
                                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                  {course.description}
                                </p>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectCourse(course);
                                  setIsOpen(false);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white self-center text-xs font-mono font-bold shrink-0 shadow-sm flex items-center gap-1"
                              >
                                <span>Lab</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3. Terminal Diagnostics Matches */}
                  {(selectedScope === 'all' || selectedScope === 'courses') && searchResults.matchedCheats.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                        <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Matching Diagnostic Commands ({searchResults.matchedCheats.length})</span>
                      </div>

                      <div className="space-y-1.5">
                        {searchResults.matchedCheats.slice(0, 3).map((item, idx) => {
                          const isHovered = hoveredItem?.type === 'cheat' && hoveredItem.data.command === item.command;
                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setHoveredItem({ type: 'cheat', data: item })}
                              className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono transition-all ${
                                isHovered
                                  ? 'bg-slate-950 border-emerald-500/60 shadow-md shadow-emerald-500/10'
                                  : 'bg-slate-950 border-slate-800'
                              }`}
                            >
                              <div className="min-w-0 flex-1 mr-3">
                                <div className="text-emerald-400 font-bold truncate">
                                  $ {highlightMatch(item.command, searchQuery)}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {item.description} • from <span className="text-slate-300">{item.courseTitle}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() => copyToClipboard(item.command)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 hover:text-white flex items-center gap-1 transition-colors"
                                  title="Copy command"
                                >
                                  {copiedCheat === item.command ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-400" />
                                      <span className="text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => {
                                    onSelectCourse(item.course);
                                    setIsOpen(false);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-[10px] text-white font-bold transition-colors"
                                >
                                  Open Lab
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* AI Synthesizer Action Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 border border-indigo-500/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shrink-0">
                        <Sparkles className="w-4 h-4 text-cyan-200" />
                      </div>
                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-slate-900 dark:text-white font-mono truncate">
                          Synthesize AI Course for "{searchQuery}"
                        </h5>
                        <p className="text-[10px] text-slate-500 truncate">
                          Generate full interactive curriculum, quizzes &amp; diagnostic cheat-sheet
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (onTriggerAiSynth) {
                          onTriggerAiSynth(searchQuery);
                          setIsOpen(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-mono text-[11px] font-bold uppercase tracking-wider shadow-md shrink-0 whitespace-nowrap"
                    >
                      Generate Lab
                    </button>
                  </div>

                  {/* No Matches Fallback */}
                  {searchResults.totalCount === 0 && (
                    <div className="text-center py-10 font-mono">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
                        <Search className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">
                        No matches found for "{searchQuery}"
                      </p>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                        Try searching by category, technology, or click below to generate an AI course instantly.
                      </p>
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => {
                            if (onTriggerAiSynth) {
                              onTriggerAiSynth(searchQuery);
                              setIsOpen(false);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold font-mono hover:bg-indigo-500 transition-colors shadow-md flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                          <span>Generate Course with AI</span>
                        </button>
                        <button
                          onClick={() => onSearchChange('')}
                          className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors font-mono"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* Right Column: Live Inspector / Deep-Dive Preview */}
                <div className="hidden lg:block lg:col-span-5 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
                  {hoveredItem ? (
                    <div className="space-y-4">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center justify-between">
                        <span>Live Preview Inspector</span>
                        <span className="text-cyan-500 font-bold uppercase">{hoveredItem.type}</span>
                      </div>

                      {hoveredItem.type === 'video' && (
                        <div className="space-y-3">
                          <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-700/60 shadow-md">
                            <img src={hoveredItem.data.thumbnailUrl} alt={hoveredItem.data.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <div className="p-3 rounded-full bg-red-600 text-white shadow-lg">
                                <Play className="w-5 h-5 fill-current" />
                              </div>
                            </div>
                            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                              {hoveredItem.data.duration}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-500 font-mono text-[9px] font-bold uppercase">
                                {hoveredItem.data.category}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono leading-snug">
                              {hoveredItem.data.title}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                              {hoveredItem.data.description}
                            </p>
                          </div>

                          {hoveredItem.data.tags && hoveredItem.data.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {hoveredItem.data.tags.map((t: string, idx: number) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-400">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          )}

                          <button
                            onClick={() => {
                              onPlayVideo(hoveredItem.data);
                              setIsOpen(false);
                            }}
                            className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Start Masterclass Now</span>
                          </button>
                        </div>
                      )}

                      {hoveredItem.type === 'course' && (
                        <div className="space-y-3">
                          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 via-cyan-500/10 to-transparent border border-indigo-500/20 flex items-center gap-3">
                            <div className="text-3xl p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                              {hoveredItem.data.icon || '🎓'}
                            </div>
                            <div>
                              <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-500 dark:text-cyan-400 text-[9px] font-mono font-bold uppercase">
                                {hoveredItem.data.category}
                              </span>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                                {hoveredItem.data.title}
                              </h4>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                            <span>⏱️ {hoveredItem.data.duration || '60 mins'}</span>
                            <span>•</span>
                            <span className="text-amber-500 font-bold">{hoveredItem.data.level || 'Intermediate'}</span>
                            <span>•</span>
                            <span>{hoveredItem.data.modules?.length || 3} Modules</span>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {hoveredItem.data.description}
                          </p>

                          {hoveredItem.data.skills && hoveredItem.data.skills.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Skills Covered:</span>
                              <div className="flex flex-wrap gap-1">
                                {hoveredItem.data.skills.map((s: string, idx: number) => (
                                  <span key={idx} className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono text-slate-700 dark:text-slate-300">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => {
                              onSelectCourse(hoveredItem.data);
                              setIsOpen(false);
                            }}
                            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                          >
                            <span>Launch Interactive Lab</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {hoveredItem.type === 'cheat' && (
                        <div className="space-y-3 font-mono">
                          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-bold text-xs">
                            $ {hoveredItem.data.command}
                          </div>

                          <div className="text-xs text-slate-400">
                            {hoveredItem.data.description}
                          </div>

                          <div className="text-xs text-slate-500">
                            Associated Lab: <strong className="text-slate-300">{hoveredItem.data.courseTitle}</strong>
                          </div>

                          <div className="pt-2 flex flex-col gap-2">
                            <button
                              onClick={() => copyToClipboard(hoveredItem.data.command)}
                              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                              {copiedCheat === hoveredItem.data.command ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied to Clipboard</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Command</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => {
                                onSelectCourse(hoveredItem.data.course);
                                setIsOpen(false);
                              }}
                              className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all"
                            >
                              Launch Lab
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 font-mono">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase">
                        Spotlight Inspector
                      </h4>
                      <p className="text-[11px] text-slate-500 max-w-xs">
                        Hover or navigate through search results to see video previews, course curricula, and command details in real time.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

          {/* Bottom Command Palette Footer */}
          <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-400 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">Esc</kbd> close
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">↑↓</kbd> navigate
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">↵</kbd> select
              </span>
            </div>
            <div className="text-cyan-600 dark:text-cyan-400 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>JINCX Search Engine v2026.5</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
