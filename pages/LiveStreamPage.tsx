import React, { useState, useEffect, useContext, useRef } from 'react';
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
  Bell,
  Lock,
  LogOut,
  Calendar,
  Plus,
  Trash2,
  Columns,
  Briefcase,
  Users,
} from 'lucide-react';
import { NavigationContext } from '../App';

type StreamSource = 'youtube' | 'soop' | 'custom' | 'split';
type ToolTab = 'prism' | 'obs' | 'youtube_studio' | 'soop';
type ChatTab = 'jincx' | 'youtube';

interface StreamConfig {
  title: string;
  category: string;
  isLive: boolean;
  activeSource: 'youtube' | 'soop' | 'custom';
  youtubeUrl: string;
  soopChannel: string;
  customEmbedUrl: string;
  scheduleNote: string;
  overlayTicker: string;
  nextStreamIso: string;
}

interface ChatMessage {
  id: string;
  author: string;
  role: 'host' | 'viewer' | 'mod';
  text: string;
  time: string;
}

interface StreamVod {
  id: string;
  title: string;
  category: string;
  url: string;
  platform: 'youtube' | 'soop' | 'custom';
  date: string;
}

interface HostProfile {
  email: string;
  name: string;
  picture?: string;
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
  overlayTicker: 'devfolio-os.onrender.com • Custom Websites & AI Systems Starting at $300 • PRISM / OBS / YouTube / SOOP',
  nextStreamIso: '',
};

const HOST_TOKEN_KEY = 'devfolio_stream_host_token';
const HOST_PROFILE_KEY = 'devfolio_stream_host_profile';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (match?.[1]) return match[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

function parseYouTubeEmbedUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed.includes('youtube.com/embed/')) return trimmed;
  const videoId = extractYouTubeVideoId(trimmed);
  if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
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
  const cleanId = trimmed.replace(/^@/, '');
  return {
    embedUrl: `https://play.sooplive.com/${cleanId}/embed`,
    externalUrl: `https://www.sooplive.com/${cleanId}`,
  };
}

