import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../App';
import { db, signInWithGoogle } from '../lib/firebase';
import { awardGamificationXp } from '../lib/gamification';
import { 
  validateAndSanitizeSubmission, 
  filterProfanity, 
  sanitizeTextForDisplay 
} from '../lib/moderation';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  query, 
  orderBy,
  arrayUnion, 
  arrayRemove, 
  increment 
} from 'firebase/firestore';
import { 
  SUBREDDITS, 
  SubredditInfo, 
  RedditPost, 
  RedditComment, 
  RedditAward, 
  SEED_REDDIT_POSTS, 
  SEED_REDDIT_COMMENTS,
  REDDIT_AWARDS 
} from './forum/redditData';
import { RedditSubredditHeader } from './forum/RedditSubredditHeader';
import { RedditPostCard } from './forum/RedditPostCard';
import { RedditCommentTree } from './forum/RedditCommentTree';
import { RedditCreatePostModal } from './forum/RedditCreatePostModal';
import { RedditAwardModal } from './forum/RedditAwardModal';
import { UserProfileModal } from './UserProfileModal';
import { RedditSidebar } from './forum/RedditSidebar';
import { BROADCASTER_PROFILES, AIProfile } from '../lib/socialProfiles';
import JincxBotAvatar from './JincxBotAvatar';
import confetti from 'canvas-confetti';
import { 
  Flame, 
  Sparkles, 
  Trophy, 
  Zap, 
  LayoutGrid, 
  List, 
  AlignJustify, 
  Search, 
  Plus, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Code2, 
  BarChart2, 
  ArrowLeft, 
  Share2, 
  Check, 
  Radio,
  Filter,
  Layers,
  MessageSquare
} from 'lucide-react';

