import React, { useState, useMemo, useContext } from 'react';
import {
  Calculator,
  Calendar,
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  Layers,
  Megaphone,
  MessageSquare,
  Play,
  Radio,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  ArrowRight,
  Download,
  Copy,
  Check,
  Eye,
  DollarSign,
  Clock,
  BarChart3,
  RefreshCw,
  Lock
} from 'lucide-react';
import { AuthContext } from '../App';
import { DEVELOPER_AUTHOR_EMAIL } from '../lib/articlesService';

export interface CustomQuotePreset {
  selectedLayout?: string;
  prefilledBudget?: string;
  prefilledMessage?: string;
  enableWeb?: boolean;
  enableMarketing?: boolean;
}

interface CommercialMarketingSuiteProps {
  onOpenQuoteModal: (options?: CustomQuotePreset) => void;
  onOpenPaymentModal?: () => void;
}

type PaymentCadence = 'payg' | 'weekly' | 'monthly' | 'annual';
type BuyerTrack = 'startup' | 'business' | 'enterprise';

interface WebAppTier {
  id: BuyerTrack;
  index: string;
  name: string;
  tagline: string;
  yearlyRunAndBuildUsd: number;
  oneTimeBuildUsd: number;
  minStarterDepositUsd: number;
  wholesaleAnnualCostUsd: number; // Underlying wholesale infrastructure cost for owner margin calculation
  deliveryTime: string;
  idealFor: string;
  deliverables: string[];
  beforeAfter: {
    metricLabel: string;
    beforeVal: string;
    afterVal: string;
    impactSummary: string;
  };
}

interface MarketingTypeOption {
  id: string;
  index: string;
  name: string;
  categoryTag: string;
  monthlyUsd: number;
  campaignSetupUsd: number;
  wholesaleMonthlyUsd: number;
  expectedLift: string;
  description: string;
  deliverables: string[];
}

const WEB_APP_TIERS: WebAppTier[] = [
  {
    id: 'startup',
    index: '01',
    name: 'Starter Launch Web App',
    tagline: 'Launch your live web application on a lean, flexible budget and pay as your business grows.',
    yearlyRunAndBuildUsd: 1000,
    oneTimeBuildUsd: 1200,
    minStarterDepositUsd: 300,
    wholesaleAnnualCostUsd: 140,
    deliveryTime: '1–2 Weeks to Live Launch',
    idealFor: 'New founders, local businesses, & creators launching their first revenue-ready web app',
    deliverables: [
      'Custom responsive web application (up to 5 core views)',
      'Secure Google / Email customer sign-in & profile portal',
      'Real-time cloud database & automated form/order capture',
      'Managed SSL domain routing, CDN speed optimization & hosting',
      'Flexible "Start With $300" subscription bridge included'
    ],
    beforeAfter: {
      metricLabel: 'Time to First Paying Customer',
      beforeVal: '4–6 Months & $8,000+ Agency Fee',
      afterVal: '10 Days & $300 Starter Deposit',
      impactSummary: '+310% faster launch velocity with zero upfront infrastructure headache'
    }
  },
  {
    id: 'business',
    index: '02',
    name: 'Growth Full-Stack System',
    tagline: 'Complete commercial web platform with customer billing, admin dashboards, and smart automation.',
    yearlyRunAndBuildUsd: 2400,
    oneTimeBuildUsd: 3200,
    minStarterDepositUsd: 500,
    wholesaleAnnualCostUsd: 340,
    deliveryTime: '2–4 Weeks to Production',
    idealFor: 'Growing SMBs, e-commerce brands, booking platforms, & B2B SaaS products',
    deliverables: [
      'Full-stack web app with Admin & Customer Portal dashboards',
      'Stripe / Square / Printful checkout & subscription billing integration',
      'Automated AI customer workflows, email/SMS notifications & webhooks',
      'Role-based security rules, daily cloud backups & analytics telemetry',
      'Priority weekly sprint iterations & performance tuning'
    ],
    beforeAfter: {
      metricLabel: 'Lead-to-Sale Conversion & Operations',
      beforeVal: '1.4% Conversion · 18 hrs/wk manual admin',
      afterVal: '4.8% Conversion · Fully automated pipeline',
      impactSummary: '+240% checkout conversion lift and 15+ hours saved every week'
    }
  },
  {
    id: 'enterprise',
    index: '03',
    name: 'Enterprise Cloud & AI Platform',
    tagline: 'High-volume multi-tenant architecture, custom AI pipelines, and dedicated principal engineering.',
    yearlyRunAndBuildUsd: 6000,
    oneTimeBuildUsd: 8500,
    minStarterDepositUsd: 1200,
    wholesaleAnnualCostUsd: 820,
    deliveryTime: '4–6 Weeks + Ongoing SLA',
    idealFor: 'High-traffic platforms, multi-agent systems, & enterprise internal tool suites',
    deliverables: [
      'Custom multi-tenant cloud architecture with 99.99% uptime SLA',
      'Bespoke AI engines, document synthesis, & multi-API orchestration',
      'Zero-trust data isolation, audit logging, & high-concurrency scaling',
      'Dedicated weekly architecture review & direct engineering Slack/comms channel',
      'Custom SLA & volume-discounted online service usage rates'
    ],
    beforeAfter: {
      metricLabel: 'Cloud Infrastructure Spend & Latency',
      beforeVal: '3.8s p99 Latency · $2,900/mo legacy cloud bill',
      afterVal: '165ms p99 Latency · $680/mo optimized mesh',
      impactSummary: '-62% monthly cloud overhead with sub-200ms global response times'
    }
  }
];

const MARKETING_TYPES: MarketingTypeOption[] = [
  {
    id: 'seo_authority',
    index: '01',
    name: 'Technical SEO & Search Authority',
    categoryTag: 'Organic Traffic',
    monthlyUsd: 145,
    campaignSetupUsd: 250,
    wholesaleMonthlyUsd: 18,
    expectedLift: '+180% Organic Search Impressions',
    description: 'Schema.org JSON-LD structured data, Core Web Vitals speed engineering, keyword architecture, and local/global Google indexing.',
    deliverables: [
      'Full Schema.org & OpenGraph social card integration',
      'High-speed Core Web Vitals optimization (95+ Lighthouse target)',
      'Search console indexing, sitemap automation & keyword landing pages'
    ]
  },
  {
    id: 'cro_funnels',
    index: '02',
    name: 'Conversion Rate Optimization (CRO) & Sales Funnels',
    categoryTag: 'Lead Capture',
    monthlyUsd: 185,
    campaignSetupUsd: 350,
    wholesaleMonthlyUsd: 22,
    expectedLift: '+2.4x Visitor-to-Lead Conversion',
    description: 'Interactive ROI calculators, instant booking flows, frictionless checkout funnels, and persuasive before/after proof sections.',
    deliverables: [
      'Custom interactive lead magnet or quote calculator',
      'High-converting landing page copywriting & CTA hierarchy',
      'Abandoned inquiry recovery & instant calendar booking flow'
    ]
  },
  {
    id: 'paid_acquisition',
    index: '03',
    name: 'Paid Ad Campaigns (Search, Meta & LinkedIn)',
    categoryTag: 'Fast Customer Acquisition',
    monthlyUsd: 240,
    campaignSetupUsd: 400,
    wholesaleMonthlyUsd: 30,
    expectedLift: '3.2x Target Return on Ad Spend (ROAS)',
    description: 'End-to-end ad creative setup, conversion pixel tracking, retargeting audiences, and weekly ROI optimization.',
    deliverables: [
      'Google Search, Meta/Instagram, or LinkedIn ad funnel setup',
      'Server-side conversion tracking & attribution telemetry',
      'Ad visual assets, headline variants & audience retargeting'
    ]
  },
  {
    id: 'social_brand_launch',
    index: '04',
    name: 'Brand Identity, Social Media & Content Launch',
    categoryTag: 'Brand Presence',
    monthlyUsd: 160,
    campaignSetupUsd: 290,
    wholesaleMonthlyUsd: 20,
    expectedLift: 'Turnkey Multi-Channel Brand Authority',
    description: 'Cohesive visual brand kit, social launch graphics, automated content distribution templates, and product showcase reels.',
    deliverables: [
      'Complete digital brand kit, typography & social profile assets',
      'Launch announcement kit for LinkedIn, X, Instagram & communities',
      'Automated social share cards & customer referral triggers'
    ]
  },
  {
    id: 'lifecycle_comms',
    index: '05',
    name: 'Automated Email, SMS & Customer Retention',
    categoryTag: 'Repeat Sales & LTV',
    monthlyUsd: 125,
    campaignSetupUsd: 200,
    wholesaleMonthlyUsd: 15,
    expectedLift: '+45% Repeat Customer Retention',
    description: 'Automated welcome sequences, invoice/booking reminders, loyalty reward triggers, and win-back campaigns.',
    deliverables: [
      'Transactional & promotional email/SMS drip sequences',
      'Automated appointment, quote & invoice follow-ups',
      'Customer loyalty points & repeat referral incentives'
    ]
  }
];

