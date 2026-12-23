import React, { useState, useEffect, useContext } from 'react';
import {
  Gamepad2,
  Cpu,
  Radio,
  Tv,
  PlayCircle,
  ExternalLink,
  Bell,
  Sparkles,
  Share2,
  Check,
  Terminal,
  Zap,
  Globe,
  Monitor,
  Smartphone,
  Play,
  X,
  Plus,
  Flame,
  MessageSquare,
  ArrowUpRight,
  Sliders,
  Headphones,
  Shield,
  Video,
  ShoppingBag,
  Send,
} from 'lucide-react';
import { NavigationContext } from '../App';

type WallFilter = 'all' | 'gaming' | 'tech' | 'streaming';

interface VideoWallItem {
  id: string;
  title: string;
  category: 'gaming' | 'tech' | 'streaming';
  platform: 'youtube' | 'soop' | 'custom';
  url: string;
  duration: string;
  views: string;
  thumbnail: string;
  featured?: boolean;
}

interface WallPost {
  id: string;
  author: string;
  tag: 'Gaming' | 'Tech' | 'Stream' | 'Hype';
  text: string;
  likes: number;
  time: string;
}

const DEFAULT_VIDEOS: VideoWallItem[] = [
  {
    id: 'vid-1',
    title: 'Building Autonomous AI & Cloud Systems Live — Architecture Breakdown',
    category: 'tech',
    platform: 'youtube',
    url: '',
    duration: 'LIVE / VOD',
    views: 'Featured Tech',
    thumbnail: '/tony_io_banner.jpg',
    featured: true,
  },
  {
    id: 'vid-2',
    title: 'TONY I/O Late-Night Gaming Session — High-FPS Gameplay & Chat',
    category: 'gaming',
    platform: 'soop',
    url: 'https://www.sooplive.com/',
    duration: '1080p60',
    views: 'Gaming Stream',
    thumbnail: '/tony_io_banner.jpg',
  },
  {
    id: 'vid-3',
    title: 'Multistreaming with PRISM Live, OBS Studio, YouTube Studio & SOOP',
    category: 'streaming',
    platform: 'youtube',
    url: '',
    duration: 'Setup Guide',
    views: 'Broadcast Lab',
    thumbnail: '/tony_io_banner.jpg',
  },
  {
    id: 'vid-4',
    title: 'Cybersecurity & Zero-Trust Cloud Lab — Live Terminal Walkthrough',
    category: 'tech',
    platform: 'youtube',
    url: '',
    duration: 'Deep Dive',
    views: 'Tech Lab',
    thumbnail: '/tony_io_banner.jpg',
  },
];

const GEAR_WALL = [
  {
    id: 'broadcast',
    title: 'Broadcast Pipeline',
    badge: 'STREAMING',
    icon: Radio,
    summary: 'PRISM Live Studio + OBS Studio dual-encoder multistream',
    specs: [
      'Encoders: OBS Studio (Desktop) & PRISM Live (Mobile/Desktop)',
      'Destinations: YouTube Studio + SOOP Simulcast',
      'Canvas: 1920×1080 @ 60fps · 6000 kbps CBR',
      'Live Overlay: Custom /#/stream-overlay Browser Source',
    ],
  },
  {
    id: 'gaming',
    title: 'Gaming & Performance Rig',
    badge: 'GAMING',
    icon: Gamepad2,
    summary: 'Low-latency 1080p60/144Hz gameplay & capture setup',
    specs: [
      'Capture: Zero-delay game capture & multi-track audio',
      'Audio: 48 kHz studio mic chain with noise gate & EQ',
      'Community: Open viewer lobbies & real-time chat reactions',
      'Mode: Split-View monitoring for YouTube + SOOP chat',
    ],
  },
  {
    id: 'tech',
    title: 'Future of Tech Workstation',
    badge: 'TECH & AI',
    icon: Cpu,
    summary: 'Full-stack TypeScript, React, Node.js, Linux & AI agents',
    specs: [
      'Stack: React, TypeScript, Vite, Node.js, Express, Tailwind',
      'Cloud: Render, Docker, CI/CD GitHub Actions, Resend API',
      'AI: Custom autonomous agents & interactive developer tools',
      'Availability: Custom websites & apps starting at $300',
    ],
  },
  {
    id: 'security',
    title: 'Cybersecurity & NetOps',
    badge: 'SECURITY',
    icon: Shield,
    summary: 'Zero-trust architecture, Linux hardening & cloud telemetry',
    specs: [
      'Auth: Google OAuth 2.0 & signed HMAC session tokens',
      'Systems: Ubuntu, Arch, Kali & cloud container orchestration',
      'Monitoring: Real-time SSE telemetry & health diagnostics',
      'Location: Atlanta, GA — Remote Worldwide',
    ],
  },
];

