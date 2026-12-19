import React, { useState, useEffect, useMemo, useContext } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  arrayUnion, 
  arrayRemove, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { AuthContext } from '../App';
import { IntelPost, IntelNews, IntelComment, Article } from '../types';
import IntelPostCard from '../components/IntelPostCard';
import IntelNewsCard from '../components/IntelNewsCard';
import UserProfileModal from '../components/UserProfileModal';
import { JincxLogo } from '../components/JincxLogo';
import { PeerTipModal } from '../components/PeerTipModal';
import { PaidBountiesModal } from '../components/PaidBountiesModal';
import { WalletModal } from '../components/WalletModal';
import { PointsTopUpModal } from '../components/PointsTopUpModal';
import { BankCashOutModal } from '../components/BankCashOutModal';
import { awardGamificationXp } from '../lib/gamification';
import { 
  validateAndSanitizeSubmission, 
  filterProfanity, 
  validateImageUrl, 
  checkAdultOrNsfwContent,
  sanitizeTextForDisplay 
} from '../lib/moderation';
import { 
  SparklesIcon, 
  SearchIcon, 
  PlusCircleIcon, 
  RefreshCwIcon, 
  FlameIcon, 
  BookmarkIcon, 
  SendIcon, 
  CodeIcon, 
  ImageIcon, 
  TagIcon, 
  GlobeIcon, 
  GoogleLogo, 
  CpuChipIcon, 
  TrendingUpIcon, 
  ShieldCheckIcon,
  MessageSquareIcon,
  EditIcon,
  TrashIcon,
  PlusIcon,
  RepeatIcon,
  BookOpenIcon,
  ZapIcon,
  FilterIcon,
  ActivityIcon,
  ShareIcon,
  XIcon,
  ArticleIcon,
  ArrowLeftIcon,
  CheckCircleIcon
} from '../constants';
import { 
  AI_PROFILES, 
  GROUP_1_BROADCASTER_PROFILES, 
  GROUP_2_MODERATOR_ASSISTANT_PROFILES, 
  AIProfile 
} from '../lib/socialProfiles';
import AIProfileCard from '../components/AIProfileCard';
import JincxTooltip from '../components/JincxTooltip';
import JincxBotAvatar from '../components/JincxBotAvatar';
import { 
  getNextBroadcastCountdown, 
  generateAutonomousIntelPost,
  triggerManualAutonomousBroadcast 
} from '../lib/autonomousSocialBroadcaster';
import { 
  Radio, 
  Eye, 
  Bot, 
  HelpCircle, 
  Shield, 
  Sparkles, 
  Terminal,
  Layers,
  Bookmark,
  FileText,
  Globe,
  Flame,
  TrendingUp,
  Plus,
  RotateCw,
  Check,
  CheckCircle2,
  ChevronRight,
  X,
  Cpu,
  Layout,
  HardDrive,
  Zap,
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  Search,
  BookOpen
} from 'lucide-react';
import ArticleCard from '../components/ui/ArticleCard';
import ArticleView from './ArticleView';
import PasswordModal from '../components/PasswordModal';
import ArticleEditor from './ArticleEditor';
import { 
  subscribeToDeveloperArticles, 
  saveArticleToFirestore, 
  deleteArticleFromFirestore, 
  DEVELOPER_AUTHOR_EMAIL, 
  DEVELOPER_NAME, 
  DEVELOPER_AVATAR 
} from '../lib/articlesService';

const ARTICLES_PER_PAGE = 6;

const ARCHIVE_VISUALS = [
  "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504639725590-34d0984388bd?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1639322537228-f710d846310a?q=80&w=2000&auto=format&fit=crop",
];

const ARTICLE_CATEGORIES = [
  'All',
  'Security',
  'Cloud',
  'Frontend',
  'Development',
  'AI',
  'Operating Systems',
  'Deep Dives',
  'Bookmarked'
];

const NEWS_CATEGORIES = [
  'All', 
  'AI & ML', 
  'Cloud Architecture', 
  'Web Dev', 
  'Cybersecurity', 
  'DevOps & Edge', 
  'Quantum & Hardware'
];


const INITIAL_NEWS_ITEMS: IntelNews[] = [
  {
    id: 'news-01',
    title: 'Google Unveils Gemini 3 Flash Multimodal Framework with Ultra-Low Latency Edge Compute',
    summary: 'The latest Gemini 3 model architecture introduces breakthrough native audio, video, and code reasoning primitives optimized for Cloud Run and web workers. Developers can now execute 100k token context passes in sub-100ms response windows.',
    source: 'Google AI Studio Research',
    category: 'AI & ML',
    publishedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    likesCount: 142,
    likedBy: [],
    commentCount: 18,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
    keyTakeaways: [
      'Sub-100ms response time for 100k token contexts',
      'Native integration with serverless Cloud Run runtimes',
      'Zero-latency streaming with WebSocket & WebTransport protocol'
    ]
  },
  {
    id: 'news-02',
    title: 'Anthropic & AI Safety Benchmarks Announce Autonomous Agent Security Standard',
    summary: 'A joint consortium of tier-1 research labs has published a unified protocol for securing autonomous agent loops, preventing recursive state poisoning, and establishing verifiable token boundaries for production deployment.',
    source: 'Cybersecurity Sentinel',
    category: 'Cybersecurity',
    publishedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    likesCount: 98,
    likedBy: [],
    commentCount: 12,
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&fit=crop',
    keyTakeaways: [
      'Standardized boundary checks for agentic tool calling',
      'Automated penetration testing routines for LLM backends'
    ]
  },
  {
    id: 'news-03',
    title: 'React 19 & Next.js 15 Adopt Server Actions in 82% of Production Codebases',
    summary: 'Developer survey metrics confirm widespread shift toward server-first UI architecture. Zero-bundle-size server components and direct database synchronization have become the new standard for web applications in 2026.',
    source: 'Frontend Weekly Brief',
    category: 'Web Dev',
    publishedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    likesCount: 215,
    likedBy: [],
    commentCount: 34,
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&fit=crop',
    keyTakeaways: [
      '82% adoption rate across top tech companies',
      'Reduction in client JS bundle payload by an average of 45%'
    ]
  },
  {
    id: 'news-04',
    title: 'Quantum Supremacy Benchmark Exceeded with 1,024 Logical Fault-Tolerant Qubits',
    summary: 'Quantum computing researchers have demonstrated fault-tolerant error correction running continuously for 48 hours, enabling real-time molecular simulation and cryptographic key generation at scale.',
    source: 'Quantum Edge Journal',
    category: 'Quantum & Hardware',
    publishedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    likesCount: 176,
    likedBy: [],
    commentCount: 29,
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&fit=crop',
    keyTakeaways: [
      '1,024 fault-tolerant logical qubits achieved',
      'Continuous stability maintained for over 48 hours'
    ]
  }
];