const INDUSTRY_SANDBOX_PRESETS = [
  {
    id: 'ecommerce',
    label: 'E-Commerce & Custom Merch',
    headline: 'Direct-to-Consumer Storefront & Automated Fulfillment',
    kpi1: '+168% Checkout Completion',
    kpi2: '24/7 Automated Order Sync',
    sampleCta: 'Shop Limited Drop',
    recommendedTier: 'business' as BuyerTrack,
    recommendedMarketing: ['cro_funnels', 'paid_acquisition']
  },
  {
    id: 'saas',
    label: 'SaaS & AI Web Platform',
    headline: 'Subscription Software with Smart Customer Workflows',
    kpi1: '99.99% Cloud Uptime',
    kpi2: 'Sub-180ms API Response',
    sampleCta: 'Start Free Trial',
    recommendedTier: 'business' as BuyerTrack,
    recommendedMarketing: ['seo_authority', 'cro_funnels']
  },
  {
    id: 'service_booking',
    label: 'Local Business & Client Booking',
    headline: 'Instant Quotes, Calendar Scheduling & Deposit Capture',
    kpi1: '3.4x More Booked Appointments',
    kpi2: 'Zero Missed Client Leads',
    sampleCta: 'Book Your Session',
    recommendedTier: 'startup' as BuyerTrack,
    recommendedMarketing: ['seo_authority', 'lifecycle_comms']
  },
  {
    id: 'enterprise_portal',
    label: 'Enterprise Operations Portal',
    headline: 'Zero-Trust Internal Dashboards & Multi-Team Automation',
    kpi1: '-58% Manual Admin Overhead',
    kpi2: 'Role-Scoped Data Security',
    sampleCta: 'Launch Workspace',
    recommendedTier: 'enterprise' as BuyerTrack,
    recommendedMarketing: ['cro_funnels']
  }
];

