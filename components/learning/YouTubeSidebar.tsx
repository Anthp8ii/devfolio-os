import React from 'react';
import { 
  Home, 
  Flame, 
  PlaySquare, 
  History, 
  ListVideo, 
  BookOpen, 
  Clock, 
  ThumbsUp, 
  Compass, 
  Cloud, 
  Shield, 
  Sparkles, 
  Terminal, 
  Cpu, 
  Code,
  CheckCircle2,
  Tv,
  Settings,
  HelpCircle,
  FolderHeart
} from 'lucide-react';

export type YouTubeNavSection = 
  | 'home' 
  | 'videos' 
  | 'shorts' 
  | 'courses' 
  | 'playlists' 
  | 'history' 
  | 'watch-later' 
  | 'liked';

interface YouTubeSidebarProps {
  isExpanded: boolean;
  activeNav: YouTubeNavSection;
  onSelectNav: (section: YouTubeNavSection) => void;
  selectedChip: string;
  onSelectChip: (chip: string) => void;
}

export const YouTubeSidebar: React.FC<YouTubeSidebarProps> = ({
  isExpanded,
  activeNav,
  onSelectNav,
  selectedChip,
  onSelectChip
}) => {
  // If collapsed mini rail:
  if (!isExpanded) {
    return (
      <aside className="hidden md:flex flex-col items-center w-[72px] shrink-0 space-y-4 py-2 border-r border-slate-200/80 dark:border-slate-800/80 sticky top-20 self-start">
        {[
          { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
          { id: 'shorts', label: 'Shorts', icon: <Flame className="w-5 h-5 text-red-500" /> },
          { id: 'videos', label: 'Videos', icon: <PlaySquare className="w-5 h-5" /> },
          { id: 'courses', label: 'Courses', icon: <BookOpen className="w-5 h-5" /> },
          { id: 'playlists', label: 'Playlists', icon: <ListVideo className="w-5 h-5" /> },
          { id: 'history', label: 'You', icon: <FolderHeart className="w-5 h-5" /> },
        ].map(item => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectNav(item.id as YouTubeNavSection)}
              className={`w-16 py-3 flex flex-col items-center justify-center gap-1.5 rounded-xl transition-all ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800 text-red-600 dark:text-red-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-sans tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </aside>
    );
  }

  // Expanded YouTube Sidebar (220px):
  return (
    <aside className="hidden lg:flex flex-col w-56 shrink-0 py-2 pr-3 space-y-4 border-r border-slate-200/80 dark:border-slate-800/80 sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar font-sans text-xs">
      
      {/* Primary Section */}
      <div className="space-y-1">
        <button
          onClick={() => onSelectNav('home')}
          className={`w-full flex items-center gap-4 px-3.5 py-2.5 rounded-xl text-left transition-colors font-semibold ${
            activeNav === 'home'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Home className={`w-5 h-5 ${activeNav === 'home' ? 'text-red-600' : 'text-slate-500'}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => onSelectNav('shorts')}
          className={`w-full flex items-center gap-4 px-3.5 py-2.5 rounded-xl text-left transition-colors font-semibold ${
            activeNav === 'shorts'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Flame className="w-5 h-5 text-red-500" />
          <div className="flex items-center gap-1.5">
            <span>Shorts</span>
            <span className="px-1.5 py-0.2 rounded bg-red-100 dark:bg-red-950 text-red-600 text-[9px] font-bold">60s</span>
          </div>
        </button>

        <button
          onClick={() => onSelectNav('videos')}
          className={`w-full flex items-center gap-4 px-3.5 py-2.5 rounded-xl text-left transition-colors font-semibold ${
            activeNav === 'videos'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <PlaySquare className="w-5 h-5 text-slate-500" />
          <span>Masterclasses</span>
        </button>

        <button
          onClick={() => onSelectNav('courses')}
          className={`w-full flex items-center gap-4 px-3.5 py-2.5 rounded-xl text-left transition-colors font-semibold ${
            activeNav === 'courses'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-5 h-5 text-indigo-500" />
          <span>Interactive Labs</span>
        </button>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800/80 my-2" />

      {/* "You" Section */}
      <div className="space-y-1">
        <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
          You
        </div>

        <button
          onClick={() => onSelectNav('history')}
          className={`w-full flex items-center gap-4 px-3.5 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'history'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <History className="w-4 h-4 text-slate-500" />
          <span>Watch History</span>
        </button>

        <button
          onClick={() => onSelectNav('playlists')}
          className={`w-full flex items-center gap-4 px-3.5 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'playlists'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <ListVideo className="w-4 h-4 text-slate-500" />
          <span>Playlists</span>
        </button>

        <button
          onClick={() => onSelectNav('watch-later')}
          className={`w-full flex items-center gap-4 px-3.5 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'watch-later'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Clock className="w-4 h-4 text-slate-500" />
          <span>Watch Later</span>
        </button>

        <button
          onClick={() => onSelectNav('liked')}
          className={`w-full flex items-center gap-4 px-3.5 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'liked'
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <ThumbsUp className="w-4 h-4 text-slate-500" />
          <span>Liked Videos</span>
        </button>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800/80 my-2" />

      {/* Explore Topics */}
      <div className="space-y-1">
        <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
          Explore Topics
        </div>

        {[
          { label: 'Cloud Architecture', icon: <Cloud className="w-4 h-4 text-sky-500" /> },
          { label: 'Cybersecurity', icon: <Shield className="w-4 h-4 text-emerald-500" /> },
          { label: 'AI & Autonomous Systems', icon: <Sparkles className="w-4 h-4 text-purple-500" /> },
          { label: 'DevOps & Edge', icon: <Terminal className="w-4 h-4 text-indigo-500" /> },
          { label: 'IT Operations', icon: <Cpu className="w-4 h-4 text-amber-500" /> },
          { label: 'Web Development', icon: <Code className="w-4 h-4 text-cyan-500" /> },
        ].map(topic => (
          <button
            key={topic.label}
            onClick={() => {
              onSelectNav('home');
              onSelectChip(topic.label);
            }}
            className={`w-full flex items-center gap-3.5 px-3.5 py-2 rounded-xl text-left transition-colors ${
              selectedChip === topic.label
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            {topic.icon}
            <span className="truncate">{topic.label}</span>
          </button>
        ))}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800/80 my-2" />

      {/* Subscriptions Channels */}
      <div className="space-y-1">
        <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
          Subscriptions
        </div>

        {[
          { name: 'Anthony Pate II', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop', verified: true, live: true },
          { name: 'JINCX Cloud Academy', avatar: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=80&h=80&fit=crop', verified: true },
          { name: 'CyberSec Sentinel Lab', avatar: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=80&h=80&fit=crop' },
          { name: 'DevOps Mesh Swarm', avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop' }
        ].map((sub, idx) => (
          <button
            key={idx}
            onClick={() => {
              onSelectNav('home');
              onSelectChip('All');
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 transition-colors group"
          >
            <div className="relative shrink-0">
              <img
                src={sub.avatar}
                alt={sub.name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-300 dark:ring-slate-700"
              />
              {sub.live && (
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-600 ring-1 ring-white dark:ring-slate-900" />
              )}
            </div>
            <span className="truncate font-medium text-xs flex-1">{sub.name}</span>
            {sub.verified && (
              <CheckCircle2 className="w-3 h-3 text-slate-400 shrink-0" />
            )}
          </button>
        ))}
      </div>

    </aside>
  );
};
