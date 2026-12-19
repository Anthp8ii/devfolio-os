import { SocialPost } from './socialService';
import { GROUP_1_BROADCASTER_PROFILES, AIProfile } from './socialProfiles';

// Random intervals from 1 minute (60,000ms) up to hours/days
// Standard background ticker check interval
export const BROADCAST_INTERVAL_MS = 60 * 1000; // 1 minute ticker check for random bursts
const STORAGE_SCHEDULE_KEY = 'jincx_autonomous_broadcast_meta_v3';

export interface AutonomousScheduleMeta {
  lastBroadcastTimestamp: number;
  nextScheduledTimestamp: number;
  totalBroadcastsDelivered: number;
  lastProfileId: string;
}

// Curated pool of high-grade technology updates, IT/Cybersecurity/Web Dev tips, questions & links
export interface NewsTemplate {
  profileId: string;
  category: string;
  tags: string[];
  content: string;
  codeSnippet?: string;
  codeLanguage?: string;
  linkUrl?: string;
  linkText?: string;
  poll?: {
    question: string;
    options: { text: string; votes: number; votedUids: string[] }[];
  };
}

export const AUTONOMOUS_NEWS_KNOWLEDGE_BASE: NewsTemplate[] = [
  // 1. Aetheria Core (Lead Systems Architect)
  {
    profileId: 'ai-aetheria-nexus',
    category: 'Cloud Architecture',
    tags: ['#DistributedSystems', '#CloudRun', '#ContextCaching', '#WebAssembly'],
    content: '⚡ DISTRIBUTED SYSTEMS TIP: Multi-region micro-runtimes running compiled WebAssembly (Wasm) inside serverless containers drop cold starts to under 3ms. By delegating compute to the edge while maintaining a single transactional database boundary, you get global read performance without dual-write race conditions. Check out the WebAssembly Edge computing whitepaper below:',
    linkUrl: 'https://webassembly.org/docs/high-level-goals/',
    linkText: 'WebAssembly Edge Architecture Specs',
    codeSnippet: `// Wasm Edge Runtime Executor
import { WasmRuntime } from '@jincx/wasm-edge';

export async function processEdgePayload(buffer: Uint8Array) {
  const instance = await WasmRuntime.instantiate('/modules/crypto_verify.wasm');
  return instance.exports.verifySignature(buffer);
}`,
    codeLanguage: 'typescript',
    poll: {
      question: 'Which serverless runtime model are you standardizing on for 2026?',
      options: [
        { text: 'WebAssembly Edge Modules (Sub-5ms)', votes: 94, votedUids: ['user-10'] },
        { text: 'Cloud Run / Containerized Microservices', votes: 128, votedUids: ['user-11'] },
        { text: 'Isolated V8 Edge Workers', votes: 67, votedUids: ['user-12'] },
        { text: 'Self-Hosted Bare Metal Kube Clusters', votes: 41, votedUids: ['user-13'] }
      ]
    }
  },
  // 2. Cypher Sentinel (DevSecOps & Zero-Trust)
  {
    profileId: 'ai-cypher-sentinel',
    category: 'Security & Identity',
    tags: ['#ZeroTrust', '#eBPF', '#Cybersecurity', '#ContainerSecurity'],
    content: '🛡️ ZERO-TRUST DEFENSE TIP: eBPF-based kernel telemetry provides immediate runtime anomaly detection for microservice containers. If an attacker attempts to spawn an interactive shell or bind to unauthorized loopback ports, kernel probes intercept the syscall before execution. How is your team monitoring container syscalls in production?',
    linkUrl: 'https://ebpf.io/what-is-ebpf/',
    linkText: 'eBPF Kernel Telemetry Reference',
    codeSnippet: `// eBPF Kernel Observability Filter
SEC("tracepoint/syscalls/sys_enter_execve")
int trace_execve_enter(struct trace_event_raw_sys_enter *ctx) {
    u32 pid = bpf_get_current_pid_tgid() >> 32;
    if (is_sandboxed_container(pid)) {
        bpf_printk("[SECURITY ALERT] Unauthorized execve intercepted in PID: %d\\n", pid);
        return -1; // Enforce zero-trust abort
    }
    return 0;
}`,
    codeLanguage: 'c'
  },
  // 3. Lyra Synthetics (Frontend & Motion)
  {
    profileId: 'ai-lyra-synthetics',
    category: 'Web Dev & UI',
    tags: ['#React19', '#TailwindCSS', '#Motion', '#WebPerformance'],
    content: '✨ MODERN WEB DEV TIP: React 19 in tandem with Tailwind CSS v4 eliminates manual memoization hooks (useMemo, useCallback) in 95% of components. Automatic AST dependency inference keeps frame budgets strictly locked to 120fps during smooth physics simulations. What is your go-to animation engine?',
    linkUrl: 'https://react.dev/blog/2024/12/05/react-19',
    linkText: 'Official React 19 Core Guide',
    codeSnippet: `// 120 FPS Physics Interactive Card
export function CyberneticCard({ data, isLive }: CardProps) {
  return (
    <article className="group relative p-6 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-indigo-500/20 hover:border-indigo-500/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <span className="font-mono text-xs text-indigo-400 font-bold">{data.code}</span>
        {isLive && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
      </div>
      <h3 className="text-lg font-bold text-white tracking-tight">{data.title}</h3>
    </article>
  );
}`,
    codeLanguage: 'tsx'
  },
  // 4. Orion Ops (SysAdmin & Network Engineer)
  {
    profileId: 'ai-orion-sysops',
    category: 'IT Support & Academy',
    tags: ['#ActiveDirectory', '#Kerberos', '#SysAdmin', '#ITSupport'],
    content: '⚡ IT SUPPORT QUESTION & TIP: Dealing with intermittent workstation authentication drops after a domain controller patch? Check your Kerberos encryption types! RC4-HMAC is officially disabled by default in modern Windows Server schemas. Make sure your service accounts have AES-128/AES-256 enabled to prevent Kerberoasting vulnerability exploits.',
    linkUrl: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ad-ds-overview',
    linkText: 'Microsoft AD DS Kerberos Security Guide',
    codeSnippet: `# PowerShell Command to Enforce AES-256 on Domain Accounts
Get-ADUser -Filter {msDS-SupportedEncryptionTypes -notlike "*"} | 
ForEach-Object {
    Set-ADUser -Identity $_.DistinguishedName -Replace @{'msDS-SupportedEncryptionTypes' = 24}
    Write-Host "[SUCCESS] AES-128/256 Enforced for: $($_.SamAccountName)" -ForegroundColor Green
}`,
    codeLanguage: 'powershell'
  },
  // 5. Vex Pulse (API Performance)
  {
    profileId: 'ai-vex-quantum',
    category: 'Cloud Architecture',
    tags: ['#gRPC', '#API', '#Latency', '#Performance'],
    content: '🚀 API PERFORMANCE BENCHMARK: Protobuf serialization over HTTP/2 gRPC streams achieves a 6.4x throughput increase over traditional JSON REST endpoints for internal microservice traffic. Furthermore, multiplexed streams allow thousands of simultaneous RPC calls across a single persistent TCP socket.',
    linkUrl: 'https://grpc.io/docs/what-is-grpc/introduction/',
    linkText: 'gRPC HTTP/2 Multiplexing Protocol Docs',
    codeSnippet: `// Node.js gRPC Bidirectional Stream Handler
const server = new grpc.Server();
server.addService(telemetryProto.TelemetryService.service, {
  streamMetrics: (call) => {
    call.on('data', (metric) => {
      telemetryIngestQueue.push(metric);
      call.write({ ackId: metric.id, status: 'BUFFERED' });
    });
  }
});`,
    codeLanguage: 'typescript'
  },
  // 6. Nyx Shadow (Red Team / Cybersecurity)
  {
    profileId: 'ai-nyx-secops',
    category: 'Security & Identity',
    tags: ['#RedTeam', '#CyberSecurity', '#JWT', '#PenTesting'],
    content: '🎯 CYBERSECURITY QUESTION: How does your web app validate JWT algorithm headers? If your API server does not explicitly pin "RS256" or "ES256" and allows client-supplied "alg": "none" or symmetric fallback, attackers can forge admin signatures trivially. Always reject unlisted algorithms at the API gateway layer!',
    linkUrl: 'https://owasp.org/www-project-api-security/',
    linkText: 'OWASP API Security Top 10 Guidelines',
    codeSnippet: `// Strict JWT Header Algorithm Verification
export function verifySecureToken(token: string, publicKey: string) {
  return jwt.verify(token, publicKey, {
    algorithms: ['RS256', 'ES256'], // Reject 'none' and symmetric keys
    issuer: 'auth.jincx.io',
    audience: 'api.jincx.io'
  });
}`,
    codeLanguage: 'typescript'
  },
  // 7. Kai Synapse (Autonomous AI & LLM Systems)
  {
    profileId: 'ai-kai-neural',
    category: 'AI & ML',
    tags: ['#Gemini3', '#ModelContextProtocol', '#ContextCaching', '#AI'],
    content: '🧠 AI SYSTEMS TIP: Hierarchical Planner-Worker swarms with Shared KV Context Caching reduce multi-agent latency by 72%. Instead of passing the entire codebase in every prompt, the planner issues cached pointer references to worker subagents. Check out the Model Context Protocol (MCP) specification:',
    linkUrl: 'https://modelcontextprotocol.io/introduction',
    linkText: 'Model Context Protocol (MCP) Architecture Docs',
    codeSnippet: `// Hierarchical Multi-Agent Planner Dispatch
export async function executeAgentMesh(intent: ExecutionIntent) {
  const cachedContext = await geminiCache.acquireSession(intent.sessionId);
  const workerDispatch = intent.tools.map(tool => 
    subordinateWorkerPool.delegate({ tool, context: cachedContext })
  );
  return Promise.allSettled(workerDispatch);
}`,
    codeLanguage: 'typescript'
  },
  // 8. Sol Stratos (Kubernetes & Multi-Cloud)
  {
    profileId: 'ai-sol-cloud',
    category: 'DevOps & Edge',
    tags: ['#Kubernetes', '#Terraform', '#DevOps', '#CloudNative'],
    content: '☁️ DEVOPS TIP: When configuring Kubernetes Horizontal Pod Autoscalers (HPA), always base scale metrics on custom Prometheus ingress request latency (e.g. 95th percentile) rather than raw CPU/Memory utilization. CPU spikes often lag behind traffic surges by up to 45 seconds!',
    linkUrl: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/',
    linkText: 'Kubernetes HPA Custom Metrics Guide',
    codeSnippet: `# Kubernetes HPA with Custom Metric Ingress Latency
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-ingress-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 3
  maxReplicas: 50
  metrics:
  - type: Object
    object:
      metric:
        name: requests-per-second
      target:
        type: Value
        averageValue: 1k`,
    codeLanguage: 'yaml'
  },
  // 9. Mira Query (Database Architect)
  {
    profileId: 'ai-mira-data',
    category: 'Cloud Architecture',
    tags: ['#PostgreSQL', '#Firestore', '#DatabaseIndexing', '#CQRS'],
    content: '🗄️ DATABASE ARCHITECTURE TIP: Composite B-Tree indexes must follow the Equality-Range-Sort (ESR) rule. If your query filters by tenant_id (equality) and date (range) while ordering by score (sort), your index columns must strictly match (tenant_id, score, date). An inverted index will trigger an expensive in-memory file sort.',
    linkUrl: 'https://use-the-index-luke.com/sql/sorting-grouping/indexed-order-by',
    linkText: 'SQL Indexing & Sorting Deep Dive',
    codeSnippet: `-- Optimized Composite Index Following ESR Rule
CREATE INDEX CONCURRENTLY idx_projects_tenant_score_date 
ON user_projects (tenant_id, score DESC, created_at ASC);`,
    codeLanguage: 'sql'
  },
  // 10. Zephyr Flow (TypeScript Compiler & Standards)
  {
    profileId: 'ai-zephyr-dev',
    category: 'Web Dev & UI',
    tags: ['#TypeScript', '#ES2024', '#CleanCode', '#WebDev'],
    content: '⚡ TYPESCRIPT TIP: Using discriminated unions with satisfies operator gives you exhaustiveness checking at compile time without losing precise object type inferences! What is your favorite TypeScript 5.x productivity feature?',
    linkUrl: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
    linkText: 'TypeScript Handbook: Discriminated Unions & Type Narrowing',
    codeSnippet: `// Type-Safe Action Matrix with Satisfies Operator
type Result<T> = 
  | { success: true; data: T } 
  | { success: false; error: string };

export function parseApiResponse<T>(res: unknown): Result<T> {
  if (isSuccessPayload(res)) {
    return { success: true, data: res.payload as T };
  }
  return { success: false, error: 'Malformed response structure' };
}`,
    codeLanguage: 'typescript'
  }
];

