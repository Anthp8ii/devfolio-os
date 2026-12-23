import React, { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';

interface OverlayState {
  title: string;
  category: string;
  isLive: boolean;
  overlayTicker: string;
}

const StreamOverlayPage: React.FC = () => {
  const [state, setState] = useState<OverlayState>({
    title: 'Building Cloud Systems, AI Agents & Full-Stack Apps Live',
    category: 'Live Coding • Cloud & Cybersecurity',
    isLive: true,
    overlayTicker: 'devfolio-os.onrender.com • Custom Websites & AI Systems Starting at $300',
  });
  const [viewerCount, setViewerCount] = useState<number>(1);

  useEffect(() => {
    // Make page background fully transparent for OBS / PRISM Browser Source
    const prevBodyBg = document.body.style.background;
    const prevHtmlBg = document.documentElement.style.background;
    document.body.style.background = 'transparent';
    document.documentElement.style.background = 'transparent';

    fetch('/api/stream/state')
      .then((r) => r.json())
      .then((data) => {
        if (data?.state) setState(data.state);
        if (typeof data?.viewerCount === 'number') setViewerCount(data.viewerCount);
      })
      .catch(() => {});

    const es = new EventSource('/api/stream/events');
    es.addEventListener('state', (e: MessageEvent) => {
      try {
        setState(JSON.parse(e.data));
      } catch {
        // ignore parse errors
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

    return () => {
      es.close();
      document.body.style.background = prevBodyBg;
      document.documentElement.style.background = prevHtmlBg;
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none select-none overflow-hidden bg-transparent flex flex-col justify-between p-6">
      {/* Top-Left Live Pill & Viewer Count */}
      <div className="flex items-start justify-between">
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-indigo-500/40 shadow-2xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-mono font-black uppercase tracking-widest">
            <Radio className="w-3 h-3 animate-pulse" />
            {state.isLive ? 'LIVE' : 'STANDBY'}
          </span>
          <div className="text-left">
            <div className="text-xs font-black text-white tracking-tight leading-tight">
              ANTHONY PATE II <span className="text-cyan-400 font-mono">// JINCX IO</span>
            </div>
            <div className="text-[10px] font-mono text-slate-300 leading-tight">
              {state.category}
            </div>
          </div>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-500/30 text-[11px] font-mono font-bold text-cyan-300 shadow-xl">
          {viewerCount} watching · devfolio-os.onrender.com
        </div>
      </div>

      {/* Bottom Lower-Third Broadcast Bar */}
      <div className="w-full max-w-4xl">
        <div className="rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-indigo-500/40 shadow-2xl overflow-hidden">
          <div className="px-5 py-3 flex items-center justify-between gap-4 border-b border-white/10">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-indigo-400">
                NOW STREAMING
              </div>
              <div className="text-base sm:text-lg font-black text-white truncate">
                {state.title}
              </div>
            </div>
            <div className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-[11px] font-mono font-black uppercase tracking-wider">
              Projects From $300
            </div>
          </div>
          <div className="px-5 py-1.5 bg-indigo-950/70 text-[11px] font-mono text-cyan-300 truncate">
            {state.overlayTicker}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamOverlayPage;
