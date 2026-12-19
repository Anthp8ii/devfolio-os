import { LearningVideo } from '../types';

export const INITIAL_LEARNING_VIDEOS: LearningVideo[] = [
  {
    id: 'vid-cloud-arch-01',
    title: 'Cloud Architecture & Multi-Region Resiliency Blueprint',
    description: 'Deep architectural walkthrough designing fault-tolerant, multi-region Google Cloud & AWS topologies with global load balancing, Anycast routing, and automatic cross-region failover.',
    category: 'Cloud Architecture',
    videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000&q=80',
    duration: '38:20',
    level: 'Architect',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 3840,
    matchScore: 99,
    tags: ['GCP', 'AWS', 'Multi-Region', 'High Availability', 'Architecture'],
    createdAt: '2026-03-15T14:30:00Z',
    isFeatured: true,
    resources: [
      { title: 'Architecture Topology Diagram (PDF)', url: '#' },
      { title: 'Terraform Multi-Region Config Specs', url: '#' }
    ]
  },
  {
    id: 'vid-zero-trust-02',
    title: 'Zero-Trust Security & Firestore ABAC Rules Hardening',
    description: 'Master Attribute-Based Access Control (ABAC), path sanitization, and the 8 pillars of hardened security rules to make databases mathematically impervious to update gaps.',
    category: 'Cybersecurity',
    videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1000&q=80',
    duration: '42:15',
    level: 'Advanced',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 2910,
    matchScore: 98,
    tags: ['Zero-Trust', 'Firestore Rules', 'ABAC', 'IAM', 'Security'],
    createdAt: '2026-04-02T10:15:00Z',
    isFeatured: true,
    resources: [
      { title: 'Security Rules Testing Suite (TypeScript)', url: '#' },
      { title: 'Zero-Trust Verification Checklist', url: '#' }
    ]
  },
  {
    id: 'vid-ai-agents-03',
    title: 'Autonomous Multi-Agent Swarms & Gemini 3 Orchestration',
    description: 'Learn how to construct autonomous AI agent teams that delegate sub-tasks, execute tools with strict schemas, and generate complex software systems in real time.',
    category: 'AI & Autonomous Systems',
    videoUrl: 'https://www.youtube.com/embed/AkFi90lZ4L0',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&q=80',
    duration: '51:00',
    level: 'Architect',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 4720,
    matchScore: 99,
    tags: ['Gemini 3', 'Multi-Agent', 'Function Calling', 'Autonomous AI', 'TypeScript'],
    createdAt: '2026-05-18T18:00:00Z',
    isFeatured: true,
    resources: [
      { title: 'Agent Swarm Coordination Protocol', url: '#' },
      { title: 'Tool Schema Definitions & Prompts', url: '#' }
    ]
  },
  {
    id: 'vid-k8s-prod-04',
    title: 'Kubernetes Production Clusters: Ingress, Service Mesh & Istio',
    description: 'Step-by-step masterclass configuring Google Kubernetes Engine (GKE) clusters with Istio service mesh, mutual TLS (mTLS), canary deployments, and Prometheus telemetry.',
    category: 'DevOps & Kubernetes',
    videoUrl: 'https://www.youtube.com/embed/7V8nZ7e7Q5U',
    thumbnailUrl: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=1000&q=80',
    duration: '47:30',
    level: 'Advanced',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 3180,
    matchScore: 97,
    tags: ['Kubernetes', 'Istio', 'GKE', 'mTLS', 'DevOps'],
    createdAt: '2026-06-10T12:00:00Z',
    isFeatured: true,
    resources: [
      { title: 'Kube Manifests & Helm Charts', url: '#' },
      { title: 'Canary Deployment Pipeline Script', url: '#' }
    ]
  },
  {
    id: 'vid-react19-fluid-05',
    title: 'Modern Full-Stack React 19: Fluid UI & Real-Time State',
    description: 'Architecting high-performance web applications with React 19 hooks, optimistic mutations, server sync, and physics-driven micro-interactions without dropped frames.',
    category: 'Full-Stack Engineering',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1000&q=80',
    duration: '35:45',
    level: 'Intermediate',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 5200,
    matchScore: 96,
    tags: ['React 19', 'TypeScript', 'Tailwind', 'Motion', 'State Management'],
    createdAt: '2026-07-22T09:30:00Z',
    isFeatured: false,
    resources: [
      { title: 'Interactive Component Library Code', url: '#' },
      { title: 'Optimistic UI Patterns Guide', url: '#' }
    ]
  },
  {
    id: 'vid-sre-triage-06',
    title: 'Enterprise Incident Triage & High-Availability SRE Protocols',
    description: 'Inside the war room: analyzing distributed system telemetry, diagnosing memory leaks, isolating cascading failures, and executing zero-downtime hot-patching.',
    category: 'Systems & OS',
    videoUrl: 'https://www.youtube.com/embed/AkFi90lZ4L0',
    thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&q=80',
    duration: '44:10',
    level: 'Architect',
    authorEmail: 'anthonypatejr@gmail.com',
    authorName: 'Anthony Pate II',
    viewsCount: 2650,
    matchScore: 98,
    tags: ['SRE', 'Incident Management', 'Observability', 'Linux', 'Troubleshooting'],
    createdAt: '2026-08-05T16:20:00Z',
    isFeatured: false,
    resources: [
      { title: 'Incident Response Runbook Template', url: '#' },
      { title: 'Post-Mortem Analysis Framework', url: '#' }
    ]
  }
];

export const VIDEO_CATEGORIES = [
  'All Masterclasses',
  'Cloud Architecture',
  'Cybersecurity',
  'AI & Autonomous Systems',
  'DevOps & Kubernetes',
  'Full-Stack Engineering',
  'Systems & OS'
];
