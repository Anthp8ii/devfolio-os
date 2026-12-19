import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Article } from '../types';
import { ARTICLES as CORE_ARTICLES } from '../constants';

export const DEVELOPER_AUTHOR_EMAIL = 'anthonypatejr@gmail.com';
export const DEVELOPER_NAME = 'Anthony Pate II';
export const DEVELOPER_AVATAR = 'https://storage.googleapis.com/anthp8portfolio/unnamed.jpg';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Articles Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Initial Curated Developer Authored Technical Guides
export const INITIAL_DEVELOPER_ARTICLES: Article[] = [
  ...CORE_ARTICLES.map(a => ({
    ...a,
    authorEmail: DEVELOPER_AUTHOR_EMAIL,
    isOfficial: true,
    author: { name: DEVELOPER_NAME, avatarUrl: DEVELOPER_AVATAR }
  })),
  {
    id: 'cloud-zero-trust-2026',
    slug: 'cloud-zero-trust-architecture-2026',
    title: 'Zero-Trust Cloud Mesh & Distributed Identity Protocols',
    publishDate: 'Feb 02, 2026',
    excerpt: 'Architecting fine-grained mTLS service mesh policies and ephemeral token delegation across multi-region Kubernetes clusters.',
    content: `
      <h2>Zero-Trust Architecture in Modern Cloud Deployments</h2>
      <p>Traditional perimeter-based network defense models are insufficient for modern distributed cloud environments. Zero-Trust Architecture (ZTA) mandates that every single ingress, egress, and inter-service call is explicitly verified, authenticated, and authorized with minimal privilege.</p>
      
      <h3>1. Mutual TLS (mTLS) with SPIFFE/SPIRE</h3>
      <p>By issuing cryptographically signed X.509 SVIDs (SPIFFE Verifiable Identity Documents), microservices can verify the exact cryptographic identity of caller pods without relying on static credentials or network IP ranges.</p>
      
      <pre><code>apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: core-services
spec:
  mtls:
    mode: STRICT</code></pre>

      <h3>2. Ephemeral Token Delegation</h3>
      <p>Instead of granting broad IAM roles to long-lived compute nodes, workloads request scoped, short-lived (15-minute) tokens generated on-the-fly via federated OpenID Connect (OIDC) identity providers.</p>
    `,
    category: 'Cloud',
    readingTime: '7 min read',
    difficulty: 'Deep Dive',
    authorEmail: DEVELOPER_AUTHOR_EMAIL,
    isOfficial: true,
    author: { name: DEVELOPER_NAME, avatarUrl: DEVELOPER_AVATAR },
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=1000&auto=format&fit=crop',
    tags: ['Cloud', 'Kubernetes', 'mTLS', 'Security', 'DevOps']
  },
  {
    id: 'agentic-ai-orchestration',
    slug: 'agentic-ai-workflow-orchestration',
    title: 'Autonomous AI Agents: State Isolation & Tool Calling Patterns',
    publishDate: 'Jan 28, 2026',
    excerpt: 'Deep dive into deterministic tool-calling frameworks, asynchronous execution buffers, and defensive sandboxing for multi-agent loops.',
    content: `
      <h2>Orchestrating Autonomous AI Agents Safely</h2>
      <p>As large language models transition from passive text generators to active autonomous agents capable of invoking shell commands and modifying codebases, defensive runtime isolation becomes the paramount design requirement.</p>

      <h3>Core Tenets of Resilient Agent Design</h3>
      <ul>
        <li><strong>Deterministic Schema Validation:</strong> Enforce strict JSON Schema boundaries on all function arguments before dispatching execution.</li>
        <li><strong>State Rollback Buffering:</strong> Maintain declarative file snapshots prior to batch mutations to allow instant compensation routines on failure.</li>
        <li><strong>Non-blocking Reactive Loops:</strong> Decouple long-running operations from synchronous model turns using background workers and wake-up timers.</li>
      </ul>
    `,
    category: 'AI',
    readingTime: '6 min read',
    difficulty: 'Deep Dive',
    authorEmail: DEVELOPER_AUTHOR_EMAIL,
    isOfficial: true,
    author: { name: DEVELOPER_NAME, avatarUrl: DEVELOPER_AVATAR },
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
    tags: ['AI', 'Autonomous Agents', 'Gemini', 'LLMs', 'System Architecture']
  },
  {
    id: 'linux-ebpf-telemetry',
    slug: 'linux-kernel-ebpf-observability',
    title: 'Kernel-Level Telemetry & Security Monitoring with eBPF',
    publishDate: 'Jan 10, 2026',
    excerpt: 'Hooking Linux tracepoints and network sockets safely in kernel space with zero overhead and instantaneous anomaly detection.',
    content: `
      <h2>Observability at the Speed of the Linux Kernel</h2>
      <p>Extended Berkeley Packet Filter (eBPF) represents the most significant revolution in Linux systems engineering in a decade. By allowing sandboxed bytecode to run safely inside the kernel without recompilation or kernel modules, developers gain unmatched visibility.</p>
    `,
    category: 'Operating Systems',
    readingTime: '9 min read',
    difficulty: 'Deep Dive',
    authorEmail: DEVELOPER_AUTHOR_EMAIL,
    isOfficial: true,
    author: { name: DEVELOPER_NAME, avatarUrl: DEVELOPER_AVATAR },
    imageUrl: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=1000&auto=format&fit=crop',
    tags: ['Linux', 'eBPF', 'Kernel', 'Telemetry', 'C']
  }
];

