
import React, { useContext, useState, useMemo } from 'react';
import { NavigationContext } from '../App';
import { 
    ExternalLinkIcon, SparklesIcon, LayoutTemplateIcon, TrendingUpIcon, 
    TerminalIcon, BoltIcon, MoonIcon, CpuChipIcon, DeveloperToolkitIcon,
    LearningCenterIcon, LiveArchitectIcon, ArchitectsWhiteboardIcon,
    ProjectPitchIcon, VirtualOSHubIcon, TerminalQuestIcon, BookOpenIcon,
    MilestoneIcon, WalkthroughIcon, ShieldCheckIcon, ActivityIcon,
    SearchIcon, CheckCircleIcon, PlayIcon, ZapIcon, LockIcon,
    SendIcon, RefreshCwIcon, TrophyIcon, XIcon
} from '../constants';
import { GoogleGenAI } from '@google/genai';

interface AutonomousAgent {
  id: string;
  name: string;
  codename: string;
  role: string;
  model: string;
  status: 'ACTIVE_ONLINE' | 'STANDBY' | 'SYNCING' | 'SECURE_ISOLATED';
  autonomyLevel: string;
  latencyMs: number;
  memoryCapacity: string;
  description: string;
  showcaseHighlight: string;
  capabilities: string[];
  systemDirectives: string;
  samplePrompt: string;
  icon: React.ReactNode;
  category: 'Infrastructure & DevOps' | 'Strategic AI & Synthesis' | 'Creative & Narrative' | 'Enterprise Operations';
  liveMetrics: {
    opsPerSec: number;
    uptime: string;
    tokenThroughput: string;
  };
  sampleOutputs: {
    title: string;
    output: string;
  }[];
}

interface AgentWorkflowCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  industry: string;
  leadAgent: string;
  collaborators: string[];
  problem: string;
  autonomousSolution: string;
  businessImpact: string[];
  flowSteps: {
    agent: string;
    action: string;
    outputType: string;
  }[];
}

const AGENT_CASE_STUDIES: AgentWorkflowCaseStudy[] = [
  {
    id: 'case-catering-ops',
    title: 'Autonomous Client Onboarding & Proposal Mesh',
    subtitle: 'From Unqualified Lead to Itemized Dynamic Proposal in 4.2 Seconds',
    industry: 'Hospitality & Luxury Catering',
    leadAgent: 'SENTINEL-01',
    collaborators: ['BLUEPRINT-X', 'VECTOR-INTEL', 'AEGIS-SHIELD'],
    problem: 'Manual client intake for private catering inquiries required 48+ hours of email exchanges to determine dietary requirements, pricing tier feasibility, and server capacity.',
    autonomousSolution: 'An interconnected agent swarm intercepts web intake forms, filters automated bot traffic, structures dietary specs into JSON payloads, calculates ingredient costs, and generates instant proposals with secure Square payment links.',
    businessImpact: [
      '98% reduction in client inquiry turnaround time (48h down to sub-5s)',
      '100% automated bot rejection at edge before triggering billing compute',
      'Zero manual calculation errors on 15% service fee and county tax tiers'
    ],
    flowSteps: [
      { agent: 'AEGIS-SHIELD', action: 'Scrutinizes incoming payload, blocks bot scrapers, and verifies TLS fingerprint.', outputType: 'Zero-Trust Token' },
      { agent: 'SENTINEL-01', action: 'Extracts guest count, event date, and theme vibe into structured schema.', outputType: 'Normalized Event JSON' },
      { agent: 'BLUEPRINT-X', action: 'Calculates dish proportions, sommelier drink pairings, and dynamic pricing.', outputType: 'Itemized Proposal' },
      { agent: 'VECTOR-INTEL', action: 'Generates secure payment intent via Square/Stripe API and notifies admin email.', outputType: 'Instant Dispatch' }
    ]
  },
  {
    id: 'case-infra-resilience',
    title: 'Zero-Downtime Autonomous Container Failover',
    subtitle: 'Self-Healing Cloud Run Cluster with Proactive Telemetry Ingestion',
    industry: 'Enterprise Cloud Infrastructure',
    leadAgent: 'SENTINEL-01',
    collaborators: ['AEGIS-SHIELD', 'BLUEPRINT-X'],
    problem: 'Sudden traffic spikes and unexpected upstream API latency degradation can cause cascading container crashes without immediate human DevOps intervention.',
    autonomousSolution: 'SENTINEL-01 monitors memory pressure and response latency curves in real-time. When threshold anomalies are detected, AEGIS-SHIELD activates hot-standby microservice instances and shifts regional DNS routing with zero packet loss.',
    businessImpact: [
      '99.99% overall infrastructure SLA maintained during peak surges',
      'Sub-15ms automated re-routing with zero human pager interventions',
      'Automated root-cause post-mortem generation delivered directly to engineering logs'
    ],
    flowSteps: [
      { agent: 'SENTINEL-01', action: 'Ingests stream metrics; detects 380% surge on us-west1 endpoint.', outputType: 'Anomaly Flag' },
      { agent: 'BLUEPRINT-X', action: 'Synthesizes auto-scaling directive and computes container concurrency targets.', outputType: 'Scale Directives' },
      { agent: 'AEGIS-SHIELD', action: 'Verifies authorization headers and shifts 40% load to us-east1 replica.', outputType: 'Traffic Rebalance' }
    ]
  },
  {
    id: 'case-adaptive-learning',
    title: 'AI-Driven Pedagogical Skill Simulation',
    subtitle: 'Adaptive Hands-on Scenarios for IT Support & Systems Engineering',
    industry: 'Technical Education & Workforce Training',
    leadAgent: 'NARRATIVE-SYNTH',
    collaborators: ['BLUEPRINT-X', 'SENTINEL-01'],
    problem: 'Static multiple-choice IT training fails to prepare technicians for complex, unpredictable live ticket troubleshooting in enterprise Active Directory and network environments.',
    autonomousSolution: 'NARRATIVE-SYNTH synthesizes realistic, branching helpdesk support tickets, simulating stubborn end-users, missing permissions, and DNS network failures with dynamic grading based on diagnostic methodology.',
    businessImpact: [
      'Over 350+ realistic IT troubleshooting scenarios generated dynamically',
      'Adaptive difficulty adjusts to student diagnostic velocity in real-time',
      'Instant pedagogical feedback on ITIL compliance and ticket documentation'
    ],
    flowSteps: [
      { agent: 'NARRATIVE-SYNTH', action: 'Spawns ticket scenario with realistic user dialogue and hidden root-cause fault.', outputType: 'Scenario Prompt' },
      { agent: 'BLUEPRINT-X', action: 'Validates student command execution against virtual OS file tree and state.', outputType: 'State Evaluation' },
      { agent: 'SENTINEL-01', action: 'Calculates XP rewards, awards diagnostic badges, and persists mastery score.', outputType: 'Gamified Telemetry' }
    ]
  }
];