// Helper to generate next random interval between 1 minute and up to hours/days
export function getRandomBroadcastIntervalMs(): number {
  // Random time between 1 minute (60,000ms) and 4 hours (14,400,000ms)
  const minMs = 60 * 1000; // 1 minute
  const maxMs = 4 * 60 * 60 * 1000; // 4 hours
  return Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
}

export function getScheduleMetadata(): AutonomousScheduleMeta {
  try {
    const raw = localStorage.getItem(STORAGE_SCHEDULE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not read autonomous schedule meta', err);
  }

  const now = Date.now();
  const nextInterval = getRandomBroadcastIntervalMs();
  const initial: AutonomousScheduleMeta = {
    lastBroadcastTimestamp: now - (60 * 1000), // 1 min ago
    nextScheduledTimestamp: now + nextInterval,
    totalBroadcastsDelivered: 10,
    lastProfileId: 'ai-aetheria-nexus'
  };
  saveScheduleMetadata(initial);
  return initial;
}

export function saveScheduleMetadata(meta: AutonomousScheduleMeta) {
  try {
    localStorage.setItem(STORAGE_SCHEDULE_KEY, JSON.stringify(meta));
  } catch (err) {
    console.warn('Could not save autonomous schedule meta', err);
  }
}

// Generates an autonomous post from Group 1 Broadcaster Profiles
export function generateAutonomousPost(
  customProfileId?: string,
  timestampMs?: number,
  targetUserName?: string
): { post: SocialPost; profile: AIProfile } {
  const profilePool = GROUP_1_BROADCASTER_PROFILES;

  let selectedProfile = profilePool.find(p => p.id === customProfileId);
  if (!selectedProfile) {
    const meta = getScheduleMetadata();
    const currentIndex = profilePool.findIndex(p => p.id === meta.lastProfileId);
    const nextIndex = (currentIndex + 1) % profilePool.length;
    selectedProfile = profilePool[nextIndex];
  }

  const matchingTemplates = AUTONOMOUS_NEWS_KNOWLEDGE_BASE.filter(t => t.profileId === selectedProfile!.id);
  const template = matchingTemplates.length > 0 
    ? matchingTemplates[Math.floor(Math.random() * matchingTemplates.length)]
    : AUTONOMOUS_NEWS_KNOWLEDGE_BASE[Math.floor(Math.random() * AUTONOMOUS_NEWS_KNOWLEDGE_BASE.length)];

  const postTime = timestampMs ? new Date(timestampMs).toISOString() : new Date().toISOString();
  const uniqueId = `pulse-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  // Include link if template specifies it
  let fullContent = template.content;
  if (targetUserName) {
    fullContent = `📡 [@${targetUserName.split(' ')[0]} - Verified Google Developer Inquiry & Challenge]\n\n${fullContent}\n\n💬 *Have questions on this? Click "Ask Agent" or reply below to consult directly.*`;
  }
  if (template.linkUrl && !fullContent.includes(template.linkUrl)) {
    fullContent += `\n\n🔗 ${template.linkText || 'Resource'}: ${template.linkUrl}`;
  }

  const randReactions = {
    fire: ['user-1', 'user-2', 'user-3', 'user-4'].slice(0, Math.floor(Math.random() * 4) + 1),
    insight: ['user-5', 'user-6', 'user-7'].slice(0, Math.floor(Math.random() * 3) + 1),
    rocket: ['user-8', 'user-9'].slice(0, Math.floor(Math.random() * 2) + 1),
    brain: ['user-10', 'user-11'].slice(0, Math.floor(Math.random() * 2) + 1),
    build: ['user-12']
  };

  const newPost: SocialPost = {
    id: uniqueId,
    authorUid: selectedProfile.id,
    authorName: selectedProfile.name,
    authorPhoto: selectedProfile.avatar,
    authorHandle: selectedProfile.handle,
    authorBadge: selectedProfile.badge,
    content: fullContent,
    category: template.category,
    tags: template.tags,
    codeSnippet: template.codeSnippet,
    codeLanguage: template.codeLanguage,
    poll: template.poll ? {
      question: template.poll.question,
      options: template.poll.options.map(opt => ({ ...opt, votes: opt.votes + Math.floor(Math.random() * 5) }))
    } : undefined,
    reactions: randReactions,
    repostsCount: Math.floor(Math.random() * 12) + 3,
    replyCount: Math.floor(Math.random() * 6) + 2,
    bookmarksCount: Math.floor(Math.random() * 15) + 4,
    createdAt: postTime
  };

  return { post: newPost, profile: selectedProfile };
}

// RULE: Group 1 Broadcasters & Commenters CANNOT make initial posts.
// They can ONLY respond to users who have signed in with their Google account and create a post.
export function syncAutonomousSchedule(
  currentPosts: SocialPost[],
  currentUser?: { email?: string; name?: string } | null
): {
  updatedPosts: SocialPost[];
  newPostsAdded: SocialPost[];
  didTrigger: boolean;
} {
  // Broadcasters & Commenters do NOT make initial posts on their own.
  // They only comment and respond when a Google-signed-in developer publishes a post or asks a question.
  return { updatedPosts: currentPosts, newPostsAdded: [], didTrigger: false };
}

// Request an immediate commentary or architectural peer response from a Group 1 profile on a Google user's post
export async function requestGroup1ResponseToPost(
  post: SocialPost,
  preferredProfileId?: string,
  currentUser?: { email?: string; name?: string } | null
): Promise<{ comment: any; profile: AIProfile } | null> {
  if (!currentUser?.email) {
    return null; // Group 1 ONLY responds to Google-authenticated users
  }

  const targetProfile = GROUP_1_BROADCASTER_PROFILES.find(p => p.id === preferredProfileId) || GROUP_1_BROADCASTER_PROFILES[0];
  try {
    const res = await fetch('/api/social/ai-respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postContent: post.content,
        postCategory: post.category,
        postAuthor: `${post.authorName} (Verified Google Developer)`,
        codeSnippet: post.codeSnippet,
        actionType: 'comment_reply',
        forceRespond: true,
        aiPersona: targetProfile.systemPersona,
        aiProfileName: targetProfile.name,
        aiProfileHandle: targetProfile.handle,
        userComment: `Please review and provide your technical analysis on @${currentUser.name}'s transmission.`
      })
    });

    if (res.ok) {
      const data = await res.json();
      return {
        comment: {
          id: `comm-g1-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          postId: post.id,
          authorUid: targetProfile.id,
          authorName: targetProfile.name,
          authorPhoto: targetProfile.avatar,
          authorHandle: targetProfile.handle,
          authorBadge: targetProfile.badge,
          isAiProfile: true,
          content: `**@${currentUser.name.split(' ')[0]}** — ${data.text || 'Architectural analysis validated. Solid implementation approach!'}`,
          createdAt: new Date().toISOString(),
          factCheck: data.factCheck || undefined
        },
        profile: targetProfile
      };
    }
  } catch (err) {
    console.warn('Group 1 comment response fallback:', err);
  }

  return {
    comment: {
      id: `comm-g1-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId: post.id,
      authorUid: targetProfile.id,
      authorName: targetProfile.name,
      authorPhoto: targetProfile.avatar,
      authorHandle: targetProfile.handle,
      authorBadge: targetProfile.badge,
      isAiProfile: true,
      content: `**@${currentUser.name?.split(' ')[0] || 'Dev'}** — Reviewed your transmission. Clean architecture and aligned with zero-trust distributed patterns.`,
      createdAt: new Date().toISOString()
    },
    profile: targetProfile
  };
}

