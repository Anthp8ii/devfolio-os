import React, { useState, useEffect } from 'react';
import { LearningVideo } from '../types';
import { 
  X, 
  Upload, 
  Video, 
  Sparkles, 
  Link, 
  Clock, 
  Tag, 
  Layers, 
  ShieldCheck, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { VIDEO_CATEGORIES } from '../lib/learningVideosData';
import { db, auth } from '../lib/firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoToEdit?: LearningVideo | null;
  onSuccess?: (video: LearningVideo) => void;
}

export const VideoUploadModal: React.FC<VideoUploadModalProps> = ({
  isOpen,
  onClose,
  videoToEdit,
  onSuccess
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(VIDEO_CATEGORIES[1] || 'Cloud Architecture');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [duration, setDuration] = useState('35:00');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Architect'>('Architect');
  const [tagsInput, setTagsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUser = auth.currentUser;
  const isAuthorized = currentUser?.email === 'anthonypatejr@gmail.com';

  useEffect(() => {
    if (videoToEdit) {
      setTitle(videoToEdit.title || '');
      setDescription(videoToEdit.description || '');
      setCategory(videoToEdit.category || VIDEO_CATEGORIES[1]);
      setVideoUrl(videoToEdit.videoUrl || '');
      setThumbnailUrl(videoToEdit.thumbnailUrl || '');
      setDuration(videoToEdit.duration || '35:00');
      setLevel(videoToEdit.level || 'Architect');
      setTagsInput((videoToEdit.tags || []).join(', '));
    } else {
      setTitle('');
      setDescription('');
      setCategory(VIDEO_CATEGORIES[1]);
      setVideoUrl('');
      setThumbnailUrl('');
      setDuration('35:00');
      setLevel('Architect');
      setTagsInput('Cloud Architecture, Resiliency, Enterprise');
    }
    setError(null);
  }, [videoToEdit, isOpen]);

  if (!isOpen) return null;

  // Auto-detect YouTube thumbnail
  const handleVideoUrlChange = (url: string) => {
    setVideoUrl(url);
    if (!thumbnailUrl) {
      if (url.includes('youtube.com/watch?v=')) {
        const id = url.split('watch?v=')[1]?.split('&')[0];
        if (id) setThumbnailUrl(`https://img.youtube.com/vi/${id}/maxresdefault.jpg`);
      } else if (url.includes('youtu.be/')) {
        const id = url.split('youtu.be/')[1]?.split('?')[0];
        if (id) setThumbnailUrl(`https://img.youtube.com/vi/${id}/maxresdefault.jpg`);
      } else if (url.includes('youtube.com/embed/')) {
        const id = url.split('embed/')[1]?.split('?')[0];
        if (id) setThumbnailUrl(`https://img.youtube.com/vi/${id}/maxresdefault.jpg`);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      setError('Access restricted. Only Anthony Pate II (anthonypatejr@gmail.com) can upload videos.');
      return;
    }

    if (!title.trim() || !videoUrl.trim()) {
      setError('Please provide a video title and valid video URL.');
      return;
    }

    setIsSaving(true);
    setError(null);

    const docId = videoToEdit?.id || `vid-${Date.now()}`;
    const parsedTags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    // Format embed url if youtube watch url was provided
    let finalVideoUrl = videoUrl.trim();
    if (finalVideoUrl.includes('youtube.com/watch?v=')) {
      const id = finalVideoUrl.split('watch?v=')[1]?.split('&')[0];
      finalVideoUrl = `https://www.youtube.com/embed/${id}`;
    } else if (finalVideoUrl.includes('youtu.be/')) {
      const id = finalVideoUrl.split('youtu.be/')[1]?.split('?')[0];
      finalVideoUrl = `https://www.youtube.com/embed/${id}`;
    }

    const payload: LearningVideo = {
      id: docId,
      title: title.trim(),
      description: description.trim() || 'Architecture and engineering masterclass tutorial.',
      category: category || 'Cloud Architecture',
      videoUrl: finalVideoUrl,
      thumbnailUrl: thumbnailUrl.trim() || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000&q=80',
      duration: duration.trim() || '30:00',
      level: level,
      authorEmail: 'anthonypatejr@gmail.com',
      authorName: 'Anthony Pate II',
      viewsCount: videoToEdit?.viewsCount || 100,
      matchScore: videoToEdit?.matchScore || 98,
      tags: parsedTags.length > 0 ? parsedTags : ['Architecture', 'Cloud'],
      createdAt: videoToEdit?.createdAt || new Date().toISOString(),
      isFeatured: videoToEdit?.isFeatured ?? true,
      resources: videoToEdit?.resources || [
        { title: 'Curriculum Code & Specs', url: '#' },
        { title: 'Interactive Lab Notes', url: '#' }
      ]
    };

    try {
      await setDoc(doc(db, 'learning_videos', docId), payload);
      if (onSuccess) onSuccess(payload);
      onClose();
    } catch (err: any) {
      console.error('Error saving learning video:', err);
      setError(err?.message || 'Failed to save video to Firestore.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="fixed inset-0" onClick={onClose} />

      <div 
        className="relative w-full max-w-2xl bg-[#141414] text-white rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(0,0,0,0.9)] border border-white/15 z-10 my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 text-red-400 flex items-center justify-center">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                <span>{videoToEdit ? 'Edit Masterclass Video' : 'Upload Learning Masterclass'}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-600 text-white font-bold uppercase tracking-wider">
                  ADMIN ONLY
                </span>
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Secure Video Creator Studio • anthonypatejr@gmail.com
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Warning if not logged in as Anthony */}
        {!isAuthorized && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Restricted Creator Permission</p>
              <p className="text-red-400/80 mt-1">
                You are not currently signed in as <strong>anthonypatejr@gmail.com</strong>. Only Anthony can publish new videos to the Learning Center.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-mono mb-6">
            {error}
          </div>
        )}

        {/* Upload Form */}
        <form onSubmit={handleSave} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
              Video Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Cloud Architecture & Multi-Region Resiliency Blueprint"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm font-sans focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
            />
          </div>

          {/* Video URL & Thumbnail URL Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold flex items-center gap-1.5">
                <Link className="w-3.5 h-3.5 text-red-400" />
                <span>Video Stream / YouTube URL *</span>
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={e => handleVideoUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-xs font-mono focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Poster Thumbnail URL</span>
              </label>
              <input
                type="text"
                value={thumbnailUrl}
                onChange={e => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-xs font-mono focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
              />
            </div>
          </div>

          {/* Category & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-red-500"
              >
                {VIDEO_CATEGORIES.filter(c => c !== 'All Masterclasses').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="e.g. 42:15 or 45 min"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
                Level
              </label>
              <select
                value={level}
                onChange={e => setLevel(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-red-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Architect">Architect</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
              Masterclass Synopsis &amp; Key Takeaways
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Detailed overview of concepts taught, architectures covered, and lab exercises..."
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-xs font-sans leading-relaxed focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 font-bold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Technical Tags (comma-separated)</span>
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
              placeholder="GCP, Kubernetes, Multi-Region, Zero-Trust"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-mono uppercase tracking-wider transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || !isAuthorized}
              className={`px-6 py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all ${
                isAuthorized
                  ? 'bg-red-600 hover:bg-red-500 text-white hover:scale-105 shadow-red-600/30'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{isSaving ? 'Publishing...' : videoToEdit ? 'Save Changes' : 'Publish Masterclass'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