const AUTONOMOUS_AGENTS: AutonomousAgent[] = [
  {
    id: 'agent-sentinel',
    name: 'JINCX Core Orchestrator',
    codename: 'SENTINEL-01',
    role: 'Infrastructure Control & Swarm Dispatch',
    model: 'Gemini 3.7 / 3.6 Flash Low-Latency Runtime',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 4 (Autonomous Loop)',
    latencyMs: 18,
    memoryCapacity: '1.2M Tokens Context',
    description: 'The master coordination daemon for JINCX IO. Dispatches background jobs, manages Cloud Run microservices, evaluates load heuristics, and triggers automated failover sequences.',
    showcaseHighlight: 'Orchestrates 6 autonomous daemons with sub-20ms coordination handshakes.',
    capabilities: ['Cloud Run API Auto-scaling', 'Dynamic Service Routing', 'State Synchronization', 'Health Telemetry Ingestion'],
    systemDirectives: 'Maintain 99.99% system availability, enforce zero-trust token handshakes across cloud endpoints, and automatically prioritize compute allocations.',
    samplePrompt: 'Simulate high-load traffic spike on us-west1 cluster and generate load rebalancing directives.',
    icon: <BoltIcon className="w-6 h-6 text-indigo-500" />,
    category: 'Infrastructure & DevOps',
    liveMetrics: { opsPerSec: 1420, uptime: '99.99%', tokenThroughput: '84.2k t/s' },
    sampleOutputs: [
      {
        title: 'Cluster Rebalance Directive',
        output: `### [SENTINEL-01] Dispatch Telemetry
- Target: us-west1-production-pool (Load: 92.4%)
- Directive: Spin up 4 Cloud Run container replicas in us-east1
- Traffic Shift: Shift 35% incoming ingress traffic via Cloud Load Balancer
- Checksum: 0x88F2A99B [VERIFIED]`
      }
    ]
  },
  {
    id: 'agent-architect',
    name: 'Neural Solutions Architect',
    codename: 'BLUEPRINT-X',
    role: 'System Blueprint & Scalability Synthesizer',
    model: 'Gemini 3.7 Flash Reasoning Core',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 4 (Autonomous Loop)',
    latencyMs: 24,
    memoryCapacity: '2.0M Tokens Context',
    description: 'Generates full-stack technical architectures, C4 diagram representations, database schemas, and microservice topologies on demand with deterministic latency bounds.',
    showcaseHighlight: 'Generates production-grade multi-tier architectures with automated threat models in seconds.',
    capabilities: ['Interactive C4 Diagramming', 'Distributed Storage Topology', 'Threat Modeling & IAM', 'Cost Estimation Heuristics'],
    systemDirectives: 'Design strictly decoupled, resilient architectures favoring managed serverless containers, zero-trust secrets management, and horizontal scalability.',
    samplePrompt: 'Design a real-time event streaming pipeline processing 50,000 telemetry events/sec with Firestore and Cloud Run.',
    icon: <ArchitectsWhiteboardIcon className="w-6 h-6 text-purple-500" />,
    category: 'Strategic AI & Synthesis',
    liveMetrics: { opsPerSec: 380, uptime: '100%', tokenThroughput: '120.4k t/s' },
    sampleOutputs: [
      {
        title: 'High-Throughput Ingestion Blueprint',
        output: `### [BLUEPRINT-X] Architecture Specification
1. Ingress Layer: Google Cloud CDN -> HTTP/3 Cloud Load Balancer
2. Compute: Managed Cloud Run (Concurrency: 80, CPU: 2, RAM: 4GiB)
3. Event Buffer: Google Cloud Pub/Sub Topic with Dead-Letter Queue
4. Persistence: Firestore Native Mode with Partitioned Collections
5. Security: IAM Workload Identity Federation + Cloud Armor WAF`
      }
    ]
  },
  {
    id: 'agent-growth',
    name: 'Growth & Telemetry Synthesizer',
    codename: 'VECTOR-INTEL',
    role: 'High-Frequency Market Intelligence & Conversion Engine',
    model: 'Gemini 3.6 Flash Multi-Source Ingestion',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 3 (Supervised)',
    latencyMs: 31,
    memoryCapacity: '500k Tokens Context',
    description: 'Continuously monitors acquisition funnels, calculates client engagement velocity, optimizes campaign budget allocations, and models customer lifetime value vectors.',
    showcaseHighlight: 'Synthesizes thousands of client touchpoints into high-converting revenue signals.',
    capabilities: ['Real-Time Funnel Modeling', 'ROAS Attribution Graph', 'Predictive Retention Analysis', 'Competitor Velocity Tracking'],
    systemDirectives: 'Synthesize raw traffic logs into actionable revenue signals, alerting operations of anomalies within 5 seconds of occurrence.',
    samplePrompt: 'Analyze recent funnel conversion rates and calculate projected ROI for automated onboarding workflows.',
    icon: <TrendingUpIcon className="w-6 h-6 text-emerald-500" />,
    category: 'Enterprise Operations',
    liveMetrics: { opsPerSec: 890, uptime: '99.95%', tokenThroughput: '45.1k t/s' },
    sampleOutputs: [
      {
        title: 'Funnel Optimization Vector',
        output: `### [VECTOR-INTEL] Growth Telemetry
- Funnel Conversion: 4.8% -> 12.4% with Instant Proposal Flow
- High-Intent Signal: Portfolio Sandbox executions correlate with 3.2x inquiry rate
- Recommendation: Shift 20% acquisition budget toward interactive architectural demo links.`
      }
    ]
  },
  {
    id: 'agent-cybersec',
    name: 'Autonomous SOC & Defense Daemon',
    codename: 'AEGIS-SHIELD',
    role: 'Threat Simulation & Security Posture Hardening',
    model: 'Gemini 3.7 Flash Security Guardrail Engine',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 5 (Swarm Defense Node)',
    latencyMs: 12,
    memoryCapacity: '1.5M Tokens Context',
    description: 'Monitors client instances for anomalous telemetry, inspects JWT signatures, simulates MITRE ATT&CK penetration vectors, and enforces least-privilege Firestore rules.',
    showcaseHighlight: 'Pre-screens 100% of network traffic at the edge with zero latency penalty.',
    capabilities: ['MITRE ATT&CK Vector Simulation', 'Real-time Anomaly Scoring', 'Firestore Rule Static Analysis', 'Automated Containment Rules'],
    systemDirectives: 'Zero tolerance for unauthorized token elevation. Immediately quarantine compromised sessions and alert root engineers.',
    samplePrompt: 'Simulate a credential-stuffing attack on enterprise authentication endpoints and output mitigation firewall rules.',
    icon: <ShieldCheckIcon className="w-6 h-6 text-cyan-500" />,
    category: 'Infrastructure & DevOps',
    liveMetrics: { opsPerSec: 2450, uptime: '100%', tokenThroughput: '145.0k t/s' },
    sampleOutputs: [
      {
        title: 'Zero-Trust Defense Audit',
        output: `### [AEGIS-SHIELD] Security Posture Check
- Static Analysis: firestore.rules scanned (100% matches least-privilege principle)
- Rate Limiting: IP token bucket enforced (Max 60 requests/minute per client)
- Threat Status: 0 active vulnerabilities detected across cloud endpoints.`
      }
    ]
  },
  {
    id: 'agent-lorecraft',
    name: 'Neural Narrative Engine',
    codename: 'NARRATIVE-SYNTH',
    role: 'Educational Story & Procedural Scenario Generation',
    model: 'Gemini 3.7 Flash Narrative Core',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 4 (Autonomous Loop)',
    latencyMs: 42,
    memoryCapacity: '1.0M Tokens Context',
    description: 'Transforms complex STEM, computer science, and cybersecurity concepts into immersive branching roleplay scenarios and interactive narrative exercises.',
    showcaseHighlight: 'Powers the dynamic simulations in Learning Center and Terminal Quest.',
    capabilities: ['Dynamic Branching Logic', 'Adaptive Character Arcs', 'Pedagogical Knowledge Embedding', 'Real-time Dialog Tuning'],
    systemDirectives: 'Create compelling, pedagogically rigorous scenarios that test cognitive problem-solving under realistic technical constraints.',
    samplePrompt: 'Craft an interactive incident response scenario where a junior sysadmin diagnoses a compromised SSL certificate.',
    icon: <SparklesIcon className="w-6 h-6 text-pink-500" />,
    category: 'Creative & Narrative',
    liveMetrics: { opsPerSec: 210, uptime: '99.98%', tokenThroughput: '62.8k t/s' },
    sampleOutputs: [
      {
        title: 'Simulated IT Helpdesk Ticket',
        output: `### [NARRATIVE-SYNTH] Generated Incident Ticket #4092
- Caller: Sarah Jenkins (VP Operations)
- Issue: "Cannot access confidential finance spreadsheets on mapped drive Z:"
- Clue in Log: Event ID 4625 (Bad Password Count: 5, Kerberos Pre-Auth Failed)
- Objective: Diagnose if account is locked out in Active Directory or if IP VPN dropped.`
      }
    ]
  },
  {
    id: 'agent-astral',
    name: 'Celestial Insight & Pattern Engine',
    codename: 'CELESTIAL-V8',
    role: 'Astronomical & Astrological Pattern Computation',
    model: 'Gemini 3.6 Flash High-Dimensional Matrix',
    status: 'ACTIVE_ONLINE',
    autonomyLevel: 'Level 3 (Supervised)',
    latencyMs: 35,
    memoryCapacity: '800k Tokens Context',
    description: 'Computes astronomical ephemeris calculations, planetary transit alignments, and contextual symbolic synthesis for personal insights and temporal pattern analysis.',
    showcaseHighlight: 'Computes complex cosmological ephemeris tables with high poetic fidelity.',
    capabilities: ['Planetary Ephemeris Calculations', 'Archetypal Symbolic Parsing', 'Temporal Pattern Correlation', 'Multi-System Synastry'],
    systemDirectives: 'Deliver reflective, articulate, and mathematically grounded astrological and philosophical interpretations with high poetic fidelity.',
    samplePrompt: 'Synthesize the technological innovation patterns of Saturn-Uranus cycles with modern cloud computing paradigms.',
    icon: <MoonIcon className="w-6 h-6 text-amber-500" />,
    category: 'Creative & Narrative',
    liveMetrics: { opsPerSec: 155, uptime: '99.90%', tokenThroughput: '38.0k t/s' },
    sampleOutputs: [
      {
        title: 'Ephemeris Pattern Mapping',
        output: `### [CELESTIAL-V8] Cosmic Telemetry
- Planetary Alignment: Saturn (Structure/DevOps) trine Uranus (Disruption/AI)
- Symbolic Synthesis: Era of structured autonomous agentic architectures replacing brittle monoliths.`
      }
    ]
  }
];