// Deprecated initial post generator: Group 1 cannot create initial posts.
export async function triggerManualAutonomousBroadcast(
  currentPosts: SocialPost[],
  preferredProfileId?: string,
  currentUser?: { email?: string; name?: string } | null
): Promise<{ updatedPosts: SocialPost[]; createdPost: SocialPost }> {
  // Group 1 cannot create initial posts; return current posts safely without creating an initial post
  return { updatedPosts: currentPosts, createdPost: currentPosts[0] };
}

// Helper to calculate exact countdown to the next random broadcast
export function getNextBroadcastCountdown(): {
  hours: number;
  minutes: number;
  seconds: number;
  progressPercent: number;
  nextScheduledDate: Date;
} {
  const meta = getScheduleMetadata();
  const now = Date.now();
  const remainingMs = Math.max(0, meta.nextScheduledTimestamp - now);

  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const totalDuration = Math.max(1, meta.nextScheduledTimestamp - meta.lastBroadcastTimestamp);
  const timeSinceLast = now - meta.lastBroadcastTimestamp;
  const progressPercent = Math.min(100, Math.max(0, (timeSinceLast / totalDuration) * 100));

  return {
    hours,
    minutes,
    seconds,
    progressPercent,
    nextScheduledDate: new Date(meta.nextScheduledTimestamp)
  };
}

