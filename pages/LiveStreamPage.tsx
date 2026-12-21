import React, { useState, useEffect, useContext } from 'react';
import {
  Radio,
  Tv,
  Video,
  PlayCircle,
  Monitor,
  Smartphone,
  Settings,
  Send,
  ExternalLink,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Sparkles,
  Wifi,
  Clock,
  Share2,
  MessageSquare,
  Sliders,
  Play,
  Layers,
} from 'lucide-react';
import { NavigationContext } from '../App';

type StreamSource = 'youtube' | 'soop' | 'custom';
type ToolTab = 'prism' | 'obs' | 'youtube_studio' | 'soop';

interface StreamConfig {
  title: string;
  category: string;
  isLive: boolean;
  activeSource: StreamSource;
  youtubeUrl: string;
  soopChannel: string;
  customEmbedUrl: string;
  scheduleNote: string;
}

interface ChatMessage {
  id: string;
  author: string;
  role: 'host' | 'viewer' | 'mod';
  text: string;
  time: string;
}

const DEFAULT_CONFIG: StreamConfig = {
  title: 'Building Cloud Systems, AI Agents & Full-Stack Apps Live',
  category: 'Live Coding • Cloud & Cybersecurity',
  isLive: false,
  activeSource: 'youtube',
  youtubeUrl: '',
  soopChannel: '',
  customEmbedUrl: '',
  scheduleNote: 'Streaming live with PRISM Live, OBS Studio, YouTube Studio & SOOP',
};

const STORAGE_KEY = 'devfolio_live_stream_config_v1';

function parseYouTubeEmbedUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Already an embed URL
  if (trimmed.includes('youtube.com/embed/')) return trimmed;

  // Standard watch URL or youtu.be or /live/
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (match?.[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
  }

  // Raw 11-char video ID
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube.com/embed/${trimmed}?autoplay=1&rel=0`;
  }

  // Channel ID (UC...)
  if (/^UC[A-Za-z0-9_-]{20,}$/.test(trimmed)) {
    return `https://www.youtube.com/embed/live_stream?channel=${trimmed}&autoplay=1`;
  }

  return null;
}

function parseSoopUrl(input: string): { embedUrl: string; externalUrl: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return { embedUrl: trimmed, externalUrl: trimmed };
  }

  // Treat as SOOP channel handle/ID
  const cleanId = trimmed.replace(/^@/, '');
  return {
    embedUrl: `https://play.sooplive.com/${cleanId}/embed`,
    externalUrl: `https://www.sooplive.com/${cleanId}`,
  };
}

const BROADCAST_TOOLS: Record<
  ToolTab,
  {
    name: string;
    tagline: string;
    badge: string;
    color: string;
    launchUrl: string;
    launchLabel: string;
    checklist: string[];
    specs: { label: string; value: string }[];
  }
> = {
  prism: {
    name: 'PRISM Live Studio',
    tagline: 'Mobile & desktop multistreaming to YouTube + SOOP simultaneously',
    badge: 'MULTISTREAM',
    color: 'from-amber-500 to-orange-600',
    launchUrl: 'https://prismlive.com/',
    launchLabel: 'Open PRISM Live',
    checklist: [
      'Connect both YouTube Studio and SOOP channels in PRISM Destinations',
      'Enable Adaptive Bitrate for mobile IRL or dual-PC coding sessions',
      'Add DevFolio OS as a Web Widget / Browser Source overlay',
    ],
    specs: [
      { label: 'Output', value: '1080p 60fps' },
      { label: 'Bitrate', value: '4500–6000 kbps' },
      { label: 'Multistream', value: 'YouTube + SOOP' },
    ],
  },
  obs: {
    name: 'OBS Studio',
    tagline: 'Pro desktop scenes, multi-track audio, and low-latency RTMP/WHIP',
    badge: 'PRO ENCODER',
    color: 'from-indigo-600 to-purple-700',
    launchUrl: 'https://obsproject.com/',
    launchLabel: 'OBS Studio Docs',
    checklist: [
      'Set Video Encoder to NVENC H.264 (or x264 fast) at 6000 kbps CBR',
      'Use Keyframe Interval = 2s and Audio = 160 kbps AAC (48 kHz)',
      'Install Multiple RTMP Outputs plugin to simulcast YouTube + SOOP',
    ],
    specs: [
      { label: 'Canvas', value: '1920×1080 @ 60fps' },
      { label: 'Keyframe', value: '2 seconds' },
      { label: 'Audio', value: '48 kHz / 160 kbps' },
    ],
  },
  youtube_studio: {
    name: 'YouTube Studio',
    tagline: 'Live Control Room, DVR playback, Ultra-Low Latency & VOD archive',
    badge: 'PRIMARY VOD',
    color: 'from-red-600 to-rose-700',
    launchUrl: 'https://studio.youtube.com/',
    launchLabel: 'Open YouTube Studio',
    checklist: [
      'Copy your Stream Key from YouTube Studio → Go Live → Stream Settings',
      'Enable "Allow embedding" so the live player renders right on this page',
      'Paste the YouTube Live URL or Video ID in Stream Setup above',
    ],
    specs: [
      { label: 'Latency', value: 'Ultra-Low' },
      { label: 'DVR', value: 'Enabled (Auto VOD)' },
      { label: 'Embed', value: 'Native iframe' },
    ],
  },
  soop: {
    name: 'SOOP',
    tagline: 'Interactive live streaming community with real-time engagement',
    badge: 'LIVE PLATFORM',
    color: 'from-cyan-500 to-blue-600',
    launchUrl: 'https://www.sooplive.com/',
    launchLabel: 'Open SOOP Live',
    checklist: [
      'Enter your SOOP channel handle or full stream URL in Stream Setup',
      'Push your RTMP feed from PRISM Live Studio or OBS Studio to SOOP',
      'Switch the stage source above to SOOP to embed or launch directly',
    ],
    specs: [
      { label: 'Ingest', value: 'RTMP via OBS/PRISM' },
      { label: 'Player', value: 'Embed + Direct Link' },
      { label: 'Chat', value: 'Real-Time Lounge' },
    ],
  },
};