export const CommercialMarketingSuite: React.FC<CommercialMarketingSuiteProps> = ({
  onOpenQuoteModal,
  onOpenPaymentModal
}) => {
  const authContext = useContext(AuthContext);
  const isOwnerAdmin =
    authContext?.user?.email === DEVELOPER_AUTHOR_EMAIL ||
    authContext?.user?.email === 'anthonypatejr@gmail.com';

  // 1. Selected Web App Tier & Payment Cadence
  const [selectedTierId, setSelectedTierId] = useState<BuyerTrack>('startup');
  const [paymentCadence, setPaymentCadence] = useState<PaymentCadence>('monthly');
  const [availableStartingBudget, setAvailableStartingBudget] = useState<number>(300);

  // 2. Selected Special Marketing Types
  const [selectedMarketingIds, setSelectedMarketingIds] = useState<string[]>(['seo_authority']);

  // 3. Online Service Usage Pay Meter State (5 Channels)
  // Values represent monthly usage units
  const [aiOperationsK, setAiOperationsK] = useState<number>(15); // in thousands of smart operations (10k free included)
  const [apiCallsK, setApiCallsK] = useState<number>(50); // in thousands of API/webhook calls (25k free included)
  const [networkBandwidthGb, setNetworkBandwidthGb] = useState<number>(40); // GB edge CDN & transfer (25 GB free included)
  const [cloudStorageGb, setCloudStorageGb] = useState<number>(12); // GB database + media storage (5 GB free included)
  const [computeCommsUnits, setComputeCommsUnits] = useState<number>(25); // Compute hours + 1k email/SMS/realtime sync blocks (10 units free included)

  // 4. Interactive Brand Sandbox State
  const [brandNameInput, setBrandNameInput] = useState<string>('Apex Growth Co.');
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('service_booking');
  const [brandAccent, setBrandAccent] = useState<'indigo' | 'emerald' | 'cyan' | 'amber'>('indigo');

  // 5. Instant Discovery Call Slot Picker State
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(1);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('11:00 AM EST');
  const [copiedShareSummary, setCopiedShareSummary] = useState<boolean>(false);

  // 6. Owner Profit Margin Inspector Toggle (also toggleable for demo transparency if admin)
  const [showProfitInspector, setShowProfitInspector] = useState<boolean>(false);

  // 7. Interactive Eye-Candy States: Feature Modules, Load Simulator, ROI Calculator, Sandbox View & Direct Get-In-Touch Form
  const [selectedFeatureModules, setSelectedFeatureModules] = useState<string[]>([
    'auth_portal',
    'stripe_billing',
    'ai_workflows',
    'realtime_comms'
  ]);
  const [isSimulatingLoad, setIsSimulatingLoad] = useState<boolean>(false);
  const [simulatedLatencyMs, setSimulatedLatencyMs] = useState<number>(142);
  const [simulatedRps, setSimulatedRps] = useState<number>(1240);
  const [customerAvgSaleUsd, setCustomerAvgSaleUsd] = useState<number>(95);
  const [customerMonthlySalesCount, setCustomerMonthlySalesCount] = useState<number>(12);
  const [sandboxScreen, setSandboxScreen] = useState<'funnel' | 'checkout' | 'dashboard'>('funnel');
  const [sandboxTestClicks, setSandboxTestClicks] = useState<number>(28);

  // Embedded "Get In Touch & Start Working on Your Project" Direct Form State
  const [kickoffForm, setKickoffForm] = useState({
    name: authContext?.user?.name || '',
    email: authContext?.user?.email || '',
    company: '',
    phone: '',
    vision: ''
  });
  const [isSubmittingKickoff, setIsSubmittingKickoff] = useState<boolean>(false);
  const [kickoffSuccessRef, setKickoffSuccessRef] = useState<string | null>(null);
  const [kickoffError, setKickoffError] = useState<string | null>(null);

  const INTERACTIVE_FEATURE_MODULES = [
    {
      id: 'auth_portal',
      name: 'Google & Email Auth Portal',
      layer: 'Security & Identity',
      benefit: 'Instant 1-click user login, role permissions & protected profiles',
      nodeTag: 'EDGE_AUTH'
    },
    {
      id: 'stripe_billing',
      name: 'Stripe & Subscription Billing',
      layer: 'Monetization Engine',
      benefit: 'Accept cards, Apple/Google Pay, weekly/monthly plans & invoices',
      nodeTag: 'PAYMENT_API'
    },
    {
      id: 'ai_workflows',
      name: 'AI Copilot & Smart Automation',
      layer: 'Intelligence Layer',
      benefit: 'Automated lead triage, document generation & smart customer replies',
      nodeTag: 'AI_CORE'
    },
    {
      id: 'realtime_comms',
      name: 'Real-Time Chat, SMS & Email',
      layer: 'Communications Mesh',
      benefit: 'Instant order notifications, appointment reminders & live sockets',
      nodeTag: 'COMMS_BUS'
    },
    {
      id: 'admin_crm',
      name: 'Executive Admin & CRM Hub',
      layer: 'Operations Control',
      benefit: 'Manage customers, export financial reports & track live KPIs',
      nodeTag: 'DATA_VAULT'
    },
    {
      id: 'booking_ecom',
      name: 'Booking & E-Commerce Cart',
      layer: 'Conversion Funnel',
      benefit: 'Calendar slot booking, product catalog & automated deposit capture',
      nodeTag: 'CDN_STORE'
    }
  ];

  const toggleFeatureModule = (modId: string) => {
    setSelectedFeatureModules((prev) =>
      prev.includes(modId) ? prev.filter((item) => item !== modId) : [...prev, modId]
    );
  };

  const handleRunArchitectureStressTest = () => {
    if (isSimulatingLoad) return;
    setIsSimulatingLoad(true);
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      setSimulatedLatencyMs(Math.floor(Math.random() * 35) + 118);
      setSimulatedRps(Math.floor(Math.random() * 1800) + 1400);
      if (ticks >= 8) {
        clearInterval(interval);
        setSimulatedLatencyMs(134);
        setSimulatedRps(2480);
        setIsSimulatingLoad(false);
      }
    }, 180);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedTier = useMemo(
    () => WEB_APP_TIERS.find((t) => t.id === selectedTierId) || WEB_APP_TIERS[0],
    [selectedTierId]
  );

  const toggleMarketingType = (id: string) => {
    setSelectedMarketingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyUsagePreset = (preset: 'lean' | 'growth' | 'scale') => {
    if (preset === 'lean') {
      setAiOperationsK(10);
      setApiCallsK(25);
      setNetworkBandwidthGb(20);
      setCloudStorageGb(5);
      setComputeCommsUnits(10);
    } else if (preset === 'growth') {
      setAiOperationsK(35);
      setApiCallsK(120);
      setNetworkBandwidthGb(85);
      setCloudStorageGb(25);
      setComputeCommsUnits(45);
    } else {
      setAiOperationsK(120);
      setApiCallsK(450);
      setNetworkBandwidthGb(320);
      setCloudStorageGb(100);
      setComputeCommsUnits(160);
    }
  };

  // ============================================================================
  // 5-CHANNEL ONLINE SERVICE USAGE PAY METER CALCULATIONS
  // ============================================================================
  const usageMeterBreakdown = useMemo(() => {
    // 1. AI & Smart Automation: 10k ops included, $1.20 per 1k overage (wholesale cost ~$0.18 per 1k)
    const aiBillableK = Math.max(0, aiOperationsK - 10);
    const aiCustomerMonthly = Math.round(aiBillableK * 1.2);
    const aiWholesaleMonthly = +(aiOperationsK * 0.15).toFixed(2);

    // 2. APIs & Webhook Gateway: 25k calls included, $0.25 per 1k overage (wholesale ~$0.03 per 1k)
    const apiBillableK = Math.max(0, apiCallsK - 25);
    const apiCustomerMonthly = Math.round(apiBillableK * 0.25);
    const apiWholesaleMonthly = +(apiCallsK * 0.03).toFixed(2);

    // 3. Cloud Network & Edge CDN: 25 GB included, $0.22 per GB overage (wholesale ~$0.05/GB)
    const netBillableGb = Math.max(0, networkBandwidthGb - 25);
    const netCustomerMonthly = Math.round(netBillableGb * 0.22);
    const netWholesaleMonthly = +(networkBandwidthGb * 0.05).toFixed(2);

    // 4. Managed Database & Cloud Storage: 5 GB included, $0.60 per GB overage + $12 base managed DB
    const storageBillableGb = Math.max(0, cloudStorageGb - 5);
    const storageCustomerMonthly = 12 + Math.round(storageBillableGb * 0.6);
    const storageWholesaleMonthly = +(1.5 + cloudStorageGb * 0.08).toFixed(2);

    // 5. Compute & Real-Time Communications (vCPU runtime + Email/SMS/WebSockets): 10 units included, $0.75/unit + $10 base runtime
    const commsBillableUnits = Math.max(0, computeCommsUnits - 10);
    const commsCustomerMonthly = 10 + Math.round(commsBillableUnits * 0.75);
    const commsWholesaleMonthly = +(2.0 + computeCommsUnits * 0.12).toFixed(2);

    const totalCustomerMonthlyMeter =
      aiCustomerMonthly +
      apiCustomerMonthly +
      netCustomerMonthly +
      storageCustomerMonthly +
      commsCustomerMonthly;

    const totalWholesaleMonthlyMeter = +(
      aiWholesaleMonthly +
      apiWholesaleMonthly +
      netWholesaleMonthly +
      storageWholesaleMonthly +
      commsWholesaleMonthly
    ).toFixed(2);

    return {
      channels: [
        {
          id: 'ai',
          label: 'AI & Smart Automation',
          sublabel: 'Smart workflows, content processing & inference ops',
          unitValue: `${aiOperationsK}k ops/mo`,
          includedText: '10k ops/mo included free',
          rateText: '$1.20 per +1k ops',
          monthlyCharge: aiCustomerMonthly,
          wholesaleCost: aiWholesaleMonthly,
          percentFill: Math.min(100, Math.round((aiOperationsK / 150) * 100)),
          colorClass: 'bg-indigo-500',
          textClass: 'text-indigo-600 dark:text-indigo-400',
          value: aiOperationsK,
          min: 5,
          max: 150,
          step: 5,
          onChange: setAiOperationsK
        },
        {
          id: 'api',
          label: 'APIs & Integration Gateway',
          sublabel: 'REST requests, payment webhooks & OAuth handshakes',
          unitValue: `${apiCallsK}k calls/mo`,
          includedText: '25k calls/mo included free',
          rateText: '$0.25 per +1k calls',
          monthlyCharge: apiCustomerMonthly,
          wholesaleCost: apiWholesaleMonthly,
          percentFill: Math.min(100, Math.round((apiCallsK / 500) * 100)),
          colorClass: 'bg-cyan-500',
          textClass: 'text-cyan-600 dark:text-cyan-400',
          value: apiCallsK,
          min: 10,
          max: 500,
          step: 10,
          onChange: setApiCallsK
        },
        {
          id: 'network',
          label: 'Cloud Network & Global CDN',
          sublabel: 'High-speed edge bandwidth, SSL routing & DDoS shield',
          unitValue: `${networkBandwidthGb} GB/mo`,
          includedText: '25 GB/mo included free',
          rateText: '$0.22 per +1 GB',
          monthlyCharge: netCustomerMonthly,
          wholesaleCost: netWholesaleMonthly,
          percentFill: Math.min(100, Math.round((networkBandwidthGb / 400) * 100)),
          colorClass: 'bg-emerald-500',
          textClass: 'text-emerald-600 dark:text-emerald-400',
          value: networkBandwidthGb,
          min: 10,
          max: 400,
          step: 10,
          onChange: setNetworkBandwidthGb
        },
        {
          id: 'storage',
          label: 'Cloud Database & Storage',
          sublabel: 'NoSQL document database, user media buckets & daily backups',
          unitValue: `${cloudStorageGb} GB stored`,
          includedText: '$12 base cluster + 5 GB free',
          rateText: '$0.60 per +1 GB',
          monthlyCharge: storageCustomerMonthly,
          wholesaleCost: storageWholesaleMonthly,
          percentFill: Math.min(100, Math.round((cloudStorageGb / 120) * 100)),
          colorClass: 'bg-amber-500',
          textClass: 'text-amber-600 dark:text-amber-400',
          value: cloudStorageGb,
          min: 2,
          max: 120,
          step: 2,
          onChange: setCloudStorageGb
        },
        {
          id: 'comms',
          label: 'Compute & Communications',
          sublabel: 'Serverless runtime, live WebSockets & Email/SMS/Push dispatches',
          unitValue: `${computeCommsUnits}k comm units`,
          includedText: '$10 base runtime + 10k free',
          rateText: '$0.75 per +1k units',
          monthlyCharge: commsCustomerMonthly,
          wholesaleCost: commsWholesaleMonthly,
          percentFill: Math.min(100, Math.round((computeCommsUnits / 200) * 100)),
          colorClass: 'bg-purple-500',
          textClass: 'text-purple-600 dark:text-purple-400',
          value: computeCommsUnits,
          min: 5,
          max: 200,
          step: 5,
          onChange: setComputeCommsUnits
        }
      ],
      totalCustomerMonthlyMeter,
      totalWholesaleMonthlyMeter
    };
  }, [aiOperationsK, apiCallsK, networkBandwidthGb, cloudStorageGb, computeCommsUnits]);

  // ============================================================================
  // FLEXIBLE BUDGET & PAYMENT CADENCE ENGINE ("START WITH WHAT YOU HAVE")
  // ============================================================================
  const commercialSummary = useMemo(() => {
    const selectedMarketingItems = MARKETING_TYPES.filter((m) =>
      selectedMarketingIds.includes(m.id)
    );
    const marketingMonthlyTotal = selectedMarketingItems.reduce((sum, m) => sum + m.monthlyUsd, 0);
    const marketingWholesaleMonthly = selectedMarketingItems.reduce(
      (sum, m) => sum + m.wholesaleMonthlyUsd,
      0
    );

    // Annualized total value of the Web App Subscription + Metered Usage + Marketing
    const baseAppYearly = selectedTier.yearlyRunAndBuildUsd; // e.g., $1,000/yr for Starter Launch App
    const baseAppMonthly = Math.round(baseAppYearly / 12); // e.g., ~$83/mo
    const baseAppWeekly = Math.round(baseAppYearly / 52); // e.g., ~$19/wk

    const combinedMonthlyTotal =
      baseAppMonthly + usageMeterBreakdown.totalCustomerMonthlyMeter + marketingMonthlyTotal;
    const combinedWeeklyTotal = Math.max(
      19,
      Math.round((baseAppYearly + usageMeterBreakdown.totalCustomerMonthlyMeter * 12 + marketingMonthlyTotal * 12) / 52)
    );
    const combinedAnnualTotal = Math.round(
      (baseAppYearly + usageMeterBreakdown.totalCustomerMonthlyMeter * 12 + marketingMonthlyTotal * 12) * 0.85 // 15% annual discount
    );

    // How far does the customer's `availableStartingBudget` (e.g., $300) stretch?
    // Even if the annual project run+build cost is $1,000+, we let them start with $300 today!
    // $150 goes to Kickoff Activation, and the remaining balance pre-credits their monthly/weekly runway.
    const kickoffAllocation = Math.min(availableStartingBudget * 0.45, 250);
    const usageAndSubCredit = Math.max(0, availableStartingBudget - kickoffAllocation);
    const effectiveMonthlyBurn = Math.max(45, combinedMonthlyTotal);
    const monthsCoveredByStartingBudget = +(availableStartingBudget / effectiveMonthlyBurn).toFixed(1);
    const weeksCoveredByStartingBudget = Math.max(2, Math.round(monthsCoveredByStartingBudget * 4.33));

    // Owner Net Profit Calculations (Wholesale vs Customer Charge)
    const ownerMonthlyWholesale =
      +(selectedTier.wholesaleAnnualCostUsd / 12).toFixed(2) +
      usageMeterBreakdown.totalWholesaleMonthlyMeter +
      marketingWholesaleMonthly;
    const ownerMonthlyNetProfit = Math.round(combinedMonthlyTotal - ownerMonthlyWholesale);
    const ownerAnnualNetProfit = Math.round(combinedMonthlyTotal * 12 - ownerMonthlyWholesale * 12);
    const profitMarginPercent = Math.min(
      92,
      Math.max(60, Math.round(((combinedMonthlyTotal - ownerMonthlyWholesale) / Math.max(1, combinedMonthlyTotal)) * 100))
    );

    // Immediate Day-1 Net Profit on the customer's Starting Budget (e.g. $300 deposit vs ~$24 setup/month-1 wholesale cost)
    const dayOneWholesaleCost = Math.round(ownerMonthlyWholesale * Math.min(3, monthsCoveredByStartingBudget));
    const dayOneNetProfit = Math.max(120, Math.round(availableStartingBudget - dayOneWholesaleCost));

    return {
      selectedMarketingItems,
      marketingMonthlyTotal,
      baseAppYearly,
      baseAppMonthly,
      baseAppWeekly,
      combinedMonthlyTotal,
      combinedWeeklyTotal,
      combinedAnnualTotal,
      monthsCoveredByStartingBudget,
      weeksCoveredByStartingBudget,
      ownerMonthlyWholesale: +ownerMonthlyWholesale.toFixed(2),
      ownerMonthlyNetProfit,
      ownerAnnualNetProfit,
      profitMarginPercent,
      dayOneNetProfit
    };
  }, [selectedTier, selectedMarketingIds, usageMeterBreakdown, availableStartingBudget]);

  // Generate upcoming business dates for Discovery Call Picker
  const upcomingDays = useMemo(() => {
    const days = [];
    const base = new Date();
    for (let i = 1; i <= 5; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      days.push({
        offset: i,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        isoDate: d.toISOString().split('T')[0]
      });
    }
    return days;
  }, []);

  const currentIndustryPreset = useMemo(
    () =>
      INDUSTRY_SANDBOX_PRESETS.find((p) => p.id === selectedIndustryId) ||
      INDUSTRY_SANDBOX_PRESETS[0],
    [selectedIndustryId]
  );

  const handleSelectIndustryPreset = (presetId: string) => {
    setSelectedIndustryId(presetId);
    const found = INDUSTRY_SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setSelectedTierId(found.recommendedTier);
      setSelectedMarketingIds(found.recommendedMarketing);
    }
  };

  // Build formatted summary string for QuoteModal or Clipboard
  const buildFormattedProposalText = () => {
    const marketingNames =
      commercialSummary.selectedMarketingItems.map((m) => m.name).join(', ') || 'None selected';
    const cadenceLabel =
      paymentCadence === 'payg'
        ? 'Pay-As-You-Go (Metered + Micro-Milestones)'
        : paymentCadence === 'weekly'
        ? `Weekly Flex Subscription ($${commercialSummary.combinedWeeklyTotal}/wk)`
        : paymentCadence === 'monthly'
        ? `Monthly Growth Subscription ($${commercialSummary.combinedMonthlyTotal}/mo)`
        : `Annual Plan ($${commercialSummary.combinedAnnualTotal}/yr - 15% Off)`;

    const chosenDay = upcomingDays.find((d) => d.offset === selectedDayOffset) || upcomingDays[0];
    const activeFeatureNames = INTERACTIVE_FEATURE_MODULES.filter((f) =>
      selectedFeatureModules.includes(f.id)
    )
      .map((f) => f.name)
      .join(', ');

    return [
      `PROJECT TIER: ${selectedTier.name} ($${selectedTier.yearlyRunAndBuildUsd}/yr base run & build)`,
      `FLEXIBLE STARTING BUDGET TODAY: $${availableStartingBudget} (Covers Kickoff + ~${commercialSummary.monthsCoveredByStartingBudget} months / ${commercialSummary.weeksCoveredByStartingBudget} weeks initial runway)`,
      `PREFERRED PAYMENT HABIT: ${cadenceLabel}`,
      `SELECTED APP FEATURE MODULES: ${activeFeatureNames || 'Standard Core Stack'}`,
      `SPECIAL MARKETING TYPES: ${marketingNames} (+$${commercialSummary.marketingMonthlyTotal}/mo)`,
      `ONLINE SERVICE PAY METER ESTIMATE: $${usageMeterBreakdown.totalCustomerMonthlyMeter}/mo [AI: ${aiOperationsK}k ops | APIs: ${apiCallsK}k calls | Network: ${networkBandwidthGb}GB | Storage: ${cloudStorageGb}GB | Compute/Comms: ${computeCommsUnits}k units]`,
      `PREFERRED DISCOVERY CALL: ${chosenDay.dayName}, ${chosenDay.dateLabel} at ${selectedTimeSlot}`
    ].join('\n');
  };

  const handleDirectKickoffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setKickoffError(null);
    setIsSubmittingKickoff(true);

    const summaryText = buildFormattedProposalText();
    const combinedMessage = [
      kickoffForm.vision ? `CLIENT PROJECT VISION:\n${kickoffForm.vision}\n` : '',
      `--- CONFIGURED BUDGET & PAY METER PLAN ---`,
      summaryText
    ]
      .filter(Boolean)
      .join('\n');

    const payload = {
      contact: {
        name: kickoffForm.name || authContext?.user?.name || 'Project Client',
        email: kickoffForm.email || authContext?.user?.email || '',
        company: kickoffForm.company || brandNameInput || '',
        phone: kickoffForm.phone || '',
        message: combinedMessage
      },
      services: {
        web: true,
        marketing: selectedMarketingIds.length > 0,
        learning: false
      },
      projectInfo: {
        budget: `$${availableStartingBudget} Starter (${paymentCadence.toUpperCase()})`,
        timeline: selectedTier.deliveryTime
      },
      webDetails: {
        projectType: selectedTier.name,
        features: selectedFeatureModules,
        baseLayout: `${selectedTier.name} — Start with $${availableStartingBudget}`,
        designState: brandAccent,
        projectSize: selectedTierId
      },
      marketingDetails: {
        goals: selectedMarketingIds
      },
      message: combinedMessage
    };

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setKickoffSuccessRef(result.referenceId || `JINCX-${Math.floor(100000 + Math.random() * 900000)}`);
      } else {
        setKickoffError(result.message || 'Could not transmit project request. Please try again.');
      }
    } catch (err) {
      setKickoffError('Network error while submitting project kickoff. You can also use the Quick Quote button.');
    } finally {
      setIsSubmittingKickoff(false);
    }
  };

  const handleLaunchPreFilledQuote = () => {
    const summaryText = buildFormattedProposalText();
    const budgetTag =
      availableStartingBudget < 2000
        ? '< $2k'
        : availableStartingBudget <= 10000
        ? '$2k - $10k'
        : '$10k - $25k';

    onOpenQuoteModal({
      selectedLayout: `${selectedTier.name} (${paymentCadence.toUpperCase()} — Start with $${availableStartingBudget})`,
      prefilledBudget: budgetTag,
      prefilledMessage: summaryText,
      enableWeb: true,
      enableMarketing: selectedMarketingIds.length > 0
    });
  };

  const handleCopyEstimateSummary = () => {
    navigator.clipboard.writeText(buildFormattedProposalText());
    setCopiedShareSummary(true);
    setTimeout(() => setCopiedShareSummary(false), 2500);
  };

  const handleDownloadCalendarInvite = () => {
    const chosenDay = upcomingDays.find((d) => d.offset === selectedDayOffset) || upcomingDays[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + chosenDay.offset);
    startDate.setHours(11, 0, 0, 0);
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

    const formatIcsDate = (d: Date) =>
      d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//JINCX IO//Client Architecture Consultation//EN',
      'BEGIN:VEVENT',
      `UID:jincx-consult-${Date.now()}@jincx.io`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(endDate)}`,
      `SUMMARY:JINCX IO App & Marketing Strategy Call (${brandNameInput || 'Client'})`,
      `DESCRIPTION:${buildFormattedProposalText().replace(/\n/g, '\\n')}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `JINCX_Discovery_Call_${chosenDay.isoDate}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const accentColorMap = {
    indigo: {
      bg: 'bg-indigo-600',
      border: 'border-indigo-500/40',
      text: 'text-indigo-600 dark:text-indigo-400',
      softBg: 'bg-indigo-500/10'
    },
    emerald: {
      bg: 'bg-emerald-600',
      border: 'border-emerald-500/40',
      text: 'text-emerald-600 dark:text-emerald-400',
      softBg: 'bg-emerald-500/10'
    },
    cyan: {
      bg: 'bg-cyan-600',
      border: 'border-cyan-500/40',
      text: 'text-cyan-600 dark:text-cyan-400',
      softBg: 'bg-cyan-500/10'
    },
    amber: {
      bg: 'bg-amber-600',
      border: 'border-amber-500/40',
      text: 'text-amber-600 dark:text-amber-400',
      softBg: 'bg-amber-500/10'
    }
  }[brandAccent];

  const projectedCustomerMonthlyRevenue = customerAvgSaleUsd * customerMonthlySalesCount;
  const projectedCustomerNetMonthlyGain = Math.max(
    0,
    projectedCustomerMonthlyRevenue - commercialSummary.combinedMonthlyTotal
  );
  const breakEvenSalesPerMonth = Math.max(
    1,
    Math.ceil(commercialSummary.combinedMonthlyTotal / Math.max(1, customerAvgSaleUsd))
  );

  return (
    <section
      id="pricing-and-pay-meter"
      className="py-10 sm:py-16 px-4 sm:px-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-t border-slate-200/80 dark:border-slate-800/80 relative"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* ==================================================================== */}
        {/* INTERACTIVE FLOATING COMMAND DOCK & LIVE TELEMETRY HUD               */}
        {/* ==================================================================== */}
        <div className="sticky top-16 z-30 bg-slate-900/95 backdrop-blur-xl text-white border border-slate-700/80 rounded-2xl p-3 sm:p-4 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Interactive Section Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {[
              { id: 'stage-pay-scale', label: '01. Pay Scale & $300 Bridge' },
              { id: 'stage-feature-architect', label: '02. Feature Architect' },
              { id: 'stage-pay-meter', label: '03. 5-Channel Pay Meter' },
              { id: 'stage-marketing', label: '04. Growth Marketing' },
              { id: 'stage-brand-sandbox', label: '05. Live App Sandbox' },
              { id: 'get-in-touch-kickoff', label: '06. Get In Touch & Launch' }
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => scrollToSection(nav.id)}
                className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600 text-slate-200 hover:text-white text-[11px] font-mono font-bold whitespace-nowrap transition-colors border border-slate-700/80"
              >
                {nav.label}
              </button>
            ))}
          </div>

          {/* Live Telemetry Counters + Direct Get In Touch Trigger */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0 border-t lg:border-t-0 border-slate-800 pt-2 lg:pt-0">
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <div>
                <span className="text-[10px] text-slate-400 block">Start Today</span>
                <span className="font-black text-emerald-400">${availableStartingBudget} Down</span>
              </div>
              <span className="text-slate-700">|</span>
              <div>
                <span className="text-[10px] text-slate-400 block">Runway Covered</span>
                <span className="font-black text-cyan-300">
                  {commercialSummary.monthsCoveredByStartingBudget} Mos ({commercialSummary.weeksCoveredByStartingBudget} Wks)
                </span>
              </div>
              <span className="text-slate-700">|</span>
              <div>
                <span className="text-[10px] text-slate-400 block">Ongoing Plan</span>
                <span className="font-black text-white">
                  {paymentCadence === 'weekly'
                    ? `$${commercialSummary.combinedWeeklyTotal}/wk`
                    : `$${commercialSummary.combinedMonthlyTotal}/mo`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('get-in-touch-kickoff')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-transform active:scale-95"
            >
              <span>Get In Touch to Start</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* HERO BANNER WITH INTERACTIVE VISUAL EYE CANDY                        */}
        {/* ==================================================================== */}
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-12 border border-indigo-500/30 shadow-2xl overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4 text-left">
              <div className="text-xs font-mono text-emerald-400 font-semibold tracking-wider uppercase">
                Interactive Commercial Studio · Connected With Get In Touch
              </div>
              <h2
                className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Built Around Your Budget.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                  Priced for Real Growth.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Design your custom web application, test live cloud usage meters, and launch on a payment schedule that fits your cash flow. Even if a project costs <strong>$1,000/year</strong> to run, you can start working with us today with just <strong>$300 down</strong> while your app earns revenue to cover future months.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('get-in-touch-kickoff')}
                  className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
                >
                  <span>Start Working on a Project (Get In Touch)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleLaunchPreFilledQuote}
                  className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-bold text-xs sm:text-sm transition-all"
                >
                  Open Guided Project Wizard
                </button>
                <button
                  type="button"
                  onClick={() => setShowProfitInspector((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-white bg-slate-800/80 border border-slate-700 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {showProfitInspector
                      ? 'Hide Margin Inspector'
                      : isOwnerAdmin
                      ? 'Admin: Margin Inspector'
                      : 'Unit Economics'}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive Live Value Card on Right of Hero */}
            <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-4 font-mono tabular-nums">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-emerald-400">
                  LIVE PROJECT SNAPSHOT
                </span>
                <span className="text-[11px] text-cyan-300">
                  {selectedFeatureModules.length} Modules · {selectedMarketingIds.length} Marketing
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Your Kickoff Deposit</span>
                  <span className="text-xl font-black text-emerald-400 mt-0.5 block">
                    ${availableStartingBudget}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Covers {commercialSummary.monthsCoveredByStartingBudget} mos ({commercialSummary.weeksCoveredByStartingBudget} wks)
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Est. Client ROI</span>
                  <span className="text-xl font-black text-cyan-400 mt-0.5 block">
                    +${projectedCustomerNetMonthlyGain.toLocaleString()}/mo
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Breaks even at {breakEvenSalesPerMonth} sales/mo
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between text-xs">
                <span className="text-indigo-200">Delivery Window:</span>
                <span className="font-bold text-white">{selectedTier.deliveryTime}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* OPTIONAL OWNER PROFIT & WHOLESALE COST INSPECTOR DRAWER              */}
        {/* ==================================================================== */}
        {showProfitInspector && (
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-indigo-500/40 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-emerald-400 font-semibold">
                  Provider Unit Economics & Profit Calculator
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  Wholesale Cloud & AI Costs vs. Customer Pricing
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Because client apps run on scale-to-zero cloud functions, managed document databases, and
                  high-efficiency AI models, your underlying infrastructure cost remains ultra-low while
                  flexible weekly/monthly customer subscriptions generate high recurring margin.
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-right">
                  <span className="block text-[10px] text-slate-400">Net Margin</span>
                  <span className="text-lg font-black text-emerald-400">
                    {commercialSummary.profitMarginPercent}%
                  </span>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-right">
                  <span className="block text-[10px] text-emerald-300">Your Annual Net Profit</span>
                  <span className="text-lg font-black text-white">
                    +${commercialSummary.ownerAnnualNetProfit.toLocaleString()}/yr
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">Your Wholesale Cloud/AI Cost</span>
                <span className="text-xl font-bold text-slate-200 mt-1 block">
                  ${commercialSummary.ownerMonthlyWholesale}/mo
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Database + Runtime + APIs + AI
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">Customer Monthly Charge</span>
                <span className="text-xl font-bold text-indigo-400 mt-1 block">
                  ${commercialSummary.combinedMonthlyTotal}/mo
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Or ${commercialSummary.combinedWeeklyTotal}/wk flexible plan
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">Your Monthly Net Profit</span>
                <span className="text-xl font-bold text-emerald-400 mt-1 block">
                  +${commercialSummary.ownerMonthlyNetProfit}/mo
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Recurring passive + service margin
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">
                  Day-1 Profit on ${availableStartingBudget} Starter
                </span>
                <span className="text-xl font-bold text-cyan-400 mt-1 block">
                  +${commercialSummary.dayOneNetProfit} Net
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Covers {commercialSummary.monthsCoveredByStartingBudget} mos of wholesale cost upfront
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PART 1: "START WITH WHAT YOU HAVE" FLEXIBLE BUDGET & PAY SCALE       */}
        {/* ==================================================================== */}
        <div id="stage-pay-scale" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Columns: 3-Tier Web App Development Pay Scale */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                01. Web App Development Pay Scale
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Choose Your Application Scope & Pay Scale
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Select a project tier below. Every tier supports one-time milestone billing, weekly micro-subscriptions, or our budget-friendly starter bridge.
              </p>
            </div>

            <div className="space-y-4">
              {WEB_APP_TIERS.map((tier) => {
                const isSelected = tier.id === selectedTierId;
                const monthlyEq = Math.round(tier.yearlyRunAndBuildUsd / 12);
                const weeklyEq = Math.round(tier.yearlyRunAndBuildUsd / 52);

                return (
                  <div
                    key={tier.id}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`cursor-pointer rounded-2xl p-6 transition-all border ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-500 shadow-lg'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {tier.index}. {tier.name} · {tier.deliveryTime}
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                          {tier.name}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {tier.tagline}
                        </p>
                      </div>

                      <div className="text-left sm:text-right font-mono tabular-nums shrink-0">
                        <div className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                          ${monthlyEq}/mo
                          <span className="text-xs font-normal text-slate-500"> or ${weeklyEq}/wk</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ${tier.yearlyRunAndBuildUsd.toLocaleString()}/yr plan · Start from $
                          {tier.minStarterDepositUsd}
                        </div>
                      </div>
                    </div>

                    {/* Deliverables List */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-4">
                      {tier.deliverables.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    {/* Adjacent Before/After Proof Line */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Verified Client Impact ({tier.beforeAfter.metricLabel}):
                      </span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        {tier.beforeAfter.beforeVal} → {tier.beforeAfter.afterVal}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Columns: "Start With What You Have" Flexible Budget Bridge */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                Flexible Budget & Payment Habits Engine
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Start With What You Have Today
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Need a <strong>${selectedTier.yearlyRunAndBuildUsd.toLocaleString()}/year</strong> project
                but only have <strong>$300</strong> right now? Use your available budget to start a low-cost
                project subscription today—so your app goes live and earns revenue to cover future months.
              </p>

              {/* Payment Habit / Cadence Switcher */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  1. Select Your Preferred Payment Habit:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'payg' as PaymentCadence, label: 'Pay-As-You-Go', sub: 'Usage + Micro-Tasks' },
                    {
                      id: 'weekly' as PaymentCadence,
                      label: 'Weekly Plan',
                      sub: `$${commercialSummary.combinedWeeklyTotal}/wk`
                    },
                    {
                      id: 'monthly' as PaymentCadence,
                      label: 'Monthly Plan',
                      sub: `$${commercialSummary.combinedMonthlyTotal}/mo`
                    },
                    {
                      id: 'annual' as PaymentCadence,
                      label: 'Annual (15% Off)',
                      sub: `$${commercialSummary.combinedAnnualTotal}/yr`
                    }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentCadence(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        paymentCadence === opt.id
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
                      }`}
                    >
                      <span className="block text-xs font-bold whitespace-nowrap">{opt.label}</span>
                      <span
                        className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                          paymentCadence === opt.id ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {opt.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Available Starting Budget Slider & Quick Presets */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    2. Your Available Starting Budget Today:
                  </label>
                  <span className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    ${availableStartingBudget.toLocaleString()}
                  </span>
                </div>

                <input
                  type="range"
                  min={150}
                  max={3000}
                  step={50}
                  value={availableStartingBudget}
                  onChange={(e) => setAvailableStartingBudget(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />

                {/* Quick Budget Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '$300 Starter', val: 300 },
                    { label: '$500 Bootstrap', val: 500 },
                    { label: '$1,000 Full Year', val: 1000 },
                    { label: '$2,400 Growth', val: 2400 }
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setAvailableStartingBudget(preset.val)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors border ${
                        availableStartingBudget === preset.val
                          ? 'bg-emerald-600 text-white border-emerald-500 font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500/40'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Budget Runway Visualization Box */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    How Your ${availableStartingBudget} Launches Your Project:
                  </span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {commercialSummary.monthsCoveredByStartingBudget} Months Covered
                  </span>
                </div>

                {/* Progress Bar of Year Covered */}
                <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.round((commercialSummary.monthsCoveredByStartingBudget / 12) * 100))}%`
                    }}
                  />
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                  <li className="flex justify-between">
                    <span>• Day-1 App Kickoff & Live Deployment:</span>
                    <span className="text-slate-900 dark:text-white font-bold">Included</span>
                  </li>
                  <li className="flex justify-between">
                    <span>• Pre-Paid Runway Included:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      ~{commercialSummary.weeksCoveredByStartingBudget} Weeks ({commercialSummary.monthsCoveredByStartingBudget} mos)
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>• Ongoing Rate After Initial Runway:</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                      {paymentCadence === 'weekly'
                        ? `$${commercialSummary.combinedWeeklyTotal}/week`
                        : `$${commercialSummary.combinedMonthlyTotal}/month`}
                    </span>
                  </li>
                </ul>
              </div>
              {/* NEW EYE-CANDY: Interactive Self-Funding Revenue & Break-Even Simulator */}
              <div className="p-5 rounded-2xl bg-indigo-950/90 text-white border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-cyan-300">
                    SELF-FUNDING APP ROI SIMULATOR
                  </span>
                  <span className="font-mono text-emerald-400 font-bold tabular-nums">
                    Breaks Even in {breakEvenSalesPerMonth} {breakEvenSalesPerMonth === 1 ? 'Sale' : 'Sales'}/mo
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  See how your app pays for its own subscription while you use your ${availableStartingBudget} starter runway:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1">
                      <span className="text-slate-300">Your Avg. Sale / Booking:</span>
                      <span className="text-white font-bold">${customerAvgSaleUsd}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={500}
                      step={15}
                      value={customerAvgSaleUsd}
                      onChange={(e) => setCustomerAvgSaleUsd(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1">
                      <span className="text-slate-300">Monthly Customers:</span>
                      <span className="text-white font-bold">{customerMonthlySalesCount}/mo</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={60}
                      step={1}
                      value={customerMonthlySalesCount}
                      onChange={(e) => setCustomerMonthlySalesCount(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-indigo-800/80 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-slate-300">Your Est. Monthly Revenue:</span>
                  <span className="text-emerald-400 font-black text-sm">
                    ${projectedCustomerMonthlyRevenue.toLocaleString()}/mo (+${projectedCustomerNetMonthlyGain.toLocaleString()} Net)
                  </span>
                </div>
              </div>
            </div>

            {/* How Customers Are Charged Breakdown */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                How Billing Works (Zero Hidden Fees):
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong>Option A (Subscription Bridge):</strong> Start with your available budget (e.g., $300) to get your app built and hosted immediately, then pay weekly or monthly out of your app's earnings.{' '}
                <strong>Option B (Standard Milestones):</strong> 30% Kickoff Deposit · 40% Staging Preview · 30% Final Launch.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* NEW EYE CANDY: INTERACTIVE VISUAL FEATURE & CLOUD ARCHITECT          */}
        {/* ==================================================================== */}
        <div
          id="stage-feature-architect"
          className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-emerald-400 font-semibold">
                02. Interactive Visual Feature & Cloud Architecture Builder
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Click to Customize Your App’s Live Feature Stack
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Toggle the interactive modules below to see how your web application is wired across edge authentication, payment gateways, cloud storage, and AI automation—and run a live simulated load test.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunArchitectureStressTest}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-mono font-bold text-xs flex items-center gap-2 shrink-0 shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${isSimulatingLoad ? 'animate-spin' : ''}`} />
              <span>{isSimulatingLoad ? 'Simulating Global Traffic...' : 'Run Live Cloud Stress Test'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Cols: Clickable Feature Modules */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {INTERACTIVE_FEATURE_MODULES.map((mod) => {
                const isActive = selectedFeatureModules.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => toggleFeatureModule(mod.id)}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
                      isActive
                        ? 'bg-indigo-950/70 border-emerald-400/70 shadow-lg shadow-emerald-500/10'
                        : 'bg-slate-950/60 border-slate-800 opacity-75 hover:opacity-100 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-cyan-400">{mod.layer}</span>
                        <span className={isActive ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                          {isActive ? '● ACTIVE NODE' : '○ CLICK TO ADD'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white">{mod.name}</div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{mod.benefit}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                      <span className="text-slate-400">{mod.nodeTag}</span>
                      <span className="text-emerald-400">Included in Tier</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 5 Cols: Animated Visual Cloud Architecture Blueprint */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-5 font-mono">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-white">LIVE ARCHITECTURE TOPOLOGY</span>
                <span className="text-[11px] text-emerald-400">
                  {isSimulatingLoad ? '⚡ STRESS TEST ACTIVE' : '● 99.99% UPTIME SLA'}
                </span>
              </div>

              {/* Animated Visual Pipeline */}
              <div className="space-y-3">
                {[
                  {
                    step: '01',
                    title: `${brandNameInput || 'Client'} Web & Mobile App UI`,
                    status: 'SSL Edge CDN · 60fps Responsive UX',
                    active: true
                  },
                  {
                    step: '02',
                    title: 'API Gateway, Auth & Payment Webhooks',
                    status: `${selectedFeatureModules.includes('stripe_billing') ? 'Stripe + ' : ''}${selectedFeatureModules.includes('auth_portal') ? 'OAuth 2.0 Active' : 'REST Pipeline'}`,
                    active:
                      selectedFeatureModules.includes('auth_portal') ||
                      selectedFeatureModules.includes('stripe_billing')
                  },
                  {
                    step: '03',
                    title: 'AI Automation & Real-Time Comms Bus',
                    status: `${aiOperationsK}k AI Ops/mo · ${computeCommsUnits}k Comms Units`,
                    active:
                      selectedFeatureModules.includes('ai_workflows') ||
                      selectedFeatureModules.includes('realtime_comms')
                  },
                  {
                    step: '04',
                    title: 'Managed Cloud NoSQL Database & Vault',
                    status: `${cloudStorageGb} GB High-Availability Storage + Daily Backups`,
                    active: true
                  }
                ].map((node, index) => (
                  <div key={node.step} className="relative">
                    <div
                      className={`p-3.5 rounded-xl border transition-all ${
                        node.active
                          ? 'bg-slate-900 border-indigo-500/50 text-white'
                          : 'bg-slate-900/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>
                          {node.step}. {node.title}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSimulatingLoad
                              ? 'bg-cyan-400 animate-ping'
                              : node.active
                              ? 'bg-emerald-400'
                              : 'bg-slate-600'
                          }`}
                        />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{node.status}</div>
                    </div>
                    {index < 3 && (
                      <div className="h-3 w-0.5 bg-gradient-to-b from-indigo-500 to-emerald-400 mx-auto" />
                    )}
                  </div>
                ))}
              </div>

              {/* Live Telemetry Readout */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center tabular-nums">
                <div className="p-2.5 rounded-xl bg-slate-900">
                  <span className="text-[10px] text-slate-400 block">Edge Latency</span>
                  <span className="text-sm font-black text-emerald-400">{simulatedLatencyMs}ms</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900">
                  <span className="text-[10px] text-slate-400 block">Throughput</span>
                  <span className="text-sm font-black text-cyan-400">{simulatedRps} req/s</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900">
                  <span className="text-[10px] text-slate-400 block">Active Nodes</span>
                  <span className="text-sm font-black text-white">{selectedFeatureModules.length}/6</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PART 2: LIVE 5-CHANNEL ONLINE SERVICE USAGE PAY METER                */}
        {/* ==================================================================== */}
        <div
          id="stage-pay-meter"
          className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-lg space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400 font-semibold">
                02. Online Service Charges & Consumption Pay Meter
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Interactive Cloud, AI, API, Storage & Communications Pay Meter
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Every web app includes generous free baseline allowances. Slide the meters below or pick a traffic preset to see exact monthly service charges for AI, APIs, Cloud Network, Storage, and Compute/Communications.
              </p>
            </div>

            {/* Traffic Presets */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => applyUsagePreset('lean')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
              >
                Starter Traffic ($22/mo)
              </button>
              <button
                type="button"
                onClick={() => applyUsagePreset('growth')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
              >
                Growth Scale ($117/mo)
              </button>
              <button
                type="button"
                onClick={() => applyUsagePreset('scale')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
              >
                High-Volume Enterprise
              </button>
            </div>
          </div>

          {/* 5 Interactive Meters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {usageMeterBreakdown.channels.map((channel) => (
              <div
                key={channel.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {channel.label}
                    </span>
                    <span className={`text-sm font-mono font-black tabular-nums ${channel.textClass}`}>
                      +${channel.monthlyCharge}/mo
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {channel.sublabel}
                  </p>
                </div>

                {/* Visual Gauge Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-700 dark:text-slate-300 font-bold">
                      {channel.unitValue}
                    </span>
                    <span className="text-slate-400">{channel.percentFill}% load</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${channel.colorClass} rounded-full transition-all duration-150`}
                      style={{ width: `${Math.max(6, channel.percentFill)}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={channel.min}
                    max={channel.max}
                    step={channel.step}
                    value={channel.value}
                    onChange={(e) => channel.onChange(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                {/* Allowance & Unit Rate Footer */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-[10px] font-mono text-slate-500 space-y-0.5 tabular-nums">
                  <div>{channel.includedText}</div>
                  <div className="text-slate-400">Overage: {channel.rateText}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Pay Meter Summary Bar */}
          <div className="p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Combined Online Service Usage Meter Total
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes managed database cluster, serverless runtime, automatic SSL, daily backups, and metered AI/API/network traffic.
              </p>
            </div>
            <div className="text-left sm:text-right font-mono tabular-nums shrink-0">
              <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                ${usageMeterBreakdown.totalCustomerMonthlyMeter}/mo
              </span>
              <span className="block text-[11px] text-slate-500">
                (~${Math.round(usageMeterBreakdown.totalCustomerMonthlyMeter / 4.33)}/week metered)
              </span>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PART 3: SPECIAL MARKETING SERVICES & MARKETING TYPES SELECTOR        */}
        {/* ==================================================================== */}
        <div id="stage-marketing" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                03. Special Marketing Services & Campaign Types
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Add Specialized Marketing to Drive Traffic & Sales
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Need customers as soon as your web app launches? Select any marketing service type below to bundle into your weekly or monthly subscription—or order as a standalone campaign.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              Selected Marketing Add-Ons:{' '}
              <strong className="text-indigo-600 dark:text-indigo-400">
                {selectedMarketingIds.length} active (+${commercialSummary.marketingMonthlyTotal}/mo)
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MARKETING_TYPES.map((mkt) => {
              const isSelected = selectedMarketingIds.includes(mkt.id);
              return (
                <div
                  key={mkt.id}
                  onClick={() => toggleMarketingType(mkt.id)}
                  className={`cursor-pointer rounded-2xl p-6 transition-all border flex flex-col justify-between space-y-5 ${
                    isSelected
                      ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-500 shadow-md'
                      : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500">
                      <span>
                        {mkt.index}. {mkt.categoryTag}
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        +${mkt.monthlyUsd}/mo
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {mkt.name}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {mkt.description}
                    </p>

                    <div className="space-y-1.5 pt-2">
                      {mkt.deliverables.map((deliv, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              isSelected ? 'text-indigo-500' : 'text-slate-400'
                            }`}
                          />
                          <span>{deliv}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {mkt.expectedLift}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        isSelected
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {isSelected ? '✓ Added to Plan' : '+ Add Marketing'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PART 4: "PREVIEW YOUR BRAND" INTERACTIVE APP & MARKETING SANDBOX     */}
        {/* ==================================================================== */}
        <div
          id="stage-brand-sandbox"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-lg"
        >
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                04. Interactive Client Brand Sandbox
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Preview Your Future App & Growth Funnel Live
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Enter your business name and select your industry below to visualize how we engineer your web application and automatically configure the ideal pay scale and marketing stack.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Your Company or Project Name:
                  </label>
                  <input
                    type="text"
                    value={brandNameInput}
                    onChange={(e) => setBrandNameInput(e.target.value)}
                    placeholder="e.g. Summit Athletics, Nova Care..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Industry Solution Preset:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {INDUSTRY_SANDBOX_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectIndustryPreset(preset.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                          selectedIndustryId === preset.id
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Brand Accent Theme:
                  </label>
                  <div className="flex items-center gap-2">
                    {(['indigo', 'emerald', 'cyan', 'amber'] as const).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setBrandAccent(color)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize border transition-all ${
                          brandAccent === color
                            ? 'border-slate-900 dark:border-white font-bold scale-105'
                            : 'border-slate-200 dark:border-slate-800 opacity-70'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              Selecting an industry preset automatically updates your recommended Web App Tier and Marketing Types above.
            </div>
          </div>

          {/* Live Interactive Preview Window with 3 Clickable App Views */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-950 text-white border border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            {/* Mock Browser Top Bar + Interactive Screen Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                </div>
                <span className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
                  {brandNameInput || 'Your Brand'}
                </span>
                <span className="text-xs text-slate-500">·</span>
                <span className="text-xs text-emerald-400 font-mono">
                  https://{(brandNameInput || 'yourbrand').toLowerCase().replace(/[^a-z0-9]/g, '')}.app
                </span>
              </div>

              {/* 3 Interactive Screen Tabs */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {(
                  [
                    { id: 'funnel', label: '1. Hero Funnel' },
                    { id: 'checkout', label: '2. Booking / Cart' },
                    { id: 'dashboard', label: '3. Admin Analytics' }
                  ] as const
                ).map((scr) => (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setSandboxScreen(scr.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                      sandboxScreen === scr.id
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {scr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Interactive Preview Body */}
            {sandboxScreen === 'funnel' && (
              <div className="space-y-4 py-2">
                <div className="text-xs font-mono text-slate-400">
                  LIVE LANDING FUNNEL PREVIEW · {currentIndustryPreset.label}
                </div>
                <h4 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {currentIndustryPreset.headline}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                  Powered by {brandNameInput || 'your company'}’s dedicated cloud database, automated customer notifications, and real-time analytics funnel.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSandboxTestClicks((c) => c + 1)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white ${accentColorMap.bg} transition-transform active:scale-95`}
                  >
                    {currentIndustryPreset.sampleCta} (Test Click: {sandboxTestClicks} Leads) →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSandboxScreen('checkout')}
                    className="px-4 py-2.5 rounded-xl text-xs font-mono text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700"
                  >
                    Preview Customer Checkout →
                  </button>
                </div>
              </div>
            )}

            {sandboxScreen === 'checkout' && (
              <div className="space-y-4 py-2 font-mono">
                <div className="text-xs text-cyan-400">
                  INTERACTIVE CUSTOMER BOOKING & STRIPE CHECKOUT FLOW
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-white">
                      {brandNameInput || 'Client'} Core Service Package
                    </div>
                    <div className="text-lg font-black text-emerald-400">
                      ${customerAvgSaleUsd}.00
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Instant calendar sync + automated SMS & email receipt
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div className="text-xs text-slate-300">
                      Simulated Conversions Today:{' '}
                      <strong className="text-white">{sandboxTestClicks} orders</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSandboxTestClicks((c) => c + 1);
                        setSandboxScreen('dashboard');
                      }}
                      className={`mt-3 w-full py-2.5 rounded-xl text-xs font-bold text-white ${accentColorMap.bg}`}
                    >
                      Simulate Customer Payment (+${customerAvgSaleUsd}) →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {sandboxScreen === 'dashboard' && (
              <div className="space-y-4 py-2 font-mono tabular-nums">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-400 font-bold">
                    {brandNameInput || 'YOUR BRAND'} — LIVE ADMIN & AI DASHBOARD
                  </span>
                  <span className="text-slate-400">Real-Time Cloud Sync</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Simulated Revenue</span>
                    <span className="text-base font-black text-emerald-400">
                      ${(sandboxTestClicks * customerAvgSaleUsd).toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Captured Leads</span>
                    <span className="text-base font-black text-cyan-400">{sandboxTestClicks}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">AI Auto-Replies</span>
                    <span className="text-base font-black text-indigo-400">100% Instant</span>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom KPI Proof Strip inside Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800 font-mono tabular-nums">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Target Growth Impact</span>
                <span className="text-xs font-bold text-emerald-400 mt-0.5 block">
                  {currentIndustryPreset.kpi1}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Operations Automation</span>
                <span className="text-xs font-bold text-cyan-400 mt-0.5 block">
                  {currentIndustryPreset.kpi2}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Start Today From</span>
                <span className="text-xs font-bold text-white mt-0.5 block">
                  ${availableStartingBudget} Deposit ({commercialSummary.monthsCoveredByStartingBudget} mos runway)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PART 5: LIVE ITEMIZED SUMMARY RECEIPT & INSTANT CALL SCHEDULER       */}
        {/* ==================================================================== */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-indigo-500/30 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 7 Cols: Itemized Receipt */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-mono text-indigo-400 font-semibold">
                05. Your Custom Project & Usage Summary
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Ready to Launch With Your Flexible Plan?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Lock in your customized development tier, marketing add-ons, and usage pay meter below—or use the direct Get In Touch Project Kickoff studio right below to start working together today.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs tabular-nums">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400">Selected Web App Tier:</span>
                <span className="font-bold text-white">
                  {selectedTier.name} (${commercialSummary.baseAppMonthly}/mo eq.)
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400">Active Feature Modules ({selectedFeatureModules.length}):</span>
                <span className="font-bold text-emerald-400">Included in Plan</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400">Online Service Usage Pay Meter (5 Channels):</span>
                <span className="font-bold text-cyan-400">
                  +${usageMeterBreakdown.totalCustomerMonthlyMeter}/mo
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400">
                  Special Marketing Types ({selectedMarketingIds.length} selected):
                </span>
                <span className="font-bold text-indigo-400">
                  +${commercialSummary.marketingMonthlyTotal}/mo
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 text-sm">
                <span className="text-slate-200 font-bold">Total Ongoing Subscription Rate:</span>
                <span className="text-lg font-black text-emerald-400">
                  {paymentCadence === 'weekly'
                    ? `$${commercialSummary.combinedWeeklyTotal}/week`
                    : paymentCadence === 'annual'
                    ? `$${commercialSummary.combinedAnnualTotal.toLocaleString()}/year`
                    : `$${commercialSummary.combinedMonthlyTotal}/month`}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs text-emerald-300 bg-emerald-950/40 px-3 py-2 rounded-xl border border-emerald-500/30">
                <span>Your Starting Budget Today (${availableStartingBudget}):</span>
                <span className="font-bold">
                  Covers Kickoff + First {commercialSummary.monthsCoveredByStartingBudget} Months ({commercialSummary.weeksCoveredByStartingBudget} Wks)
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('get-in-touch-kickoff')}
                className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all active:scale-95"
              >
                <span>Get In Touch & Start With ${availableStartingBudget}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleLaunchPreFilledQuote}
                className="px-5 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95"
              >
                <span>Open Guided Quote Modal</span>
              </button>

              {onOpenPaymentModal && (
                <button
                  type="button"
                  onClick={onOpenPaymentModal}
                  className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold text-xs transition-all active:scale-95"
                >
                  Pay ${availableStartingBudget} Deposit Now
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyEstimateSummary}
                className="px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs flex items-center gap-2 transition-colors"
              >
                {copiedShareSummary ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied Summary!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Estimate</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Instant Discovery Call Scheduler & .ICS Export */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-cyan-400 font-semibold block">
                  Instant Discovery Call Scheduler
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">
                  Book a 15-Min Architecture & Budget Call
                </h4>
              </div>
              <Calendar className="w-5 h-5 text-indigo-400" />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400 block">Select Day:</label>
              <div className="grid grid-cols-5 gap-1.5 font-mono text-xs">
                {upcomingDays.map((d) => (
                  <button
                    key={d.offset}
                    type="button"
                    onClick={() => setSelectedDayOffset(d.offset)}
                    className={`py-2 px-1 rounded-xl border text-center transition-all ${
                      selectedDayOffset === d.offset
                        ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="block text-[10px] opacity-80">{d.dayName}</span>
                    <span className="block text-xs mt-0.5">{d.dateLabel.split(' ')[1]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400 block">Select Time Window:</label>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                {['11:00 AM EST', '2:00 PM EST', '4:30 PM EST', '6:00 PM EST'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTimeSlot(slot)}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      selectedTimeSlot === slot
                        ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleLaunchPreFilledQuote}
                className="flex-1 py-3 px-4 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-bold text-xs text-center transition-colors"
              >
                Confirm Slot & Send Estimate
              </button>
              <button
                type="button"
                onClick={handleDownloadCalendarInvite}
                className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-700 font-mono text-xs flex items-center justify-center gap-1.5 transition-colors"
                title="Download .ICS Calendar File"
              >
                <Download className="w-3.5 h-3.5" />
                <span>.ICS Invite</span>
              </button>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PART 6: DIRECT "GET IN TOUCH — START WORKING ON YOUR PROJECT" STUDIO */}
        {/* Connected directly with the Home Page "Get In Touch" button          */}
        {/* ==================================================================== */}
        <div
          id="get-in-touch-kickoff"
          className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-10 border-2 border-emerald-500/40 shadow-2xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                06. Get In Touch & Start Working on Your Project
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Send Your Configured Plan & Kick Off Your Build
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Ready to start working on your project? Fill out your details to transmit your exact configured pay scale, <strong>${availableStartingBudget} starter budget</strong>, 5-channel usage meter settings, and marketing selections directly to Anthony Pate II.
              </p>

              <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs font-mono">
                <div className="text-emerald-400 font-bold">
                  AUTO-ATTACHED PROJECT CONFIGURATION:
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Tier & Habit:</span>
                  <span className="text-white font-bold">
                    {selectedTier.name} ({paymentCadence.toUpperCase()})
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Starting Deposit Today:</span>
                  <span className="text-emerald-400 font-bold">
                    ${availableStartingBudget} ({commercialSummary.monthsCoveredByStartingBudget} mos runway)
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Feature Modules:</span>
                  <span className="text-cyan-300 font-bold">
                    {selectedFeatureModules.length} Active Modules
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Discovery Call Slot:</span>
                  <span className="text-indigo-300 font-bold">
                    {(upcomingDays.find((d) => d.offset === selectedDayOffset) || upcomingDays[0]).dateLabel} @ {selectedTimeSlot}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-2xl p-6 sm:p-8">
              {kickoffSuccessRef ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h4 className="text-2xl font-black text-white">
                    Project Kickoff Received!
                  </h4>
                  <p className="text-xs font-mono text-emerald-400 font-bold">
                    TRANSMISSION REF: {kickoffSuccessRef}
                  </p>
                  <p className="text-sm text-slate-300 max-w-md mx-auto">
                    Your custom budget plan (${availableStartingBudget} starter runway), feature architecture, and usage meter settings have been sent. We will reach out within 24 hours to begin your build.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setKickoffSuccessRef(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                    >
                      Modify Configuration
                    </button>
                    {onOpenPaymentModal && (
                      <button
                        type="button"
                        onClick={onOpenPaymentModal}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black"
                      >
                        Proceed to ${availableStartingBudget} Deposit Payment →
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleDirectKickoffSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={kickoffForm.name}
                        onChange={(e) => setKickoffForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g. Jordan Taylor"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1.5">
                        Your Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={kickoffForm.email}
                        onChange={(e) => setKickoffForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1.5">
                        Company / Brand Name
                      </label>
                      <input
                        type="text"
                        value={kickoffForm.company}
                        onChange={(e) => {
                          setKickoffForm((prev) => ({ ...prev, company: e.target.value }));
                          if (e.target.value) setBrandNameInput(e.target.value);
                        }}
                        placeholder={brandNameInput || 'Your Company Name'}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1.5">
                        Phone / SMS (Optional)
                      </label>
                      <input
                        type="tel"
                        value={kickoffForm.phone}
                        onChange={(e) => setKickoffForm((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="(555) 234-5678"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5">
                      Tell Us About Your Project Vision & Goals *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={kickoffForm.vision}
                      onChange={(e) => setKickoffForm((prev) => ({ ...prev, vision: e.target.value }))}
                      placeholder="Describe the web app or marketing campaign you want to build..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400 resize-none"
                    />
                  </div>

                  {kickoffError && (
                    <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300">
                      {kickoffError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmittingKickoff}
                      className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                    >
                      <span>
                        {isSubmittingKickoff
                          ? 'Transmitting Project Kickoff...'
                          : `Get In Touch & Start Project ($${availableStartingBudget} Plan)`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleLaunchPreFilledQuote}
                      className="py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono font-bold"
                    >
                      Use Guided Wizard
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommercialMarketingSuite;
