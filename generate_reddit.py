import os

content = """import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { 
  SocialPost, 
  SocialComment, 
  INITIAL_COMMUNITY_POSTS
} from '../lib/socialService';
import { awardGamificationXp, spendStorePoints, addStorePointsDirectly } from '../lib/gamification';
import { 
  ArrowUpIcon, ArrowDownIcon, MessageSquareIcon, ShareIcon, 
  GiftIcon, SearchIcon, FlameIcon, StarIcon, ShieldCheckIcon,
  CodeIcon, Image as ImageIcon, SendIcon, XIcon, UserIcon, ExternalLinkIcon
} from '../constants';
import JincxTooltip from '../components/JincxTooltip';

const CHANNELS = [
  'j/all',
  'j/developers',
  'j/cloud',
  'j/crypto',
  'j/ai-nexus',
  'j/security'
];

export const PulseSocialFeedPage: React.FC = () => {
  const { user, signIn } = useContext(AuthContext);
  
  const [posts, setPosts] = useState<SocialPost[]>(() => {
    try {
      const stored = localStorage.getItem('jincx_social_pulse_posts_reddit');
      return stored ? JSON.parse(stored) : INITIAL_COMMUNITY_POSTS;
    } catch {
      return INITIAL_COMMUNITY_POSTS;
    }
  });

  const [activeChannel, setActiveChannel] = useState('j/all');
  const [sortBy, setSortBy] = useState<'hot' | 'new' | 'top'>('hot');
  
  // Post Creation
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostChannel, setNewPostChannel] = useState('j/developers');
  
  // Modals
  const [tipModalData, setTipModalData] = useState<{ post: SocialPost } | null>(null);
  const [tipAmount, setTipAmount] = useState(100);
  const [isTipping, setIsTipping] = useState(false);
  
  const [profileModalData, setProfileModalData] = useState<{ uid: string, name: string, handle: string, photo: string, badge: string } | null>(null);

  // Active Post for Comments
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [commentsMap, setCommentsMap] = useState<{ [postId: string]: SocialComment[] }>({});

  const savePosts = (updated: SocialPost[]) => {
    setPosts(updated);
    try {
      localStorage.setItem('jincx_social_pulse_posts_reddit', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleUpvote = (postId: string) => {
    const currentUid = user ? user.sub : 'guest-visitor';
    let added = false;
    const updated = posts.map(p => {
      if (p.id === postId) {
        const upvotes = p.upvotes || [];
        const downvotes = p.downvotes || [];
        
        if (upvotes.includes(currentUid)) {
          // Remove upvote
          return { ...p, upvotes: upvotes.filter(id => id !== currentUid) };
        } else {
          added = true;
          // Add upvote, remove downvote if exists
          return {
            ...p,
            upvotes: [...upvotes, currentUid],
            downvotes: downvotes.filter(id => id !== currentUid)
          };
        }
      }
      return p;
    });
    savePosts(updated);
    if (added) {
      awardGamificationXp(currentUid, 'UPVOTE', 'Upvoted a post');
      // Give points to author
      const post = updated.find(p => p.id === postId);
      if (post && post.authorUid !== currentUid && post.authorUid !== 'guest-visitor') {
        awardGamificationXp(post.authorUid, 'UPVOTE_RECEIVED', 'Received an upvote on your post');
      }
    }
  };

  const handleDownvote = (postId: string) => {
    const currentUid = user ? user.sub : 'guest-visitor';
    let added = false;
    const updated = posts.map(p => {
      if (p.id === postId) {
        const upvotes = p.upvotes || [];
        const downvotes = p.downvotes || [];
        
        if (downvotes.includes(currentUid)) {
          // Remove downvote
          return { ...p, downvotes: downvotes.filter(id => id !== currentUid) };
        } else {
          added = true;
          // Add downvote, remove upvote if exists
          return {
            ...p,
            downvotes: [...downvotes, currentUid],
            upvotes: upvotes.filter(id => id !== currentUid)
          };
        }
      }
      return p;
    });
    savePosts(updated);
    if (added) {
      const post = updated.find(p => p.id === postId);
      if (post && post.authorUid !== currentUid && post.authorUid !== 'guest-visitor') {
        awardGamificationXp(post.authorUid, 'DOWNVOTE_RECEIVED', 'Received a downvote on your post');
      }
    }
  };

  const submitTip = async () => {
    if (!tipModalData || !user) return;
    setIsTipping(true);
    const post = tipModalData.post;
    
    // Deduct from sender
    const deductRes = await spendStorePoints(user.sub, tipAmount, `Tipped to ${post.authorName}`);
    if (deductRes.success) {
      // Add to receiver
      if (post.authorUid !== 'guest-visitor') {
         await addStorePointsDirectly(post.authorUid, tipAmount, `Tip received from ${user.name}`);
         await awardGamificationXp(post.authorUid, 'POST_TIP_RECEIVED', 'Received a tip on your post');
      }
      await awardGamificationXp(user.sub, 'POST_TIP_SENT', 'Tipped a post');

      // Update post tips array
      const updated = posts.map(p => {
        if (p.id === post.id) {
          const tips = p.tips || [];
          return {
            ...p,
            tips: [...tips, { uid: user.sub, amount: tipAmount }]
          };
        }
        return p;
      });
      savePosts(updated);
      setTipModalData(null);
    } else {
      alert(deductRes.error || 'Failed to send tip.');
    }
    setIsTipping(false);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPostId = `post-${Date.now()}`;
    const newPost: SocialPost = {
      id: newPostId,
      authorUid: user ? user.sub : 'guest-visitor',
      authorName: user ? user.name : 'Guest Developer',
      authorPhoto: user ? user.picture : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      authorHandle: user ? `@${user.name.toLowerCase().replace(/\s+/g, '')}` : '@guest_dev',
      authorBadge: user ? 'COMMUNITY MEMBER' : 'VISITOR',
      content: newPostTitle ? `**${newPostTitle}**\\n\\n${newPostContent}` : newPostContent,
      category: newPostChannel,
      upvotes: [user ? user.sub : 'guest-visitor'],
      downvotes: [],
      tips: [],
      reactions: { fire: [], insight: [], rocket: [], brain: [], build: [] },
      repostsCount: 0,
      replyCount: 0,
      bookmarksCount: 0,
      createdAt: new Date().toISOString()
    };

    savePosts([newPost, ...posts]);
    setNewPostTitle('');
    setNewPostContent('');
    setIsCreatingPost(false);
    if (user) {
      awardGamificationXp(user.sub, 'CREATE_POST', 'Created a post on Pulse');
    }
  };

  const getFilteredPosts = () => {
    let filtered = posts;
    if (activeChannel !== 'j/all') {
      // Very basic filtering by checking if tags or category vaguely match
      // For a real app, you'd match the category strictly.
      const ch = activeChannel.replace('j/', '').toLowerCase();
      filtered = posts.filter(p => p.category.toLowerCase().includes(ch) || (p.tags && p.tags.some(t => t.toLowerCase().includes(ch))));
    }
    
    // Sorting
    if (sortBy === 'new') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'top') {
      filtered.sort((a, b) => {
        const aScore = (a.upvotes?.length || 0) - (a.downvotes?.length || 0);
        const bScore = (b.upvotes?.length || 0) - (b.downvotes?.length || 0);
        return bScore - aScore;
      });
    } else { // hot (mix of new and score)
      filtered.sort((a, b) => {
        const aScore = (a.upvotes?.length || 0) - (a.downvotes?.length || 0);
        const bScore = (b.upvotes?.length || 0) - (b.downvotes?.length || 0);
        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();
        // Super simple "hot" algorithm
        return (bScore * 10000 + bTime / 100000) - (aScore * 10000 + aTime / 100000);
      });
    }
    return filtered;
  };

  const currentUid = user ? user.sub : 'guest-visitor';
  const displayedPosts = getFilteredPosts();

  return (
    <div className="min-h-[90vh] bg-[#DAE0E6] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-200">
      
      {/* Subreddit Header */}
      <div className="h-24 md:h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative flex items-end px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
         <div className="absolute top-4 right-4 flex items-center gap-4">
           {user ? (
             <div className="bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white text-xs font-bold flex items-center gap-2">
                <img src={user.picture} alt="Avatar" className="w-5 h-5 rounded-full" />
                {user.name}
             </div>
           ) : (
             <button onClick={signIn} className="bg-white text-blue-600 px-4 py-1.5 rounded-full font-bold text-sm shadow hover:bg-slate-100 transition">
               Log In
             </button>
           )}
         </div>
         <div className="transform translate-y-6 flex items-end gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white dark:bg-slate-900 border-4 border-[#DAE0E6] dark:border-slate-950 rounded-full flex items-center justify-center text-3xl shadow-sm">
                👽
            </div>
            <div className="pb-1">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{activeChannel}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">JINCX IO Developer Community</p>
            </div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid grid-cols-1 lg:grid-cols-4 gap-6 pb-20">
        
        {/* Left Sidebar - Channels */}
        <div className="hidden lg:block col-span-1 space-y-4">
           <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Feeds</h3>
              <div className="space-y-1">
                {CHANNELS.map(ch => (
                  <button 
                    key={ch}
                    onClick={() => setActiveChannel(ch)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition ${
                      activeChannel === ch 
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
           </div>

           <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-4 text-center">
              <ShieldCheckIcon className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <h3 className="font-bold text-sm mb-1 text-slate-800 dark:text-slate-200">JINCX Rules</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Be excellent to each other. Share code, not hate.</p>
              <button 
                onClick={() => setIsCreatingPost(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2 rounded-full transition"
              >
                Create Post
              </button>
           </div>
        </div>

        {/* Main Feed */}
        <div className="col-span-1 lg:col-span-2 space-y-4">
          
          {/* Create Post Input Bar */}
          {!isCreatingPost ? (
            <div className="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 p-2 flex items-center gap-3">
               <img src={user?.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} className="w-9 h-9 rounded-full" alt="avatar" />
               <input 
                 type="text" 
                 placeholder="Create Post" 
                 onClick={() => setIsCreatingPost(true)}
                 className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 hover:bg-white transition cursor-text"
                 readOnly
               />
               <button onClick={() => setIsCreatingPost(true)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                 <ImageIcon className="w-5 h-5" />
               </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 p-4">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="font-bold text-slate-800 dark:text-slate-200">Create a post</h2>
                 <button onClick={() => setIsCreatingPost(false)}><XIcon className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
               </div>
               <form onSubmit={handleCreatePost} className="space-y-4">
                 <select 
                   value={newPostChannel}
                   onChange={e => setNewPostChannel(e.target.value)}
                   className="w-48 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none"
                 >
                   {CHANNELS.map(ch => <option key={ch} value={ch}>{ch}</option>)}
                 </select>
                 <input 
                   type="text" 
                   placeholder="Title" 
                   value={newPostTitle}
                   onChange={e => setNewPostTitle(e.target.value)}
                   className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-4 py-2 text-sm focus:outline-none focus:border-slate-400"
                   required
                 />
                 <textarea 
                   placeholder="Text (optional)" 
                   value={newPostContent}
                   onChange={e => setNewPostContent(e.target.value)}
                   className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-4 py-3 text-sm focus:outline-none focus:border-slate-400 min-h-[120px]"
                 />
                 <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                   <button type="submit" disabled={!newPostTitle} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-1.5 px-4 rounded-full text-sm transition">
                     Post
                   </button>
                 </div>
               </form>
            </div>
          )}

          {/* Sort Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 p-2 flex items-center gap-2">
             {(['hot', 'new', 'top'] as const).map(sort => (
               <button 
                 key={sort}
                 onClick={() => setSortBy(sort)}
                 className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition ${
                   sortBy === sort 
                   ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' 
                   : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                 }`}
               >
                 {sort === 'hot' && <FlameIcon className="w-4 h-4" />}
                 {sort === 'new' && <SparklesIcon className="w-4 h-4" />}
                 {sort === 'top' && <TrendingUpIcon className="w-4 h-4" />}
                 <span className="capitalize">{sort}</span>
               </button>
             ))}
          </div>

          {/* Post Feed */}
          {displayedPosts.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p>No posts in this channel yet.</p>
            </div>
          ) : (
            displayedPosts.map(post => {
              const upvotes = post.upvotes?.length || 0;
              const downvotes = post.downvotes?.length || 0;
              const score = upvotes - downvotes;
              const hasUpvoted = post.upvotes?.includes(currentUid);
              const hasDownvoted = post.downvotes?.includes(currentUid);
              
              const totalTips = (post.tips || []).reduce((acc, tip) => acc + tip.amount, 0);

              return (
                <div key={post.id} className="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 flex overflow-hidden hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                  {/* Left Vote Column */}
                  <div className="w-10 md:w-12 bg-slate-50 dark:bg-slate-900/50 flex flex-col items-center pt-2 gap-1 border-r border-slate-100 dark:border-slate-800/50 flex-shrink-0">
                    <button 
                      onClick={() => handleUpvote(post.id)} 
                      className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition ${hasUpvoted ? 'text-orange-600 dark:text-orange-500' : 'text-slate-400 hover:text-orange-500'}`}
                    >
                      <ArrowUpIcon className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                    <span className={`text-xs font-bold ${hasUpvoted ? 'text-orange-600 dark:text-orange-500' : hasDownvoted ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {score > 999 ? (score/1000).toFixed(1) + 'k' : score}
                    </span>
                    <button 
                      onClick={() => handleDownvote(post.id)} 
                      className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition ${hasDownvoted ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-indigo-500'}`}
                    >
                      <ArrowDownIcon className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                  </div>
                  
                  {/* Post Content Column */}
                  <div className="flex-1 p-2 flex flex-col min-w-0">
                    {/* Header */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">
                      <button onClick={() => setActiveChannel(`j/${post.category.toLowerCase().replace(/[^a-z0-9]/g, '')}`)} className="font-bold text-slate-900 dark:text-slate-100 hover:underline">
                        j/{post.category.toLowerCase().replace(/[^a-z0-9]/g, '')}
                      </button>
                      <span>•</span>
                      <span>Posted by</span>
                      <button 
                        onClick={() => setProfileModalData({ uid: post.authorUid, name: post.authorName, handle: post.authorHandle || '@user', photo: post.authorPhoto, badge: post.authorBadge || 'MEMBER' })} 
                        className="hover:underline hover:text-slate-700 dark:hover:text-slate-300"
                      >
                        u/{post.authorHandle?.replace('@', '') || post.authorName.replace(/\s+/g, '')}
                      </button>
                      <span className="opacity-70">
                        {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="mb-2 pr-2">
                       {/* Extremely basic markdown rendering for bold titles */}
                       {post.content.split('\\n\\n').map((para, i) => {
                         if (para.startsWith('**') && para.endsWith('**')) {
                           return <h3 key={i} className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-2">{para.replace(/\\*\\*/g, '')}</h3>;
                         }
                         return <p key={i} className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">{para}</p>;
                       })}
                    </div>
                    
                    {post.codeSnippet && (
                      <div className="mt-2 mb-3 bg-slate-900 rounded-md p-3 text-xs font-mono text-emerald-400 overflow-x-auto border border-slate-800 pr-2">
                        <pre>{post.codeSnippet}</pre>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center gap-1 mt-auto pt-1">
                      <button 
                        onClick={() => setActivePostId(activePostId === post.id ? null : post.id)} 
                        className="flex items-center gap-1.5 p-1.5 md:px-2 md:py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 text-xs font-bold transition"
                      >
                        <MessageSquareIcon className="w-4 h-4 md:w-5 md:h-5" />
                        <span>{post.replyCount || 0} Comments</span>
                      </button>
                      <button className="flex items-center gap-1.5 p-1.5 md:px-2 md:py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 text-xs font-bold transition">
                        <ShareIcon className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="hidden sm:inline">Share</span>
                      </button>
                      <button 
                        onClick={() => setTipModalData({ post })}
                        className="flex items-center gap-1.5 p-1.5 md:px-2 md:py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600 dark:text-amber-500 hover:text-amber-700 text-xs font-bold transition ml-auto md:ml-0"
                      >
                        <GiftIcon className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="hidden sm:inline">Award</span>
                      </button>
                      
                      {totalTips > 0 && (
                        <div className="flex items-center gap-1 ml-auto text-amber-500 bg-amber-500/10 px-2 py-1 rounded-full text-[10px] font-black">
                          <StarIcon className="w-3 h-3" />
                          {totalTips} PTS
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Sidebar */}
        <div className="hidden lg:block col-span-1 space-y-4">
           {/* Premium / Plus Promo */}
           <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-lg shadow-sm border border-indigo-500/30 p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheckIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="font-black text-sm text-indigo-100">JINCX Premium</h3>
              </div>
              <p className="text-xs text-indigo-200/70 mb-3">Get ad-free browsing, exclusive avatar gear, and monthly Store Points drops.</p>
              <button className="w-full bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-bold py-1.5 rounded-full transition">
                Try Now
              </button>
           </div>
           
           <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-4">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">Trending Communities</h3>
              <div className="space-y-3">
                 {[
                   { name: 'j/cloud', members: '12.4k' },
                   { name: 'j/security', members: '8.2k' },
                   { name: 'j/ai-nexus', members: '15.9k' }
                 ].map(c => (
                   <div key={c.name} className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center text-[10px] font-bold">j/</div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:underline cursor-pointer">{c.name}</p>
                          <p className="text-[10px] text-slate-500">{c.members} members</p>
                        </div>
                     </div>
                     <button className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1 rounded-full transition">
                       Join
                     </button>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* Tip / Award Modal */}
      {tipModalData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
             <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
               <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                 <GiftIcon className="w-5 h-5 text-amber-500" />
                 Award Post
               </h3>
               <button onClick={() => setTipModalData(null)}><XIcon className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
             </div>
             <div className="p-5">
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 text-center">
                  Select amount of Store Points (PTS) to donate to <strong className="text-slate-900 dark:text-white">u/{tipModalData.post.authorHandle?.replace('@', '')}</strong>.
                </p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[100, 500, 1000].map(amt => (
                    <button 
                      key={amt}
                      onClick={() => setTipAmount(amt)}
                      className={`py-2 rounded-lg font-bold border transition ${
                        tipAmount === amt 
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-amber-300'
                      }`}
                    >
                      {amt} PTS
                    </button>
                  ))}
                </div>
                <button 
                  onClick={submitTip}
                  disabled={isTipping || !user}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold py-2.5 rounded-lg shadow-md transition-all disabled:opacity-50"
                >
                  {isTipping ? 'Processing...' : `Donate ${tipAmount} PTS`}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* User Profile Mini Modal */}
      {profileModalData && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
             <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                <button onClick={() => setProfileModalData(null)} className="absolute top-3 right-3 p-1 bg-black/20 hover:bg-black/40 rounded-full text-white transition">
                   <XIcon className="w-4 h-4" />
                </button>
             </div>
             <div className="px-5 pb-5 -mt-10 relative">
                <img src={profileModalData.photo} alt={profileModalData.name} className="w-20 h-20 rounded-full border-4 border-white dark:border-slate-900 bg-slate-200 mb-2" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{profileModalData.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">u/{profileModalData.handle.replace('@', '')}</p>
                <div className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-4 border border-blue-200 dark:border-blue-800">
                   {profileModalData.badge}
                </div>
                
                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-full text-sm transition">
                    Follow
                  </button>
                  <button className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-2 rounded-full text-sm transition">
                    Chat
                  </button>
                </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PulseSocialFeedPage;
"""

with open("PulseSocialFeedPage.tsx", "w") as f:
    f.write(content)
