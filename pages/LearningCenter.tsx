import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { 
  ALL_COURSES, 
  BEGINNER_COURSES, 
  ADVANCED_COURSES, 
  EXPERT_COURSES, 
  VIDEO_TUTORIALS,
  BookOpenIcon, 
  PlayIcon, 
  SparklesIcon, 
  SearchIcon, 
  XIcon, 
  TerminalIcon, 
  ShieldCheckIcon, 
  CpuChipIcon, 
  CheckCircleIcon,
  TagIcon,
  InfoIcon,
  RefreshCwIcon,
  PlusCircleIcon
} from '../constants';
import { Course, LearningVideo } from '../types';
import { INITIAL_LEARNING_VIDEOS, VIDEO_CATEGORIES } from '../lib/learningVideosData';
import { YouTubeVideoCard } from '../components/learning/YouTubeVideoCard';
import { YouTubeWatchModal } from '../components/learning/YouTubeWatchModal';
import { YouTubeWatchPage } from '../components/learning/YouTubeWatchPage';
import { YouTubeSidebar, YouTubeNavSection } from '../components/learning/YouTubeSidebar';
import { YouTubeShortsShelf } from '../components/learning/YouTubeShortsShelf';
import { YouTubeShortsFeed } from '../components/learning/YouTubeShortsFeed';
import { VideoUploadModal } from '../components/VideoUploadModal';
import { auth, db } from '../lib/firebase';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import CourseView from './CourseView';
import HowItWorksModal from '../components/HowItWorksModal';
import VideoTutorialsPage from './VideoTutorialsPage';
import { JincxLogo } from '../components/JincxLogo';
import { 
  Video, 
  Upload, 
  Flame, 
  Play, 
  Search, 
  X, 
  SlidersHorizontal, 
  CheckCircle2, 
  Clock, 
  Layers, 
  ListVideo, 
  TrendingUp, 
  Sparkles,
  Bookmark,
  Compass,
  ArrowRight,
  ShieldCheck,
  Menu,
  Mic,
  Bell,
  Plus,
  Tv,
  History,
  ThumbsUp,
  FolderHeart,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check
} from 'lucide-react';

