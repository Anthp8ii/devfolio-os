import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  arrayUnion, 
  arrayRemove, 
  serverTimestamp,
  where,
  getDocs
} from 'firebase/firestore';
import { db } from './firebase';

export interface SocialReaction {
  type: 'fire' | 'insight' | 'rocket' | 'brain' | 'build';
  count: number;
  users: string[]; // uids
}

export interface SocialPost {
  id: string;
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  authorHandle?: string;
  authorBadge?: string;
  content: string;
  category: string;
  tags?: string[];
  codeSnippet?: string;
  codeLanguage?: string;
  imageUrl?: string;
  poll?: {
    question: string;
    options: { text: string; votes: number; votedUids: string[] }[];
  };
  upvotes?: string[];
  downvotes?: string[];
  tips?: { uid: string; amount: number }[];
  reactions: {
    fire: string[];
    insight: string[];
    rocket: string[];
    brain: string[];
    build: string[];
  };
  repostsCount: number;
  repostedBy?: string[];
  replyCount: number;
  bookmarksCount: number;
  bookmarkedBy?: string[];
  createdAt: string;
}

export interface FactCheckData {
  verdict: 'VERIFIED_ACCURATE' | 'NEEDS_CONTEXT' | 'ALTERNATIVE_REFERENCE' | 'SECURITY_ADVISORY' | 'PERFORMANCE_BENCHMARK';
  verdictLabel: string;
  claimChecked?: string;
  webReference?: string;
  referenceTitle?: string;
  details?: string;
  confidenceScore?: number;
}

export interface SocialComment {
  id: string;
  postId: string;
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  authorHandle?: string;
  authorBadge?: string;
  isAiProfile?: boolean;
  content: string;
  createdAt: string;
  upvotes?: string[];
  downvotes?: string[];
  tips?: { uid: string; amount: number }[];
  factCheck?: FactCheckData;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  authorHandle?: string;
  authorBadge?: string;
  isAiProfile?: boolean;
  content: string;
  codeSnippet?: string;
  createdAt: string;
}