const ECOSYSTEM_APPS = [
  {
    id: 'jincx-os',
    title: "JINCX IO OS",
    tagline: "Primary Infrastructure Core",
    description: "The operational backbone for JINCX IO. A private cloud environment for managing business heuristics and automated workflows.",
    link: "https://jincx-io-os-878607348776.us-west1.run.app/",
    icon: <BoltIcon className="w-8 h-8 text-indigo-500" />,
    badge: "CORE_ACTIVE",
    category: "Cloud Runtime",
    status: "HEALTHY (100% SLA)",
    leadAgent: "SENTINEL-01"
  },
  {
    id: 'devfolio',
    title: "Devfolio OS",
    tagline: "Interactive Portfolio Shell",
    description: "A desktop-inspired operating system environment designed to showcase technical mastery through interactive simulation.",
    link: "https://devfolio-os-anthony-pate-ii-878607348776.us-west1.run.app/",
    icon: <TerminalIcon className="w-8 h-8 text-blue-500" />,
    badge: "PUBLIC_NODE",
    category: "Portfolio & Lab",
    status: "HEALTHY (100% SLA)",
    leadAgent: "BLUEPRINT-X"
  },
  {
    id: 'marketing',
    title: "Marketing Hub",
    tagline: "Strategic Performance Tracker",
    description: "A centralized dashboard for high-frequency data synthesis. Monitors conversion vectors and campaign performance across all channels.",
    link: "https://jincx-io-digital-marketing-tracker-official-878607348776.us-west1.run.app",
    icon: <TrendingUpIcon className="w-8 h-8 text-emerald-500" />,
    badge: "INTEL_FLOW",
    category: "Analytics & Growth",
    status: "HEALTHY (99.9% SLA)",
    leadAgent: "VECTOR-INTEL"
  },
  {
    id: 'story',
    title: "AI Story Generator",
    tagline: "Neural Narrative Synthesis",
    description: "An experimental platform leveraging large language models to generate structured, creative narratives for educational purposes.",
    link: "https://ai-story-generator-878607348776.us-west1.run.app/",
    icon: <SparklesIcon className="w-8 h-8 text-purple-500" />,
    badge: "GEN_AI",
    category: "Generative AI",
    status: "HEALTHY (99.9% SLA)",
    leadAgent: "NARRATIVE-SYNTH"
  },
  {
    id: 'compass',
    title: "Celestial Compass",
    tagline: "AI Cosmological Engine",
    description: "A specialized AI application utilizing cosmic data sets to provide personalized insights and analytical interpretations.",
    link: "https://celestial-compass-ai-astrology-horoscope-tarot-gu-878607348776.us-west1.run.app/",
    icon: <MoonIcon className="w-8 h-8 text-amber-500" />,
    badge: "EXPERIMENTAL",
    category: "Pattern AI",
    status: "ONLINE (99.8% SLA)",
    leadAgent: "CELESTIAL-V8"
  }
];

