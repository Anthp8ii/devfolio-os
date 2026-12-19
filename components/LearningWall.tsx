import React, { useState, useEffect, useContext } from 'react';
import { LearningVideo } from '../types';
import { INITIAL_LEARNING_VIDEOS, VIDEO_CATEGORIES } from '../lib/learningVideosData';
import { NetflixVideoCard } from './ui/NetflixVideoCard';
import { NetflixVideoModal } from './ui/NetflixVideoModal';
import { VideoUploadModal } from './VideoUploadModal';
import { 
  Play, 
  Sparkles, 
  Video, 
  Upload, 
  ArrowRight, 
  ShieldCheck, 
  Flame,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';
import { NavigationContext, AuthContext } from '../App';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';

interface LearningWallProps {
  onNavigateToLearning?: () => void;
}

export const LearningWall: React.FC<LearningWallProps> = ({ onNavigateToLearning }) => {
  const navContext = useContext(NavigationContext);
  const authContext = useContext(AuthContext);

  const [videos, setVideos] = useState<LearningVideo[]>(INITIAL_LEARNING_VIDEOS);
  const [selectedCategory, setSelectedCategory] = useState('All Masterclasses');
  const [activeVideoForModal, setActiveVideoForModal] = useState<LearningVideo | null>(null);
  const [isCinemaOpen, setIsCinemaOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [videoToEdit, setVideoToEdit] = useState<LearningVideo | null>(null);

  const currentUser = auth?.currentUser ?? null;
  const isAuthorAdmin = currentUser?.email === 'anthonypatejr@gmail.com';

  // Firestore Real-Time Synchronization for videos
  useEffect(() => {
    if (!db) return;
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

            // Merge with default videos ensuring no duplicates by title or id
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
          console.warn('Firestore learning_videos listener fallback to initial:', err);
          setVideos(INITIAL_LEARNING_VIDEOS);
        }
      );
      return () => unsub();
    } catch (e) {
      console.warn('Learning videos listener error:', e);
    }
  }, []);

  // Filtered videos
  const filteredVideos = videos.filter(v => {
    if (selectedCategory === 'All Masterclasses') return true;
    return v.category === selectedCategory;
  });

  const featuredVideo = videos.find(v => v.isFeatured) || videos[0];

  const handlePlayVideo = (video: LearningVideo) => {
    setActiveVideoForModal(video);
    setIsCinemaOpen(true);
  };

  const handleOpenDetails = (video: LearningVideo) => {
    setActiveVideoForModal(video);
    setIsCinemaOpen(true);
  };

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

  const handleNavigateFullLearning = () => {
    if (onNavigateToLearning) {
      onNavigateToLearning();
    } else if (navContext) {
      navContext.setActivePage('learning');
      window.location.hash = '#/learning';
    }
  };

  return (
    <section id="learning-wall" className="relative py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Netflix-Style Section Header */}
      <div className="relative z-10 mb-8 sm:mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            {/* Netflix Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 border border-red-500/30 text-red-500 font-mono text-[10px] font-black uppercase tracking-widest mb-3">
              <Flame className="w-3.5 h-3.5 fill-current animate-pulse" />
              <span>JINCX STREAM • LEARNING WALL</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase font-mono">
              Engineering <span className="text-red-600 dark:text-red-500">Learning Wall</span> &amp; Masterclasses
            </h2>

            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm max-w-2xl mt-1.5 leading-relaxed">
              Curated architectural deep dives, distributed systems walk-throughs, and zero-trust engineering videos uploaded directly by <strong>Anthony Pate II</strong>
            </p>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Upload Button: Only visible to Anthony */}
            {isAuthorAdmin && (
              <button
                onClick={() => {
                  setVideoToEdit(null);
                  setIsUploadModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-red-600/25 hover:scale-105 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Masterclass</span>
              </button>
            )}

            {/* Explore Full Center Button */}
            <button
              onClick={handleNavigateFullLearning}
              className="group px-4 py-2 rounded-xl bg-slate-900 dark:bg-white hover:bg-indigo-600 dark:hover:bg-indigo-500 text-white dark:text-slate-900 hover:text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md transition-all hover:scale-105"
            >
              <span>Full Video Center</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Netflix Category Carousel Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar py-3 mt-2">
          {VIDEO_CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all border ${
                selectedCategory === category
                  ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/25 scale-105'
                  : 'bg-white dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-red-500/40 hover:text-red-500'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Billboard Spotlight Video (Netflix Hero Card) */}
      {featuredVideo && selectedCategory === 'All Masterclasses' && (
        <div className="relative mb-12 rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl group">
          <div className="relative aspect-[21/9] min-h-[280px] sm:min-h-[380px] w-full">
            <img
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Cinematic Gradient Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />

            {/* Billboard Content */}
            <div className="absolute bottom-6 sm:bottom-10 left-6 sm:left-10 max-w-2xl z-10 space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-red-600 text-white font-mono font-black text-[10px] uppercase tracking-widest shadow-lg">
                  FEATURED SPOTLIGHT
                </span>
                <span className="text-emerald-400 font-mono font-black text-xs">
                  {featuredVideo.matchScore || 99}% MATCH
                </span>
                <span className="px-2 py-0.5 rounded border border-white/20 text-[10px] font-mono text-slate-300">
                  4K ULTRA HD
                </span>
              </div>

              <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                {featuredVideo.title}
              </h3>

              <p className="text-slate-300 text-xs sm:text-sm line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-xl">
                {featuredVideo.description}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => handlePlayVideo(featuredVideo)}
                  className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl hover:scale-105 transition-transform"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Masterclass</span>
                </button>

                <button
                  onClick={() => handleOpenDetails(featuredVideo)}
                  className="px-5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/20 font-mono font-bold text-xs uppercase tracking-wider hover:scale-105 transition-transform"
                >
                  More Info
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Netflix Cards Grid with Pop-out Hover Effects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {filteredVideos.map((video) => (
          <NetflixVideoCard
            key={video.id}
            video={video}
            onPlay={handlePlayVideo}
            onOpenDetails={handleOpenDetails}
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
            No Masterclasses in this category
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
            Select another category or switch to "All Masterclasses" to view all available video lessons.
          </p>
          <button
            onClick={() => setSelectedCategory('All Masterclasses')}
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-mono font-bold uppercase tracking-wider"
          >
            View All Masterclasses
          </button>
        </div>
      )}

      {/* Cinema Player Modal */}
      <NetflixVideoModal
        video={activeVideoForModal}
        isOpen={isCinemaOpen}
        onClose={() => setIsCinemaOpen(false)}
        onSelectVideo={(v) => setActiveVideoForModal(v)}
        allVideos={videos}
      />

      {/* Secure Video Upload / Edit Modal */}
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
