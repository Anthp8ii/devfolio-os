import React from 'react';
import { Play, Sparkles, Flame, Eye, MoreVertical } from 'lucide-react';
import { LearningVideo } from '../../types';

interface YouTubeShortsShelfProps {
  onPlayVideo: (video: LearningVideo) => void;
}

interface ShortItem {
  id: string;
  title: string;
  views: string;
  thumbnailUrl: string;
  videoUrl: string;
  category: string;
  duration: string;
}

const SAMPLE_SHORTS: ShortItem[] = [
  {
    id: 'short-1',
    title: 'Kubernetes Ingress vs LoadBalancer in 45 Seconds ⚡',
    views: '142K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg',
    category: 'Cloud Architecture',
    duration: '0:45'
  },
  {
    id: 'short-2',
    title: 'Stop hardcoding Firestore rules! Use ABAC Instead 🛡️',
    views: '89K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ',
    category: 'Cybersecurity',
    duration: '0:58'
  },
  {
    id: 'short-3',
    title: 'Multi-Agent Gemini Swarm with Strict Schemas 🤖',
    views: '210K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/AkFi90lZ4L0',
    category: 'AI Agents',
    duration: '0:52'
  },
  {
    id: 'short-4',
    title: 'Windows Sysinternals: Catch Memory Leaks Fast 🚀',
    views: '67K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg',
    category: 'IT Operations',
    duration: '0:48'
  },
  {
    id: 'short-5',
    title: 'Terraform State Locking with Cloud Storage & DynamoDB ☁️',
    views: '95K views',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
    videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ',
    category: 'DevOps',
    duration: '0:55'
  }
];

export const YouTubeShortsShelf: React.FC<YouTubeShortsShelfProps> = ({ onPlayVideo }) => {
  return (
    <div className="py-6 border-y border-slate-200/80 dark:border-slate-800/80 my-8">
      {/* YouTube Shorts Shelf Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          {/* YouTube Shorts Red Badge Icon */}
          <div className="w-6 h-6 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-xs">
            <Play className="w-3.5 h-3.5 fill-white" />
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Shorts</span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              60s Architecture Tips
            </span>
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Swipe & Watch
        </span>
      </div>

      {/* Horizontal Scrolling Shorts Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 overflow-x-auto pb-2 no-scrollbar">
        {SAMPLE_SHORTS.map(short => (
          <div
            key={short.id}
            onClick={() => {
              onPlayVideo({
                id: short.id,
                title: short.title,
                description: `Quick 60-second architectural masterclass snippet: ${short.title}`,
                category: short.category,
                videoUrl: short.videoUrl,
                thumbnailUrl: short.thumbnailUrl,
                duration: short.duration,
                authorName: 'Anthony Pate II',
                authorEmail: 'anthonypatejr@gmail.com',
                level: 'Advanced',
                tags: ['Shorts', 'Cloud', 'Architecture'],
                createdAt: '2026-03-20T10:00:00Z',
                viewsCount: 14000
              });
            }}
            className="group relative flex flex-col aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer shadow-xs hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Background Image */}
            <img 
              src={short.thumbnailUrl} 
              alt={short.title} 
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center -z-10 pointer-events-none">
              <Play className="w-10 h-10 text-red-500" />
            </div>

            {/* Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent pointer-events-none" />

            {/* Top Red Shorts Badge */}
            <div className="relative z-10 p-2 flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs text-[9px] font-mono font-bold text-red-400 border border-red-500/30">
                SHORTS
              </span>
            </div>

            {/* Bottom Title & View Count */}
            <div className="relative z-10 mt-auto p-3 space-y-1">
              <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 group-hover:text-red-400 transition-colors">
                {short.title}
              </h4>
              <p className="text-[10px] font-mono text-slate-300">
                {short.views}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default YouTubeShortsShelf;