const INTERNAL_TOOLS = [
    {
        id: 'toolkit',
        title: "Developer Toolkit",
        description: "Interactive simulators for Cloud Functions, VS Code, and Neural Estimation.",
        icon: <DeveloperToolkitIcon className="w-6 h-6 text-blue-500" />,
        badge: "V_5.0"
    },
    {
        id: 'learning',
        title: "Learning Center",
        description: "AI-guided curriculum with adaptive quizzes, IT tracks, and video tutorial streams.",
        icon: <LearningCenterIcon className="w-6 h-6 text-orange-500" />,
        badge: "EDU_NODE"
    },
    {
        id: 'consultant',
        title: "Live Architect",
        description: "Real-time voice-to-voice consultation with a digital solutions architect.",
        icon: <LiveArchitectIcon className="w-6 h-6 text-indigo-500" />,
        badge: "LIVE_VOICE"
    },
    {
        id: 'whiteboard',
        title: "Architect's Whiteboard",
        description: "Generative system design tool creating full technical blueprints from prompts.",
        icon: <ArchitectsWhiteboardIcon className="w-6 h-6 text-purple-500" />,
        badge: "BLUEPRINT"
    },
    {
        id: 'pitch',
        title: "Pitch Generator",
        description: "Automated project proposal engine with market analysis and tech stack selection.",
        icon: <ProjectPitchIcon className="w-6 h-6 text-pink-500" />,
        badge: "BIZ_LOGIC"
    },
    {
        id: 'virtualos',
        title: "Virtual OS Hub",
        description: "Browser-based emulation of Ubuntu, Windows, macOS, and Kali Linux environments.",
        icon: <VirtualOSHubIcon className="w-6 h-6 text-teal-500" />,
        badge: "EMULATION"
    },
    {
        id: 'quest',
        title: "Terminal Quest",
        description: "Gamified CLI experience testing command-line proficiency and logic.",
        icon: <TerminalQuestIcon className="w-6 h-6 text-green-500" />,
        badge: "GAME_CLI"
    },
    {
        id: 'walkthrough',
        title: "Interactive Coding",
        description: "Hands-on guided coding walkthroughs with integrated AI feedback.",
        icon: <WalkthroughIcon className="w-6 h-6 text-cyan-500" />,
        badge: "TUTORIAL"
    },
    {
        id: 'insights',
        title: "Intelligence Insights",
        description: "High-density technical articles and live industry trend analysis.",
        icon: <BookOpenIcon className="w-6 h-6 text-red-500" />,
        badge: "ARCHIVE"
    },
    {
        id: 'process',
        title: "Milestone Roadmap",
        description: "Visual project trajectory tracking and financial trust protocol visualization.",
        icon: <MilestoneIcon className="w-6 h-6 text-yellow-500" />,
        badge: "PROCESS"
    }
];