interface CourseCardProps {
  course: Course;
  onStart: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onStart }) => {
  const getLevelBadge = (level?: string) => {
    switch (level) {
      case 'Beginner':
        return { label: 'BEGINNER', classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
      case 'Intermediate':
        return { label: 'INTERMEDIATE', classes: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' };
      case 'Advanced':
        return { label: 'ADVANCED', classes: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' };
      case 'Expert':
      default:
        return { label: 'EXPERT', classes: 'bg-purple-500/15 text-purple-400 border-purple-500/30' };
    }
  };

  const levelBadge = getLevelBadge(course.level);

  return (
    <div 
      onClick={onStart}
      className="group relative flex flex-col h-full bg-white dark:bg-slate-900/90 rounded-[2rem] overflow-hidden border border-slate-200/90 dark:border-slate-800/90 transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/20 hover:border-indigo-400/50 dark:hover:border-indigo-500/40 hover:-translate-y-1.5 cursor-pointer backdrop-blur-sm p-6 sm:p-7"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

      <div className="relative z-10 flex items-start justify-between gap-4 mb-4">
        <div className="text-3xl sm:text-4xl p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl shadow-inner border border-slate-200 dark:border-slate-700/60 transition-transform duration-300 group-hover:scale-110">
          {course.icon}
        </div>
        
        <div className="flex flex-col items-end gap-1.5">
          <span className="px-3 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 text-[10px] font-black font-mono uppercase tracking-wider rounded-lg border border-indigo-500/20 shadow-sm">
            {course.category || 'General IT'}
          </span>
          <span className={`px-2.5 py-0.5 rounded-md border text-[9px] font-mono font-bold uppercase ${levelBadge.classes}`}>
            {levelBadge.label}
          </span>
        </div>
      </div>

      <div className="relative z-10 mb-3">
        <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
          {course.title}
        </h3>
        {course.duration && (
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-1 block">
            ⏱️ {course.duration} • {course.modules ? `${course.modules.length} Modules` : '3 Lab Modules'}
          </span>
        )}
      </div>

      <p className="relative z-10 text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-5 flex-grow">
        {course.description}
      </p>

      {course.skills && course.skills.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-1.5 mb-6">
          {course.skills.slice(0, 3).map((skill, idx) => (
            <span 
              key={idx}
              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono font-medium border border-slate-200 dark:border-slate-700/60"
            >
              {skill}
            </span>
          ))}
          {course.skills.length > 3 && (
            <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-mono">
              +{course.skills.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="relative z-10 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-indigo-500 dark:text-cyan-400 font-bold">
          <SparklesIcon className="w-3.5 h-3.5" />
          <span>AI TUTOR & QUIZ READY</span>
        </div>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-mono font-black uppercase tracking-wider shadow-md shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all flex items-center gap-1.5"
        >
          <span>START LAB</span>
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </button>
      </div>
    </div>
  );
};

const YOUTUBE_CHIPS = [
  'All',
  'Cloud Architecture',
  'AI & Autonomous Systems',
  'Cybersecurity',
  'DevOps & Edge',
  'IT Operations',
  'Help Desk',
  'Web Development',
  'Hardware & Systems',
  'Recently Uploaded'
];

const LearningCenterApp: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>(ALL_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // YouTube layout states
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(true);
  const [youtubeNav, setYoutubeNav] = useState<YouTubeNavSection>('home');
  const [selectedChip, setSelectedChip] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'oldest'>('latest');

  // Video State
  const [videos, setVideos] = useState<LearningVideo[]>(INITIAL_LEARNING_VIDEOS);
  const [activeWatchVideo, setActiveWatchVideo] = useState<LearningVideo | null>(null);
  const [activeVideoForModal, setActiveVideoForModal] = useState<LearningVideo | null>(null);
  const [isWatchModalOpen, setIsWatchModalOpen] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [videoToEdit, setVideoToEdit] = useState<LearningVideo | null>(null);

  // Watch History & Liked state
  const [watchHistory, setWatchHistory] = useState<LearningVideo[]>(() => {
    return INITIAL_LEARNING_VIDEOS.slice(0, 3);
  });
  const [watchLaterList, setWatchLaterList] = useState<LearningVideo[]>(() => {
    return INITIAL_LEARNING_VIDEOS.slice(1, 4);
  });
  const [likedVideosList, setLikedVideosList] = useState<LearningVideo[]>(() => {
    return INITIAL_LEARNING_VIDEOS.slice(0, 2);
  });

  // YouTube App Bar UI states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);

  const chipsContainerRef = useRef<HTMLDivElement>(null);
  const currentUser = auth.currentUser;
  const isAuthorAdmin = currentUser?.email === 'anthonypatejr@gmail.com';

  // Live Firestore Synchronization for videos
  useEffect(() => {
    try {
      const q = collection(db, 'learning_videos');
      const unsub = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const fetched = snapshot.docs.map(d => ({
              id: d.id,
              ...d.data()
            })) as LearningVideo[];
            const existingIds = new Set(fetched.map(v => v.id));
            const combined = [
              ...fetched,
              ...INITIAL_LEARNING_VIDEOS.filter(v => !existingIds.has(v.id))
            ];
            setVideos(combined);
          } else {
            setVideos(INITIAL_LEARNING_VIDEOS);
          }
        },
        (err) => {
          console.warn('Firestore learning_videos fallback in LearningCenter:', err);
          setVideos(INITIAL_LEARNING_VIDEOS);
        }
      );
      return () => unsub();
    } catch (e) {
      console.warn('Learning videos listener error:', e);
    }
  }, []);

  // Filtered and Sorted Videos
  const filteredVideos = useMemo(() => {
    let result = [...videos];

    // Filter by YouTube Chip
    if (selectedChip !== 'All') {
      if (selectedChip === 'Recently Uploaded') {
        result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
      } else {
        result = result.filter(v => 
          v.category?.toLowerCase() === selectedChip.toLowerCase() ||
          (v.tags || []).some(t => t.toLowerCase() === selectedChip.toLowerCase())
        );
      }
    }

    // Filter by Search Query
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(v => 
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        (v.tags || []).some(t => t.toLowerCase() === q)
      );
    }

    // Sort
    if (sortBy === 'popular') {
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (sortBy === 'latest') {
      result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime());
    }

    return result;
  }, [videos, selectedChip, searchQuery, sortBy]);

  const featuredVideo = useMemo(() => {
    return videos.find(v => v.isFeatured) || videos[0];
  }, [videos]);

  const handleDeleteVideo = async (videoId: string) => {
    if (!isAuthorAdmin) return;
    try {
      await deleteDoc(doc(db, 'learning_videos', videoId));
      setVideos(prev => prev.filter(v => v.id !== videoId));
    } catch (e) {
      console.error('Failed to delete video:', e);
    }
  };

  const handleEditVideo = (video: LearningVideo) => {
    if (!isAuthorAdmin) return;
    setVideoToEdit(video);
    setIsUploadModalOpen(true);
  };

  const handlePlayVideo = (video: LearningVideo) => {
    setActiveWatchVideo(video);
    // Add to history
    setWatchHistory(prev => {
      const filtered = prev.filter(v => v.id !== video.id);
      return [video, ...filtered];
    });
    // Scroll smoothly to top of watch container
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  // Voice Search Handler
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser environment. You can type keywords into the search bar!");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error("Speech recognition error:", err);
      setIsListening(false);
    }
  };

  // Scroll chips left/right
  const scrollChips = (direction: 'left' | 'right') => {
    if (chipsContainerRef.current) {
      chipsContainerRef.current.scrollBy({
        left: direction === 'left' ? -200 : 200,
        behavior: 'smooth'
      });
    }
  };

  // AI Course Synthesizer State
  const [isAiSynthOpen, setIsAiSynthOpen] = useState(false);
  const [aiSynthPrompt, setAiSynthPrompt] = useState('');
  const [aiSynthCategory, setAiSynthCategory] = useState<'Help Desk' | 'IT Operations' | 'Desktop Analyst' | 'Computer Basics' | 'Web Development'>('Help Desk');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthStatusText, setSynthStatusText] = useState('');

  const handleSynthesizeCourse = async (customPrompt?: string) => {
    const promptToUse = customPrompt || aiSynthPrompt;
    if (!promptToUse.trim()) return;

    setIsSynthesizing(true);
    setSynthStatusText('Initializing Gemini AI Architect...');

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API key not detected.");

      const ai = new GoogleGenAI({ apiKey });
      setSynthStatusText('Synthesizing technical training modules...');

      const prompt = `You are a Principal IT Systems Architect & Senior Technical Trainer. Create a comprehensive, hands-on training course titled "${promptToUse}" in the category "${aiSynthCategory}".
      Return ONLY a clean JSON object with this exact schema:
      {
        "title": "${promptToUse}",
        "description": "2-sentence practical course description.",
        "icon": "🎧",
        "category": "${aiSynthCategory}",
        "level": "Intermediate",
        "duration": "60 mins",
        "skills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4"],
        "modules": [
          {"title": "Module 1 Name", "duration": "15 min", "summary": "One sentence summary"},
          {"title": "Module 2 Name", "duration": "20 min", "summary": "One sentence summary"},
          {"title": "Module 3 Name", "duration": "25 min", "summary": "One sentence summary"}
        ],
        "labCheatSheet": [
          "command 1 with explanation",
          "command 2 with explanation"
        ],
        "content": "<h2>1. Foundational Overview</h2><p>...</p>"
      }`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const parsed = JSON.parse(response.text || '{}');
      const newCourse: Course = {
        id: `custom-${Date.now()}`,
        title: parsed.title || promptToUse,
        description: parsed.description || `Training course on ${promptToUse}.`,
        icon: parsed.icon || '🎓',
        bgColor: 'bg-gradient-to-br from-indigo-600 to-cyan-700',
        category: (parsed.category as any) || aiSynthCategory,
        level: parsed.level || 'Intermediate',
        duration: parsed.duration || '60 mins',
        skills: parsed.skills || ['IT Operations', 'Troubleshooting', 'Diagnostics'],
        modules: parsed.modules || [],
        labCheatSheet: parsed.labCheatSheet || [],
        content: parsed.content || `<p>${parsed.description}</p>`
      };

      setCourses(prev => [newCourse, ...prev]);
      setIsAiSynthOpen(false);
      setAiSynthPrompt('');
      setSelectedCourse(newCourse);
    } catch (err) {
      console.error("AI course generation error:", err);
      alert("Failed to synthesize AI course. Please try a different query.");
    } finally {
      setIsSynthesizing(false);
      setSynthStatusText('');
    }
  };

  if (selectedCourse) {
    return <CourseView course={selectedCourse} onBack={() => setSelectedCourse(null)} />;
  }

  // Stats calculation
  const totalModules = courses.reduce((acc, c) => acc + (c.modules?.length || 3), 0);
  const helpDeskCount = courses.filter(c => c.category === 'Help Desk').length;
  const itOpsCount = courses.filter(c => c.category === 'IT Operations').length;
  const desktopCount = courses.filter(c => c.category === 'Desktop Analyst').length;
  const basicsCount = courses.filter(c => c.category === 'Computer Basics').length;

  return (
    <section id="learning-center" className="py-6 sm:py-10 px-2 sm:px-6 bg-white dark:bg-[#0f0f0f] min-h-screen text-slate-900 dark:text-white relative">
      <div className="container mx-auto max-w-[1600px]">

        {/* ================================================================ */}
        {/* CURRENT HERO HEADER (KEPT INTACT AS REQUESTED)                   */}
        {/* ================================================================ */}
        <div className="relative mb-6 rounded-[2.5rem] overflow-hidden bg-slate-950 border border-indigo-500/20 p-6 sm:p-10 md:p-12 shadow-2xl">
          {/* Ambient Lighting FX */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-cyan-500/10 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-cyan-600/15 rounded-full blur-[90px] pointer-events-none"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none opacity-40"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/15 border border-indigo-500/30 rounded-full text-[10px] font-mono font-black uppercase text-indigo-300">
                  <SparklesIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JINCX LEARNING ACADEMY // TECHNICAL SKILLS LAB</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono font-bold">
                  MULTI-DOMAIN CURRICULUM
                </span>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:text-cyan-200 underline"
                >
                  <InfoIcon className="w-3.5 h-3.5" />
                  <span>How AI Courses Work</span>
                </button>
              </div>

              <div className="flex items-start gap-4">
                <div className="hidden sm:flex flex-shrink-0 mt-1">
                  <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-white/10 shadow-lg">
                    <JincxLogo size={46} />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] mb-3">
                    IT OPERATIONS <span className="text-slate-400 font-light">&</span> <br className="hidden sm:inline" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400">
                      TECHNICAL TRAINING CENTER
                    </span>
                  </h1>
                  <p className="text-slate-300 dark:text-slate-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
                    Sharpen real-world engineering skills across <strong>Help Desk Support</strong>, <strong>IT Operations</strong>, <strong>Desktop Analysis</strong>, <strong>Computer Architecture</strong>, and <strong>Web Software Engineering</strong> with interactive AI tutors, command cheat-sheets, and scenario drills.
                  </p>
                </div>
              </div>

              {/* Platform Statistics */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span className="text-slate-400">Total Courses:</span>
                  <span className="text-white font-bold">{courses.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                  <span className="text-slate-400">Lab Modules:</span>
                  <span className="text-white font-bold">{totalModules}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="text-slate-400">Help Desk & Desktop:</span>
                  <span className="text-white font-bold">{helpDeskCount + desktopCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  <span className="text-slate-400">IT Ops & Hardware:</span>
                  <span className="text-white font-bold">{itOpsCount + basicsCount}</span>
                </div>
              </div>
            </div>

            {/* Hero Actions */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => setIsAiSynthOpen(true)}
                className="px-6 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-2xl font-mono text-xs font-black uppercase tracking-wider shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <SparklesIcon className="w-4 h-4 text-cyan-300" />
                <span>AI COURSE GENERATOR</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* YOUTUBE APP BAR (HEADER BAR: MENU, LOGO, SEARCH, MIC, CREATE)     */}
        {/* ================================================================ */}
        <div className="flex items-center justify-between gap-3 sm:gap-6 py-3 px-3 sm:px-5 bg-white dark:bg-[#121212] border border-slate-200 dark:border-slate-800 rounded-2xl mb-4 shadow-xs sticky top-2 z-30 backdrop-blur-md">
          
          {/* Left: Hamburger menu + YouTube Academy Branding */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsSidebarExpanded(prev => !prev)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              title="Toggle YouTube Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div 
              onClick={() => {
                setActiveWatchVideo(null);
                setYoutubeNav('home');
                setSelectedChip('All');
                setSearchQuery('');
              }}
              className="flex items-center gap-2.5 cursor-pointer select-none group"
              title="JINCX IO Media Hub Home"
            >
              <div className="relative flex-shrink-0 flex items-center justify-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-xs group-hover:scale-105 transition-transform">
                <JincxLogo size={30} interactive={false} />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-none">
                    JINCX <span className="text-cyan-500 font-mono">IO</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-mono font-bold text-[9px] uppercase tracking-wider">
                    STREAM
                  </span>
                </div>
                <span className="text-[10px] font-mono font-medium text-slate-400 leading-tight">
                  MEDIA HUB
                </span>
              </div>
            </div>
          </div>

          {/* Center: YouTube Search Bar + Voice Search Mic */}
          <div className="flex items-center gap-2 flex-1 max-w-2xl">
            <div className="relative flex items-center flex-1">
              <div className="relative flex items-center w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search masterclasses, cloud topologies, zero-trust, labs..."
                  className="w-full pl-4 pr-10 py-2 rounded-l-full bg-slate-50 dark:bg-[#181818] border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                className="px-4 sm:px-6 py-2 rounded-r-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-y border-r border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* YouTube Voice Search Button */}
            <button
              onClick={handleVoiceSearch}
              className={`p-2 sm:p-2.5 rounded-full transition-all shrink-0 ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse ring-4 ring-red-500/30'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title={isListening ? 'Listening... Speak now' : 'Search with your voice'}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          {/* Right: + Create Button + Notifications Bell + Channel Avatar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Create Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsCreateOpen(prev => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden md:inline">Create</span>
              </button>

              {isCreateOpen && (
                <div 
                  onClick={() => setIsCreateOpen(false)}
                  className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-1.5 z-50 space-y-1 font-sans text-xs"
                >
                  <button
                    onClick={() => setIsAiSynthOpen(true)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-slate-700 dark:text-slate-200"
                  >
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    <div>
                      <div className="font-bold">AI Course Generator</div>
                      <div className="text-[10px] text-slate-400">Synthesize IT course & lab</div>
                    </div>
                  </button>

                  {isAuthorAdmin && (
                    <button
                      onClick={() => {
                        setVideoToEdit(null);
                        setIsUploadModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-slate-700 dark:text-slate-200"
                    >
                      <Upload className="w-4 h-4 text-red-500" />
                      <div>
                        <div className="font-bold">Upload Masterclass</div>
                        <div className="text-[10px] text-slate-400">Publish video & resources</div>
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(prev => !prev)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white dark:ring-slate-900" />
              </button>

              {isNotificationsOpen && (
                <div 
                  onClick={() => setIsNotificationsOpen(false)}
                  className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-50 space-y-2.5 font-sans text-xs"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-slate-900 dark:text-white">Notifications</span>
                    <span className="text-[10px] font-mono text-slate-400">2 New</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2.5 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-red-600/10 text-red-600 flex items-center justify-center shrink-0">
                        <Play className="w-4 h-4 fill-red-600" />
                      </div>
                      <div>
                        <p className="text-slate-800 dark:text-slate-200 leading-snug">
                          <strong>Anthony Pate II</strong> uploaded: Cloud Architecture & Multi-Region Resiliency.
                        </p>
                        <span className="text-[10px] text-slate-400 font-mono">2 hours ago</span>
                      </div>
                    </div>

                    <div className="flex gap-2.5 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-cyan-600/10 text-cyan-600 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4 text-cyan-500" />
                      </div>
                      <div>
                        <p className="text-slate-800 dark:text-slate-200 leading-snug">
                          New interactive lab: CompTIA A+ Motherboard Diagnostics is ready.
                        </p>
                        <span className="text-[10px] text-slate-400 font-mono">Yesterday</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Channel Profile Avatar */}
            <div 
              onClick={() => setYoutubeNav('history')}
              className="cursor-pointer"
              title="Your Channel & History"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop"
                alt="Channel Avatar"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700"
              />
            </div>

          </div>

        </div>

        {/* ================================================================ */}
        {/* YOUTUBE MAIN BODY (LEFT SIDEBAR + MAIN CONTENT FEED)             */}
        {/* ================================================================ */}
        <div className="flex gap-4 items-start">
          
          {/* Left YouTube Navigation Sidebar */}
          <YouTubeSidebar
            isExpanded={isSidebarExpanded}
            activeNav={youtubeNav}
            onSelectNav={(section) => {
              setActiveWatchVideo(null);
              setYoutubeNav(section);
            }}
            selectedChip={selectedChip}
            onSelectChip={(chip) => {
              setActiveWatchVideo(null);
              setSelectedChip(chip);
            }}
          />

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* If In Watch Page Mode: Render YouTubeWatchPage */}
            {activeWatchVideo ? (
              <YouTubeWatchPage
                video={activeWatchVideo}
                onBack={() => setActiveWatchVideo(null)}
                onSelectVideo={(v) => handlePlayVideo(v)}
                allVideos={videos}
              />
            ) : (
              <>
                {/* YouTube Category Filter Chips Bar (Horizontal Scrollable Pills) */}
                <div className="relative flex items-center group">
                  
                  <button
                    onClick={() => scrollChips('left')}
                    className="p-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md text-slate-600 dark:text-slate-300 hover:scale-105 transition-all mr-1 shrink-0 hidden sm:flex"
                    title="Previous Categories"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div 
                    ref={chipsContainerRef}
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-smooth flex-1"
                  >
                    {YOUTUBE_CHIPS.map(chip => (
                      <button
                        key={chip}
                        onClick={() => setSelectedChip(chip)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                          selectedChip === chip
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                            : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#272727] dark:hover:bg-[#3f3f3f] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => scrollChips('right')}
                    className="p-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md text-slate-600 dark:text-slate-300 hover:scale-105 transition-all ml-1 shrink-0 hidden sm:flex"
                    title="Next Categories"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* YOUTUBE SECTION 1: HOME FEED */}
                {youtubeNav === 'home' && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    
                    {/* YouTube Featured Video Premiere Spotlight Card */}
                    {featuredVideo && !searchQuery && selectedChip === 'All' && (
                      <div 
                        onClick={() => handlePlayVideo(featuredVideo)}
                        className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xl cursor-pointer hover:border-red-500/50 transition-all duration-300"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          
                          {/* Big 16:9 Thumbnail Screen */}
                          <div className="lg:col-span-7 relative aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
                            <img 
                              src={featuredVideo.thumbnailUrl} 
                              alt={featuredVideo.title}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center -z-10 pointer-events-none">
                              <Play className="w-12 h-12 text-red-500" />
                            </div>
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                                <Play className="w-6 h-6 fill-white ml-0.5" />
                              </div>
                            </div>
                            <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-white text-xs font-mono font-bold">
                              {featuredVideo.duration || '38:20'}
                            </div>
                            <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                              PREMIERE SPOTLIGHT
                            </div>
                          </div>

                          {/* Spotlight Info */}
                          <div className="lg:col-span-5 space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-mono font-bold uppercase">
                                {featuredVideo.category}
                              </span>
                              <span className="text-xs font-mono text-slate-400">
                                HD 4K MASTERCLASS
                              </span>
                            </div>

                            <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-red-400 transition-colors leading-snug">
                              {featuredVideo.title}
                            </h2>

                            <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed">
                              {featuredVideo.description}
                            </p>

                            {/* Author Row */}
                            <div className="flex items-center gap-2.5 pt-2">
                              <img 
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop" 
                                alt="Anthony Pate II" 
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700"
                              />
                              <div>
                                <div className="flex items-center gap-1 text-xs font-bold text-white">
                                  <span>{featuredVideo.authorName || 'Anthony Pate II'}</span>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 fill-slate-400" />
                                </div>
                                <span className="text-[11px] font-mono text-slate-400">
                                  {(featuredVideo.viewsCount || 3840).toLocaleString()} views • Premiered Mar 2026
                                </span>
                              </div>
                            </div>

                            <div className="pt-2">
                              <button className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-red-600/30">
                                <Play className="w-4 h-4 fill-white" />
                                <span>Watch Masterclass</span>
                              </button>
                            </div>

                          </div>

                        </div>
                      </div>
                    )}

                    {/* Recommended Masterclasses (YouTube Video Grid) */}
                    <div>
                      <div className="flex items-center justify-between mb-4 px-1">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                          <Play className="w-4 h-4 text-red-600 fill-red-600" />
                          <span>Recommended Masterclasses</span>
                        </h3>
                        <span className="text-xs font-mono text-slate-400">
                          {filteredVideos.length} Available
                        </span>
                      </div>

                      {/* YouTube Video Grid (4 Columns) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                        {filteredVideos.map(video => (
                          <YouTubeVideoCard
                            key={video.id}
                            video={video}
                            onPlay={handlePlayVideo}
                            onOpenDetails={handlePlayVideo}
                            isAuthorAdmin={isAuthorAdmin}
                            onDelete={handleDeleteVideo}
                            onEdit={handleEditVideo}
                            progressPercent={video.id === 'vid-cloud-arch-01' ? 68 : undefined}
                          />
                        ))}
                      </div>
                    </div>

                    {/* YouTube Shorts Shelf */}
                    <YouTubeShortsShelf onPlayVideo={handlePlayVideo} />

                    {/* Curated Track Series Shelf */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-4 px-1">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                          <ListVideo className="w-4 h-4 text-indigo-500" />
                          <span>Full-Stack Cloud & DevOps Playlists</span>
                        </h3>
                        <button 
                          onClick={() => setYoutubeNav('playlists')}
                          className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                        >
                          <span>View All Playlists</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                          {
                            title: 'Multi-Region Google Cloud & AWS Architecture',
                            count: '6 Videos',
                            thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
                            category: 'Cloud Engineering'
                          },
                          {
                            title: 'Zero-Trust ABAC & Database Hardening',
                            count: '4 Videos',
                            thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80',
                            category: 'Cybersecurity'
                          },
                          {
                            title: 'Autonomous Multi-Agent AI Swarms',
                            count: '8 Videos',
                            thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
                            category: 'Autonomous AI'
                          }
                        ].map((pl, i) => (
                          <div 
                            key={i}
                            onClick={() => {
                              setSelectedChip('All');
                              setYoutubeNav('videos');
                            }}
                            className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer shadow-xs hover:shadow-xl transition-all"
                          >
                            <div className="relative aspect-video w-full">
                              <img 
                                src={pl.thumbnail} 
                                alt={pl.title} 
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                              <div className="absolute right-0 top-0 bottom-0 w-24 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-white">
                                <ListVideo className="w-6 h-6 mb-1" />
                                <span className="text-xs font-mono font-bold">{pl.count}</span>
                              </div>
                            </div>
                            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                              <span className="text-[10px] font-mono font-bold text-red-600 uppercase block mb-1">
                                {pl.category}
                              </span>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-red-600 transition-colors line-clamp-1">
                                {pl.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                                Curated by Anthony Pate II
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* YOUTUBE SECTION 2: VIDEOS (WITH SORTING CONTROLS) */}
                {youtubeNav === 'videos' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSortBy('latest')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                            sortBy === 'latest'
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                          }`}
                        >
                          Latest Uploads
                        </button>
                        <button
                          onClick={() => setSortBy('popular')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                            sortBy === 'popular'
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                          }`}
                        >
                          Popular
                        </button>
                        <button
                          onClick={() => setSortBy('oldest')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                            sortBy === 'oldest'
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                          }`}
                        >
                          Oldest
                        </button>
                      </div>

                      <span className="text-xs font-mono text-slate-400">
                        {filteredVideos.length} Masterclasses
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                      {filteredVideos.map(video => (
                        <YouTubeVideoCard
                          key={video.id}
                          video={video}
                          onPlay={handlePlayVideo}
                          onOpenDetails={handlePlayVideo}
                          isAuthorAdmin={isAuthorAdmin}
                          onDelete={handleDeleteVideo}
                          onEdit={handleEditVideo}
                        />
                      ))}
                    </div>

                    {filteredVideos.length === 0 && (
                      <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                        <Video className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <h4 className="text-base font-mono font-bold text-slate-900 dark:text-white uppercase mb-1">
                          No matching video masterclasses
                        </h4>
                        <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                          Try adjusting your search keywords or choosing another category filter.
                        </p>
                        <button
                          onClick={() => {
                            setSelectedChip('All');
                            setSearchQuery('');
                          }}
                          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-mono font-bold uppercase tracking-wider"
                        >
                          Reset Filters
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* YOUTUBE SECTION 3: SHORTS (DEDICATED VERTICAL FEED) */}
                {youtubeNav === 'shorts' && (
                  <YouTubeShortsFeed
                    onBackToHome={() => setYoutubeNav('home')}
                    onSelectVideo={handlePlayVideo}
                  />
                )}

                {/* YOUTUBE SECTION 4: COURSES & LABS */}
                {youtubeNav === 'courses' && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white">
                          Interactive Lab Modules & AI Tutored Courses
                        </h3>
                        <p className="text-xs text-slate-500 font-mono">
                          {courses.length} Multi-Domain Courses with Hands-On CLI Cheat Sheets
                        </p>
                      </div>

                      <button
                        onClick={() => setIsAiSynthOpen(true)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-mono font-bold shadow-md hover:opacity-95 transition-opacity"
                      >
                        + AI Course Generator
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-16">
                      {courses.map(course => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          onStart={() => setSelectedCourse(course)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* YOUTUBE SECTION 5: PLAYLISTS */}
                {youtubeNav === 'playlists' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white">
                        Curated Engineering Playlists & Learning Paths
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        Sequenced masterclasses designed to take you from foundational understanding to principal architect
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[
                        {
                          title: 'Multi-Region Google Cloud & AWS Architecture',
                          count: '6 Videos • 4h 12m',
                          thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
                          category: 'Cloud Engineering',
                          desc: 'Complete journey through multi-region VPC peering, global Anycast load balancers, and cross-region disaster recovery topologies.'
                        },
                        {
                          title: 'Zero-Trust ABAC & Database Hardening',
                          count: '4 Videos • 2h 45m',
                          thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80',
                          category: 'Cybersecurity',
                          desc: 'Attribute-based access control, mathematical security rule verification, and automated vulnerability scanning.'
                        },
                        {
                          title: 'Autonomous Multi-Agent AI Swarms',
                          count: '8 Videos • 5h 30m',
                          thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
                          category: 'Autonomous AI',
                          desc: 'Constructing multi-agent swarms with Gemini 3, tool orchestration, serverless microservice delegation, and self-healing loops.'
                        },
                        {
                          title: 'IT Help Desk & Hardware Diagnostics',
                          count: '5 Videos • 3h 10m',
                          thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80',
                          category: 'IT Operations',
                          desc: 'CompTIA A+ motherboards, POST code diagnostics, BitLocker TPM recovery, and Active Directory user lifecycle management.'
                        },
                        {
                          title: 'Modern Web Performance & WebGL',
                          count: '5 Videos • 3h 40m',
                          thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&q=80',
                          category: 'Web Development',
                          desc: 'High-framerate 60 FPS UI rendering, WebGL shader pipelines, React concurrency, and state optimization.'
                        }
                      ].map((pl, i) => (
                        <div 
                          key={i}
                          onClick={() => {
                            setSelectedChip('All');
                            setYoutubeNav('videos');
                          }}
                          className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer shadow-xs hover:shadow-xl transition-all"
                        >
                          <div className="relative aspect-video w-full">
                            <img 
                              src={pl.thumbnail} 
                              alt={pl.title} 
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                            <div className="absolute right-0 top-0 bottom-0 w-28 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white">
                              <ListVideo className="w-7 h-7 mb-1" />
                              <span className="text-xs font-mono font-bold text-center px-1">{pl.count}</span>
                            </div>
                          </div>
                          <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-1">
                            <span className="text-[10px] font-mono font-bold text-red-600 uppercase block">
                              {pl.category}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-red-600 transition-colors line-clamp-1">
                              {pl.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                              {pl.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* YOUTUBE SECTION 6: WATCH HISTORY */}
                {youtubeNav === 'history' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <History className="w-5 h-5 text-red-600" />
                          <span>Watch History</span>
                        </h3>
                        <p className="text-xs text-slate-500 font-mono">
                          {watchHistory.length} Masterclasses recently explored
                        </p>
                      </div>

                      {watchHistory.length > 0 && (
                        <button
                          onClick={() => setWatchHistory([])}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          Clear all watch history
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                      {watchHistory.map(video => (
                        <YouTubeVideoCard
                          key={video.id}
                          video={video}
                          onPlay={handlePlayVideo}
                          progressPercent={75}
                        />
                      ))}
                    </div>

                    {watchHistory.length === 0 && (
                      <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                        <History className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <h4 className="text-base font-mono font-bold text-slate-900 dark:text-white uppercase mb-1">
                          No watch history yet
                        </h4>
                        <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                          Videos you watch will show up here so you can easily pick up where you left off.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* YOUTUBE SECTION 7: WATCH LATER */}
                {youtubeNav === 'watch-later' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-indigo-500" />
                        <span>Watch Later</span>
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {watchLaterList.length} Saved masterclasses
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                      {watchLaterList.map(video => (
                        <YouTubeVideoCard
                          key={video.id}
                          video={video}
                          onPlay={handlePlayVideo}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* YOUTUBE SECTION 8: LIKED VIDEOS */}
                {youtubeNav === 'liked' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <ThumbsUp className="w-5 h-5 text-red-500" />
                        <span>Liked Videos</span>
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {likedVideosList.length} Favorited masterclasses
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                      {likedVideosList.map(video => (
                        <YouTubeVideoCard
                          key={video.id}
                          video={video}
                          onPlay={handlePlayVideo}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

          </div>

        </div>

      </div>

      {/* AI Course Generator Modal */}
      {isAiSynthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-cyan-400">
                  <SparklesIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">AI Course Generator</h3>
                  <p className="text-slate-400 text-xs font-mono">Create interactive IT courses & labs on any topic</p>
                </div>
              </div>
              <button 
                onClick={() => !isSynthesizing && setIsAiSynthOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                disabled={isSynthesizing}
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono text-slate-300 font-bold uppercase">
                Select Training Domain:
              </label>
              <div className="flex flex-wrap gap-2">
                {(['Help Desk', 'IT Operations', 'Desktop Analyst', 'Computer Basics', 'Web Development'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAiSynthCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-all ${
                      aiSynthCategory === cat
                        ? 'bg-indigo-600 text-white font-bold border-indigo-400 shadow-md'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                Quick Suggested Labs:
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  'Cisco CCNA VLAN Trunking & 802.1Q',
                  'Active Directory Group Policy (GPO) Troubleshooting',
                  'Windows Sysinternals Suite Deep Dive',
                  'CompTIA A+ Motherboard Diagnostics & POST Codes'
                ].map(topic => (
                  <button
                    key={topic}
                    onClick={() => handleSynthesizeCourse(topic)}
                    disabled={isSynthesizing}
                    className="text-left px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-900/50 border border-slate-700 hover:border-indigo-500/50 text-[11px] font-mono text-cyan-300 transition-all disabled:opacity-50"
                  >
                    + {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono text-slate-300 font-bold uppercase">
                Or enter custom IT training topic:
              </label>
              <textarea
                value={aiSynthPrompt}
                onChange={(e) => setAiSynthPrompt(e.target.value)}
                placeholder="e.g. Setting up BitLocker TPM 2.0 with Microsoft Intune..."
                disabled={isSynthesizing}
                rows={3}
                className="w-full p-4 bg-slate-950 border border-slate-700 rounded-2xl text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            {isSynthesizing && (
              <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/30 flex items-center gap-3">
                <RefreshCwIcon className="w-5 h-5 text-cyan-400 animate-spin shrink-0" />
                <span className="text-xs font-mono text-indigo-200">{synthStatusText}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAiSynthOpen(false)}
                disabled={isSynthesizing}
                className="px-5 py-2.5 rounded-xl font-mono text-xs text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSynthesizeCourse()}
                disabled={isSynthesizing || !aiSynthPrompt.trim()}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/30 disabled:opacity-50 transition-all"
              >
                {isSynthesizing ? 'Generating Lab...' : 'Generate Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      <HowItWorksModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* YouTube Watch Page Cinema Modal (for modal mode) */}
      <YouTubeWatchModal
        video={activeVideoForModal}
        isOpen={isWatchModalOpen}
        onClose={() => setIsWatchModalOpen(false)}
        onSelectVideo={(v) => setActiveVideoForModal(v)}
        allVideos={videos}
      />

      {/* Video Upload Modal for Admin */}
      <VideoUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setVideoToEdit(null);
        }}
        videoToEdit={videoToEdit}
        onSuccess={(newVideo) => {
          setVideos(prev => {
            const idx = prev.findIndex(v => v.id === newVideo.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = newVideo;
              return updated;
            }
            return [newVideo, ...prev];
          });
        }}
      />
    </section>
  );
};

export default LearningCenterApp;