// Request AI Profile Comment/Reaction/Fact-Check via Server-side Gemini endpoint
export async function requestAIProfileSocialResponse(params: {
  postContent: string;
  postCategory?: string;
  postAuthor?: string;
  codeSnippet?: string;
  actionType?: 'post_reaction' | 'comment_reply' | 'chat_response' | 'moderation_check' | 'fact_check_request';
  aiPersona?: string;
  aiProfileName?: string;
  aiProfileHandle?: string;
  userComment?: string;
  forceRespond?: boolean;
}): Promise<{
  shouldRespond: boolean;
  text: string;
  suggestedReaction: 'fire' | 'insight' | 'rocket' | 'brain' | 'build';
  isModerationFlagged: boolean;
  factCheck?: FactCheckData | null;
}> {
  try {
    const res = await fetch('/api/social/ai-respond', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    const data = await res.json();
    return {
      shouldRespond: data.shouldRespond ?? true,
      text: data.text || 'Solid architectural approach! Keep building on the JINCX ecosystem.',
      suggestedReaction: (data.suggestedReaction as any) || 'insight',
      isModerationFlagged: !!data.isModerationFlagged,
      factCheck: data.factCheck || null,
    };
  } catch (error) {
    console.warn('[socialService] AI Profile response fallback:', error);
    return {
      shouldRespond: true,
      text: 'Thanks for sharing this technical update with the community! Keep up the great work.',
      suggestedReaction: 'fire',
      isModerationFlagged: false,
      factCheck: null,
    };
  }
}

export interface DirectMessage {
  id: string;
  conversationId: string; // e.g. "uid1_uid2" (sorted)
  senderUid: string;
  senderName: string;
  senderPhoto: string;
  recipientUid: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface UserFollowData {
  following: string[]; // UIDs
  followers: string[]; // UIDs
}

// Local mock seed for instant rich experience when offline or initial boot
export const INITIAL_COMMUNITY_POSTS: SocialPost[] = [
  {
    id: 'pulse-post-1',
    authorUid: 'jincx-architect',
    authorName: 'Anthony Pate II',
    authorPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@anthony_pate',
    authorBadge: 'FOUNDER & ARCHITECT',
    content: '🚀 Just rolled out JINCX IO v2.6! The new autonomous agent mesh now supports sub-25ms micro-dispatches and zero-trust edge protection. Testing the live Gemini 3 Flash multimodal pipeline across all 6 Cloud Run microservices.',
    category: 'Cloud Architecture',
    tags: ['#JINCXIO', '#AgentMesh', '#CloudRun', '#Gemini3', '#TypeScript'],
    codeSnippet: `// JINCX Micro-Dispatch Protocol
export async function dispatchAgentMesh(payload: AgentPayload) {
  const edgeTelemetry = await verifyZeroTrustEdge(payload.token);
  return swarmRouter.delegate({ ...payload, edgeTelemetry });
}`,
    codeLanguage: 'typescript',
    reactions: {
      fire: ['user-1', 'user-2', 'user-3', 'user-4'],
      insight: ['user-2', 'user-5'],
      rocket: ['user-1', 'user-3', 'user-6'],
      brain: ['user-4'],
      build: ['user-5']
    },
    repostsCount: 14,
    replyCount: 8,
    bookmarksCount: 22,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    id: 'pulse-post-2',
    authorUid: 'elena-cloud-dev',
    authorName: 'Elena Rostova',
    authorPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@elena_cloud',
    authorBadge: 'CLOUD SPECIALIST',
    content: 'Quick poll for the community: When scaling multi-tenant serverless nodes with Firestore and Cloud Run in JINCX IO, what is your primary strategy for managing connection pooling and cold-start latency?',
    category: 'DevOps & Edge',
    tags: ['#Serverless', '#Firestore', '#DevOps', '#JINCXIO'],
    poll: {
      question: 'Best mitigation for serverless cold-starts & connection pooling?',
      options: [
        { text: 'Global In-Memory LRU Cache with tsx', votes: 42, votedUids: ['user-1', 'user-2'] },
        { text: 'Regional VPC Cloud SQL Proxy with Drizzle', votes: 28, votedUids: ['user-3'] },
        { text: 'Dedicated Redis / Upstash Edge Nodes', votes: 35, votedUids: ['user-4', 'user-5'] },
        { text: 'Firestore Persistent Streams with Listeners', votes: 19, votedUids: ['user-6'] }
      ]
    },
    reactions: {
      fire: ['user-1'],
      insight: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5'],
      rocket: ['user-2'],
      brain: ['user-3', 'user-4'],
      build: ['user-5']
    },
    repostsCount: 6,
    replyCount: 12,
    bookmarksCount: 18,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString()
  },
  {
    id: 'pulse-post-3',
    authorUid: 'marcus-it-ops',
    authorName: 'Marcus Vance',
    authorPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    authorHandle: '@marcus_vance',
    authorBadge: 'IT OPS LEAD',
    content: 'Just aced the Active Directory Replication challenge in the JINCX IT Academy! The DNS round-robin and kerberos delegation simulations are surprisingly realistic.',
    category: 'IT Support & Academy',
    tags: ['#HelpDesk', '#ITAcademy', '#Cybersecurity', '#ActiveDirectory', '#JINCXIO'],
    reactions: {
      fire: ['user-1', 'user-2'],
      insight: ['user-3'],
      rocket: ['user-1', 'user-4', 'user-5'],
      brain: ['user-2'],
      build: ['user-3', 'user-6']
    },
    repostsCount: 3,
    replyCount: 5,
    bookmarksCount: 9,
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString()
  }
];

export const CHAT_CHANNELS = [
  { id: 'general-lounge', name: '#general-lounge', desc: 'Open developer networking, intros & community chatter' },
  { id: 'ai-and-agents', name: '#ai-and-agents', desc: 'Prompt engineering, Gemini 3 API benchmarks & swarm logic' },
  { id: 'help-desk-it', name: '#help-desk-it', desc: 'Real-time troubleshooting, IT academy quests & systems help' },
  { id: 'showcase-critique', name: '#showcase-and-critique', desc: 'Share your deployed apps, blueprints & ask for feedback' },
];