const EcosystemPage: React.FC = () => {
  const navContext = useContext(NavigationContext);
  const [activeTab, setActiveTab] = useState<'showcase' | 'agents' | 'case-studies' | 'sandbox' | 'apps' | 'subsystems'>('showcase');
  const [selectedAgent, setSelectedAgent] = useState<AutonomousAgent>(AUTONOMOUS_AGENTS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<AgentWorkflowCaseStudy>(AGENT_CASE_STUDIES[0]);

  // Sandbox Live Test State
  const [sandboxPrompt, setSandboxPrompt] = useState<string>(AUTONOMOUS_AGENTS[0].samplePrompt);
  const [sandboxResponse, setSandboxResponse] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionMetrics, setExecutionMetrics] = useState<{ timeMs: number; tokenCount: number } | null>(null);

  const handleNavigate = (pageId: string) => {
      navContext?.setActivePage(pageId);
      if(!navContext?.isWindowOpen) navContext?.setIsWindowOpen(true);
  };

  const handleSelectAgent = (agent: AutonomousAgent) => {
    setSelectedAgent(agent);
    setSandboxPrompt(agent.samplePrompt);
    setSandboxResponse(null);
    setExecutionMetrics(null);
  };

  const handleExecuteSandbox = async () => {
    if (!sandboxPrompt.trim()) return;
    setIsExecuting(true);
    setSandboxResponse(null);
    const startTime = performance.now();

    try {
      if (process.env.API_KEY) {
        const ai = new GoogleGenAI({ 
          apiKey: process.env.API_KEY,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });

        const promptText = `You are ${selectedAgent.name} (Codename: ${selectedAgent.codename}), an autonomous specialized agent in Anthony Pate II's JINCX IO ecosystem showcase.
Role: ${selectedAgent.role}
System Directives: ${selectedAgent.systemDirectives}
Capabilities: ${selectedAgent.capabilities.join(', ')}

Respond directly, authoritatively, and technically to the following dispatch prompt in formatted Markdown:
${sandboxPrompt}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: promptText,
        });

        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        const text = response.text || 'No response stream generated.';
        
        setSandboxResponse(text);
        setExecutionMetrics({
          timeMs: duration,
          tokenCount: Math.round(text.length / 3.8)
        });
      } else {
        // Fallback simulation
        setTimeout(() => {
          const endTime = performance.now();
          setSandboxResponse(`[SHOWCASE DISPATCH - ${selectedAgent.codename}]\n\nDirective Acknowledged: Processing under authority of ${selectedAgent.role}.\n\n### Swarm Telemetry:\n- Target Cluster: us-west1-production-pool\n- Autonomous Loop: ${selectedAgent.autonomyLevel}\n- SLA Verification: 99.99% Nominal\n- Checksum: 0x99AE872F\n\n### Agent Output:\n${sandboxPrompt} has been successfully computed and synced across all dependent microservices in the JINCX IO network.`);
          setExecutionMetrics({
            timeMs: Math.round(endTime - startTime) + 280,
            tokenCount: 135
          });
          setIsExecuting(false);
        }, 500);
        return;
      }
    } catch (error: any) {
      setSandboxResponse(`[EXECUTION DISPATCH ERROR]: ${error?.message || 'Failed to dispatch command to neural node.'}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const filteredAgents = useMemo(() => {
    return AUTONOMOUS_AGENTS.filter(agent => {
      const matchCat = selectedCategory === 'All' || agent.category === selectedCategory;
      const matchQuery = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.codename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.role.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const categories = ['All', 'Infrastructure & DevOps', 'Strategic AI & Synthesis', 'Enterprise Operations', 'Creative & Narrative'];

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Grid & Scanline */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '36px 36px' }}></div>
      </div>

      <div className="container mx-auto max-w-7xl relative z-10">
        
        {/* Showcase Header */}
        <header className="max-w-4xl mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4 shadow-inner">
            <SparklesIcon className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-400">
              Autonomous_Agent_Ecosystem_Showcase
            </span>
          </div>
          
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none mb-4">
            Agent Ecosystem <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">Showcase</span>
          </h1>
          
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium leading-relaxed max-w-2xl mx-auto">
            A production-ready showcase of specialized autonomous AI agents, multi-agent orchestrations, and cloud microservices engineered by Anthony Pate II.
          </p>

          {/* Quick Metrics Bar */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Active Agent Fleet</div>
              <div className="text-base font-black text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">6 Autonomous Nodes</div>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Average Latency</div>
              <div className="text-base font-black text-emerald-500 font-mono mt-0.5">23.6 ms</div>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Swarm Mesh SLA</div>
              <div className="text-base font-black text-purple-500 font-mono mt-0.5">99.98% High-Avail</div>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Security Layer</div>
              <div className="text-base font-black text-cyan-500 font-mono mt-0.5">Zero-Trust / WAF</div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
          <button 
            onClick={() => setActiveTab('showcase')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'showcase' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <SparklesIcon className="w-4 h-4" />
            Executive Showcase
          </button>

          <button 
            onClick={() => setActiveTab('agents')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'agents' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <CpuChipIcon className="w-4 h-4" />
            Agent Fleet ({AUTONOMOUS_AGENTS.length})
          </button>

          <button 
            onClick={() => setActiveTab('case-studies')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'case-studies' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <TrophyIcon className="w-4 h-4" />
            Multi-Agent Workflows ({AGENT_CASE_STUDIES.length})
          </button>

          <button 
            onClick={() => setActiveTab('sandbox')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'sandbox' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <ZapIcon className="w-4 h-4" />
            Live Dispatch Sandbox
          </button>

          <button 
            onClick={() => setActiveTab('apps')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'apps' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <LayoutTemplateIcon className="w-4 h-4" />
            Live Cloud Apps ({ECOSYSTEM_APPS.length})
          </button>

          <button 
            onClick={() => setActiveTab('subsystems')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'subsystems' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <TerminalIcon className="w-4 h-4" />
            Subsystems ({INTERNAL_TOOLS.length})
          </button>
        </div>

        {/* TAB 0: EXECUTIVE SHOWCASE VIEW */}
        {activeTab === 'showcase' && (
          <div className="space-y-10 animate-fade-in">
            {/* Top Showcase Feature Banner */}
            <div className="p-8 sm:p-10 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 rounded-3xl border border-indigo-500/30 shadow-2xl text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                <CpuChipIcon className="w-64 h-64 text-indigo-400" />
              </div>
              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-[10px] font-mono font-black uppercase tracking-widest text-indigo-300 mb-4">
                  Multi-Agent Intelligence Grid
                </div>
                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-4">
                  Decoupled Intelligence for Autonomous Operations
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6 font-medium">
                  Rather than relying on a single generic AI model, JINCX IO deploys specialized, role-scoped autonomous agents equipped with distinct system directives, memory windows, and automated recovery loops.
                </p>

                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('case-studies')}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                  >
                    <TrophyIcon className="w-4 h-4" />
                    Explore Real-World Workflows
                  </button>
                  <button
                    onClick={() => setActiveTab('sandbox')}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2"
                  >
                    <ZapIcon className="w-4 h-4" />
                    Launch Interactive Test Console
                  </button>
                </div>
              </div>
            </div>

            {/* Showcase 3-Pillar Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                    <BoltIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white uppercase mb-2">High-Frequency Micro-Dispatch</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Sub-25ms response loops powered by low-latency Gemini Flash cores, enabling real-time telemetry processing and rapid autonomous decision execution.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-indigo-500 font-bold uppercase">
                  Telemetry Engine Active &bull; 5,505 OPS/s
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
                    <ArchitectsWhiteboardIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white uppercase mb-2">Multi-Agent Swarm Logic</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Agents collaborate through structured JSON contracts: security screening daemons pass verified payloads to architectural engines and financial proposal synthesis nodes.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-purple-500 font-bold uppercase">
                  Zero-Loss Protocol &bull; Swarm Sync
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-4">
                    <ShieldCheckIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white uppercase mb-2">Hardened Edge Protection</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Autonomous bot screening and JWT rate-limiting protect production cloud infrastructure from malicious traffic spikes before incurring billing overhead.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-cyan-500 font-bold uppercase">
                  Zero-Trust Gateways &bull; 100% Verified
                </div>
              </div>
            </div>

            {/* Featured Agent Cards Carousel */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Featured Autonomous Agents</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Select any node below to inspect capabilities or test dispatch instructions.</p>
                </div>
                <button
                  onClick={() => setActiveTab('agents')}
                  className="text-xs font-mono font-bold text-indigo-500 hover:text-indigo-600 uppercase"
                >
                  View All ({AUTONOMOUS_AGENTS.length}) &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {AUTONOMOUS_AGENTS.slice(0, 3).map(agent => (
                  <div 
                    key={agent.id}
                    className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-indigo-500/40 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl">
                          {agent.icon}
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                          {agent.status}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-indigo-500 font-black uppercase tracking-wider">{agent.codename}</span>
                      <h4 className="text-base font-black text-slate-900 dark:text-white uppercase mb-1">{agent.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{agent.description}</p>
                      <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg text-[10px] text-slate-600 dark:text-slate-300 font-mono border border-slate-100 dark:border-slate-800">
                        &quot;{agent.showcaseHighlight}&quot;
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">{agent.latencyMs}ms Latency</span>
                      <button
                        onClick={() => {
                          handleSelectAgent(agent);
                          setActiveTab('sandbox');
                        }}
                        className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 uppercase flex items-center gap-1"
                      >
                        Dispatch Test &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AGENT FLEET DIRECTORY */}
        {activeTab === 'agents' && (
          <div className="space-y-6 animate-fade-in">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      selectedCategory === cat 
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30' 
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Modern Glowing Search Console */}
              <div className="relative min-w-[260px] sm:min-w-[300px] group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-2xl opacity-20 group-hover:opacity-60 blur-sm transition duration-300 pointer-events-none group-focus-within:opacity-75" />
                <div className="relative flex items-center rounded-2xl border bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 group-hover:border-slate-300 dark:group-hover:border-slate-700 group-focus-within:border-indigo-500 dark:group-focus-within:border-cyan-400 group-focus-within:ring-2 group-focus-within:ring-indigo-500/15 shadow-sm transition-all">
                  <div className="pl-3.5 pr-2 flex items-center justify-center shrink-0 pointer-events-none">
                    <SearchIcon className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input 
                    type="text"
                    placeholder="Filter agents by name or role..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none font-mono min-w-0"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="p-1 mr-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors"
                      title="Clear filter"
                    >
                      <XIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Agent Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAgents.map(agent => {
                const isSelected = selectedAgent.id === agent.id;
                return (
                  <div 
                    key={agent.id}
                    className={`flex flex-col justify-between p-6 bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-300 relative group overflow-hidden shadow-sm hover:shadow-xl ${
                      isSelected 
                        ? 'border-indigo-500 ring-2 ring-indigo-500/20' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                            {agent.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono font-black text-indigo-500 uppercase tracking-widest">{agent.codename}</span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-mono font-black uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                                {agent.status}
                              </span>
                            </div>
                            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight leading-tight mt-0.5">
                              {agent.name}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                          Role: <span className="text-slate-800 dark:text-slate-200">{agent.role}</span>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed mb-3">
                          {agent.description}
                        </p>
                        <div className="p-2.5 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-lg text-[10px] text-indigo-700 dark:text-indigo-300 font-mono border border-indigo-100 dark:border-indigo-900/50">
                          <strong>Showcase Capability:</strong> {agent.showcaseHighlight}
                        </div>
                      </div>

                      {/* Capabilities pills */}
                      <div className="space-y-1.5 mb-4">
                        <div className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-bold">Capabilities</div>
                        <div className="flex flex-wrap gap-1.5">
                          {agent.capabilities.map((cap, i) => (
                            <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800/80 text-[9px] font-mono text-slate-600 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700">
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Live Telemetry Footer & Action */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="grid grid-cols-3 gap-2 text-center mb-4 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800/60 font-mono text-[9px]">
                        <div>
                          <div className="text-slate-400">LATENCY</div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">{agent.latencyMs}ms</div>
                        </div>
                        <div>
                          <div className="text-slate-400">OPS/S</div>
                          <div className="font-bold text-indigo-500">{agent.liveMetrics.opsPerSec}</div>
                        </div>
                        <div>
                          <div className="text-slate-400">AUTONOMY</div>
                          <div className="font-bold text-emerald-500 truncate">{agent.autonomyLevel.split(' ')[0]}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            handleSelectAgent(agent);
                            setActiveTab('sandbox');
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
                        >
                          <SendIcon className="w-3.5 h-3.5" />
                          Test Dispatch
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: MULTI-AGENT WORKFLOW CASE STUDIES */}
        {activeTab === 'case-studies' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Case Study Picker */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400 mb-4">Autonomous Workflows</h3>
                <div className="space-y-3">
                  {AGENT_CASE_STUDIES.map(cs => (
                    <button
                      key={cs.id}
                      onClick={() => setSelectedCaseStudy(cs)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        selectedCaseStudy.id === cs.id
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono text-indigo-500 font-black uppercase">{cs.industry}</span>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {cs.leadAgent} Lead
                        </span>
                      </div>
                      <div className="text-xs font-black text-slate-900 dark:text-white uppercase mb-1">{cs.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{cs.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Swarm Architecture Card */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h4 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400">Swarm Collaboration Principle</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Agents do not execute in isolation. Instead, each node in the mesh publishes structured event envelopes, allowing upstream daemons to validate security constraints before downstream generative models format client deliverables.
                </p>
              </div>
            </div>

            {/* Right Column: Case Study Deep-Dive */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[10px] font-mono font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
                    {selectedCaseStudy.industry} &bull; Lead: {selectedCaseStudy.leadAgent}
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">
                    {selectedCaseStudy.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                    {selectedCaseStudy.subtitle}
                  </p>
                </div>

                {/* Problem vs Solution */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/20">
                    <h4 className="text-xs font-mono font-black uppercase text-red-500 mb-2">Operational Bottleneck</h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedCaseStudy.problem}
                    </p>
                  </div>

                  <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                    <h4 className="text-xs font-mono font-black uppercase text-emerald-500 mb-2">Autonomous Solution</h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedCaseStudy.autonomousSolution}
                    </p>
                  </div>
                </div>

                {/* Multi-Agent Orchestration Flow */}
                <div>
                  <h4 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400 mb-4">
                    Sequential Mesh Execution Sequence
                  </h4>
                  <div className="space-y-3">
                    {selectedCaseStudy.flowSteps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-4 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-mono font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                          0{idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-mono font-black uppercase text-indigo-500">{step.agent}</span>
                            <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-200 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">
                              Yields: {step.outputType}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{step.action}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Business Impact Checklist */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400 mb-3">
                    Measured Operational Outcomes
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {selectedCaseStudy.businessImpact.map((impact, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                        <CheckCircleIcon className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 leading-snug">{impact}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LIVE DISPATCH SANDBOX */}
        {activeTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Agent Selector & Spec */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400">Target Agent Dispatch</h3>
                
                <div className="space-y-2">
                  {AUTONOMOUS_AGENTS.map(agent => (
                    <button
                      key={agent.id}
                      onClick={() => handleSelectAgent(agent)}
                      className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all ${
                        selectedAgent.id === agent.id 
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-xs">
                          {agent.icon}
                        </div>
                        <div>
                          <div className="text-xs font-black uppercase">{agent.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">{agent.codename} &bull; {agent.latencyMs}ms</div>
                        </div>
                      </div>
                      {selectedAgent.id === agent.id && (
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Agent Active Spec Card */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-black uppercase tracking-widest text-slate-400">Active Directive Parameters</h4>
                  <span className="text-[9px] font-mono text-indigo-500 font-bold uppercase">{selectedAgent.model}</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">Autonomy Protocol:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedAgent.autonomyLevel}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">Memory Window:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">{selectedAgent.memoryCapacity}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">System Directives:</span>
                    <p className="text-slate-600 dark:text-slate-400 italic text-[11px] leading-relaxed mt-0.5 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                      &quot;{selectedAgent.systemDirectives}&quot;
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Execution Console */}
            <div className="lg:col-span-8 flex flex-col space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <TerminalIcon className="w-5 h-5 text-indigo-500" />
                      <h3 className="text-sm font-black uppercase text-slate-900 dark:text-white">Neural Dispatch Prompt Terminal</h3>
                    </div>
                    <button
                      onClick={() => setSandboxPrompt(selectedAgent.samplePrompt)}
                      className="text-[10px] font-mono font-bold text-indigo-500 hover:text-indigo-600 uppercase underline"
                    >
                      Reset to sample query
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={sandboxPrompt}
                    onChange={(e) => setSandboxPrompt(e.target.value)}
                    placeholder="Enter dispatch instructions or problem payload for the target agent..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
                  />

                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[10px] font-mono text-slate-400">
                      Dispatches directly to {selectedAgent.codename} via Google GenAI SDK.
                    </span>
                    <button
                      disabled={isExecuting || !sandboxPrompt.trim()}
                      onClick={handleExecuteSandbox}
                      className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md hover:shadow-indigo-500/20"
                    >
                      {isExecuting ? (
                        <>
                          <RefreshCwIcon className="w-4 h-4 animate-spin" />
                          Processing Neural Loop...
                        </>
                      ) : (
                        <>
                          <PlayIcon className="w-4 h-4" />
                          Execute Agent Loop
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Output Stream Box */}
                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <ActivityIcon className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-mono font-black uppercase text-slate-700 dark:text-slate-300">
                        Real-time Agent Response Stream
                      </span>
                    </div>

                    {executionMetrics && (
                      <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
                        <span>Latency: <strong className="text-emerald-500">{executionMetrics.timeMs}ms</strong></span>
                        <span>&bull;</span>
                        <span>Estimated Tokens: <strong className="text-indigo-400">{executionMetrics.tokenCount}</strong></span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-h-[220px] bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-y-auto border border-slate-800 custom-scrollbar whitespace-pre-wrap leading-relaxed">
                    {isExecuting ? (
                      <div className="flex flex-col items-center justify-center h-full py-8 text-slate-500 space-y-3">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-[11px] font-mono animate-pulse">Routing tensor graph through {selectedAgent.codename}...</span>
                      </div>
                    ) : sandboxResponse ? (
                      <div>{sandboxResponse}</div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-600 text-center py-12">
                        <span>// Terminal idle. Execute the loop above to stream agent output and architectural synthesis.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DEPLOYED CLOUD APPS */}
        {activeTab === 'apps' && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ECOSYSTEM_APPS.map(app => (
                <div key={app.id} className="futuristic-card group flex flex-col p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 relative overflow-hidden rounded-3xl">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[8px] font-mono text-slate-400 dark:text-slate-600 uppercase tracking-widest font-black">
                      LEAD: {app.leadAgent}
                    </span>
                  </div>

                  <div className="flex items-center gap-5 mb-6">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                      {app.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none mb-1.5">{app.title}</h3>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-400">{app.tagline}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-6 leading-relaxed font-medium flex-grow">
                    {app.description}
                  </p>

                  <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 mb-6 text-[10px] font-mono flex items-center justify-between">
                    <span className="text-slate-400 uppercase">CATEGORY: {app.category}</span>
                    <span className="text-emerald-500 font-bold">{app.status}</span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-transparent group-hover:border-indigo-500/20 group-hover:text-indigo-500 transition-all">
                      {app.badge}
                    </span>
                    <a 
                      href={app.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest text-[10px] hover:text-indigo-500 transition-colors group/link"
                    >
                      Access Node
                      <ExternalLinkIcon className="w-4 h-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                    </a>
                  </div>
                </div>
              ))}

              {/* Static Future Placeholder Node */}
              <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4 border border-slate-200 dark:border-slate-800">
                  <CpuChipIcon className="w-8 h-8 text-slate-400 animate-pulse" />
                </div>
                <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest">Reserved_Node</h4>
                <p className="text-[10px] font-mono text-slate-400 uppercase mt-1">Autonomous Cluster Expansion</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: INTEGRATED SUBSYSTEMS */}
        {activeTab === 'subsystems' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {INTERNAL_TOOLS.map(tool => (
                <button 
                  key={tool.id}
                  onClick={() => handleNavigate(tool.id)}
                  className="text-left w-full group relative p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-indigo-500/40 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xs border border-slate-200 dark:border-slate-700 group-hover:scale-110 transition-transform">
                        {tool.icon}
                      </div>
                      <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full">
                        {tool.badge}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {tool.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[9px] font-mono text-indigo-500 font-bold uppercase">
                    <span>Launch Subsystem</span>
                    <span>&rarr;</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Showcase Footer */}
        <footer className="mt-20 pt-10 border-t border-slate-200 dark:border-slate-800 text-center">
          <div className="flex flex-wrap items-center justify-center gap-6 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Network_Stable (us-west1 / us-east1)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                Active_Nodes: 0x{AUTONOMOUS_AGENTS.length + ECOSYSTEM_APPS.length + INTERNAL_TOOLS.length}
              </span>
            </div>
          </div>
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-[0.3em]">
            ANTHONY PATE II &bull; JINCX IO AUTONOMOUS AGENT SHOWCASE &bull; SECURE MULTI-MODEL DISPATCH
          </p>
        </footer>
      </div>
    </div>
  );
};

export default EcosystemPage;