function downloadIcsCalendar(title: string, isoDate: string, streamUrl: string) {
  const start = isoDate ? new Date(isoDate) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JINCX IO//Live Stream Studio//EN',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:LIVE: ${title}`,
    `DESCRIPTION:Watch Anthony Pate II live at ${streamUrl}`,
    `URL:${streamUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'jincx-live-stream.ics';
  a.click();
  URL.revokeObjectURL(url);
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
      'Add the Overlay URL (/#/stream-overlay) as a Web Widget in PRISM',
      'Enable Adaptive Bitrate for mobile IRL or dual-PC coding sessions',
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
      'Add Browser Source → /#/stream-overlay (1920×1080, transparent background)',
      'Set Video Encoder to NVENC H.264 (or x264 fast) at 6000 kbps CBR, Keyframe 2s',
      'Use Multiple RTMP Outputs plugin to simulcast YouTube + SOOP',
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
      'Enable "Allow embedding" in YouTube Studio so video & live chat embed here',
      'Paste the YouTube Live URL or Video ID in Host Setup to sync all viewers',
      'After the stream ends, save the URL to Past Broadcasts (VODs) below',
    ],
    specs: [
      { label: 'Latency', value: 'Ultra-Low' },
      { label: 'DVR', value: 'Enabled (Auto VOD)' },
      { label: 'Chat', value: 'Native Embed Tab' },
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
      'Enter your SOOP channel handle or full stream URL in Host Setup',
      'Push your RTMP feed from PRISM Live Studio or OBS Studio to SOOP',
      'Use Split-View above to monitor YouTube + SOOP side-by-side',
    ],
    specs: [
      { label: 'Ingest', value: 'RTMP via OBS/PRISM' },
      { label: 'Player', value: 'Embed + Split-View' },
      { label: 'Chat', value: 'Real-Time Lounge' },
    ],
  },
};

const LiveStreamPage: React.FC = () => {
  const navContext = useContext(NavigationContext);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const [config, setConfig] = useState<StreamConfig>(DEFAULT_CONFIG);
  const [viewMode, setViewMode] = useState<StreamSource>('youtube');
  const [activeTool, setActiveTool] = useState<ToolTab>('prism');
  const [chatTab, setChatTab] = useState<ChatTab>('jincx');
  const [isTheater, setIsTheater] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedOverlay, setCopiedOverlay] = useState(false);

  // Host Auth State (strictly anthonypatejr@gmail.com via Google Sign-In)
  const [hostToken, setHostToken] = useState<string>(() => sessionStorage.getItem(HOST_TOKEN_KEY) || '');
  const [hostProfile, setHostProfile] = useState<HostProfile | null>(() => {
    try {
      const raw = sessionStorage.getItem(HOST_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState<string>('');
  const [showHostLogin, setShowHostLogin] = useState(false);

  // Real-time SSE state
  const [viewerCount, setViewerCount] = useState<number>(1);
  const [subscriberCount, setSubscriberCount] = useState<number>(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [vods, setVods] = useState<StreamVod[]>([]);

  // Chat & Subscribe inputs
  const [chatAuthor, setChatAuthor] = useState<string>('');
  const [chatInput, setChatInput] = useState<string>('');
  const [subEmail, setSubEmail] = useState<string>('');
  const [subMessage, setSubMessage] = useState<string>('');
  const [notifyStatus, setNotifyStatus] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<string>('');

  // New VOD form (Host only)
  const [vodTitle, setVodTitle] = useState('');
  const [vodUrl, setVodUrl] = useState('');
  const [vodCategory, setVodCategory] = useState('Live Coding');

  const isHost = Boolean(hostToken && hostProfile?.email?.toLowerCase() === 'anthonypatejr@gmail.com');

  // Initial fetch + real-time SSE subscription
  useEffect(() => {
    fetch('/api/stream/state')
      .then((r) => r.json())
      .then((data) => {
        if (data?.state) {
          setConfig((prev) => ({ ...prev, ...data.state }));
          setViewMode(data.state.activeSource || 'youtube');
        }
        if (Array.isArray(data?.messages)) setMessages(data.messages);
        if (Array.isArray(data?.vods)) setVods(data.vods);
        if (typeof data?.subscriberCount === 'number') setSubscriberCount(data.subscriberCount);
        if (typeof data?.viewerCount === 'number') setViewerCount(data.viewerCount);
      })
      .catch(() => {});

    const es = new EventSource('/api/stream/events');
    es.addEventListener('state', (e: MessageEvent) => {
      try {
        const next = JSON.parse(e.data);
        setConfig((prev) => ({ ...prev, ...next }));
      } catch {
        // ignore
      }
    });
    es.addEventListener('chat', (e: MessageEvent) => {
      try {
        const msg = JSON.parse(e.data);
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      } catch {
        // ignore
      }
    });
    es.addEventListener('vods', (e: MessageEvent) => {
      try {
        setVods(JSON.parse(e.data));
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

  // Load Google Identity Services button when Host Login panel is open
  useEffect(() => {
    if (!showHostLogin || isHost || !GOOGLE_CLIENT_ID) return;

    const handleCredentialResponse = async (response: { credential?: string }) => {
      setAuthError('');
      if (!response?.credential) return;
      try {
        const res = await fetch('/api/stream/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setAuthError(data.error || 'Only anthonypatejr@gmail.com is authorized.');
          return;
        }
        setHostToken(data.token);
        setHostProfile(data.host);
        sessionStorage.setItem(HOST_TOKEN_KEY, data.token);
        sessionStorage.setItem(HOST_PROFILE_KEY, JSON.stringify(data.host));
        setShowHostLogin(false);
        setShowSetup(true);
      } catch {
        setAuthError('Network error verifying Google sign-in.');
      }
    };

    const renderBtn = () => {
      const g = (window as any).google;
      if (g?.accounts?.id && googleBtnRef.current) {
        g.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });
        googleBtnRef.current.innerHTML = '';
        g.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'pill',
          text: 'signin_with',
        });
      }
    };

    if ((window as any).google?.accounts?.id) {
      renderBtn();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderBtn;
    document.body.appendChild(script);
  }, [showHostLogin, isHost]);

  const handleHostLogout = () => {
    setHostToken('');
    setHostProfile(null);
    setShowSetup(false);
    sessionStorage.removeItem(HOST_TOKEN_KEY);
    sessionStorage.removeItem(HOST_PROFILE_KEY);
  };

  const pushHostState = async (patch: Partial<StreamConfig>) => {
    if (!isHost) return;
    const next = { ...config, ...patch };
    setConfig(next);
    setSaveStatus('Syncing...');
    try {
      const res = await fetch('/api/stream/state', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${hostToken}`,
        },
        body: JSON.stringify(patch),
      });
      if (res.status === 403) {
        handleHostLogout();
        setAuthError('Host session expired. Please sign in with anthonypatejr@gmail.com again.');
        return;
      }
      setSaveStatus('Synced live to all viewers & overlay ✓');
      setTimeout(() => setSaveStatus(''), 2500);
    } catch {
      setSaveStatus('Failed to sync');
    }
  };

  const handleSendLiveAlert = async () => {
    if (!isHost) return;
    setNotifyStatus('Sending Resend alert...');
    try {
      const res = await fetch('/api/stream/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${hostToken}`,
        },
        body: JSON.stringify({ streamUrl: `${window.location.origin}/#/stream` }),
      });
      const data = await res.json();
      setNotifyStatus(data.message || data.error || 'Done');
      setTimeout(() => setNotifyStatus(''), 5000);
    } catch {
      setNotifyStatus('Error sending alert');
    }
  };

  const handleAddVod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isHost || !vodTitle.trim() || !vodUrl.trim()) return;
    const platform = vodUrl.includes('sooplive') ? 'soop' : extractYouTubeVideoId(vodUrl) ? 'youtube' : 'custom';
    const res = await fetch('/api/stream/vods', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hostToken}`,
      },
      body: JSON.stringify({ title: vodTitle, url: vodUrl, category: vodCategory, platform }),
    });
    if (res.ok) {
      setVodTitle('');
      setVodUrl('');
    }
  };

  const handleDeleteVod = async (id: string) => {
    if (!isHost) return;
    await fetch(`/api/stream/vods/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${hostToken}` },
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput('');
    await fetch('/api/stream/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(isHost ? { Authorization: `Bearer ${hostToken}` } : {}),
      },
      body: JSON.stringify({ author: chatAuthor || 'Viewer', text }),
    }).catch(() => {});
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    const res = await fetch('/api/stream/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: subEmail }),
    });
    const data = await res.json();
    if (data.success) {
      setSubEmail('');
      setSubMessage(data.message);
      if (typeof data.subscriberCount === 'number') setSubscriberCount(data.subscriberCount);
    } else {
      setSubMessage(data.error || 'Could not subscribe');
    }
  };

  const handleCopyStreamPageUrl = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/#/stream`).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyOverlayUrl = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/#/stream-overlay`).catch(() => {});
    setCopiedOverlay(true);
    setTimeout(() => setCopiedOverlay(false), 2000);
  };

  const ytEmbed = parseYouTubeEmbedUrl(config.youtubeUrl);
  const ytVideoId = extractYouTubeVideoId(config.youtubeUrl);
  const ytChatEmbed = ytVideoId
    ? `https://www.youtube.com/live_chat?v=${ytVideoId}&embed_domain=${window.location.hostname}`
    : null;
  const soopParsed = parseSoopUrl(config.soopChannel);
  const customEmbed = config.customEmbedUrl.trim() || null;

  const activeEmbedUrl =
    viewMode === 'youtube'
      ? ytEmbed
      : viewMode === 'soop'
        ? soopParsed?.embedUrl || null
        : customEmbed;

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
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  <Users className="w-3.5 h-3.5" />
                  {viewerCount} online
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
              {isHost ? (
                <>
                  <button
                    type="button"
                    onClick={() => pushHostState({ isLive: !config.isLive })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all border ${
                      config.isLive
                        ? 'bg-red-600 hover:bg-red-700 text-white border-red-500 shadow-lg shadow-red-600/20'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 shadow-lg shadow-emerald-600/20'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>{config.isLive ? 'End Live' : 'Go Live'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSetup((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 transition-all"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{showSetup ? 'Hide Host Panel' : 'Host Panel'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendLiveAlert}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-all"
                    title="Send Resend email alert to subscribers"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Alert ({subscriberCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleHostLogout}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    title="Sign out of Host Studio"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowHostLogin((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Host Login</span>
                </button>
              )}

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

          {notifyStatus && (
            <div className="mt-3 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-700 dark:text-amber-300">
              {notifyStatus}
            </div>
          )}

          {/* Host Google Sign-In Gate (strictly anthonypatejr@gmail.com) */}
          {showHostLogin && !isHost && (
            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-indigo-500" />
                  Host Studio Access (anthonypatejr@gmail.com only)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Sign in with your Google account to control Go Live status, stream URLs, OBS overlay ticker, VODs, and Resend alerts.
                </p>
                {!GOOGLE_CLIENT_ID && (
                  <p className="text-xs font-mono text-amber-600 dark:text-amber-400 mt-2">
                    Setup needed: add <strong>VITE_GOOGLE_CLIENT_ID</strong> in Render Environment Variables and redeploy.
                  </p>
                )}
                {authError && (
                  <p className="text-xs font-mono text-red-500 mt-2">{authError}</p>
                )}
              </div>
              <div ref={googleBtnRef} className="shrink-0" />
            </div>
          )}

          {/* Host-Only Stream Configuration Panel */}
          {isHost && showSetup && (
            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  Signed in as {hostProfile?.email} (Host Verified)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyOverlayUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30 text-xs font-mono font-bold"
                  >
                    {copiedOverlay ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedOverlay ? 'Copied Overlay URL!' : 'Copy OBS/PRISM Overlay URL'}</span>
                  </button>
                  {saveStatus && <span className="text-xs font-mono text-indigo-500">{saveStatus}</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                      OBS / PRISM Overlay Ticker Text
                    </label>
                    <input
                      type="text"
                      value={config.overlayTicker}
                      onChange={(e) => setConfig((p) => ({ ...p, overlayTicker: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                      Custom Embed URL (OBS / PRISM / Restream)
                    </label>
                    <input
                      type="text"
                      value={config.customEmbedUrl}
                      onChange={(e) => setConfig((p) => ({ ...p, customEmbedUrl: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                      Next Scheduled Stream (for Calendar &amp; Countdown)
                    </label>
                    <input
                      type="datetime-local"
                      value={config.nextStreamIso}
                      onChange={(e) => setConfig((p) => ({ ...p, nextStreamIso: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => pushHostState(config)}
                  className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/25 transition-all"
                >
                  Save &amp; Sync Live to All Viewers
                </button>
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
                    { id: 'split', label: 'Split-View (YT + SOOP)', icon: Columns },
                    { id: 'custom', label: 'OBS / PRISM', icon: Video },
                  ] as const
                ).map((src) => {
                  const Icon = src.icon;
                  const active = viewMode === src.id;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => {
                        setViewMode(src.id);
                        if (isHost && src.id !== 'split') {
                          pushHostState({ activeSource: src.id });
                        }
                      }}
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

            {/* 16:9 Live Video Stage (Single or Split-View) */}
            {viewMode === 'split' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  {ytEmbed ? (
                    <iframe src={ytEmbed} title="YouTube Live" className="w-full h-full border-0" allowFullScreen />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-slate-400 p-4 text-center">
                      YouTube Live not set yet
                    </div>
                  )}
                </div>
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  {soopParsed?.embedUrl ? (
                    <iframe src={soopParsed.embedUrl} title="SOOP Live" className="w-full h-full border-0" allowFullScreen />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-slate-400 p-4 text-center">
                      SOOP channel not set yet
                    </div>
                  )}
                </div>
              </div>
            ) : (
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
                      {config.isLive ? 'Stream Starting Shortly' : 'Stream Is Currently Offline'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-5 leading-relaxed">
                      Subscribe below to get an instant email alert the moment Anthony goes live on YouTube Studio or SOOP.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => downloadIcsCalendar(config.title, config.nextStreamIso, `${window.location.origin}/#/stream`)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Add Next Stream to Calendar</span>
                      </button>
                      {viewMode === 'soop' && soopParsed?.externalUrl && (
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
            )}

            {/* Stream-to-Client Conversion Bar + Notify Me When Live (Resend) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Notify Me When Live */}
              <form
                onSubmit={handleSubscribe}
                className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-mono font-black uppercase tracking-wider">
                    Notify Me When Live (Resend)
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-black uppercase shrink-0"
                  >
                    Notify Me
                  </button>
                </div>
                {subMessage && <p className="text-[11px] font-mono text-emerald-500">{subMessage}</p>}
              </form>

              {/* Stream-to-Client Conversion Bar */}
              <div className="bg-gradient-to-br from-indigo-600/15 via-purple-600/10 to-cyan-500/15 border border-indigo-500/30 rounded-2xl p-4 flex flex-col justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-mono font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                    Want Me to Build This for Your Business?
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Custom websites, AI workspaces &amp; cloud systems built around your budget — starting at <strong>$300</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => navContext?.setActivePage('pricing')}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-all"
                >
                  <span>Start a Project ($300+) →</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Stream Chat Column (JINCX Real-Time SSE + YouTube Live Chat Tab) */}
          <div className={`${isTheater ? 'col-span-1' : 'lg:col-span-4'} flex flex-col bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl min-h-[440px] max-h-[640px]`}>
            <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setChatTab('jincx')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                    chatTab === 'jincx'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  JINCX Chat
                </button>
                <button
                  type="button"
                  onClick={() => setChatTab('youtube')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                    chatTab === 'youtube'
                      ? 'bg-red-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  YouTube Chat
                </button>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                SSE Live
              </span>
            </div>

            {chatTab === 'youtube' ? (
              ytChatEmbed ? (
                <iframe src={ytChatEmbed} title="YouTube Live Chat" className="w-full flex-1 border-0" />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
                  <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
                  <p>YouTube Live Chat appears here automatically when a YouTube Live video is active.</p>
                </div>
              )
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        msg.role === 'host'
                          ? 'bg-indigo-500/10 border border-indigo-500/25'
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
                  className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2"
                >
                  {!isHost && (
                    <input
                      type="text"
                      value={chatAuthor}
                      onChange={(e) => setChatAuthor(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={isHost ? 'Chat as Host (Anthony Pate II)...' : 'Send a message to the stream...'}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all shrink-0"
                      aria-label="Send chat message"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Past Broadcasts (VODs) & Schedule */}
        <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Replay Archive
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Past Broadcasts (VODs)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => downloadIcsCalendar(config.title, config.nextStreamIso, `${window.location.origin}/#/stream`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-mono font-bold"
            >
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              <span>Download .ics Schedule</span>
            </button>
          </div>

          {isHost && (
            <form onSubmit={handleAddVod} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
              <input
                type="text"
                value={vodTitle}
                onChange={(e) => setVodTitle(e.target.value)}
                placeholder="VOD Title"
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
              />
              <input
                type="text"
                value={vodUrl}
                onChange={(e) => setVodUrl(e.target.value)}
                placeholder="YouTube or SOOP URL"
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
              />
              <input
                type="text"
                value={vodCategory}
                onChange={(e) => setVodCategory(e.target.value)}
                placeholder="Category"
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add VOD</span>
              </button>
            </form>
          )}

          {vods.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
              No archived broadcasts yet. {isHost ? 'Add a past YouTube or SOOP stream above.' : 'Check back after the next live stream!'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vods.map((vod) => (
                <div
                  key={vod.id}
                  className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-indigo-500">
                        {vod.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{vod.date}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{vod.title}</h3>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (vod.platform === 'soop') {
                          setConfig((p) => ({ ...p, soopChannel: vod.url }));
                          setViewMode('soop');
                        } else if (vod.platform === 'youtube') {
                          setConfig((p) => ({ ...p, youtubeUrl: vod.url }));
                          setViewMode('youtube');
                        } else {
                          setConfig((p) => ({ ...p, customEmbedUrl: vod.url }));
                          setViewMode('custom');
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Watch Replay</span>
                    </button>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => handleDeleteVod(vod.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                        title="Delete VOD"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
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
              <p className="text-sm text-slate-600 dark:text-slate-400">{currentTool.tagline}</p>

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