const INITIAL_WALL_POSTS: WallPost[] = [
  {
    id: 'wp-1',
    author: 'TONY I/O',
    tag: 'Hype',
    text: 'Welcome to the TONY I/O Hub! Drop a message on the wall, check out the Video Wall, or jump into the Live Stream.',
    likes: 12,
    time: 'Pinned',
  },
  {
    id: 'wp-2',
    author: 'CloudBuilder',
    tag: 'Tech',
    text: 'The new neon-cyan HUD theme looks clean. Ready for the next live coding stream!',
    likes: 5,
    time: 'Recent',
  },
  {
    id: 'wp-3',
    author: 'NightOwlGG',
    tag: 'Gaming',
    text: 'Catching the next gaming run on YouTube + SOOP!',
    likes: 4,
    time: 'Recent',
  },
];

const VIDEOS_STORAGE_KEY = 'tony_io_video_wall_v1';
const WALL_STORAGE_KEY = 'tony_io_community_wall_v1';
const SHOP_STORAGE_KEY = 'tony_io_shop_wall_v1';
const X_HANDLE_KEY = 'tony_io_x_handle_v1';

type ShopFilter = 'all' | 'gear' | 'merch' | 'affiliate';

interface ShopItem {
  id: string;
  title: string;
  price: string;
  category: 'gear' | 'merch' | 'affiliate';
  provider: 'Stripe' | 'Printful' | 'Printify' | 'Shopify' | 'Affiliate';
  checkoutUrl: string;
  image: string;
  description: string;
}

const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-1',
    title: 'TONY I/O Cyber-Grid XL Gaming Desk Mat',
    price: '$34.99',
    category: 'merch',
    provider: 'Printful',
    checkoutUrl: '',
    image: '/tony_io_banner.jpg',
    description: 'Anti-slip stitched-edge gaming desk mat featuring the TONY I/O neon-cyan HUD design.',
  },
  {
    id: 'shop-2',
    title: 'TONY I/O Tech Hoodie — Obsidian Edition',
    price: '$54.99',
    category: 'merch',
    provider: 'Printify',
    checkoutUrl: '',
    image: '/tony_io_icon.jpg',
    description: 'Heavyweight fleece hoodie with embroidered TONY I/O Future of Tech emblem.',
  },
  {
    id: 'shop-3',
    title: 'Pro 60% Mechanical Gaming Keyboard (Custom)',
    price: '$119.00',
    category: 'gear',
    provider: 'Stripe',
    checkoutUrl: '',
    image: '/tony_io_banner.jpg',
    description: 'Hot-swappable linear switches, RGB backlight, USB-C braided cable — direct Stripe checkout.',
  },
  {
    id: 'shop-4',
    title: 'Stream Capture Card & Studio Mic Bundle',
    price: 'See Price',
    category: 'affiliate',
    provider: 'Affiliate',
    checkoutUrl: 'https://www.amazon.com/',
    image: '/tony_io_banner.jpg',
    description: 'The exact 1080p60 capture card & 48kHz mic setup used on TONY I/O live streams.',
  },
];

function extractYouTubeId(input: string): string | null {
  const m = input
    .trim()
    .match(/(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m?.[1]) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(input.trim())) return input.trim();
  return null;
}

interface TonyIoPageProps {
  standalone?: boolean;
}