export const ForumBoard: React.FC = () => {
  const { user, signIn } = useContext(AuthContext);

  // Subreddit & Feed Navigation
  const [selectedSubredditId, setSelectedSubredditId] = useState<string>('all');
  const [sortMode, setSortMode] = useState<'hot' | 'new' | 'top' | 'rising'>('hot');
  const [viewMode, setViewMode] = useState<'card' | 'classic' | 'compact'>('card');
  const [selectedFlairFilter, setSelectedFlairFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Joined Subreddits state
  const [joinedSubreddits, setJoinedSubreddits] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('devfolio_joined_subreddits');
      return saved ? JSON.parse(saved) : ['cybersecurity', 'webdev', 'softwarearchitecture'];
    } catch {
      return ['cybersecurity', 'webdev', 'softwarearchitecture'];
    }
  });

  // Posts State
  const [posts, setPosts] = useState<RedditPost[]>(() => {
    try {
      const saved = localStorage.getItem('devfolio_reddit_posts');
      return saved ? JSON.parse(saved) : SEED_REDDIT_POSTS;
    } catch {
      return SEED_REDDIT_POSTS;
    }
  });

  // Comments Map (postId -> comments array)
  const [commentsMap, setCommentsMap] = useState<{ [postId: string]: RedditComment[] }>(() => {
    try {
      const saved = localStorage.getItem('devfolio_reddit_comments');
      return saved ? JSON.parse(saved) : SEED_REDDIT_COMMENTS;
    } catch {
      return SEED_REDDIT_COMMENTS;
    }
  });

  // Active Thread Modal (or Dedicated View)
  const [activeThreadPost, setActiveThreadPost] = useState<RedditPost | null>(null);

  // Modals
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [awardingPost, setAwardingPost] = useState<RedditPost | null>(null);
  const [viewUserProfile, setViewUserProfile] = useState<{uid: string, name: string, photo: string} | null>(null);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Current User details
  const currentUserId = user?.uid || 'user-guest';
  const currentUserName = user?.displayName || 'Dev Architect';
  const currentUserPhoto = user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop';
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!currentUserId || currentUserId === 'user-guest') return;
    const profileRef = doc(db, 'user_profiles', currentUserId);
    const unsubscribe = onSnapshot(profileRef, (snap) => {
      if (snap.exists()) {
        setCurrentUserProfile(snap.data());
      }
    });
    return () => unsubscribe();
  }, [currentUserId]);

  const [userKarma, setUserKarma] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('devfolio_user_karma');
      return saved ? parseInt(saved, 10) : 1420;
    } catch {
      return 1420;
    }
  });

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('devfolio_reddit_posts', JSON.stringify(posts));
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem('devfolio_reddit_comments', JSON.stringify(commentsMap));
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }, [commentsMap]);

  useEffect(() => {
    try {
      localStorage.setItem('devfolio_joined_subreddits', JSON.stringify(joinedSubreddits));
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }, [joinedSubreddits]);

  useEffect(() => {
    try {
      localStorage.setItem('devfolio_user_karma', userKarma.toString());
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }, [userKarma]);

  // Firestore Real-Time Listener for Posts (if Firestore is active)
  useEffect(() => {
    if (!db) return;
    try {
      const postsCol = collection(db, 'forum_posts');
      const q = query(postsCol, orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const fetchedPosts: RedditPost[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            fetchedPosts.push({
              id: d.id,
              subreddit: data.subreddit || 'webdev',
              title: data.title || 'Untitled Post',
              content: data.content || '',
              postType: data.postType || 'text',
              linkUrl: data.linkUrl,
              linkDomain: data.linkDomain,
              imageUrl: data.imageUrl,
              codeSnippet: data.codeSnippet,
              codeLanguage: data.codeLanguage,
              poll: data.poll,
              flair: data.flair,
              authorUid: data.authorUid || 'anon',
              authorName: data.authorName || 'Developer',
              authorPhoto: data.authorPhoto,
              authorFlair: data.authorFlair,
              isMod: data.isMod,
              isBot: data.isBot,
              isPinned: data.isPinned,
              isOc: data.isOc,
              isSpoiler: data.isSpoiler,
              isNsfw: data.isNsfw,
              createdAt: data.createdAt || new Date().toISOString(),
              score: data.score !== undefined ? data.score : (data.upvotes || 0) - (data.downvotes || 0),
              upvotes: data.upvotes || 0,
              downvotes: data.downvotes || 0,
              upvotedBy: data.upvotedBy || [],
              downvotedBy: data.downvotedBy || [],
              replyCount: data.replyCount || 0,
              tags: data.tags || [],
              awards: data.awards || [],
              savedBy: data.savedBy || []
            });
          });

          // Merge with seeds if necessary
          setPosts((prev) => {
            const ids = new Set(fetchedPosts.map(p => p.id));
            const merged = [...fetchedPosts];
            SEED_REDDIT_POSTS.forEach(sp => {
              if (!ids.has(sp.id)) merged.push(sp);
            });
            return merged;
          });
        }
      }, (err) => {
        console.warn('Firestore posts snapshot warning:', err);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore subscription initialized locally:', e);
    }
  }, []);

  // Show toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Get current subreddit info
  const currentSubreddit = useMemo(() => {
    return SUBREDDITS.find(s => s.id === selectedSubredditId) || SUBREDDITS[0];
  }, [selectedSubredditId]);

  const isCurrentSubredditJoined = joinedSubreddits.includes(selectedSubredditId);

  const handleToggleJoin = () => {
    if (selectedSubredditId === 'all') return;
    if (isCurrentSubredditJoined) {
      setJoinedSubreddits(prev => prev.filter(id => id !== selectedSubredditId));
      showToast(`Left ${currentSubreddit.name}`);
    } else {
      setJoinedSubreddits(prev => [...prev, selectedSubredditId]);
      showToast(`Joined ${currentSubreddit.name}!`);
      // Award XP for joining community
      setUserKarma(prev => prev + 25);
    }
  };

  // Post voting logic (Reddit Score = Upvotes - Downvotes)
  const handleVotePost = async (post: RedditPost, delta: 1 | -1) => {
    const isUpvoted = post.upvotedBy?.includes(currentUserId);
    const isDownvoted = post.downvotedBy?.includes(currentUserId);

    let newUpvotedBy = [...(post.upvotedBy || [])];
    let newDownvotedBy = [...(post.downvotedBy || [])];
    let newUpvotes = post.upvotes || 0;
    let newDownvotes = post.downvotes || 0;

    if (delta === 1) {
      if (isUpvoted) {
        // Toggle off upvote
        newUpvotedBy = newUpvotedBy.filter(uid => uid !== currentUserId);
        newUpvotes = Math.max(0, newUpvotes - 1);
      } else {
        // Add upvote, remove downvote if present
        newUpvotedBy.push(currentUserId);
        newUpvotes += 1;
        if (isDownvoted) {
          newDownvotedBy = newDownvotedBy.filter(uid => uid !== currentUserId);
          newDownvotes = Math.max(0, newDownvotes - 1);
        }
      }
    } else {
      if (isDownvoted) {
        // Toggle off downvote
        newDownvotedBy = newDownvotedBy.filter(uid => uid !== currentUserId);
        newDownvotes = Math.max(0, newDownvotes - 1);
      } else {
        // Add downvote, remove upvote if present
        newDownvotedBy.push(currentUserId);
        newDownvotes += 1;
        if (isUpvoted) {
          newUpvotedBy = newUpvotedBy.filter(uid => uid !== currentUserId);
          newUpvotes = Math.max(0, newUpvotes - 1);
        }
      }
    }

    const newScore = newUpvotes - newDownvotes;

    // Optimistic UI update
    setPosts(prev => prev.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          score: newScore,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          upvotedBy: newUpvotedBy,
          downvotedBy: newDownvotedBy
        };
      }
      return p;
    }));

    if (activeThreadPost && activeThreadPost.id === post.id) {
      setActiveThreadPost(prev => prev ? {
        ...prev,
        score: newScore,
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        upvotedBy: newUpvotedBy,
        downvotedBy: newDownvotedBy
      } : null);
    }

    // Award karma to voter
    if (!isUpvoted && delta === 1) {
      setUserKarma(prev => prev + 5);
    }

    // Update in Firestore
    if (db && post.id && !post.id.startsWith('reddit-seed-')) {
      try {
        const postRef = doc(db, 'forum_posts', post.id);
        await updateDoc(postRef, {
          score: newScore,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          upvotedBy: newUpvotedBy,
          downvotedBy: newDownvotedBy
        });
      } catch (err) {
        console.warn('Firestore vote update skipped:', err);
      }
    }
  };

  // Poll Vote Handler
  const handleVotePoll = async (post: RedditPost, optionId: string) => {
    if (!post.poll) return;

    // Check if user already voted in this poll
    const hasVotedAny = post.poll.options.some(opt => opt.votedUids?.includes(currentUserId));
    if (hasVotedAny) {
      showToast('You have already cast your vote in this poll.');
      return;
    }

    const updatedOptions = post.poll.options.map(opt => {
      if (opt.id === optionId) {
        return {
          ...opt,
          votes: opt.votes + 1,
          votedUids: [...(opt.votedUids || []), currentUserId]
        };
      }
      return opt;
    });

    const updatedPoll = {
      ...post.poll,
      options: updatedOptions,
      totalVotes: post.poll.totalVotes + 1
    };

    setPosts(prev => prev.map(p => {
      if (p.id === post.id) {
        return { ...p, poll: updatedPoll };
      }
      return p;
    }));

    if (activeThreadPost && activeThreadPost.id === post.id) {
      setActiveThreadPost(prev => prev ? { ...prev, poll: updatedPoll } : null);
    }

    setUserKarma(prev => prev + 10);
    showToast('Vote counted! +10 XP');

    if (db && post.id && !post.id.startsWith('reddit-seed-')) {
      try {
        const postRef = doc(db, 'forum_posts', post.id);
        await updateDoc(postRef, { poll: updatedPoll });
      } catch (err) {
        console.warn('Firestore poll update skipped:', err);
      }
    }
  };

  // Create Post
  const handleCreatePost = async (postPayload: Partial<RedditPost>) => {
    const newPost: RedditPost = {
      id: `post-${Date.now()}`,
      subreddit: postPayload.subreddit || 'webdev',
      title: postPayload.title || 'Untitled Post',
      content: postPayload.content || '',
      postType: postPayload.postType || 'text',
      linkUrl: postPayload.linkUrl,
      linkDomain: postPayload.linkDomain,
      imageUrl: postPayload.imageUrl,
      codeSnippet: postPayload.codeSnippet,
      codeLanguage: postPayload.codeLanguage,
      poll: postPayload.poll,
      flair: postPayload.flair,
      authorUid: currentUserId,
      authorName: currentUserName,
      authorPhoto: currentUserPhoto,
      authorFlair: currentUserProfile?.title || 'Community Architect',
      createdAt: new Date().toISOString(),
      score: 1,
      upvotes: 1,
      downvotes: 0,
      upvotedBy: [currentUserId],
      downvotedBy: [],
      replyCount: 0,
      tags: postPayload.tags || [],
      isOc: postPayload.isOc || true,
      isPinned: false,
      awards: []
    };

    // Optimistic add
    setPosts(prev => [newPost, ...prev]);
    setUserKarma(prev => prev + 50);
    showToast(`Published to r/${newPost.subreddit}! +50 XP`);

    // Confetti celebration
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });

    if (db) {
      try {
        const docRef = await addDoc(collection(db, 'forum_posts'), newPost);
        newPost.id = docRef.id;
      } catch (err) {
        console.warn('Firestore post insert skipped:', err);
      }
    }
  };

  // Delete Post
  const handleDeletePost = async (post: RedditPost) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    setPosts(prev => prev.filter(p => p.id !== post.id));
    if (activeThreadPost?.id === post.id) {
      setActiveThreadPost(null);
    }
    showToast('Post deleted.');

    if (db && post.id && !post.id.startsWith('reddit-seed-')) {
      try {
        await deleteDoc(doc(db, 'forum_posts', post.id));
      } catch (err) {
        console.warn('Firestore delete failed:', err);
      }
    }
  };

  // Add Comment (Root or Nested Reply)
  const handleAddComment = async (content: string, parentId?: string | null) => {
    if (!activeThreadPost) return;

    const validation = validateAndSanitizeSubmission({
      content,
      category: activeThreadPost.subreddit
    });

    if (!validation.isValid) {
      showToast(validation.errorMessage || 'Comment failed moderation checks.');
      return;
    }

    const cleanContent = validation.sanitizedContent || content;

    const newComment: RedditComment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId: activeThreadPost.id,
      parentId: parentId || null,
      content: cleanContent,
      authorUid: currentUserId,
      authorName: currentUserName,
      authorPhoto: currentUserPhoto,
      authorFlair: currentUserProfile?.title || 'Staff Architect',
      createdAt: new Date().toISOString(),
      score: 1,
      upvotes: 1,
      downvotes: 0,
      upvotedBy: [currentUserId],
      downvotedBy: []
    };

    // Update commentsMap
    setCommentsMap(prev => {
      const existing = prev[activeThreadPost.id] || [];
      return {
        ...prev,
        [activeThreadPost.id]: [...existing, newComment]
      };
    });

    // Increment reply count on post
    setPosts(prev => prev.map(p => {
      if (p.id === activeThreadPost.id) {
        return { ...p, replyCount: (p.replyCount || 0) + 1 };
      }
      return p;
    }));

    setActiveThreadPost(prev => prev ? { ...prev, replyCount: (prev.replyCount || 0) + 1 } : null);
    setUserKarma(prev => prev + 15);
    showToast('Comment posted! +15 XP');

    if (db && activeThreadPost.id && !activeThreadPost.id.startsWith('reddit-seed-')) {
      try {
        await addDoc(collection(db, 'forum_comments'), newComment);
        await updateDoc(doc(db, 'forum_posts', activeThreadPost.id), {
          replyCount: increment(1)
        });
      } catch (err) {
        console.warn('Firestore comment insert skipped:', err);
      }
    }
  };

  // Vote on comment
  const handleVoteComment = (comment: RedditComment, delta: number) => {
    if (!activeThreadPost) return;

    const isUpvoted = comment.upvotedBy?.includes(currentUserId);
    const isDownvoted = comment.downvotedBy?.includes(currentUserId);

    let newUpvotedBy = [...(comment.upvotedBy || [])];
    let newDownvotedBy = [...(comment.downvotedBy || [])];
    let newUpvotes = comment.upvotes || 0;
    let newDownvotes = comment.downvotes || 0;

    if (delta > 0) {
      if (isUpvoted) {
        newUpvotedBy = newUpvotedBy.filter(uid => uid !== currentUserId);
        newUpvotes = Math.max(0, newUpvotes - 1);
      } else {
        newUpvotedBy.push(currentUserId);
        newUpvotes += 1;
        if (isDownvoted) {
          newDownvotedBy = newDownvotedBy.filter(uid => uid !== currentUserId);
          newDownvotes = Math.max(0, newDownvotes - 1);
        }
      }
    } else {
      if (isDownvoted) {
        newDownvotedBy = newDownvotedBy.filter(uid => uid !== currentUserId);
        newDownvotes = Math.max(0, newDownvotes - 1);
      } else {
        newDownvotedBy.push(currentUserId);
        newDownvotes += 1;
        if (isUpvoted) {
          newUpvotedBy = newUpvotedBy.filter(uid => uid !== currentUserId);
          newUpvotes = Math.max(0, newUpvotes - 1);
        }
      }
    }

    const newScore = newUpvotes - newDownvotes;

    setCommentsMap(prev => {
      const existing = prev[activeThreadPost.id] || [];
      return {
        ...prev,
        [activeThreadPost.id]: existing.map(c => {
          if (c.id === comment.id) {
            return {
              ...c,
              score: newScore,
              upvotes: newUpvotes,
              downvotes: newDownvotes,
              upvotedBy: newUpvotedBy,
              downvotedBy: newDownvotedBy
            };
          }
          return c;
        })
      };
    });
  };

  // Award Post
  const handleAwardSelected = (post: RedditPost, award: RedditAward) => {
    const existingAwards = post.awards || [];
    const awardIdx = existingAwards.findIndex(a => a.awardId === award.id);

    let updatedAwards = [...existingAwards];
    if (awardIdx >= 0) {
      updatedAwards[awardIdx] = {
        ...updatedAwards[awardIdx],
        count: updatedAwards[awardIdx].count + 1
      };
    } else {
      updatedAwards.push({ awardId: award.id, count: 1 });
    }

    setPosts(prev => prev.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          score: p.score + award.karmaBonus,
          awards: updatedAwards
        };
      }
      return p;
    }));

    if (activeThreadPost && activeThreadPost.id === post.id) {
      setActiveThreadPost(prev => prev ? {
        ...prev,
        score: prev.score + award.karmaBonus,
        awards: updatedAwards
      } : null);
    }

    setUserKarma(prev => prev + 50);
    showToast(`Awarded ${award.icon} ${award.name}! +50 XP granted.`);
  };

  // Filter & Sort Posts
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      // Subreddit filter
      if (selectedSubredditId !== 'all' && post.subreddit !== selectedSubredditId) {
        return false;
      }

      // Flair filter
      if (selectedFlairFilter && post.flair?.id !== selectedFlairFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = post.title.toLowerCase().includes(q);
        const matchesContent = post.content.toLowerCase().includes(q);
        const matchesTag = post.tags?.some(t => t.toLowerCase().includes(q));
        const matchesAuthor = post.authorName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesContent && !matchesTag && !matchesAuthor) return false;
      }

      return true;
    }).sort((a, b) => {
      // Pinned posts stay on top for 'all' or matching subreddit
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      if (sortMode === 'hot') {
        // Hot algorithm: balance score + freshness
        const ageHoursA = (Date.now() - new Date(a.createdAt).getTime()) / (1000 * 60 * 60);
        const ageHoursB = (Date.now() - new Date(b.createdAt).getTime()) / (1000 * 60 * 60);
        const hotScoreA = (a.score || 0) / Math.pow(ageHoursA + 2, 1.2);
        const hotScoreB = (b.score || 0) / Math.pow(ageHoursB + 2, 1.2);
        return hotScoreB - hotScoreA;
      }

      if (sortMode === 'new') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (sortMode === 'top') {
        return (b.score || 0) - (a.score || 0);
      }

      if (sortMode === 'rising') {
        return (b.replyCount || 0) - (a.replyCount || 0);
      }

      return 0;
    });
  }, [posts, selectedSubredditId, selectedFlairFilter, searchQuery, sortMode]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 text-white px-5 py-3 rounded-2xl shadow-2xl border border-indigo-500/40 text-xs font-mono font-bold flex items-center gap-2.5 animate-slide-up backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Award Modal */}
      {awardingPost && (
        <RedditAwardModal
          post={awardingPost}
          isOpen={!!awardingPost}
          onClose={() => setAwardingPost(null)}
          onAwardSelected={handleAwardSelected}
        />
      )}

      {/* 5-Tab Create Post Modal */}
      <RedditCreatePostModal
        isOpen={isCreatePostModalOpen}
        onClose={() => setIsCreatePostModalOpen(false)}
        defaultSubredditId={selectedSubredditId}
        onSubmitPost={handleCreatePost}
      />

      {/* Top Subreddit Navigation Strip (Reddit Multi-Community Bar) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SUBREDDITS.map((sub) => {
          const isSelected = selectedSubredditId === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => {
                setSelectedSubredditId(sub.id);
                setSelectedFlairFilter(null);
                setActiveThreadPost(null);
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border shrink-0 ${
                isSelected
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-md'
                  : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400/60'
              }`}
            >
              <span className="text-sm">{sub.icon}</span>
              <span>{sub.name}</span>
              {sub.id !== 'all' && (
                <span className="text-[10px] font-mono opacity-60">
                  {sub.membersCount >= 1000 ? `${(sub.membersCount / 1000).toFixed(0)}k` : sub.membersCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* DEDICATED THREAD VIEW (When a post is open) */}
      {activeThreadPost ? (
        <div className="space-y-6">
          {/* Back to Feed Bar */}
          <button
            onClick={() => setActiveThreadPost(null)}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-mono font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-400 flex items-center gap-2 transition-all shadow-sm active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {currentSubreddit.name} feed</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Thread Content Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Full Post Card in Thread */}
              <RedditPostCard
                post={activeThreadPost}
                viewMode="card"
                currentUserId={currentUserId}
                onUpvote={(p) => handleVotePost(p, 1)}
                onDownvote={(p) => handleVotePost(p, -1)}
                onOpenThread={() => {}}
                onOpenAwardModal={(p) => setAwardingPost(p)}
                onDeletePost={handleDeletePost}
                onVotePoll={handleVotePoll}
                onAuthorClick={(uid, name, photo) => setViewUserProfile({ uid, name, photo })}
                onShare={(p) => {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Thread link copied to clipboard!');
                }}
              />

              {/* Threaded Nested Comments Tree */}
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-xl">
                <RedditCommentTree
                  comments={commentsMap[activeThreadPost.id] || []}
                  currentUserId={currentUserId}
                  postAuthorUid={activeThreadPost.authorUid}
                  onAddComment={handleAddComment}
                  onVoteComment={handleVoteComment}
                  onAuthorClick={(uid, name, photo) => setViewUserProfile({ uid, name, photo })}
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4">
              <RedditSidebar
                currentSubreddit={currentSubreddit}
                currentUserId={currentUserId}
                userKarma={userKarma}
                onSelectSubreddit={(id) => {
                  setSelectedSubredditId(id);
                  setActiveThreadPost(null);
                }}
                onCreatePostClick={() => setIsCreatePostModalOpen(true)}
              />
            </div>
          </div>
        </div>
      ) : (
        /* MAIN REDDIT COMMUNITY FEED */
        <div className="space-y-6">
          {/* Subreddit Header Banner */}
          <RedditSubredditHeader
            currentSubreddit={currentSubreddit}
            isJoined={isCurrentSubredditJoined}
            onToggleJoin={handleToggleJoin}
            onCreatePostClick={() => setIsCreatePostModalOpen(true)}
            onSelectSubreddit={setSelectedSubredditId}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Feed Column */}
            <div className="lg:col-span-8 space-y-4">
              {/* Reddit "Create Post" Top Clickable Bar */}
              <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm flex items-center gap-3">
                <img
                  src={currentUserPhoto}
                  alt={currentUserName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
                <input
                  type="text"
                  readOnly
                  onClick={() => setIsCreatePostModalOpen(true)}
                  placeholder={`Transmit post to ${currentSubreddit.name}...`}
                  className="flex-1 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-pointer transition-colors"
                />
                <div className="flex items-center gap-1 text-slate-400">
                  <button
                    onClick={() => setIsCreatePostModalOpen(true)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
                    title="Upload Image"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsCreatePostModalOpen(true)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
                    title="Share Link"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsCreatePostModalOpen(true)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
                    title="Share Code"
                  >
                    <Code2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsCreatePostModalOpen(true)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
                    title="Create Poll"
                  >
                    <BarChart2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Feed Control Bar: Sort Modes + View Switcher + Search */}
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                {/* Sort Buttons */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                  <button
                    onClick={() => setSortMode('hot')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                      sortMode === 'hot'
                        ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Signal Hot</span>
                  </button>

                  <button
                    onClick={() => setSortMode('new')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                      sortMode === 'new'
                        ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Latest</span>
                  </button>

                  <button
                    onClick={() => setSortMode('top')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                      sortMode === 'top'
                        ? 'bg-white dark:bg-slate-800 text-amber-500 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Top Endorsed</span>
                  </button>

                  <button
                    onClick={() => setSortMode('rising')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                      sortMode === 'rising'
                        ? 'bg-white dark:bg-slate-800 text-emerald-500 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Surging</span>
                  </button>
                </div>

                {/* Right controls: Search & View Switcher */}
                <div className="flex items-center gap-2">
                  {/* Search Bar */}
                  <div className="relative flex-1 sm:w-48">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search transmissions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* View Modes */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                    <button
                      onClick={() => setViewMode('card')}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === 'card' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                      title="Card View"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setViewMode('classic')}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === 'classic' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                      title="Classic View"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setViewMode('compact')}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === 'compact' ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                      title="Compact View"
                    >
                      <AlignJustify className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Flair Filter Pills */}
              {currentSubreddit.flairs.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-mono">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
                    <Filter className="w-3 h-3" /> Flair:
                  </span>
                  <button
                    onClick={() => setSelectedFlairFilter(null)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors shrink-0 ${
                      selectedFlairFilter === null
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-white'
                    }`}
                  >
                    All Flairs
                  </button>
                  {currentSubreddit.flairs.map(f => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFlairFilter(selectedFlairFilter === f.id ? null : f.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors shrink-0 ${
                        selectedFlairFilter === f.id
                          ? `${f.bg} ${f.text} ${f.border} ring-2 ring-indigo-500`
                          : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Posts Feed */}
              {filteredPosts.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto text-2xl">
                    📭
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      No transmissions found in this chamber
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      Be the first engineer to transmit a thread in {currentSubreddit.name}!
                    </p>
                  </div>
                  <button
                    onClick={() => setIsCreatePostModalOpen(true)}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-indigo-600/25 transition-all"
                  >
                    Transmit First Post
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPosts.map((post) => (
                    <RedditPostCard
                      key={post.id}
                      post={post}
                      viewMode={viewMode}
                      currentUserId={currentUserId}
                      onUpvote={(p) => handleVotePost(p, 1)}
                      onDownvote={(p) => handleVotePost(p, -1)}
                      onOpenThread={(p) => setActiveThreadPost(p)}
                      onSelectSubreddit={setSelectedSubredditId}
                      onOpenAwardModal={(p) => setAwardingPost(p)}
                      onDeletePost={handleDeletePost}
                      onVotePoll={handleVotePoll}
                      onAuthorClick={(uid, name, photo) => setViewUserProfile({ uid, name, photo })}
                      onShare={(p) => {
                        const url = `${window.location.origin}/#/forum?post=${p.id}`;
                        navigator.clipboard.writeText(url);
                        showToast('Link copied to clipboard!');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Sidebar Column */}
            <div className="lg:col-span-4">
              <RedditSidebar
                currentSubreddit={currentSubreddit}
                currentUserId={currentUserId}
                userKarma={userKarma}
                onSelectSubreddit={(id) => {
                  setSelectedSubredditId(id);
                  setSelectedFlairFilter(null);
                  setActiveThreadPost(null);
                }}
                onCreatePostClick={() => setIsCreatePostModalOpen(true)}
              />
            </div>
          </div>
        </div>
      )}

      {viewUserProfile && (
        <UserProfileModal
          isOpen={true}
          onClose={() => setViewUserProfile(null)}
          userProfile={{
            uid: viewUserProfile.uid,
            name: viewUserProfile.name,
            photo: viewUserProfile.photo
          }}
          currentUser={{ sub: currentUserId, email: currentUserId + '@example.com', name: currentUserName, photo: currentUserPhoto }}
        />
      )}
    </div>
  );
};

export default ForumBoard;
