import React, { useState, useEffect, useContext } from 'react';
import {
  Gamepad2,
  Cpu,
  Radio,
  Tv,
  PlayCircle,
  ExternalLink,
  Layers,
  Bell,
  Sparkles,
  Share2,
  Check,
  Terminal,
  Zap,
  Globe,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { NavigationContext } from '../App';

type PillarTab = 'gaming' | 'tech' | 'streaming';

const PILLARS: Record<
  PillarTab,
  {
    title: string;
    subtitle: string;
    badge: string;
    highlights: { title: string; desc: string; tag: string }[];
  }
> = {
  gaming: {
    title: 'Gaming & Interactive Sessions',
    subtitle: 'High-FPS live gameplay, community lobbies, and next-gen tech breakdowns.',
    badge: 'GAMING',
    highlights: [
      {
        title: 'Live Gameplay & Community Runs',
        desc: 'Streaming competitive & story-driven sessions live across YouTube and SOOP with real-time viewer chat.',
        tag: 'LIVE PLAY',
      },
      {
        title: 'Pro Broadcast Rig',
        desc: '1080p60 low-latency pipeline powered by OBS Studio & PRISM Live Studio with custom TONY I/O HUD overlays.',
        tag: '1080P60',
      },
      {
        title: 'Viewer Squad & Q&A',
        desc: 'Drop into the live chat during streams to request games, talk hardware, or jump into community lobbies.',
        tag: 'COMMUNITY',
      },
    ],
  },
  tech: {
    title: 'The Future of Tech & Engineering',
    subtitle: 'Full-stack web architecture, AI workspaces, cloud infrastructure & cybersecurity.',
    badge: 'TECH',
    highlights: [
      {
        title: 'AI Systems & Autonomous Tools',
        desc: 'Building practical AI copilots, live web apps, and developer platforms from concept to production.',
        tag: 'AI LABS',
      },
      {
        title: 'Cloud & Cybersecurity',
        desc: 'Zero-trust deployments, Linux systems, and resilient cloud backends built for speed and security.',
        tag: 'CLOUD OPS',
      },
      {
        title: 'Custom Builds Starting at $300',
        desc: 'Need a custom website, business app, or brand hub? Built around your budget with transparent milestones.',
        tag: 'CLIENT WORK',
      },
    ],
  },
  streaming: {
    title: 'Multi-Platform Live Streaming',
    subtitle: 'Simulcasting live with PRISM Live Studio, OBS Studio, YouTube Studio & SOOP.',
    badge: 'STREAMING',
    highlights: [
      {
        title: 'PRISM Live & OBS Studio',
        desc: 'Dual-encoder workflow for desktop coding, gaming, and mobile IRL streams with synced browser overlays.',
        tag: 'MULTISTREAM',
      },
      {
        title: 'YouTube Studio & SOOP',
        desc: 'Watch directly on TONY I/O or switch between YouTube Live, SOOP, and Split-View in real time.',
        tag: 'LIVE HUB',
      },
      {
        title: 'Instant Go-Live Alerts',
        desc: 'Subscribe below to receive an instant email alert the moment TONY I/O goes live.',
        tag: 'RESEND ALERTS',
      },
    ],
  },
};

const TonyIoPage: React.FC = () => {
  const navContext = useContext(NavigationContext);
  const [activePillar, setActivePillar] = useState<PillarTab>('streaming');
  const [isLive, setIsLive] = useState(false);
  const [streamTitle, setStreamTitle] = useState('TONY I/O — Live Gaming, Tech & Streaming');
  const [viewerCount, setViewerCount] = useState(1);
  const [copied, setCopied] = useState(false);
  const [subEmail, setSubEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');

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

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/#/tony-io`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
      if (data.success) {
        setSubEmail('');
        setSubMsg('You are on the TONY I/O live alert list!');
      } else {
        setSubMsg(data.error || 'Could not subscribe.');
      }
    } catch {
      setSubMsg('Connection error.');
    }
  };

  const pillar = PILLARS[activePillar];

  return (
    <div className="min-h-screen bg-[#020916] text-slate-100 relative overflow-hidden">
      {/* Subtle Neon Cyan Circuit Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* TONY I/O Branded Hero Banner Card */}
        <div className="rounded-3xl overflow-hidden border border-cyan-500/30 bg-[#051226] shadow-[0_0_50px_-15px_rgba(6,182,212,0.35)]">
          {/* Widescreen Banner Image */}
          <div className="relative w-full aspect-[16/7] sm:aspect-[16/6] bg-[#020916] overflow-hidden">
            <img
              src="/tony_io_banner.jpg"
              alt="TONY I/O — The Future of Tech: Gaming, Tech, Streaming"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#051226] via-[#051226]/20 to-transparent" />

            {/* Top Floating Status & App Mode Bar */}
            <div className="absolute top-3 left-3 right-3 sm:top-5 sm:left-5 sm:right-5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-400/40">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isLive ? 'bg-red-500 animate-ping' : 'bg-cyan-400 animate-pulse'
                  }`}
                />
                <span className="text-[10px] sm:text-xs font-mono font-black uppercase tracking-widest text-cyan-300">
                  {isLive ? `ON AIR • ${viewerCount} WATCHING` : 'TONY I/O • ONLINE'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-cyan-400/30 text-[11px] font-mono font-bold text-cyan-200 transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Share'}</span>
                </button>
                {navContext?.openStandaloneApp && (
                  <button
                    type="button"
                    onClick={() => navContext.openStandaloneApp?.('tony-io')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 backdrop-blur-md border border-cyan-400/50 text-[11px] font-mono font-black uppercase tracking-wider text-cyan-200 transition-all"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>App Mode</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Profile Identity Row overlapping banner bottom */}
          <div className="px-5 sm:px-8 pb-6 -mt-10 sm:-mt-12 relative flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-500 shadow-[0_0_30px_rgba(34,211,238,0.5)]">
                <img
                  src="/tony_io_icon.jpg"
                  alt="TONY I/O Profile Icon"
                  className="w-full h-full rounded-full object-cover border-2 border-[#051226]"
                />
                <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-[#051226]" />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-slate-300">
                    TONY I/O
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    THE FUTURE OF TECH
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-mono tracking-[0.2em] uppercase text-cyan-400/90">
                  GAMING • TECH • STREAMING
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  Personal creator hub for Anthony Pate II — live gaming, future-of-tech builds, AI experiments, and multi-platform streaming.
                </p>
              </div>
            </div>

            {/* Primary TONY I/O CTA Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navContext?.setActivePage('stream')}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono font-black uppercase tracking-wider transition-all shadow-lg ${
                  isLive
                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/30'
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>{isLive ? 'Watch Live Now' : 'Open Live Stream Hub'}</span>
              </button>

              <button
                type="button"
                onClick={() => navContext?.setActivePage('devfolio')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-white/5 hover:bg-white/10 text-cyan-200 border border-cyan-500/30 transition-all"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Portfolio</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Status Banner if ON AIR */}
        {isLive && (
          <div className="rounded-2xl p-4 bg-gradient-to-r from-red-600/20 via-rose-600/15 to-cyan-600/20 border border-red-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-mono font-black uppercase tracking-widest animate-pulse">
                LIVE NOW
              </span>
              <span className="text-sm font-bold text-white">{streamTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => navContext?.setActivePage('stream')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold uppercase shrink-0"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Join Stream →</span>
            </button>
          </div>
        )}

        {/* 3 Brand Pillars Interactive Section: GAMING • TECH • STREAMING */}
        <div className="rounded-3xl border border-cyan-500/25 bg-[#051226]/90 backdrop-blur-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-500/15 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                TONY I/O ECOSYSTEM
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                {pillar.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{pillar.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'gaming', label: 'Gaming', icon: Gamepad2 },
                  { id: 'tech', label: 'Tech', icon: Cpu },
                  { id: 'streaming', label: 'Streaming', icon: Radio },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activePillar === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivePillar(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-black uppercase tracking-wider transition-all ${
                      active
                        ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/25'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pillar.highlights.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-[#071a34]/80 border border-cyan-500/20 hover:border-cyan-400/50 transition-all space-y-2.5"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                  {item.tag}
                </span>
                <h3 className="text-base font-black text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* TONY I/O Channels + Live Alert Signup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Official TONY I/O Links */}
          <div className="lg:col-span-7 rounded-3xl border border-cyan-500/25 bg-[#051226]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-wider font-mono">
                TONY I/O Channels &amp; Uplinks
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  name: 'Live Stream Studio',
                  sub: 'Watch YouTube, SOOP & Chat',
                  icon: Radio,
                  onClick: () => navContext?.setActivePage('stream'),
                },
                {
                  name: 'YouTube Studio',
                  sub: 'Streams, Tech Videos & VODs',
                  icon: PlayCircle,
                  href: 'https://studio.youtube.com/',
                },
                {
                  name: 'SOOP Live',
                  sub: 'Interactive Live Streams',
                  icon: Tv,
                  href: 'https://www.sooplive.com/',
                },
                {
                  name: 'GitHub (@Anthp8ii)',
                  sub: 'Open-Source Code & Builds',
                  icon: Globe,
                  href: 'https://github.com/Anthp8ii',
                },
                {
                  name: 'Google Business Profile',
                  sub: 'Verified Reviews & Info',
                  icon: Sparkles,
                  href: 'https://share.google/HoHQPqqHwBiT8kVEE',
                },
                {
                  name: 'PRISM & OBS Toolchain',
                  sub: 'Streaming Setup & Overlays',
                  icon: Monitor,
                  onClick: () => navContext?.setActivePage('stream'),
                },
              ].map((link) => {
                const Icon = link.icon;
                const cls =
                  'flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#071a34]/80 hover:bg-cyan-500/15 border border-cyan-500/20 hover:border-cyan-400/50 transition-all text-left w-full group';
                if (link.href) {
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cls}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-300 shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black text-white truncate">{link.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{link.sub}</div>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-400 shrink-0 opacity-70 group-hover:opacity-100" />
                    </a>
                  );
                }
                return (
                  <button key={link.name} type="button" onClick={link.onClick} className={cls}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-300 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-white truncate">{link.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{link.sub}</div>
                      </div>
                    </div>
                    <Smartphone className="w-3.5 h-3.5 text-cyan-400 shrink-0 opacity-70 group-hover:opacity-100" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* TONY I/O Live Drop Alerts */}
          <div className="lg:col-span-5 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#071a34] via-[#051226] to-[#0a1d3a] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-black uppercase tracking-widest text-cyan-300">
                <Bell className="w-3.5 h-3.5" />
                <span>TONY I/O LIVE ALERTS</span>
              </div>
              <h3 className="text-xl font-black text-white">Never Miss a Live Stream</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Get an instant email notification (via Resend) whenever TONY I/O goes live with gaming, tech builds, or streaming sessions.
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="space-y-3">
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-950/80 border border-cyan-500/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 text-xs font-mono font-black uppercase tracking-widest shadow-lg shadow-cyan-500/25 transition-all"
              >
                Join TONY I/O Alert List
              </button>
              {subMsg && <p className="text-xs font-mono text-emerald-400">{subMsg}</p>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TonyIoPage;