const TonyIoPage: React.FC<TonyIoPageProps> = ({ standalone = false }) => {
  const navContext = useContext(NavigationContext);

  const [isLive, setIsLive] = useState(false);
  const [streamTitle, setStreamTitle] = useState('TONY I/O — Live Gaming, Tech & Streaming');
  const [viewerCount, setViewerCount] = useState(1);

  const [videoFilter, setVideoFilter] = useState<WallFilter>('all');
  const [videos, setVideos] = useState<VideoWallItem[]>(() => {
    try {
      const saved = localStorage.getItem(VIDEOS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_VIDEOS;
  });
  const [activeVideo, setActiveVideo] = useState<VideoWallItem | null>(null);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidUrl, setNewVidUrl] = useState('');
  const [newVidCat, setNewVidCat] = useState<'gaming' | 'tech' | 'streaming'>('gaming');

  const [selectedGear, setSelectedGear] = useState<string>('broadcast');

  const [wallPosts, setWallPosts] = useState<WallPost[]>(() => {
    try {
      const saved = localStorage.getItem(WALL_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_WALL_POSTS;
  });
  const [postAuthor, setPostAuthor] = useState('');
  const [postTag, setPostTag] = useState<WallPost['tag']>('Gaming');
  const [postText, setPostText] = useState('');

  const [subEmail, setSubEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Gaming Gear & Merch Shop Wall state
  const [shopFilter, setShopFilter] = useState<ShopFilter>('all');
  const [shopItems, setShopItems] = useState<ShopItem[]>(() => {
    try {
      const saved = localStorage.getItem(SHOP_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_SHOP_ITEMS;
  });
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodTitle, setProdTitle] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUrl, setProdUrl] = useState('');
  const [prodCat, setProdCat] = useState<ShopItem['category']>('gear');
  const [prodProvider, setProdProvider] = useState<ShopItem['provider']>('Stripe');

  // X (Twitter) Integration state
  const [xHandle, setXHandle] = useState<string>(() => {
    try {
      return localStorage.getItem(X_HANDLE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [xInput, setXInput] = useState(xHandle);

  // Save shop items & X handle locally
  useEffect(() => {
    try {
      localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(shopItems));
    } catch {
      // ignore
    }
  }, [shopItems]);

  // Load X (Twitter) official embed script when an X handle is connected
  useEffect(() => {
    if (!xHandle) return;
    if ((window as any).twttr?.widgets) {
      (window as any).twttr.widgets.load();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://platform.twitter.com/widgets.js';
    script.async = true;
    document.body.appendChild(script);
  }, [xHandle]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle.trim()) return;
    const item: ShopItem = {
      id: `shop-${Date.now()}`,
      title: prodTitle.trim(),
      price: prodPrice.trim() || '$29.99',
      category: prodCat,
      provider: prodProvider,
      checkoutUrl: prodUrl.trim(),
      image: '/tony_io_banner.jpg',
      description: `${prodProvider} checkout — official TONY I/O ${prodCat}.`,
    };
    setShopItems((prev) => [item, ...prev]);
    setProdTitle('');
    setProdPrice('');
    setProdUrl('');
    setShowAddProduct(false);
  };

  const handleSaveXHandle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = xInput.trim().replace(/^@/, '').replace(/^https?:\/\/(x|twitter)\.com\//i, '').split('/')[0];
    setXHandle(cleaned);
    setXInput(cleaned);
    try {
      localStorage.setItem(X_HANDLE_KEY, cleaned);
    } catch {
      // ignore
    }
  };

  const shareToXUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${isLive ? '🔴 LIVE NOW' : '⚡ Check out'} TONY I/O — ${streamTitle} | Gaming • Tech • Streaming`
  )}&url=${encodeURIComponent(`${typeof window !== 'undefined' ? window.location.origin : 'https://devfolio-os.onrender.com'}/#/tony-io`)}`;

  const filteredShop =
    shopFilter === 'all' ? shopItems : shopItems.filter((item) => item.category === shopFilter);

  // Set custom page title & favicon when running in standalone TONY I/O theme
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'TONY I/O | The Future of Tech • Gaming • Tech • Streaming';
    const link: HTMLLinkElement =
      document.querySelector("link[rel*='icon']") || document.createElement('link');
    const prevHref = link.href;
    link.rel = 'icon';
    link.href = '/tony_io_icon.jpg';
    document.head.appendChild(link);
    return () => {
      document.title = prevTitle;
      if (prevHref) link.href = prevHref;
    };
  }, []);

  // Live SSE sync with stream backend
  useEffect(() => {
    fetch('/api/stream/state')
      .then((r) => r.json())
      .then((data) => {
        if (data?.state) {
          setIsLive(Boolean(data.state.isLive));
          if (data.state.title) setStreamTitle(data.state.title);
        }
        if (typeof data?.viewerCount === 'number') setViewerCount(data.viewerCount);
      })
      .catch(() => {});

    const es = new EventSource('/api/stream/events');
    es.addEventListener('state', (e: MessageEvent) => {
      try {
        const s = JSON.parse(e.data);
        setIsLive(Boolean(s.isLive));
        if (s.title) setStreamTitle(s.title);
      } catch {
        // ignore
      }
    });
    es.addEventListener('viewers', (e: MessageEvent) => {
      try {
        const d = JSON.parse(e.data);
        if (typeof d?.viewerCount === 'number') setViewerCount(d.viewerCount);
      } catch {
        // ignore
      }
    });
    return () => es.close();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(videos));
    } catch {
      // ignore
    }
  }, [videos]);

  useEffect(() => {
    try {
      localStorage.setItem(WALL_STORAGE_KEY, JSON.stringify(wallPosts));
    } catch {
      // ignore
    }
  }, [wallPosts]);

  const goToMainDevFolioApp = () => {
    if (standalone) {
      window.location.hash = '#/';
      window.location.reload();
    } else if (navContext?.setActivePage) {
      navContext.setActivePage('devfolio');
    } else {
      window.location.hash = '#/';
    }
  };

  const goToLiveStreamStudio = () => {
    if (standalone) {
      window.location.hash = '#/stream';
      window.location.reload();
    } else if (navContext?.setActivePage) {
      navContext.setActivePage('stream');
    } else {
      window.location.hash = '#/stream';
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/#/tony-io`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVidTitle.trim() || !newVidUrl.trim()) return;
    const ytId = extractYouTubeId(newVidUrl);
    const platform: VideoWallItem['platform'] = newVidUrl.includes('sooplive')
      ? 'soop'
      : ytId
        ? 'youtube'
        : 'custom';
    const item: VideoWallItem = {
      id: `vid-${Date.now()}`,
      title: newVidTitle.trim(),
      category: newVidCat,
      platform,
      url: newVidUrl.trim(),
      duration: platform.toUpperCase(),
      views: 'New Upload',
      thumbnail: ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '/tony_io_banner.jpg',
    };
    setVideos((prev) => [item, ...prev]);
    setNewVidTitle('');
    setNewVidUrl('');
    setShowAddVideo(false);
  };

  const handlePostToWall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;
    const next: WallPost = {
      id: `wp-${Date.now()}`,
      author: postAuthor.trim() || 'Visitor',
      tag: postTag,
      text: postText.trim(),
      likes: 1,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setWallPosts((prev) => [next, ...prev]);
    setPostText('');
  };

  const handleLikePost = (id: string) => {
    setWallPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)));
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    try {
      const res = await fetch('/api/stream/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subEmail }),
      });
      const data = await res.json();
      setSubEmail('');
      setSubMsg(data.success ? 'Subscribed to TONY I/O live alerts!' : data.error || 'Error');
    } catch {
      setSubMsg('Connection error.');
    }
  };

  const filteredVideos =
    videoFilter === 'all' ? videos : videos.filter((v) => v.category === videoFilter);

  const activeGear = GEAR_WALL.find((g) => g.id === selectedGear) || GEAR_WALL[0];

  const getVideoEmbed = (vid: VideoWallItem): string | null => {
    if (!vid.url) return null;
    const ytId = extractYouTubeId(vid.url);
    if (ytId) return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
    if (vid.url.startsWith('http')) return vid.url;
    return null;
  };

  return (
    <div className="min-h-screen bg-[#020814] text-slate-100 relative overflow-x-hidden selection:bg-cyan-400 selection:text-slate-950">
      {/* Cyber-Grid & Neon Cyan Ambient Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #22d3ee 1px, transparent 1px), linear-gradient(to bottom, #22d3ee 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none fixed -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-cyan-500/15 blur-3xl z-0" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[480px] h-[480px] rounded-full bg-sky-600/10 blur-3xl z-0" />

      {/* Dedicated TONY I/O Top Navigation Bar (Separate Brand Theme) */}
      <header className="sticky top-0 z-40 bg-[#020814]/85 backdrop-blur-xl border-b border-cyan-500/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/tony_io_icon.jpg"
              alt="TONY I/O"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black tracking-widest text-white truncate">
                TONY <span className="text-cyan-400">I/O</span>
              </div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-cyan-300/80 hidden sm:block">
                GAMING • TECH • STREAMING
              </div>
            </div>
          </div>

          {/* Section Jump Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {[
              { label: 'Video Wall', href: '#tony-video-wall' },
              { label: 'Gear Shop', href: '#tony-shop-wall' },
              { label: 'Tech & Gear', href: '#tony-gear-wall' },
              { label: 'X Feed', href: '#tony-x-wall' },
              { label: 'Community', href: '#tony-community-wall' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-3 py-1.5 rounded-full text-xs font-mono font-bold text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/10 transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Actions: Live Pill + Visit Main DevFolio OS App */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goToLiveStreamStudio}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-black uppercase tracking-wider transition-all ${
                isLive
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 animate-pulse'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isLive ? `LIVE (${viewerCount})` : 'Stream Hub'}</span>
            </button>

            <button
              type="button"
              onClick={goToMainDevFolioApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-cyan-300 text-[11px] font-mono font-black uppercase tracking-wider transition-all shadow-md"
              title="Visit the main DevFolio OS portfolio & client app"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Main App</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
        {/* 1. TONY I/O HERO BANNER */}
        <section className="rounded-3xl overflow-hidden border border-cyan-500/35 bg-[#051226] shadow-[0_0_60px_-20px_rgba(6,182,212,0.45)]">
          <div className="relative w-full aspect-[16/8] sm:aspect-[16/6] bg-[#020814] overflow-hidden">
            <img
              src="/tony_io_banner.jpg"
              alt="TONY I/O — The Future of Tech: Gaming, Tech, Streaming"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#051226] via-[#051226]/25 to-transparent" />
          </div>

          <div className="px-5 sm:px-8 pb-7 -mt-12 sm:-mt-14 relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-cyan-400 via-sky-400 to-blue-600 shadow-[0_0_30px_rgba(34,211,238,0.55)]">
                <img
                  src="/tony_io_icon.jpg"
                  alt="TONY I/O Avatar"
                  className="w-full h-full rounded-full object-cover border-2 border-[#051226]"
                />
                <span
                  className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#051226] ${
                    isLive ? 'bg-red-500 animate-ping' : 'bg-emerald-400'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-4xl font-black tracking-wider text-white">
                    TONY <span className="text-cyan-400">I/O</span>
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-cyan-500/15 text-cyan-300 border border-cyan-400/40">
                    THE FUTURE OF TECH
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-mono tracking-[0.22em] uppercase text-cyan-400">
                  GAMING • TECH • STREAMING
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  Welcome to my personal creator space—live gaming sessions, tech builds, AI experiments, and multi-platform broadcasts powered by PRISM, OBS, YouTube Studio &amp; SOOP.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={goToLiveStreamStudio}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 text-xs font-mono font-black uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition-all"
              >
                <PlayCircle className="w-4 h-4" />
                <span>{isLive ? 'Watch Live Now' : 'Enter Stream Studio'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-cyan-200 border border-cyan-500/30 text-xs font-mono font-bold transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Share TONY I/O'}</span>
              </button>
              <button
                type="button"
                onClick={goToMainDevFolioApp}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-400/40 text-xs font-mono font-bold transition-all"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Visit DevFolio OS →</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE VIDEO WALL */}
        <section id="tony-video-wall" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                CURATED CLIPS &amp; BROADCASTS
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
                <Video className="w-5 h-5 text-cyan-400" />
                TONY I/O Video Wall
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'gaming', 'tech', 'streaming'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setVideoFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-black uppercase tracking-wider transition-all ${
                    videoFilter === f
                      ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/25'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {f}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAddVideo((s) => !s)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 text-xs font-mono font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Video</span>
              </button>
            </div>
          </div>

          {showAddVideo && (
            <form
              onSubmit={handleAddVideo}
              className="p-4 rounded-2xl bg-[#051226] border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                type="text"
                required
                value={newVidTitle}
                onChange={(e) => setNewVidTitle(e.target.value)}
                placeholder="Video / Stream Title"
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <input
                type="text"
                required
                value={newVidUrl}
                onChange={(e) => setNewVidUrl(e.target.value)}
                placeholder="YouTube or SOOP URL"
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <select
                value={newVidCat}
                onChange={(e) => setNewVidCat(e.target.value as any)}
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              >
                <option value="gaming">Gaming</option>
                <option value="tech">Tech</option>
                <option value="streaming">Streaming</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black uppercase"
              >
                Pin to Wall
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredVideos.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="group text-left rounded-2xl overflow-hidden bg-[#051226] border border-cyan-500/20 hover:border-cyan-400/70 transition-all hover:-translate-y-1 shadow-xl flex flex-col"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#051226] via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-cyan-400/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-slate-950/85 border border-cyan-400/40 text-[9px] font-mono font-black uppercase text-cyan-300">
                    {vid.category}
                  </span>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 text-[9px] font-mono font-bold text-slate-200">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                    {vid.title}
                  </h3>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{vid.views}</span>
                    <span className="uppercase text-cyan-400">{vid.platform}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. INTERACTIVE TECH, GAMING & BROADCAST GEAR WALL */}
        <section id="tony-gear-wall" className="rounded-3xl border border-cyan-500/25 bg-[#051226]/90 p-5 sm:p-7 space-y-6">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
              INTERACTIVE LOADOUT
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <Sliders className="w-5 h-5 text-cyan-400" />
              Tech, Gaming &amp; Streaming Wall
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {GEAR_WALL.map((item) => {
                const Icon = item.icon;
                const active = selectedGear === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedGear(item.id)}
                    className={`p-4 rounded-2xl text-left border transition-all flex items-center gap-3.5 ${
                      active
                        ? 'bg-cyan-400/15 border-cyan-400 shadow-[0_0_25px_-10px_rgba(34,211,238,0.6)]'
                        : 'bg-[#071a34]/70 border-cyan-500/15 hover:border-cyan-400/40'
                    }`}
                  >
                    <div
                      className={`p-2.5 rounded-xl shrink-0 ${
                        active ? 'bg-cyan-400 text-slate-950' : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-mono font-black uppercase tracking-widest text-cyan-400">
                        {item.badge}
                      </span>
                      <div className="text-sm font-black text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">{item.summary}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 p-6 rounded-2xl bg-[#071a34]/90 border border-cyan-400/30 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-cyan-400 text-slate-950">
                    {activeGear.badge}
                  </span>
                  <h3 className="text-xl font-black text-white mt-2">{activeGear.title}</h3>
                </div>
                <Headphones className="w-6 h-6 text-cyan-400/60" />
              </div>
              <p className="text-sm text-slate-300">{activeGear.summary}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {activeGear.specs.map((spec) => (
                  <div
                    key={spec}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-cyan-500/20 text-xs text-slate-200 flex items-start gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3B. TONY I/O GAMING GEAR & MERCH SHOP WALL (Stripe, Printful, Printify, Shopify, Affiliate) */}
        <section id="tony-shop-wall" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                STRIPE • PRINTFUL • PRINTIFY • SHOPIFY • AFFILIATE
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
                <ShoppingBag className="w-5 h-5 text-cyan-400" />
                TONY I/O Gaming Gear &amp; Merch Shop
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'gear', label: 'Gaming Gear' },
                  { id: 'merch', label: 'Merch' },
                  { id: 'affiliate', label: 'Stream Setup' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setShopFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-black uppercase tracking-wider transition-all ${
                    shopFilter === f.id
                      ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/25'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAddProduct((s) => !s)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 text-xs font-mono font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Gear</span>
              </button>
            </div>
          </div>

          {showAddProduct && (
            <form
              onSubmit={handleAddProduct}
              className="p-4 rounded-2xl bg-[#051226] border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <input
                type="text"
                required
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                placeholder="Product / Gear Name"
                className="lg:col-span-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <input
                type="text"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="$49.99"
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <select
                value={prodCat}
                onChange={(e) => setProdCat(e.target.value as ShopItem['category'])}
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              >
                <option value="gear">Gaming Gear</option>
                <option value="merch">TONY I/O Merch</option>
                <option value="affiliate">Stream Setup (Affiliate)</option>
              </select>
              <select
                value={prodProvider}
                onChange={(e) => setProdProvider(e.target.value as ShopItem['provider'])}
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              >
                <option value="Stripe">Stripe Link</option>
                <option value="Printful">Printful</option>
                <option value="Printify">Printify</option>
                <option value="Shopify">Shopify</option>
                <option value="Affiliate">Affiliate</option>
              </select>
              <input
                type="url"
                value={prodUrl}
                onChange={(e) => setProdUrl(e.target.value)}
                placeholder="Checkout / Store URL"
                className="lg:col-span-4 px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <button
                type="submit"
                className="lg:col-span-2 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black uppercase"
              >
                Add to Shop Wall
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredShop.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden bg-[#051226] border border-cyan-500/20 hover:border-cyan-400/60 transition-all flex flex-col shadow-xl"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/85 border border-cyan-400/40 text-[9px] font-mono font-black uppercase text-cyan-300">
                    {item.provider}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-xs font-mono font-black">
                    {item.price}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-white leading-snug">{item.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                  </div>
                  {item.checkoutUrl ? (
                    <a
                      href={item.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Buy Now</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowAddProduct(true)}
                      className="w-full py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all"
                    >
                      Connect Checkout Link
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3C. X (TWITTER) ACCOUNT INTEGRATION & 1-CLICK STREAM ANNOUNCER */}
        <section id="tony-x-wall" className="rounded-3xl border border-cyan-500/25 bg-[#051226]/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-500/15 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                SOCIAL UPLINK • ZERO API COST
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">
                X (Twitter) Live Feed &amp; Stream Announcer
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={shareToXUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 hover:bg-cyan-300 text-xs font-mono font-black uppercase tracking-wider transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post Live Stream to X</span>
              </a>
              {xHandle && (
                <a
                  href={`https://x.com/${xHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 text-xs font-mono font-bold"
                >
                  <span>Follow @{xHandle}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveXHandle} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <input
              type="text"
              value={xInput}
              onChange={(e) => setXInput(e.target.value)}
              placeholder="Enter your X handle (e.g. tonyio_tech) or x.com/..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black uppercase shrink-0"
            >
              {xHandle ? 'Update X Handle' : 'Connect X Account'}
            </button>
          </form>

          {xHandle ? (
            <div className="rounded-2xl overflow-hidden bg-slate-950/80 border border-cyan-500/20 p-4 min-h-[320px]">
              <a
                className="twitter-timeline"
                data-theme="dark"
                data-height="420"
                data-chrome="noheader nofooter noborders transparent"
                href={`https://twitter.com/${xHandle}`}
              >
                Loading @{xHandle} posts on X...
              </a>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Enter your X handle above to embed your live X timeline right here on TONY I/O and enable the 1-click Follow button (completely free, no X API key needed).
            </p>
          )}
        </section>

        {/* 4. INTERACTIVE COMMUNITY / HYPE WALL + RESEND LIVE ALERTS */}
        <section id="tony-community-wall" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Community Shoutout Wall */}
          <div className="lg:col-span-8 rounded-3xl border border-cyan-500/25 bg-[#051226]/90 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                  VISITOR INTERACTION
                </span>
                <h2 className="text-xl font-black text-white flex items-center gap-2 mt-0.5">
                  <MessageSquare className="w-5 h-5 text-cyan-400" />
                  TONY I/O Community Wall
                </h2>
              </div>
              <span className="text-[11px] font-mono text-cyan-300">{wallPosts.length} posts</span>
            </div>

            <form onSubmit={handlePostToWall} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={postAuthor}
                onChange={(e) => setPostAuthor(e.target.value)}
                placeholder="Your handle"
                className="sm:col-span-3 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <select
                value={postTag}
                onChange={(e) => setPostTag(e.target.value as WallPost['tag'])}
                className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              >
                <option value="Gaming">🎮 Gaming</option>
                <option value="Tech">💻 Tech</option>
                <option value="Stream">📡 Stream</option>
                <option value="Hype">🔥 Hype</option>
              </select>
              <input
                type="text"
                required
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Leave a shoutout, game request, or tech question..."
                className="sm:col-span-5 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black uppercase"
              >
                Post
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wallPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 rounded-2xl bg-[#071a34]/80 border border-cyan-500/20 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-black text-white">{post.author}</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                        {post.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{post.text}</p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{post.time}</span>
                    <button
                      type="button"
                      onClick={() => handleLikePost(post.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 text-cyan-300 transition-all"
                    >
                      <Flame className="w-3 h-3 text-amber-400" />
                      <span>{post.likes}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Live Alerts + Quick Uplinks */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#071a34] to-[#051226] p-5 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-black uppercase tracking-widest text-cyan-300">
                <Bell className="w-3.5 h-3.5" />
                <span>LIVE DROP ALERTS</span>
              </div>
              <h3 className="text-lg font-black text-white">Get Notified When I Go Live</h3>
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 text-xs font-mono font-black uppercase tracking-wider"
                >
                  Subscribe via Resend
                </button>
                {subMsg && <p className="text-xs font-mono text-emerald-400">{subMsg}</p>}
              </form>
            </div>

            <div className="rounded-3xl border border-cyan-500/25 bg-[#051226]/90 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-cyan-300">
                <Zap className="w-4 h-4" />
                <span>TONY I/O Links</span>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'YouTube Studio', href: 'https://studio.youtube.com/', icon: PlayCircle },
                  { label: 'SOOP Live', href: 'https://www.sooplive.com/', icon: Tv },
                  { label: 'GitHub (@Anthp8ii)', href: 'https://github.com/Anthp8ii', icon: Globe },
                  { label: 'Google Business Profile', href: 'https://share.google/HoHQPqqHwBiT8kVEE', icon: Sparkles },
                ].map((l) => {
                  const Icon = l.icon;
                  return (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-slate-200 transition-all"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-cyan-400" />
                        {l.label}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Dedicated TONY I/O Footer with Main App Escape Hatch */}
      <footer className="relative z-10 border-t border-cyan-500/20 bg-[#020814]/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/tony_io_icon.jpg" alt="TONY I/O" className="w-8 h-8 rounded-full ring-1 ring-cyan-400" />
            <div>
              <div className="text-xs font-black tracking-widest text-white">
                TONY <span className="text-cyan-400">I/O</span> • THE FUTURE OF TECH
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                GAMING • TECH • STREAMING — Powered by PRISM, OBS, YouTube &amp; SOOP
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={goToMainDevFolioApp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-cyan-400 hover:text-slate-950 text-cyan-300 border border-cyan-400/40 text-xs font-mono font-black uppercase tracking-wider transition-all"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Visit Main DevFolio OS App →</span>
          </button>
        </div>
      </footer>

      {/* Cinema Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl overflow-hidden bg-[#051226] border border-cyan-400/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-cyan-500/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  {activeVideo.category} • {activeVideo.platform}
                </span>
                <h3 className="text-sm sm:text-base font-black text-white truncate">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              {getVideoEmbed(activeVideo) ? (
                <iframe
                  src={getVideoEmbed(activeVideo)!}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <PlayCircle className="w-12 h-12 text-cyan-400" />
                  <p className="text-sm text-slate-300 max-w-md">
                    Ready for your YouTube or SOOP video URL—click <strong>Add Video</strong> on the Video Wall or open Live Stream Studio to play live.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideo(null);
                      goToLiveStreamStudio();
                    }}
                    className="px-5 py-2 rounded-full bg-cyan-400 text-slate-950 text-xs font-mono font-black uppercase"
                  >
                    Open Live Stream Studio
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TonyIoPage;