const LiveStreamPage: React.FC = () => {
  const navContext = useContext(NavigationContext);

  const [config, setConfig] = useState<StreamConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [activeTool, setActiveTool] = useState<ToolTab>('prism');
  const [isTheater, setIsTheater] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      author: 'Anthony Pate II',
      role: 'host',
      text: 'Welcome to the JINCX Live Stream Hub! Streaming live with PRISM, OBS, YouTube Studio & SOOP.',
      time: 'Pinned',
    },
    {
      id: 'welcome-2',
      author: 'JINCX Bot',
      role: 'mod',
      text: 'Use "Configure Stream" to plug in your active YouTube Live URL, SOOP channel, or custom embed.',
      time: 'System',
    },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  const ytEmbed = parseYouTubeEmbedUrl(config.youtubeUrl);
  const soopParsed = parseSoopUrl(config.soopChannel);
  const customEmbed = config.customEmbedUrl.trim() || null;

  const activeEmbedUrl =
    config.activeSource === 'youtube'
      ? ytEmbed
      : config.activeSource === 'soop'
        ? soopParsed?.embedUrl || null
        : customEmbed;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        author: 'Viewer',
        role: 'viewer',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatInput('');
  };

  const handleCopyStreamPageUrl = () => {
    const url = `${window.location.origin}/#/stream`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const currentTool = BROADCAST_TOOLS[activeTool];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Broadcast Header Bar */}
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest border ${
                    config.isLive
                      ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/40'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      config.isLive ? 'bg-red-500 animate-ping' : 'bg-slate-400'
                    }`}
                  />
                  {config.isLive ? 'ON AIR • LIVE' : 'STANDBY • READY'}
                </span>
                <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  JINCX LIVE STUDIO
                </span>
                <span className="text-xs text-slate-400 hidden sm:inline">•</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  PRISM · OBS · YouTube Studio · SOOP
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-slate-900 dark:text-white truncate">
                {config.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {config.category} — {config.scheduleNote}
              </p>
            </div>

            {/* Header Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, isLive: !prev.isLive }))}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all border ${
                  config.isLive
                    ? 'bg-red-600 hover:bg-red-700 text-white border-red-500 shadow-lg shadow-red-600/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 shadow-lg shadow-emerald-600/20'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{config.isLive ? 'End Live Badge' : 'Go Live Badge'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSetup((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 transition-all"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{showSetup ? 'Hide Setup' : 'Configure Stream'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyStreamPageUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all"
                title="Copy Stream Page URL"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
              </button>

              {navContext?.openStandaloneApp && (
                <button
                  type="button"
                  onClick={() => navContext.openStandaloneApp?.('stream')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 transition-all"
                  title="Launch as Standalone App"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">App Mode</span>
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Stream Source Configuration Panel */}
          {showSetup && (
            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Stream Title
                  </label>
                  <input
                    type="text"
                    value={config.title}
                    onChange={(e) => setConfig((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="What are you streaming today?"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    YouTube Live URL, Video ID, or Channel ID (UC...)
                  </label>
                  <input
                    type="text"
                    value={config.youtubeUrl}
                    onChange={(e) => setConfig((p) => ({ ...p, youtubeUrl: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="https://www.youtube.com/watch?v=... or UC..."
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    SOOP Channel Handle or Stream URL
                  </label>
                  <input
                    type="text"
                    value={config.soopChannel}
                    onChange={(e) => setConfig((p) => ({ ...p, soopChannel: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="your-soop-id or https://www.sooplive.com/..."
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Custom Embed URL (OBS / PRISM / Restream / Player)
                  </label>
                  <input
                    type="text"
                    value={config.customEmbedUrl}
                    onChange={(e) => setConfig((p) => ({ ...p, customEmbedUrl: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Stage + Live Chat Grid */}
        <div className={`grid grid-cols-1 ${isTheater ? '' : 'lg:grid-cols-12'} gap-6`}>
          {/* Video Player Column */}
          <div className={`${isTheater ? 'col-span-1' : 'lg:col-span-8'} space-y-4`}>
            {/* Source Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'youtube', label: 'YouTube Live', icon: PlayCircle },
                    { id: 'soop', label: 'SOOP Live', icon: Tv },
                    { id: 'custom', label: 'OBS / PRISM Custom', icon: Video },
                  ] as const
                ).map((src) => {
                  const Icon = src.icon;
                  const active = config.activeSource === src.id;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, activeSource: src.id }))}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{src.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsTheater((t) => !t)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                {isTheater ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isTheater ? 'Default View' : 'Theater Mode'}</span>
              </button>
            </div>

            {/* 16:9 Live Video Stage */}
            <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">
              {activeEmbedUrl ? (
                <iframe
                  src={activeEmbedUrl}
                  title="JINCX Live Stream Player"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mb-4">
                    <Play className="w-8 h-8 text-indigo-400" />
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black text-white mb-2">
                    {config.activeSource === 'youtube'
                      ? 'Connect Your YouTube Live Stream'
                      : config.activeSource === 'soop'
                        ? 'Connect Your SOOP Channel'
                        : 'Connect Your OBS / PRISM Custom Player'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-5 leading-relaxed">
                    Click <strong className="text-white">Configure Stream</strong> above to paste your YouTube Live URL, SOOP channel handle, or custom embed URL. Your broadcast will play right here.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowSetup(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Configure Stream Source</span>
                    </button>
                    {config.activeSource === 'soop' && soopParsed?.externalUrl && (
                      <a
                        href={soopParsed.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open on SOOP</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Stream Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Active Pipeline', value: config.activeSource.toUpperCase(), icon: Wifi },
                { label: 'Broadcast Tools', value: 'PRISM / OBS', icon: Monitor },
                { label: 'Destinations', value: 'YouTube + SOOP', icon: Tv },
                { label: 'Status', value: config.isLive ? 'Live Now' : 'Standby', icon: Clock },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 flex items-center gap-3"
                  >
                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase text-slate-400 truncate">
                        {stat.label}
                      </span>
                      <span className="block text-xs font-black text-slate-900 dark:text-white truncate">
                        {stat.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Stream Chat Column */}
          <div className={`${isTheater ? 'col-span-1' : 'lg:col-span-4'} flex flex-col bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl min-h-[420px] max-h-[600px]`}>
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-mono font-black uppercase tracking-wider">
                  Live Stream Chat
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                Connected
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'host'
                      ? 'bg-indigo-500/10 border border-indigo-500/25'
                      : msg.role === 'mod'
                        ? 'bg-cyan-500/10 border border-cyan-500/25'
                        : 'bg-slate-100 dark:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {msg.author}
                      {msg.role === 'host' && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                          HOST
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{msg.time}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{msg.text}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Send a message to the stream..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all shrink-0"
                aria-label="Send chat message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Multi-Tool Broadcast Deck: PRISM, OBS, YouTube Studio, SOOP */}
        <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Broadcast Workflow Hub
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Streaming Toolchain &amp; Quick Launch
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'prism', label: 'PRISM Live', icon: Smartphone },
                  { id: 'obs', label: 'OBS Studio', icon: Monitor },
                  { id: 'youtube_studio', label: 'YouTube Studio', icon: PlayCircle },
                  { id: 'soop', label: 'SOOP', icon: Tv },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                      active
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider text-white bg-gradient-to-r ${currentTool.color}`}
                >
                  {currentTool.badge}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {currentTool.name}
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {currentTool.tagline}
              </p>

              <ul className="space-y-2">
                {currentTool.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <a
                  href={currentTool.launchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-white bg-gradient-to-r ${currentTool.color} shadow-lg hover:scale-[1.02] transition-all`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{currentTool.launchLabel}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              {currentTool.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                >
                  <span className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                    {spec.label}
                  </span>
                  <span className="text-xs font-mono font-black text-slate-900 dark:text-white">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStreamPage;