const ARTICLES_COLLECTION = 'articles';

/**
 * Fetch all verified developer-authored articles from Firestore
 */
export async function getDeveloperArticles(): Promise<Article[]> {
  try {
    const articlesCol = collection(db, ARTICLES_COLLECTION);
    const snap = await getDocs(articlesCol);
    
    if (snap.empty) {
      return INITIAL_DEVELOPER_ARTICLES;
    }

    const fetched: Article[] = [];
    snap.forEach(docSnap => {
      const data = docSnap.data() as Article;
      // Guarantee only articles authored by the developer are returned
      if (data.authorEmail === DEVELOPER_AUTHOR_EMAIL || data.isOfficial) {
        fetched.push({
          ...data,
          id: docSnap.id
        });
      }
    });

    if (fetched.length === 0) {
      return INITIAL_DEVELOPER_ARTICLES;
    }

    return fetched;
  } catch (error) {
    console.warn('Could not fetch articles from Firestore, using initial curated developer archive:', error);
    return INITIAL_DEVELOPER_ARTICLES;
  }
}

/**
 * Subscribe to real-time updates for developer-authored articles
 */
export function subscribeToDeveloperArticles(
  onUpdate: (articles: Article[]) => void,
  onError?: (error: Error) => void
) {
  const articlesCol = collection(db, ARTICLES_COLLECTION);

  return onSnapshot(
    articlesCol,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(INITIAL_DEVELOPER_ARTICLES);
        return;
      }

      const items: Article[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Article;
        // Strictly filter to ensure only developer-authored articles are displayed
        if (data.authorEmail === DEVELOPER_AUTHOR_EMAIL || data.isOfficial) {
          items.push({
            ...data,
            id: docSnap.id,
          });
        }
      });

      if (items.length === 0) {
        onUpdate(INITIAL_DEVELOPER_ARTICLES);
      } else {
        onUpdate(items);
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, ARTICLES_COLLECTION);
      if (onError) onError(err);
    }
  );
}

/**
 * Save / Update an article in Firestore (Developer only)
 */
export async function saveArticleToFirestore(article: Article): Promise<void> {
  const docId = article.id || article.slug || `art-${Date.now()}`;
  const docRef = doc(db, ARTICLES_COLLECTION, docId);

  const payload: Partial<Article> & { updatedAt: any; createdAt?: any } = {
    ...article,
    id: docId,
    slug: article.slug || docId.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    authorEmail: DEVELOPER_AUTHOR_EMAIL,
    isOfficial: true,
    author: {
      name: DEVELOPER_NAME,
      avatarUrl: DEVELOPER_AVATAR,
    },
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${ARTICLES_COLLECTION}/${docId}`);
  }
}

/**
 * Delete an article from Firestore (Developer only)
 */
export async function deleteArticleFromFirestore(articleId: string): Promise<void> {
  const docRef = doc(db, ARTICLES_COLLECTION, articleId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${ARTICLES_COLLECTION}/${articleId}`);
  }
}

/**
 * Seed all initial curated developer articles into Firestore
 */
export async function seedInitialDeveloperArticles(): Promise<void> {
  try {
    for (const article of INITIAL_DEVELOPER_ARTICLES) {
      await saveArticleToFirestore(article);
    }
  } catch (error) {
    console.error('Error seeding initial developer articles:', error);
  }
}