const INITIAL_POSTS: IntelPost[] = [
  {
    id: 'post-01',
    content: 'Just deployed our new agentic workflow using Gemini 3 Flash on Cloud Run! The streaming speeds are surreal — total end-to-end latency dropped from 1.2s to 180ms. Here is the serverless initialization snippet we used:',
    category: 'AI & ML',
    sentiment: 'HOT',
    authorUid: 'dev-001',
    authorName: 'Dr. Sarah Lin',
    authorPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop',
    authorRole: 'Principal AI Architect',
    codeSnippet: `import { GoogleGenAI } from '@google/genai';\n\nconst ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });\nconst response = await ai.models.generateContent({\n  model: 'gemini-3-flash-preview',\n  contents: 'Stream live telemetry data'\n});`,
    tags: ['Gemini3', 'CloudRun', 'AgenticAI'],
    likesCount: 42,
    likedBy: [],
    commentCount: 5,
    createdAt: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: 'post-02',
    content: 'Pro tip for React 18/19 developers: avoid putting large object graphs in useEffect dependency arrays. Use primitive state hashes or custom memoization keys to eliminate re-render loops in high-frequency feeds! 🚀',
    category: 'Web Dev',
    sentiment: 'IDEA',
    authorUid: 'dev-002',
    authorName: 'Alex Mercer',
    authorPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop',
    authorRole: 'Full-Stack Technical Lead',
    tags: ['React19', 'Performance', 'CleanCode'],
    likesCount: 89,
    likedBy: [],
    commentCount: 12,
    createdAt: new Date(Date.now() - 7200000).toISOString()
  }
];

export interface InsightsPageProps {
  initialTab?: 'articles' | 'news' | 'social' | 'saved' | 'trends';
  initialArticle?: Article | null;
}