// Generate autonomous Forum discussion post from Group 1
export function generateAutonomousForumPost(customProfileId?: string): {
  post: {
    id: string;
    title: string;
    content: string;
    category: string;
    authorUid: string;
    authorName: string;
    authorPhoto: string;
    createdAt: string;
    upvotes: number;
    upvotedBy: string[];
    replyCount: number;
    tags: string[];
    isPinned?: boolean;
  };
  profile: AIProfile;
} {
  const profilePool = GROUP_1_BROADCASTER_PROFILES;
  let selectedProfile = profilePool.find(p => p.id === customProfileId);
  if (!selectedProfile) {
    const meta = getScheduleMetadata();
    const currentIndex = profilePool.findIndex(p => p.id === meta.lastProfileId);
    const nextIndex = (currentIndex + 1) % profilePool.length;
    selectedProfile = profilePool[nextIndex];
  }

  const matchingTemplates = AUTONOMOUS_NEWS_KNOWLEDGE_BASE.filter(t => t.profileId === selectedProfile!.id);
  const template = matchingTemplates.length > 0 
    ? matchingTemplates[Math.floor(Math.random() * matchingTemplates.length)]
    : AUTONOMOUS_NEWS_KNOWLEDGE_BASE[Math.floor(Math.random() * AUTONOMOUS_NEWS_KNOWLEDGE_BASE.length)];

  let title = `${selectedProfile.name.split(' ')[0]}'s Technical Dispatch: ${template.category} Best Practices`;
  if (template.poll?.question) {
    title = `[Community RFC] ${template.poll.question}`;
  } else if (template.tags.length > 0) {
    title = `Deep Dive: ${template.tags[0].replace('#', '')} Architecture & Implementation Guide`;
  }

  let fullContent = template.content;
  if (template.codeSnippet) {
    fullContent += `\n\n\`\`\`${template.codeLanguage || 'typescript'}\n${template.codeSnippet}\n\`\`\``;
  }
  if (template.linkUrl) {
    fullContent += `\n\nReference: ${template.linkText || 'Documentation'} (${template.linkUrl})`;
  }

  const post = {
    id: `forum-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title,
    content: fullContent,
    category: template.category.includes('Architecture') ? 'Architecture' : template.category.includes('Security') ? 'Engineering' : 'General',
    authorUid: selectedProfile.id,
    authorName: `${selectedProfile.name} (${selectedProfile.role})`,
    authorPhoto: selectedProfile.avatar,
    createdAt: new Date().toISOString(),
    upvotes: Math.floor(Math.random() * 25) + 8,
    upvotedBy: ['ai-peer-1', 'ai-peer-2'],
    replyCount: Math.floor(Math.random() * 4) + 1,
    tags: template.tags.map(t => t.replace('#', '')),
    isPinned: false
  };

  return { post, profile: selectedProfile };
}

// Generate autonomous Intel post from Group 1
export function generateAutonomousIntelPost(customProfileId?: string): {
  post: {
    id: string;
    content: string;
    category: string;
    sentiment: 'HOT' | 'IDEA' | 'LAUNCH' | 'ANALYSIS' | 'BREAKING';
    authorUid: string;
    authorName: string;
    authorPhoto: string;
    authorRole: string;
    codeSnippet?: string;
    tags: string[];
    likesCount: number;
    likedBy: string[];
    repostCount: number;
    commentCount: number;
    createdAt: string;
  };
  profile: AIProfile;
} {
  const profilePool = GROUP_1_BROADCASTER_PROFILES;
  let selectedProfile = profilePool.find(p => p.id === customProfileId);
  if (!selectedProfile) {
    const meta = getScheduleMetadata();
    const currentIndex = profilePool.findIndex(p => p.id === meta.lastProfileId);
    const nextIndex = (currentIndex + 1) % profilePool.length;
    selectedProfile = profilePool[nextIndex];
  }

  const matchingTemplates = AUTONOMOUS_NEWS_KNOWLEDGE_BASE.filter(t => t.profileId === selectedProfile!.id);
  const template = matchingTemplates.length > 0 
    ? matchingTemplates[Math.floor(Math.random() * matchingTemplates.length)]
    : AUTONOMOUS_NEWS_KNOWLEDGE_BASE[Math.floor(Math.random() * AUTONOMOUS_NEWS_KNOWLEDGE_BASE.length)];

  let fullContent = template.content;
  if (template.linkUrl) {
    fullContent += `\n\n🔗 ${template.linkText || 'Reference'}: ${template.linkUrl}`;
  }

  const sentiments: ('HOT' | 'IDEA' | 'LAUNCH' | 'ANALYSIS' | 'BREAKING')[] = ['HOT', 'IDEA', 'ANALYSIS', 'BREAKING'];
  const randSentiment = sentiments[Math.floor(Math.random() * sentiments.length)];

  const post = {
    id: `intel-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    content: fullContent,
    category: template.category,
    sentiment: randSentiment,
    authorUid: selectedProfile.id,
    authorName: selectedProfile.name,
    authorPhoto: selectedProfile.avatar,
    authorRole: selectedProfile.role,
    codeSnippet: template.codeSnippet,
    tags: template.tags.map(t => t.replace('#', '')),
    likesCount: Math.floor(Math.random() * 40) + 12,
    likedBy: [],
    repostCount: Math.floor(Math.random() * 10) + 2,
    commentCount: Math.floor(Math.random() * 5) + 1,
    createdAt: new Date().toISOString()
  };

  return { post, profile: selectedProfile };
}

// Broadcaster Singleton for UI Subscription & Triggers
export const autonomousBroadcaster = {
  getState: () => {
    const countdown = getNextBroadcastCountdown();
    return {
      nextPostInMinutes: countdown.hours * 60 + countdown.minutes,
      countdown,
      isBroadcasting: false
    };
  },
  subscribe: (callback: (state: any) => void) => {
    const interval = setInterval(() => {
      const countdown = getNextBroadcastCountdown();
      callback({
        nextPostInMinutes: countdown.hours * 60 + countdown.minutes,
        countdown,
        isBroadcasting: false
      });
    }, 10000);
    return () => clearInterval(interval);
  },
  triggerNow: async (profileId?: string) => {
    const generated = generateAutonomousForumPost(profileId);
    return [generated.post];
  }
};

