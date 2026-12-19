import React, { useEffect, useState } from 'react';
import { User } from '../types';
import { 
  ShieldCheckIcon, SparklesIcon, CheckIcon, TrophyIcon, ZapIcon,
  GlobeIcon, ExternalLinkIcon
} from '../constants';
import { 
  Coins, Wallet, DollarSign, Heart, Briefcase, 
  Share2, Award, CheckCircle, ThumbsUp, Code2, Edit3
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { calculateLevel, ALL_BADGES, awardGamificationXp } from '../lib/gamification';
import { getUserWallet, UserWallet } from '../lib/paymentService';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: {
    uid: string;
    name: string;
    photo: string;
    role?: string;
  } | null;
  currentUser: User | null;
  onOpenDeposit?: () => void;
  onOpenPointsTopUp?: () => void;
  onOpenWallet?: () => void;
  onOpenTipAuthor?: (recipientUid: string, recipientName: string, contextTitle?: string) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  currentUser,
  onOpenDeposit,
  onOpenPointsTopUp,
  onOpenWallet,
  onOpenTipAuthor
}) => {
  const [followed, setFollowed] = useState(false);
  const [endorsed, setEndorsed] = useState(false);
  const [endorseCount, setEndorseCount] = useState(14);
  const [liveProfile, setLiveProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    statusMotto: '',
    bio: '',
    github: '',
    website: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!userProfile?.uid) return;
    const fetchLiveProfile = async () => {
      try {
        const profileRef = doc(db, 'user_profiles', userProfile.uid);
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          setLiveProfile(data);
          setEditForm({
            title: data.title || '',
            statusMotto: data.statusMotto || '',
            bio: data.bio || '',
            github: data.github || '',
            website: data.website || ''
          });
        } else {
          setLiveProfile(null);
        }

        // Fetch wallet if viewing self or available
        const w = await getUserWallet(userProfile.uid);
        setWallet(w);
      } catch (err) {
        console.warn('Profile modal fetch fallback:', err);
      }
    };
    fetchLiveProfile();
  }, [userProfile?.uid]);

  if (!isOpen || !userProfile) return null;

  const isSelf = currentUser && currentUser.sub === userProfile.uid;
  const xp = liveProfile?.xp || 250;
  const levelInfo = calculateLevel(xp, liveProfile?.specializationTrack || 'hybrid');
  const points = liveProfile?.points !== undefined ? liveProfile?.points : 1250;
  const badgesList = liveProfile?.badges || ['VERIFIED_DEVELOPER', 'FIRST_TRANSMISSION', 'IT_HELPDESK_OPERATOR'];
  const statusMotto = liveProfile?.statusMotto;
  const bio = liveProfile?.bio || 'Building agentic systems, edge runtimes, and high-performance WebAssembly primitives on DevFolio OS.';
  const postsCount = liveProfile?.postsCount || 3;
  const commentsCount = liveProfile?.commentsCount || 7;
  const upvotesCount = liveProfile?.upvotesGiven || 18;
  const skills = liveProfile?.skills || ['React 18', 'TypeScript', 'IT Operations', 'Cyber Security', 'Gemini AI'];
  const github = liveProfile?.github || 'https://github.com';
  const website = liveProfile?.website || 'https://jincx.io';
  const cashBalance = wallet?.cashBalance || 0;

  const handleEndorse = () => {
    if (endorsed) return;
    setEndorsed(true);
    setEndorseCount(prev => prev + 1);
    if (currentUser?.sub) {
      awardGamificationXp(currentUser.sub, 'UPVOTE', `Endorsed ${userProfile.name}'s engineering stack (+25 XP)`);
    }
  };

  const handleSaveProfile = async () => {
    if (!isSelf) return;
    setIsSaving(true);
    try {
      const profileRef = doc(db, 'user_profiles', userProfile.uid);
      await setDoc(profileRef, {
        ...liveProfile,
        title: editForm.title,
        statusMotto: editForm.statusMotto,
        bio: editForm.bio,
        github: editForm.github,
        website: editForm.website,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      setLiveProfile({
        ...liveProfile,
        title: editForm.title,
        statusMotto: editForm.statusMotto,
        bio: editForm.bio,
        github: editForm.github,
        website: editForm.website
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save profile:', err);
      alert('Failed to save profile. Check console for details.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-3xl max-w-lg w-full shadow-2xl relative overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Decorative Background */}
        <div className="relative h-32 bg-gradient-to-r from-indigo-800 via-purple-800 to-slate-950 overflow-hidden p-4 flex items-start justify-between">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-indigo-500/30 rounded-full blur-2xl pointer-events-none"></div>

          <div className="relative z-10 flex items-center gap-1.5 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/20 text-white font-mono text-[10px] font-bold">
            <SparklesIcon className="w-3 h-3 text-amber-300" />
            <span>PASSPORT • LVL {levelInfo.level}</span>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-full bg-black/60 text-white hover:bg-slate-900 flex items-center justify-center font-bold text-sm"
          >
            ✕
          </button>
        </div>

        <div className="px-6 pb-6 pt-0 relative text-center">
          {/* Avatar & Badges */}
          <div className="relative -mt-14 mb-3 inline-block">
            <img 
              src={userProfile.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop"} 
              alt={userProfile.name} 
              className="w-24 h-24 rounded-3xl object-cover border-4 border-white dark:border-slate-900 shadow-2xl mx-auto ring-4 ring-indigo-500/20 bg-slate-800"
            />
            <div className="absolute bottom-1 right-1 p-1 bg-indigo-600 text-white rounded-xl border-2 border-white dark:border-slate-900 shadow-md">
              <ShieldCheckIcon className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Name & Title */}
          <div className="flex items-center justify-center gap-2 mb-0.5 flex-wrap">
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              {userProfile.name}
            </h3>
            <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-mono text-[9px] font-black rounded-md border border-indigo-500/30 uppercase">
              {levelInfo.levelTitle}
            </span>
          </div>

          {isSelf && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="absolute top-2 right-4 text-[10px] font-mono font-bold text-slate-400 hover:text-indigo-500 flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" /> EDIT
            </button>
          )}

          {isEditing ? (
            <div className="text-left mt-4 mb-4 space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase font-mono mb-1 block">Role / Title</label>
                <input 
                  type="text" 
                  value={editForm.title} 
                  onChange={e => setEditForm(prev => ({...prev, title: e.target.value}))}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Full-Stack Developer"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase font-mono mb-1 block">Status Motto</label>
                <input 
                  type="text" 
                  value={editForm.statusMotto} 
                  onChange={e => setEditForm(prev => ({...prev, statusMotto: e.target.value}))}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Building the future..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase font-mono mb-1 block">Bio</label>
                <textarea 
                  value={editForm.bio} 
                  onChange={e => setEditForm(prev => ({...prev, bio: e.target.value}))}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 min-h-[60px]"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-mono mb-1 block">GitHub URL</label>
                  <input 
                    type="url" 
                    value={editForm.github} 
                    onChange={e => setEditForm(prev => ({...prev, github: e.target.value}))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-mono mb-1 block">Portfolio URL</label>
                  <input 
                    type="url" 
                    value={editForm.website} 
                    onChange={e => setEditForm(prev => ({...prev, website: e.target.value}))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs font-mono text-indigo-500 font-bold uppercase tracking-wider mb-2">
                {liveProfile?.title || userProfile.role || 'Full-Stack Developer & Systems Architect'}
              </p>

              {statusMotto && (
                <p className="text-xs font-mono text-amber-500 italic mb-3 bg-amber-500/10 py-1.5 px-3 rounded-xl border border-amber-500/20 max-w-md mx-auto">
                  "{statusMotto}"
                </p>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 px-2">
                {bio}
              </p>
            </>
          )}

          {/* Financial & Balances Quick Hub (If Self) */}
          {isSelf ? (
            <div className="mb-5 p-4 bg-gradient-to-br from-emerald-500/10 via-indigo-500/10 to-amber-500/10 rounded-2xl border border-emerald-500/30 text-left font-mono">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5" /> YOUR_DEVELOPER_FINANCIALS
                </span>
                <span className="text-[9px] bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-md font-bold">
                  VERIFIED SOVEREIGN WALLET
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">USD BALANCE:</span>
                  <span className="text-lg font-black text-emerald-500">${cashBalance.toFixed(2)} USD</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">STORE POINTS:</span>
                  <span className="text-lg font-black text-amber-400">{points.toLocaleString()} PTS</span>
                </div>
              </div>

              {/* Action Buttons for Balance, Top Up, Buy Points */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenDeposit?.();
                  }}
                  className="py-2 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 shadow-md transition-all"
                >
                  <DollarSign className="w-3 h-3" />
                  <span>Add Money</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenPointsTopUp?.();
                  }}
                  className="py-2 px-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 shadow-md transition-all"
                >
                  <Coins className="w-3 h-3" />
                  <span>Buy Points</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenWallet?.();
                  }}
                  className="py-2 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 shadow-md transition-all"
                >
                  <Wallet className="w-3 h-3" />
                  <span>Open Wallet</span>
                </button>
              </div>
            </div>
          ) : (
            /* Peer Interaction Hub (When viewing another developer) */
            <div className="mb-5 p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 font-mono">
              <div className="flex items-center justify-between text-xs mb-3">
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 block">DEVELOPER STORE POINTS:</span>
                  <span className="text-sm font-black text-amber-400">🪙 {points.toLocaleString()} PTS</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">PEER ENDORSEMENTS:</span>
                  <span className="text-sm font-black text-indigo-400">⭐ {endorseCount} VOUCHES</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenTipAuthor?.(userProfile.uid, userProfile.name, 'Developer Profile Tip');
                  }}
                  className="py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95"
                >
                  <Heart className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Tip Developer ($USD)</span>
                </button>

                <button
                  onClick={handleEndorse}
                  className={`py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                    endorsed 
                      ? 'bg-emerald-600 text-white shadow-emerald-500/20' 
                      : 'bg-slate-200 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{endorsed ? 'Endorsed ✓' : 'Endorse Stack'}</span>
                </button>
              </div>
            </div>
          )}

          {/* XP & Level Progress */}
          <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-950/70 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center text-[10px] font-mono mb-1.5">
              <span className="text-slate-400 font-bold flex items-center gap-1">
                <TrophyIcon className="w-3 h-3 text-amber-400" /> {levelInfo.levelTitle}
              </span>
              <span className="text-indigo-500 font-black">{xp} XP ({levelInfo.progressPercent}%)</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${levelInfo.progressPercent}%` }}></div>
            </div>
          </div>

          {/* Skills Badges */}
          <div className="mb-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block mb-1.5 text-left">
              VERIFIED TECH STACK:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s: string) => (
                <span key={s} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-mono font-bold border border-slate-200 dark:border-slate-700">
                  #{s}
                </span>
              ))}
            </div>
          </div>

          {/* Activity Matrix Bar */}
          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 mb-4 font-mono">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">POSTS</div>
              <div className="text-sm font-black text-slate-900 dark:text-white">{postsCount}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">COMMENTS</div>
              <div className="text-sm font-black text-indigo-500">{commentsCount}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">SIGNALS</div>
              <div className="text-sm font-black text-emerald-500">{upvotesCount}</div>
            </div>
          </div>

          {/* Links & Connect */}
          <div className="flex items-center justify-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 text-xs font-mono font-bold"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 text-xs font-mono font-bold"
              >
                <GlobeIcon className="w-3.5 h-3.5" />
                <span>Portfolio</span>
              </a>
            )}
            {!isSelf && (
              <button
                onClick={() => setFollowed(!followed)}
                className={`px-4 py-2.5 rounded-xl text-xs font-mono font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-1.5 ${
                  followed 
                    ? 'bg-emerald-600 text-white shadow-emerald-500/20' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                }`}
              >
                {followed ? <CheckIcon className="w-3.5 h-3.5" /> : <SparklesIcon className="w-3.5 h-3.5" />}
                <span>{followed ? 'CONNECTED' : 'CONNECT'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;