export const InsightsPage: React.FC<InsightsPageProps> = ({ 
  initialTab = 'articles',
  initialArticle = null 
}) => {
  const { user, signIn } = useContext(AuthContext);

  // Active Tab: 'articles' | 'news' | 'social' | 'saved' | 'trends'
  const [activeTab, setActiveTab] = useState<'articles' | 'news' | 'social' | 'saved' | 'trends'>(initialTab);
  
  // ==========================================
  // 1. ARTICLES & ARCHITECTURE GUIDES STATE
  // ==========================================
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [articleToEdit, setArticleToEdit] = useState<Article | null>(null);
  const [isDeletingArticleId, setIsDeletingArticleId] = useState<string | null>(null);
  const [articleSyncStatus, setArticleSyncStatus] = useState<'connected' | 'syncing' | 'synced'>('connected');
  
  // Articles Navigation & Filter State
  const [articleChannel, setArticleChannel] = useState<'all' | 'security' | 'cloud' | 'ai' | 'frontend' | 'saved' | 'deep-dives'>('all');
  const [articleSelectedCategory, setArticleSelectedCategory] = useState<string>('All');
  const [articleDifficulty, setArticleDifficulty] = useState<string>('ALL');
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [articleSortBy, setArticleSortBy] = useState<'latest' | 'popular' | 'duration' | 'quick'>('latest');
  const [articleCurrentPage, setArticleCurrentPage] = useState(1);
  const [bookmarkedArticleIds, setBookmarkedArticleIds] = useState<string[]>([]);
  
  const isDeveloperAdmin = user?.email === DEVELOPER_AUTHOR_EMAIL || user?.email === process.env.ADMIN_EMAIL;

  // ==========================================
  // 2. NEWS, SOCIAL & INTELLIGENCE STATE
  // ==========================================
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<string>('All');
  const [newsSearchQuery, setNewsSearchQuery] = useState<string>('');
  const [socialSearchQuery, setSocialSearchQuery] = useState<string>('');
  const [socialSortBy, setSocialSortBy] = useState<'latest' | 'popular' | 'trending'>('latest');
  const [activeFilterSentiment, setActiveFilterSentiment] = useState<string>('ALL');

  const [posts, setPosts] = useState<IntelPost[]>([]);
  const [newsItems, setNewsItems] = useState<IntelNews[]>(INITIAL_NEWS_ITEMS);
  const [comments, setComments] = useState<IntelComment[]>([]);
  const [bookmarkedIntelIds, setBookmarkedIntelIds] = useState<string[]>([]);
  
  // Social Composer State
  const [composerContent, setComposerContent] = useState('');
  const [composerCategory, setComposerCategory] = useState('AI & ML');
  const [composerCustomCategory, setComposerCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [composerSentiment, setComposerSentiment] = useState<'HOT' | 'IDEA' | 'LAUNCH' | 'ANALYSIS' | 'BREAKING'>('HOT');
  const [composerCode, setComposerCode] = useState('');
  const [composerTags, setComposerTags] = useState('');
  const [composerImage, setComposerImage] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [isPublishingPost, setIsPublishingPost] = useState(false);

  // News Composer State
  const [showNewsComposer, setShowNewsComposer] = useState(false);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsCategory, setNewsCategory] = useState('AI & ML');
  const [newsCustomCategory, setNewsCustomCategory] = useState('');
  const [isNewsCustomCategory, setIsNewsCustomCategory] = useState(false);
  const [newsSource, setNewsSource] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [newsTakeaways, setNewsTakeaways] = useState('');
  const [isPublishingNews, setIsPublishingNews] = useState(false);

  // Edit Post State
  const [editingPost, setEditingPost] = useState<IntelPost | null>(null);
  const [editPostContent, setEditPostContent] = useState('');
  const [editPostCategory, setEditPostCategory] = useState('');
  const [editPostCustomCategory, setEditPostCustomCategory] = useState('');
  const [isEditPostCustomCategory, setIsEditPostCustomCategory] = useState(false);
  const [editPostSentiment, setEditPostSentiment] = useState<'HOT' | 'IDEA' | 'LAUNCH' | 'ANALYSIS' | 'BREAKING'>('HOT');
  const [editPostCode, setEditPostCode] = useState('');
  const [editPostTags, setEditPostTags] = useState('');
  const [editPostImage, setEditPostImage] = useState('');
  const [isSavingPostEdit, setIsSavingPostEdit] = useState(false);

  // Edit News State
  const [editingNews, setEditingNews] = useState<IntelNews | null>(null);
  const [editNewsTitle, setEditNewsTitle] = useState('');
  const [editNewsSummary, setEditNewsSummary] = useState('');
  const [editNewsCategory, setEditNewsCategory] = useState('');
  const [editNewsCustomCategory, setEditNewsCustomCategory] = useState('');
  const [isEditNewsCustomCategory, setIsEditNewsCustomCategory] = useState(false);
  const [editNewsSource, setEditNewsSource] = useState('');
  const [editNewsImage, setEditNewsImage] = useState('');
  const [editNewsTakeaways, setEditNewsTakeaways] = useState('');
  const [isSavingNewsEdit, setIsSavingNewsEdit] = useState(false);

  // Profile Modal State
  const [selectedUserProfile, setSelectedUserProfile] = useState<{ uid: string; name: string; photo: string; role?: string } | null>(null);

  // Direct Peer Tipping & Payout Modals
  const [tippingTarget, setTippingTarget] = useState<{ recipientUid: string; recipientName: string; contextTitle: string } | null>(null);
  const [isBountiesOpen, setIsBountiesOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isCashOutOpen, setIsCashOutOpen] = useState(false);

  // Content Moderation Error Alerts
  const [postModerationError, setPostModerationError] = useState<string | null>(null);
  const [newsModerationError, setNewsModerationError] = useState<string | null>(null);

  // AI Profiles and Broadcaster Swarm State (Group 1 & Group 2)
  const [aiGroupTab, setAiGroupTab] = useState<'all' | 'group1' | 'group2'>('group1');
  const [previewTooltipAssistant, setPreviewTooltipAssistant] = useState<AIProfile | null>(null);
  const [countdown, setCountdown] = useState(getNextBroadcastCountdown());
  const [isBroadcastingNow, setIsBroadcastingNow] = useState(false);
  const [broadcastToast, setBroadcastToast] = useState<{ message: string; author: string } | null>(null);

  const displayedAiProfiles = useMemo(() => {
    if (aiGroupTab === 'group1') return GROUP_1_BROADCASTER_PROFILES;
    if (aiGroupTab === 'group2') return GROUP_2_MODERATOR_ASSISTANT_PROFILES;
    return AI_PROFILES;
  }, [aiGroupTab]);

  // Initial deep-link props sync
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (initialArticle) {
      setSelectedArticle(initialArticle);
      setActiveTab('articles');
    }
  }, [initialArticle]);

  // Load Bookmarks from LocalStorage
  useEffect(() => {
    try {
      const savedArticles = localStorage.getItem('devfolio-bookmarked-articles');
      if (savedArticles) setBookmarkedArticleIds(JSON.parse(savedArticles));

      const savedIntel = localStorage.getItem('devfolio-bookmarked-intel');
      if (savedIntel) setBookmarkedIntelIds(JSON.parse(savedIntel));
    } catch (e) {
      console.warn("Could not load bookmarks:", e);
    }
  }, []);

  // 1. Subscribe to Developer Articles from Firestore
  useEffect(() => {
    setIsLoadingArticles(true);
    setArticleSyncStatus('syncing');

    const unsubscribe = subscribeToDeveloperArticles((devArticles) => {
      setArticles(devArticles);
      setIsLoadingArticles(false);
      setArticleSyncStatus('synced');
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // 2. Subscribe to Intel Posts & News from Firestore
  useEffect(() => {
    try {
      const qPosts = query(collection(db, 'intel_posts'), orderBy('createdAt', 'desc'));
      const unsubPosts = onSnapshot(qPosts, (snapshot) => {
        if (!snapshot.empty) {
          const loadedPosts: IntelPost[] = snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
          } as IntelPost));
          setPosts(loadedPosts);
        } else {
          setPosts(INITIAL_POSTS);
        }
      }, (err) => {
        console.warn("Posts subscription warning:", err);
        setPosts(INITIAL_POSTS);
      });

      const qNews = query(collection(db, 'intel_news'), orderBy('publishedAt', 'desc'));
      const unsubNews = onSnapshot(qNews, (snapshot) => {
        if (!snapshot.empty) {
          const loadedNews: IntelNews[] = snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
          } as IntelNews));
          setNewsItems(loadedNews);
        } else {
          setNewsItems(INITIAL_NEWS_ITEMS);
        }
      }, (err) => {
        console.warn("News subscription warning:", err);
        setNewsItems(INITIAL_NEWS_ITEMS);
      });

      const qComments = query(collection(db, 'intel_comments'), orderBy('createdAt', 'asc'));
      const unsubComments = onSnapshot(qComments, (snapshot) => {
        if (!snapshot.empty) {
          const loadedComments: IntelComment[] = snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
          } as IntelComment));
          setComments(loadedComments);
        }
      }, (err) => console.warn("Comments subscription warning:", err));

      return () => {
        unsubPosts();
        unsubNews();
        unsubComments();
      };
    } catch (e) {
      console.warn("Firestore listeners error:", e);
    }
  }, []);

  // Countdown timer & broadcast listener
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getNextBroadcastCountdown());
    }, 1000);

    const handleBroadcastEvent = (e: any) => {
      if (e.detail?.post) {
        const p = e.detail.post;
        setBroadcastToast({
          message: p.title || p.content?.slice(0, 70) || 'New AI transmission broadcasted',
          author: p.author?.name || p.authorName || 'AI Broadcaster'
        });
        setTimeout(() => setBroadcastToast(null), 5000);
      }
    };

    window.addEventListener('jincx:autonomous_broadcast_event', handleBroadcastEvent);
    return () => {
      clearInterval(timer);
      window.removeEventListener('jincx:autonomous_broadcast_event', handleBroadcastEvent);
    };
  }, []);

  // ==========================================
  // ARTICLE HANDLERS & FILTERS
  // ==========================================
  const handleToggleBookmarkArticle = (articleId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedArticleIds(prev => {
      const updated = prev.includes(articleId)
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId];
      try {
        localStorage.setItem('devfolio-bookmarked-articles', JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not save bookmark:", err);
      }
      return updated;
    });
  };

  const articleCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: articles.length,
      Security: articles.filter(a => a.category === 'Security').length,
      Cloud: articles.filter(a => a.category === 'Cloud').length,
      Frontend: articles.filter(a => a.category === 'Frontend').length,
      Development: articles.filter(a => a.category === 'Development').length,
      AI: articles.filter(a => a.category === 'AI').length,
      'Operating Systems': articles.filter(a => a.category === 'Operating Systems').length,
      'Deep Dives': articles.filter(a => a.difficulty === 'Deep Dive').length,
      Bookmarked: articles.filter(a => bookmarkedArticleIds.includes(a.id)).length
    };
    return counts;
  }, [articles, bookmarkedArticleIds]);

  const filteredArticles = useMemo(() => {
    let result = [...articles];

    // Channel Filter
    if (articleChannel === 'saved') {
      result = result.filter(a => bookmarkedArticleIds.includes(a.id));
    } else if (articleChannel === 'security') {
      result = result.filter(a => a.category === 'Security');
    } else if (articleChannel === 'cloud') {
      result = result.filter(a => a.category === 'Cloud' || a.category === 'Operating Systems');
    } else if (articleChannel === 'ai') {
      result = result.filter(a => a.category === 'AI');
    } else if (articleChannel === 'frontend') {
      result = result.filter(a => a.category === 'Frontend' || a.category === 'Development');
    } else if (articleChannel === 'deep-dives') {
      result = result.filter(a => a.difficulty === 'Deep Dive');
    }

    // Category Pill Filter
    if (articleSelectedCategory === 'Deep Dives') {
      result = result.filter(a => a.difficulty === 'Deep Dive');
    } else if (articleSelectedCategory === 'Bookmarked') {
      result = result.filter(a => bookmarkedArticleIds.includes(a.id));
    } else if (articleSelectedCategory !== 'All') {
      result = result.filter(a => a.category === articleSelectedCategory);
    }

    // Difficulty Level Filter
    if (articleDifficulty !== 'ALL') {
      result = result.filter(a => a.difficulty?.toUpperCase() === articleDifficulty);
    }

    // Search Query
    if (articleSearchQuery.trim()) {
      const q = articleSearchQuery.toLowerCase();
      result = result.filter(a =>
        (a.title || '').toLowerCase().includes(q) ||
        (a.excerpt || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) ||
        (a.author?.name || '').toLowerCase().includes(q) ||
        (a.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (a.content || '').toLowerCase().includes(q)
      );
    }

    // Sort By
    if (articleSortBy === 'popular') {
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (articleSortBy === 'duration') {
      result.sort((a, b) => (parseInt(b.readingTime || '5') || 5) - (parseInt(a.readingTime || '5') || 5));
    } else if (articleSortBy === 'quick') {
      result.sort((a, b) => (parseInt(a.readingTime || '5') || 5) - (parseInt(b.readingTime || '5') || 5));
    } else {
      result.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
    }

    return result;
  }, [articles, articleChannel, articleSelectedCategory, articleDifficulty, articleSearchQuery, articleSortBy, bookmarkedArticleIds]);

  const totalArticlePages = Math.ceil(filteredArticles.length / ARTICLES_PER_PAGE);
  const currentArticles = useMemo(() => {
    const startIndex = (articleCurrentPage - 1) * ARTICLES_PER_PAGE;
    return filteredArticles.slice(startIndex, startIndex + ARTICLES_PER_PAGE);
  }, [filteredArticles, articleCurrentPage]);

  const handleSelectArticle = (article: Article) => {
    setSelectedArticle(article);
  };

  const handleBackToArticles = () => {
    setSelectedArticle(null);
    window.location.hash = '#/insights';
  };

  const handleEditArticle = (article: Article) => {
    setArticleToEdit(article);
    if (isDeveloperAdmin) {
      setIsEditorOpen(true);
    } else {
      setIsPasswordModalOpen(true);
    }
  };

  const handleCreateArticleRequest = () => {
    setArticleToEdit(null);
    if (isDeveloperAdmin) {
      setIsEditorOpen(true);
    } else {
      setIsPasswordModalOpen(true);
    }
  };

  const handleSaveArticle = async (savedArticle: Article) => {
    try {
      await saveArticleToFirestore(savedArticle);
      setIsEditorOpen(false);
      setArticleToEdit(null);
    } catch (err: any) {
      console.error("Firestore persistence error:", err);
      alert("Failed to save article to Firestore. Please verify write permissions.");
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this developer protocol from Firestore?")) {
      return;
    }
    try {
      setIsDeletingArticleId(articleId);
      await deleteArticleFromFirestore(articleId);
      if (selectedArticle?.id === articleId) {
        setSelectedArticle(null);
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete article. Check admin permissions.");
    } finally {
      setIsDeletingArticleId(null);
    }
  };

  // ==========================================
  // NEWS & SOCIAL HANDLERS
  // ==========================================
  const handleToggleBookmarkIntel = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIntelIds(prev => {
      const updated = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem('devfolio-bookmarked-intel', JSON.stringify(updated));
      } catch (err) {
        console.warn("Bookmark error:", err);
      }
      return updated;
    });
  };

  const handleTriggerManualBroadcast = () => {
    setIsBroadcastingNow(true);
    try {
      const result = generateAutonomousIntelPost();
      if (result?.post) {
        setPosts(prev => [result.post, ...prev]);
        setBroadcastToast({
          message: result.post.content.slice(0, 80) + '...',
          author: result.post.authorName
        });
        setTimeout(() => setBroadcastToast(null), 6000);
      }
    } catch (err) {
      console.error("Broadcast manual trigger error:", err);
    } finally {
      setIsBroadcastingNow(false);
    }
  };

  const handlePublishSocialPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      signIn();
      return;
    }

    const cleanContent = sanitizeTextForDisplay(composerContent.trim());
    if (!cleanContent) return;

    setPostModerationError(null);
    const modResult = validateAndSanitizeSubmission({
      content: cleanContent,
      imageUrl: composerImage.trim() || undefined,
      codeSnippet: composerCode.trim() || undefined
    });
    if (!modResult.isValid) {
      setPostModerationError(modResult.errorMessage || 'Content rejected by moderation engine.');
      return;
    }

    setIsPublishingPost(true);
    try {
      const finalCategory = isCustomCategory && composerCustomCategory.trim() 
        ? composerCustomCategory.trim() 
        : composerCategory;

      const finalTags = composerTags
        .split(',')
        .map(t => t.trim().replace(/^#/, ''))
        .filter(Boolean);

      const newPost: Omit<IntelPost, 'id'> = {
        content: modResult.sanitizedContent,
        category: finalCategory,
        sentiment: composerSentiment,
        authorUid: user.sub,
        authorName: user.name,
        authorPhoto: user.picture,
        authorRole: 'Verified Engineer',
        likesCount: 0,
        likedBy: [],
        commentCount: 0,
        createdAt: new Date().toISOString(),
        ...(composerCode.trim() ? { codeSnippet: modResult.sanitizedCode || composerCode.trim() } : {}),
        ...(composerImage.trim() ? { imageUrl: modResult.sanitizedImageUrl || composerImage.trim() } : {}),
        ...(finalTags.length > 0 ? { tags: finalTags } : {})
      };

      await addDoc(collection(db, 'intel_posts'), newPost);
      awardGamificationXp(user.sub, 'SHARE_POST', 'Published a social transmission');

      // Reset Form
      setComposerContent('');
      setComposerCode('');
      setComposerTags('');
      setComposerImage('');
      setShowCodeInput(false);
      setShowImageInput(false);
    } catch (err) {
      console.error("Failed to publish post:", err);
      setPostModerationError("Database write failed. Please check connection.");
    } finally {
      setIsPublishingPost(false);
    }
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      signIn();
      return;
    }

    const cleanTitle = sanitizeTextForDisplay(newsTitle.trim());
    const cleanSummary = sanitizeTextForDisplay(newsSummary.trim());
    if (!cleanTitle || !cleanSummary) return;

    setNewsModerationError(null);
    const modNews = validateAndSanitizeSubmission({
      title: cleanTitle,
      content: cleanSummary,
      imageUrl: newsImageUrl.trim() || undefined
    });

    if (!modNews.isValid) {
      setNewsModerationError(modNews.errorMessage || "News item failed automated safety checks.");
      return;
    }

    setIsPublishingNews(true);
    try {
      const finalCategory = isNewsCustomCategory && newsCustomCategory.trim()
        ? newsCustomCategory.trim()
        : newsCategory;

      const takeawaysArray = newsTakeaways
        .split('\n')
        .map(t => t.trim().replace(/^[-*•]\s*/, ''))
        .filter(Boolean);

      const newNews: Omit<IntelNews, 'id'> = {
        title: modNews.sanitizedTitle || cleanTitle,
        summary: modNews.sanitizedContent,
        source: newsSource.trim() || `${user.name} Dispatch`,
        category: finalCategory,
        publishedAt: new Date().toISOString(),
        likesCount: 0,
        likedBy: [],
        commentCount: 0,
        ...(newsImageUrl.trim() ? { imageUrl: modNews.sanitizedImageUrl || newsImageUrl.trim() } : {}),
        ...(takeawaysArray.length > 0 ? { keyTakeaways: takeawaysArray } : {})
      };

      await addDoc(collection(db, 'intel_news'), newNews);
      awardGamificationXp(user.sub, 'SHARE_NEWS', 'Published a verified tech news dispatch');

      // Reset
      setNewsTitle('');
      setNewsSummary('');
      setNewsSource('');
      setNewsImageUrl('');
      setNewsTakeaways('');
      setShowNewsComposer(false);
    } catch (err) {
      console.error("Failed to publish news:", err);
      setNewsModerationError("Database write error.");
    } finally {
      setIsPublishingNews(false);
    }
  };

  // News Category Counts
  const newsCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: newsItems.length
    };
    NEWS_CATEGORIES.forEach(cat => {
      if (cat !== 'All') {
        counts[cat] = newsItems.filter(n => n.category === cat).length;
      }
    });
    return counts;
  }, [newsItems]);

  // Filtered News Items
  const filteredNews = useMemo(() => {
    return newsItems.filter(n => {
      const matchCat = selectedNewsCategory === 'All' || n.category === selectedNewsCategory;
      const q = newsSearchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        n.title.toLowerCase().includes(q) || 
        n.summary.toLowerCase().includes(q) || 
        n.source.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [newsItems, selectedNewsCategory, newsSearchQuery]);

  // Filtered Social Posts
  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      const q = socialSearchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        p.content.toLowerCase().includes(q) || 
        (p.authorName || '').toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q));
      
      const matchSentiment = activeFilterSentiment === 'ALL' || p.sentiment === activeFilterSentiment;
      return matchSearch && matchSentiment;
    });
  }, [posts, socialSearchQuery, activeFilterSentiment]);

  // Unified Bookmarks
  const bookmarkedArticlesList = useMemo(() => {
    return articles.filter(a => bookmarkedArticleIds.includes(a.id));
  }, [articles, bookmarkedArticleIds]);

  const bookmarkedIntelNewsList = useMemo(() => {
    return newsItems.filter(n => bookmarkedIntelIds.includes(n.id));
  }, [newsItems, bookmarkedIntelIds]);

  const bookmarkedIntelPostsList = useMemo(() => {
    return posts.filter(p => bookmarkedIntelIds.includes(p.id));
  }, [posts, bookmarkedIntelIds]);

  // ==========================================
  // ARTICLE VIEW MODE
  // ==========================================
  if (selectedArticle && activeTab === 'articles') {
    return (
      <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
        <ArticleView
          article={selectedArticle}
          onBack={handleBackToArticles}
          onEdit={handleEditArticle}
          onDelete={handleDeleteArticle}
          isDeveloperAdmin={isDeveloperAdmin}
          onToggleBookmark={handleToggleBookmarkArticle}
          isBookmarked={bookmarkedArticleIds.includes(selectedArticle.id)}
        />

        {/* Editor Modal */}
        {isEditorOpen && (
          <ArticleEditor
            article={articleToEdit}
            onSave={handleSaveArticle}
            onCancel={() => {
              setIsEditorOpen(false);
              setArticleToEdit(null);
            }}
          />
        )}

        {/* Password Modal */}
        <PasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          onSuccess={() => {
            setIsPasswordModalOpen(false);
            setIsEditorOpen(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      
      {/* Toast Notification for Real-Time Autonomous Swarm Broadcasts */}
      {broadcastToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce bg-slate-900/95 border border-cyan-500 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 max-w-md backdrop-blur-md">
          <div className="p-2 bg-cyan-500/20 rounded-xl text-cyan-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div className="text-xs">
            <div className="font-mono text-cyan-400 font-bold uppercase tracking-wider text-[10px]">
              AUTONOMOUS SIGNAL DISPATCH • {broadcastToast.author}
            </div>
            <div className="text-slate-200 line-clamp-2 mt-0.5">{broadcastToast.message}</div>
          </div>
        </div>
      )}

      {/* HERO SECTION: UNIFIED TECH INSIGHTS & ARCHITECTURE GUIDES */}
      <div className="relative rounded-3xl bg-slate-950 border border-slate-800/90 p-6 sm:p-8 mb-8 overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/30 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                TECH INSIGHTS & ARCHITECTURE GUIDES
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${articleSyncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400 animate-ping'}`} />
                {articleSyncStatus === 'synced' ? 'FIRESTORE_SYNCED' : 'SYNCING...'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              TECH INSIGHTS <span className="text-slate-500 font-light">&</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-emerald-400">
                ARCHITECTURE GUIDES
              </span>
            </h1>

            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Authoritative technical engineering documentation, verified architectural blueprints, real-time AI news dispatches, and autonomous transmissions.
            </p>

            {/* Quick Metrics Badges */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-mono">
              <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span><strong className="text-white">{articles.length}</strong> Guides</span>
              </div>
              <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-rose-400" />
                <span><strong className="text-white">{newsItems.length}</strong> News</span>
              </div>
              <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300 flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span><strong className="text-white">{posts.length}</strong> Transmissions</span>
              </div>
            </div>
          </div>

          {/* Quick Action Matrix */}
          <div className="flex flex-wrap sm:flex-nowrap lg:flex-col gap-2.5 w-full lg:w-auto flex-shrink-0">
            <button
              onClick={handleCreateArticleRequest}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-mono text-xs font-bold tracking-wider shadow-lg shadow-cyan-600/25 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 text-cyan-200" />
              <span>Author Technical Guide</span>
            </button>
          </div>
        </div>
      </div>

      {/* TOP NAVIGATION CHANNELS BAR */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-2 mb-8 sticky top-20 z-30 shadow-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none font-mono text-xs">
          
          {/* TAB 1: ARTICLES & GUIDES */}
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'articles' 
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-cyan-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4 text-cyan-300" />
            <span>Articles & Guides</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {articles.length}
            </span>
          </button>

          {/* TAB 2: NEWS WIRE */}
          <button
            onClick={() => setActiveTab('news')}
            className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'news' 
                ? 'bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow-md shadow-rose-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Globe className="w-4 h-4 text-rose-300" />
            <span>News Wire</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'news' ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {newsItems.length}
            </span>
          </button>

          {/* TAB 3: SOCIAL STREAM */}
          <button
            onClick={() => setActiveTab('social')}
            className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'social' 
                ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Flame className="w-4 h-4 text-cyan-300" />
            <span>Social Stream</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'social' ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {posts.length}
            </span>
          </button>

          {/* TAB 4: TREND RADAR */}
          <button
            onClick={() => setActiveTab('trends')}
            className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'trends' 
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-emerald-300" />
            <span>Trend Radar</span>
          </button>

          {/* TAB 5: BOOKMARKS */}
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'saved' 
                ? 'bg-gradient-to-r from-amber-500 to-indigo-600 text-white shadow-md shadow-amber-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-4 h-4 text-amber-300" />
            <span>Saved Vault</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'saved' ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {bookmarkedArticlesList.length + bookmarkedIntelNewsList.length + bookmarkedIntelPostsList.length}
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CHANNEL 1: ARTICLES & ARCHITECTURE GUIDES (MAIN DEFAULT) */}
      {/* ========================================================= */}
      {activeTab === 'articles' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* CATEGORIZED FILTER & SEARCH PANEL */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
            
            {/* Top Row: Modern Glowing Search Console & Status */}
            <div className="space-y-3">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 rounded-2xl opacity-25 group-hover:opacity-60 blur-md transition duration-500 pointer-events-none group-focus-within:opacity-75" />
                <div className="relative flex items-center rounded-2xl border bg-slate-950 border-slate-800 group-hover:border-slate-700 group-focus-within:border-cyan-400 group-focus-within:ring-2 group-focus-within:ring-cyan-500/20 shadow-xl transition-all">
                  <div className="pl-4 pr-3 flex items-center justify-center shrink-0 pointer-events-none">
                    <Search className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search architecture guides, CVE mitigation, protocols, authors..."
                    value={articleSearchQuery}
                    onChange={(e) => { setArticleSearchQuery(e.target.value); setArticleCurrentPage(1); }}
                    className="flex-1 bg-transparent py-3 sm:py-3.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono min-w-0"
                  />
                  {articleSearchQuery && (
                    <button 
                      onClick={() => { setArticleSearchQuery(''); setArticleCurrentPage(1); }}
                      className="p-1.5 mr-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
                      title="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <div className="pr-3 hidden sm:flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-slate-500 px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg">
                      {filteredArticles.length} guides
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Topic Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] font-mono text-slate-400">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Popular:</span>
                </span>
                {['Zero-Trust', 'Kubernetes', 'Cloud Resiliency', 'ABAC Rules', 'DevOps CI/CD', 'CVE Security'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => { setArticleSearchQuery(tag); setArticleCurrentPage(1); }}
                    className={`px-2.5 py-0.5 rounded-lg border text-[10px] transition-all whitespace-nowrap ${
                      articleSearchQuery.toLowerCase() === tag.toLowerCase()
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold'
                        : 'bg-slate-950/80 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Middle Row: Categorized Buttons Section */}
            <div className="pt-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none font-mono text-xs">
                {ARTICLE_CATEGORIES.map(cat => {
                  const isSelected = articleSelectedCategory === cat;
                  const count = articleCategoryCounts[cat] ?? 0;

                  return (
                    <button
                      key={cat}
                      onClick={() => { setArticleSelectedCategory(cat); setArticleCurrentPage(1); }}
                      className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 border ${
                        isSelected
                          ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border-cyan-500/50 shadow-sm shadow-cyan-500/10'
                          : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-slate-800/80'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                        isSelected 
                          ? 'bg-cyan-500/30 text-cyan-200' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Row: Difficulty & Sort & Reset Filter Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs font-mono">
              
              {/* Left: Active Filter Pills / Reset */}
              <div className="flex items-center gap-2">
                {(articleSelectedCategory !== 'All' || articleDifficulty !== 'ALL' || articleSearchQuery.trim()) ? (
                  <button
                    onClick={() => {
                      setArticleSelectedCategory('All');
                      setArticleDifficulty('ALL');
                      setArticleSearchQuery('');
                      setArticleCurrentPage(1);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 text-[11px] flex items-center gap-1.5 transition-all"
                  >
                    <X className="w-3 h-3" />
                    <span>Reset All Filters</span>
                  </button>
                ) : (
                  <span className="text-slate-500 text-[11px] flex items-center gap-1">
                    <Filter className="w-3 h-3" />
                    Filter by depth & order
                  </span>
                )}
              </div>

              {/* Right: Difficulty Selector & Sorting Dropdown */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Segmented Difficulty Controller */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'DEEP DIVE'] as const).map(diff => (
                    <button
                      key={diff}
                      onClick={() => { setArticleDifficulty(diff); setArticleCurrentPage(1); }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] uppercase font-bold transition-all ${
                        articleDifficulty === diff
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>

                {/* Sort By Dropdown */}
                <div className="relative">
                  <select
                    value={articleSortBy}
                    onChange={(e) => setArticleSortBy(e.target.value as any)}
                    className="bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-cyan-500 font-mono transition-all cursor-pointer"
                  >
                    <option value="latest">Sort: Latest Guides</option>
                    <option value="popular">Sort: Most Viewed</option>
                    <option value="duration">Sort: Longest Read</option>
                    <option value="quick">Sort: Quickest Read</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Articles Grid */}
          {isLoadingArticles ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="h-96 rounded-3xl bg-slate-900 border border-slate-800 animate-pulse" />
              ))}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/60 rounded-3xl border border-dashed border-slate-800 p-8">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-2 font-mono">NO_ARTICLES_MATCHED</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mb-5">
                No engineering protocols matched your search criteria or selected filters. Try clearing your filters or synthesize a new guide.
              </p>
              <button
                onClick={() => { 
                  setArticleSearchQuery(''); 
                  setArticleSelectedCategory('All'); 
                  setArticleDifficulty('ALL'); 
                  setArticleChannel('all'); 
                  setArticleCurrentPage(1);
                }}
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all"
              >
                Clear Search & Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentArticles.map(article => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    onSelect={handleSelectArticle}
                    onEdit={handleEditArticle}
                    onDelete={handleDeleteArticle}
                    isAdmin={isDeveloperAdmin}
                    onToggleBookmark={handleToggleBookmarkArticle}
                    isBookmarked={bookmarkedArticleIds.includes(article.id)}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalArticlePages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6 font-mono text-xs">
                  <button
                    onClick={() => setArticleCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={articleCurrentPage === 1}
                    className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    ← Previous
                  </button>

                  <span className="px-4 py-2 text-slate-400">
                    Page <strong className="text-white">{articleCurrentPage}</strong> of <strong>{totalArticlePages}</strong>
                  </span>

                  <button
                    onClick={() => setArticleCurrentPage(prev => Math.min(totalArticlePages, prev + 1))}
                    disabled={articleCurrentPage === totalArticlePages}
                    className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* CHANNEL 2: NEWS WIRE & DISPATCHES */}
      {/* ========================================================= */}
      {activeTab === 'news' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Header Controls: Search & Category pills & Submit News */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 rounded-2xl opacity-25 group-hover:opacity-60 blur-md transition duration-500 pointer-events-none group-focus-within:opacity-75" />
                <div className="relative flex items-center rounded-2xl border bg-slate-950 border-slate-800 group-hover:border-slate-700 group-focus-within:border-rose-400 group-focus-within:ring-2 group-focus-within:ring-rose-500/20 shadow-xl transition-all">
                  <div className="pl-4 pr-3 flex items-center justify-center shrink-0 pointer-events-none">
                    <Search className="w-4 h-4 text-slate-400 group-focus-within:text-rose-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search live news wire, release dispatches, CVE alerts, sources..."
                    value={newsSearchQuery}
                    onChange={(e) => setNewsSearchQuery(e.target.value)}
                    className="flex-1 bg-transparent py-3 sm:py-3.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono min-w-0"
                  />
                  {newsSearchQuery && (
                    <button 
                      onClick={() => setNewsSearchQuery('')}
                      className="p-1.5 mr-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
                      title="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewsComposer(!showNewsComposer)}
                  className="px-4 py-3 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-rose-600/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Submit Dispatch</span>
                </button>
              </div>
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 pt-1 font-mono text-xs">
              {NEWS_CATEGORIES.map(cat => {
                const isSelected = selectedNewsCategory === cat;
                const count = newsCategoryCounts[cat] ?? 0;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedNewsCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 border ${
                      isSelected
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-sm shadow-rose-500/10'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-slate-800/80'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                      isSelected ? 'bg-rose-500/30 text-rose-200' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* News Composer Form */}
          {showNewsComposer && (
            <div className="bg-slate-900 border border-rose-500/40 rounded-3xl p-6 shadow-2xl animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-black text-white font-mono flex items-center gap-2">
                  <GlobeIcon className="w-4 h-4 text-rose-400" />
                  SUBMIT_NEWS_DISPATCH
                </h3>
                <button onClick={() => setShowNewsComposer(false)} className="text-slate-400 hover:text-white">
                  <XIcon className="w-4 h-4" />
                </button>
              </div>

              {newsModerationError && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-mono">
                  {newsModerationError}
                </div>
              )}

              <form onSubmit={handlePublishNews} className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-slate-400 mb-1">Headline / Title *</label>
                  <input
                    type="text"
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="e.g. Next.js 16 Introduces Deterministic Edge Cache Workers"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Summary / Context *</label>
                  <textarea
                    required
                    rows={3}
                    value={newsSummary}
                    onChange={(e) => setNewsSummary(e.target.value)}
                    placeholder="Detailed explanation of the announcement or architectural release..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={newsCategory}
                      onChange={(e) => setNewsCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    >
                      {NEWS_CATEGORIES.filter(c => c !== 'All').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Source / Attribution</label>
                    <input
                      type="text"
                      value={newsSource}
                      onChange={(e) => setNewsSource(e.target.value)}
                      placeholder="e.g. Google Cloud Architecture Research"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Key Takeaways (one per line)</label>
                  <textarea
                    rows={2}
                    value={newsTakeaways}
                    onChange={(e) => setNewsTakeaways(e.target.value)}
                    placeholder="• Key metric 1&#10;• Key outcome 2"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewsComposer(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPublishingNews}
                    className="px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    {isPublishingNews ? 'Publishing...' : 'Broadcast Dispatch'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* News Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNews.map(news => (
              <IntelNewsCard
                key={news.id}
                news={news}
                comments={comments.filter(c => c.targetId === news.id)}
                isBookmarked={bookmarkedIntelIds.includes(news.id)}
                onToggleBookmark={handleToggleBookmarkIntel}
                onOpenProfile={(author) => setSelectedUserProfile(author)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CHANNEL 3: SOCIAL STREAM & TRANSMISSIONS */}
      {/* ========================================================= */}
      {activeTab === 'social' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          
          {/* Left 2 Cols: Social Composer & Feed */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Post Composer Box */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'}
                  alt="User avatar"
                  className="w-10 h-10 rounded-2xl object-cover border-2 border-indigo-500/40"
                />
                <div>
                  <h4 className="font-black text-sm text-white font-mono">{user?.name || 'Anonymous Developer'}</h4>
                  <p className="text-[10px] font-mono text-cyan-400 font-bold">BROADCAST_TRANSMISSION</p>
                </div>
              </div>

              {postModerationError && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-mono">
                  {postModerationError}
                </div>
              )}

              <form onSubmit={handlePublishSocialPost} className="space-y-4">
                <textarea
                  rows={3}
                  value={composerContent}
                  onChange={(e) => setComposerContent(e.target.value)}
                  placeholder="Broadcast an architectural insight, CVE mitigation, or code breakthrough..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-sans"
                />

                {showCodeInput && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-cyan-400">Code Snippet (Optional)</label>
                    <textarea
                      rows={4}
                      value={composerCode}
                      onChange={(e) => setComposerCode(e.target.value)}
                      placeholder="// Type or paste code snippet here..."
                      className="w-full bg-slate-950 border border-cyan-500/40 rounded-xl p-3 text-xs text-cyan-300 font-mono focus:outline-none"
                    />
                  </div>
                )}

                {showImageInput && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-cyan-400">Image / Diagram URL</label>
                    <input
                      type="url"
                      value={composerImage}
                      onChange={(e) => setComposerImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-slate-950 border border-cyan-500/40 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCodeInput(!showCodeInput)}
                      className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                        showCodeInput ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      <CodeIcon className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageInput(!showImageInput)}
                      className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                        showImageInput ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Diagram</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={isPublishingPost || !composerContent.trim()}
                      className="px-6 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold shadow-lg shadow-cyan-600/30 disabled:opacity-40 transition-all flex items-center gap-2"
                    >
                      <SendIcon className="w-3.5 h-3.5" />
                      <span>{isPublishingPost ? 'Sending...' : 'Transmit'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Social Stream Search & Sentiment Controls */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 rounded-2xl opacity-25 group-hover:opacity-60 blur-md transition duration-500 pointer-events-none group-focus-within:opacity-75" />
                <div className="relative flex items-center rounded-2xl border bg-slate-950 border-slate-800 group-hover:border-slate-700 group-focus-within:border-cyan-400 group-focus-within:ring-2 group-focus-within:ring-cyan-500/20 shadow-xl transition-all">
                  <div className="pl-4 pr-3 flex items-center justify-center shrink-0 pointer-events-none">
                    <Search className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search community transmissions, tags, authors, or code snippets..."
                    value={socialSearchQuery}
                    onChange={(e) => setSocialSearchQuery(e.target.value)}
                    className="flex-1 bg-transparent py-3 sm:py-3.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono min-w-0"
                  />
                  {socialSearchQuery && (
                    <button 
                      onClick={() => setSocialSearchQuery('')}
                      className="p-1.5 mr-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
                      title="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Sentiment Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 font-mono text-xs">
                {(['ALL', 'HOT 🔥', 'IDEA 💡', 'LAUNCH 🚀', 'ANALYSIS 📊', 'BREAKING ⚡'] as const).map(sent => {
                  const isSelected = activeFilterSentiment === sent;

                  return (
                    <button
                      key={sent}
                      onClick={() => setActiveFilterSentiment(sent)}
                      className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap border ${
                        isSelected
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm shadow-cyan-500/10'
                          : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-slate-800/80'
                      }`}
                    >
                      {sent}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Social Posts Stream */}
            <div className="space-y-6">
              {filteredPosts.map(post => (
                <IntelPostCard
                  key={post.id}
                  post={post}
                  comments={comments.filter(c => c.targetId === post.id)}
                  isBookmarked={bookmarkedIntelIds.includes(post.id)}
                  onToggleBookmark={handleToggleBookmarkIntel}
                  onOpenProfile={(author) => setSelectedUserProfile(author)}
                />
              ))}
            </div>
          </div>

          {/* Right Column: AI Broadcaster Swarm & Sentiment Matrix */}
          <div className="space-y-6">
            
            {/* Autonomous Swarm Live Status */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <h3 className="text-xs font-black text-white font-mono uppercase tracking-wider">AI Autonomous Swarm</h3>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  {displayedAiProfiles.length} PROFILES
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Group 1 & Group 2 AI agents autonomously generate production insights, code reviews, and threat intelligence.
              </p>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Next Autonomous Burst</div>
                  <div className="text-base font-black text-cyan-400 font-mono">
                    {String(countdown.hours).padStart(2, '0')}:{String(countdown.minutes).padStart(2, '0')}:{String(countdown.seconds).padStart(2, '0')}
                  </div>
                </div>

                <button
                  onClick={handleTriggerManualBroadcast}
                  disabled={isBroadcastingNow}
                  className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all disabled:opacity-40"
                >
                  {isBroadcastingNow ? 'Broadcasting...' : 'Trigger Burst'}
                </button>
              </div>

              {/* Profiles Avatar Grid */}
              <div className="grid grid-cols-5 gap-2 pt-2">
                {displayedAiProfiles.slice(0, 10).map(profile => (
                  <div
                    key={profile.id}
                    title={`${profile.name} • ${profile.role}`}
                    className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/60 flex flex-col items-center justify-center transition-all cursor-pointer"
                  >
                    <JincxBotAvatar profileId={profile.id} size={28} />
                    <span className="text-[8px] font-mono text-slate-400 truncate w-full text-center mt-1">
                      {profile.name.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CHANNEL 4: TREND RADAR */}
      {/* ========================================================= */}
      {activeTab === 'trends' && (
        <div className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md font-bold">ADOPTION_INDEX</span>
                <TrendingUpIcon className="w-4 h-4 text-cyan-400" />
              </div>
              <h4 className="text-base font-black text-white font-mono">Agentic Tool Calling Frameworks</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                94% surge in production systems utilizing bidirectional tool schema reflection with sub-200ms latency.
              </p>
              <div className="pt-2 text-2xl font-black text-cyan-400 font-mono">+94.2% YoY</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold">SECURITY_MATRIX</span>
                <ShieldCheckIcon className="w-4 h-4 text-emerald-400" />
              </div>
              <h4 className="text-base font-black text-white font-mono">Zero-Trust Web Worker Mesh</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Hardware-isolated cryptographic keys executing purely in sandboxed runtime threads.
              </p>
              <div className="pt-2 text-2xl font-black text-emerald-400 font-mono">99.98% Integrity</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md font-bold">CLOUD_METRICS</span>
                <CpuChipIcon className="w-4 h-4 text-purple-400" />
              </div>
              <h4 className="text-base font-black text-white font-mono">Sub-Millisecond Edge Cache</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Global cold start mitigation dropping p99 container initiation times to under 12ms.
              </p>
              <div className="pt-2 text-2xl font-black text-purple-400 font-mono">11.4ms p99</div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CHANNEL 5: SAVED BOOKMARKS VAULT */}
      {/* ========================================================= */}
      {activeTab === 'saved' && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-base font-black text-white font-mono flex items-center gap-2 mb-2">
              <BookmarkIcon className="w-4 h-4 text-amber-400" />
              SAVED_INTELLIGENCE_VAULT
            </h3>
            <p className="text-xs text-slate-400">
              Access your bookmarked architecture guides, news dispatches, and developer transmissions offline and across browser sessions.
            </p>
          </div>

          {/* Bookmarked Articles */}
          {bookmarkedArticlesList.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                Saved Articles & Guides ({bookmarkedArticlesList.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarkedArticlesList.map(article => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    onSelect={handleSelectArticle}
                    onEdit={handleEditArticle}
                    onDelete={handleDeleteArticle}
                    isDeveloperAdmin={isDeveloperAdmin}
                    onToggleBookmark={handleToggleBookmarkArticle}
                    isBookmarked={true}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Bookmarked News */}
          {bookmarkedIntelNewsList.length > 0 && (
            <div className="space-y-4 pt-4">
              <h4 className="text-xs font-mono text-rose-400 font-bold uppercase tracking-wider">
                Saved News Dispatches ({bookmarkedIntelNewsList.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bookmarkedIntelNewsList.map(news => (
                  <IntelNewsCard
                    key={news.id}
                    news={news}
                    comments={comments.filter(c => c.targetId === news.id)}
                    isBookmarked={true}
                    onToggleBookmark={handleToggleBookmarkIntel}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Bookmarked Posts */}
          {bookmarkedIntelPostsList.length > 0 && (
            <div className="space-y-4 pt-4">
              <h4 className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">
                Saved Transmissions ({bookmarkedIntelPostsList.length})
              </h4>
              <div className="space-y-4">
                {bookmarkedIntelPostsList.map(post => (
                  <IntelPostCard
                    key={post.id}
                    post={post}
                    comments={comments.filter(c => c.targetId === post.id)}
                    isBookmarked={true}
                    onToggleBookmark={handleToggleBookmarkIntel}
                  />
                ))}
              </div>
            </div>
          )}

          {bookmarkedArticlesList.length === 0 && bookmarkedIntelNewsList.length === 0 && bookmarkedIntelPostsList.length === 0 && (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
              <BookmarkIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-white mb-1 font-mono">NO_SAVED_ITEMS</p>
              <p className="text-xs text-slate-400">Click the bookmark icon on any article or news dispatch to save it to your local vault.</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* MODALS: EDITOR, PASSWORD, PROFILE */}
      {/* ========================================== */}

      {/* Article Editor Modal */}
      {isEditorOpen && (
        <ArticleEditor
          article={articleToEdit}
          onSave={handleSaveArticle}
          onCancel={() => {
            setIsEditorOpen(false);
            setArticleToEdit(null);
          }}
        />
      )}

      {/* 3. Password Modal for Article Publishing Admin */}
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => {
          setIsPasswordModalOpen(false);
          setIsEditorOpen(true);
        }}
      />

      {/* 4. User Profile Modal */}
      {selectedUserProfile && (
        <UserProfileModal
          isOpen={true}
          user={selectedUserProfile}
          onClose={() => setSelectedUserProfile(null)}
        />
      )}

    </div>
  );
};

export default InsightsPage;
