import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Briefcase, GraduationCap, Award, ShieldCheck, 
  Terminal, Sparkles, Download, Copy, Check, ExternalLink, 
  MapPin, Mail, Globe, Layers, Cpu, ArrowUpRight, History,
  Workflow
} from 'lucide-react';
import { EXPERIENCES, GitHubIcon, LinkedInIcon, BlueprintIcon } from '../constants';
import { JincxLogo } from './JincxLogo';
import DevOpsShowcase from './DevOpsShowcase';
import LayoutShowcase from './LayoutShowcase';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuoteModal?: (options?: { selectedLayout?: string }) => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  onOpenQuoteModal
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'skills' | 'devops' | 'blueprints' | 'origin'>('overview');
  const [copied, setCopied] = useState(false);

  const oldHeroImage = "https://storage.googleapis.com/anthp8portfolio/unnamed.jpg";
  const realHeroImage = "https://storage.googleapis.com/globla-images/_image000000_.jpg";

  const handleCopyResume = () => {
    const resumeText = `
ANTHONY PATE II
Location: Atlanta, GA
Role: IT Operations Specialist | Full-Stack & Cybersecurity Engineer
Contact: anthonypatejr@gmail.com
GitHub: https://github.com/Anthp8ii | LinkedIn: https://www.linkedin.com/in/anthpateii/

EXECUTIVE SUMMARY:
Skilled communicator and technical leader with deep expertise across IT operations, hardware/system repair, full-stack web architecture, cybersecurity protocols, TCP/IP networking, and cloud platforms (GCP, Azure, Active Directory, Office 365, ServiceNow). Experienced in designing modern React 19/TypeScript applications, containerized microservices, and AI-driven automation workflows.

WORK EXPERIENCE:
1. JINCX IO (Freelance) — Freelance DevOps Specialist & Web App Builder (Nov 2023 – Present)
   - Architecting custom full-stack web applications, CI/CD pipelines, and cloud systems (Docker, GCP Cloud Run, Firebase, React 19, TypeScript).
2. KAISER PERMANENTE — IT Operations Client Enablement & Service Management (Jul 2022 – Nov 2023)
   - Level-2 enterprise infrastructure support, IP VPN diagnostics, Active Directory/Azure identity management, EPIC Health Connect support, ServiceNow change control.
3. FORMETCO DIGITAL — Help Desk & Network Application Specialist (Jul 2021 – Dec 2021)
   - Remote digital billboard network diagnostics, TCP/IP device management, client automation scripts, Dynamics 365 CRM.
4. VXI GLOBAL — Desktop Support Specialist (Nov 2020 – Jun 2021)
   - Desktop hardware/software uptime maintenance, Windows 10/macOS/iOS support, enterprise software deployments.

EDUCATION & CREDENTIALS:
- DeVry University (Applied Courses in Information Technology)
- Georgia Piedmont (Animation & Special Effects)
- Google Cloud Professional Cloud Architect Certified
- CompTIA Security+ & Network+ Foundations
    `.trim();

    navigator.clipboard.writeText(resumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-slate-900/50 backdrop-blur-md animate-fadeIn">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-white/80 dark:bg-slate-900/85 backdrop-blur-2xl border border-white/60 dark:border-slate-700/60 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.18)] overflow-hidden text-slate-800 dark:text-slate-100 font-sans ring-1 ring-black/5"
        >
          {/* Top Decorative Header with Light Glass Frosted Finish */}
          <div className="relative bg-gradient-to-r from-white/90 via-indigo-50/60 to-white/90 dark:from-slate-900/90 dark:via-indigo-950/40 dark:to-slate-900/90 p-6 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0 backdrop-blur-xl">
            {/* Ambient Background Light Glow Orbs */}
            <div className="absolute top-0 right-1/4 w-72 h-36 bg-indigo-400/20 dark:bg-indigo-500/20 blur-3xl pointer-events-none rounded-full" />
            <div className="absolute -top-10 left-10 w-56 h-28 bg-cyan-400/20 dark:bg-cyan-500/15 blur-2xl pointer-events-none rounded-full" />

            <div className="flex items-start justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4">
                {/* Dual Avatar Badge with Glass Ring */}
                <div className="relative group">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-indigo-500/60 shadow-lg shadow-indigo-500/20 relative bg-slate-100 dark:bg-slate-800 ring-2 ring-white/80">
                    <img 
                      src={realHeroImage} 
                      alt="Anthony Pate II" 
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  {/* Origin avatar preview thumbnail */}
                  <div 
                    title="View Career Archives" 
                    onClick={() => setActiveTab('origin')}
                    className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 overflow-hidden shadow-md cursor-pointer hover:scale-110 transition-transform bg-slate-100 dark:bg-slate-800"
                  >
                    <img 
                      src={oldHeroImage} 
                      alt="Origin Photo" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                      FOUNDER &amp; PRINCIPAL ENGINEER
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-mono text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      AVAILABLE FOR HIRE
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                    Anthony Pate II
                    <JincxLogo size={22} />
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Atlanta, GA
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="text-indigo-600 dark:text-cyan-300 font-mono text-[11px] font-semibold">JINCX.IO Architecture</span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-white/70 hover:bg-white dark:bg-white/5 dark:hover:bg-white/10 rounded-2xl border border-slate-200/80 dark:border-white/10 transition-colors shrink-0 shadow-sm"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mt-6 overflow-x-auto no-scrollbar pt-1">
              {[
                { id: 'overview', label: 'Biography & Bio', icon: <Sparkles className="w-3.5 h-3.5" /> },
                { id: 'experience', label: 'Resume & History', icon: <Briefcase className="w-3.5 h-3.5" /> },
                { id: 'skills', label: 'Tech Stack & Certs', icon: <Cpu className="w-3.5 h-3.5" /> },
                { id: 'devops', label: 'DevOps & Pipeline', icon: <Terminal className="w-3.5 h-3.5" /> },
                { id: 'blueprints', label: 'Structure Blueprints', icon: <Layers className="w-3.5 h-3.5" /> },
                { id: 'origin', label: 'Origin Archives', icon: <History className="w-3.5 h-3.5" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-500'
                      : 'bg-white/70 hover:bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200/70 dark:border-slate-700/60 shadow-sm'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Scrollable Body with Frosted Light Glass Panes */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-700 dark:text-slate-300 text-sm leading-relaxed custom-scrollbar">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Executive Summary Card */}
                <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 relative overflow-hidden shadow-sm backdrop-blur-md">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider mb-2">
                    <Terminal className="w-4 h-4" /> Executive Mission &amp; Engineering Philosophy
                  </div>
                  <p className="text-slate-900 dark:text-slate-200 text-base leading-relaxed mb-4">
                    Anthony Pate II is an Atlanta-based <strong>IT Operations Specialist</strong>, <strong>Cybersecurity Engineer</strong>, and <strong>Full-Stack Cloud Architect</strong>. With a proven track record across enterprise health systems, real-time distributed digital signage networks, and modern cloud platforms, he specializes in building resilient infrastructure, automated workflows, and high-performance applications.
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    Under the banner of <strong>JINCX IO</strong>, Anthony blends cutting-edge web technologies (React 19, TypeScript, Node.js, Express) with modern cloud and DevOps tooling (GCP Cloud Run, Docker, Firebase, Active Directory, ServiceNow) to deliver scalable, secure software ecosystems.
                  </p>
                </div>

                {/* Core Pillars Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-500/30 shadow-sm backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">Enterprise IT &amp; Security</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Active Directory, Azure IAM, TCP/IP networking, IP VPNs, change management protocols, and level-2 system uptime governance.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-100 dark:border-cyan-500/30 shadow-sm backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-3">
                      <Layers className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">Full-Stack Cloud Systems</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Containerized deployments (Docker/Kubernetes), GCP Cloud Run serverless hosting, REST/WebSocket APIs, and scalable Firestore architectures.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-500/30 shadow-sm backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">AI &amp; Agent Workspaces</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Gemini Multimodal API integration, autonomous agent tool pipelines, interactive workspace simulators, and developer tooling.
                    </p>
                  </div>
                </div>

                {/* Quick Info Matrix */}
                <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Personal &amp; Operational Matrix
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 dark:text-slate-500 block">Location</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">Atlanta, Georgia</span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500 block">Primary Focus</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">IT Ops &amp; Full Stack</span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500 block">Platform</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">JINCX IO Nexus</span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500 block">Clearance / Status</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Verified Developer</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EXPERIENCE TAB */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Verified Career History &amp; Milestones
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500">4 Major Engagements</span>
                </div>

                <div className="space-y-4">
                  {EXPERIENCES.map((exp) => (
                    <div 
                      key={exp.id} 
                      className="p-5 rounded-2xl bg-white/75 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-400 hover:shadow-md transition-all backdrop-blur-sm"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-base">{exp.title}</h4>
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono">
                            {exp.company}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600/40 self-start sm:self-auto">
                          {exp.date}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed mb-3">
                        {exp.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {exp.skills.map((skill, sIdx) => (
                          <span 
                            key={sIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/20"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Education Box */}
                <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 mt-6 shadow-sm backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider mb-3">
                    <GraduationCap className="w-4 h-4" /> Academic Foundations &amp; Specialized Studies
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                      <span className="font-bold text-slate-900 dark:text-white block">DeVry University</span>
                      <span className="text-slate-500 dark:text-slate-400">Applied Courses in Information Technology &amp; Computer Information Systems</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                      <span className="font-bold text-slate-900 dark:text-white block">Georgia Piedmont</span>
                      <span className="text-slate-500 dark:text-slate-400">Animation, Visual Effects &amp; Interactive Digital Media Design</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SKILLS & CERTS TAB */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                {/* Certifications Highlight */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> Industry Certifications &amp; Accreditations
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white/90 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-500/30 flex items-start gap-3 shadow-sm backdrop-blur-sm">
                      <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Google Cloud Certified</h4>
                        <p className="text-xs text-indigo-700 dark:text-indigo-300 font-mono font-semibold">Professional Cloud Architect</p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">Cloud infrastructure, auto-scaling, container clusters, security policies</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-50/90 to-white/90 dark:from-cyan-950/40 dark:to-slate-900 border border-cyan-200/80 dark:border-cyan-500/30 flex items-start gap-3 shadow-sm backdrop-blur-sm">
                      <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">CompTIA Security+ &amp; Network+</h4>
                        <p className="text-xs text-cyan-700 dark:text-cyan-300 font-mono font-semibold">Infrastructure Security Baseline</p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">TCP/IP diagnostics, IAM controls, vulnerability mitigation, firewall rules</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Skills Matrix */}
                <div className="space-y-4">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Comprehensive Technical Stack
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
                      <h4 className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-2">
                        IT Operations &amp; Enterprise Platforms
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Active Directory', 'Azure IAM', 'ServiceNow', 'EPIC Health Connect', 
                          'Office 365 Admin', 'TCP/IP Diagnostics', 'IP VPN / Cisco', 
                          'TeamViewer / VNC', 'Hardware Diagnostics', 'Change Control'
                        ].map((s, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 shadow-sm backdrop-blur-sm">
                      <h4 className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                        Full-Stack &amp; Modern Frameworks
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'React 19', 'TypeScript', 'Node.js', 'Express', 
                          'Tailwind CSS', 'Docker', 'Kubernetes', 'GCP Cloud Run', 
                          'Firebase Firestore', 'REST & WebSockets'
                        ].map((s, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DEVOPS & DEPLOYMENT PIPELINE TAB */}
            {activeTab === 'devops' && (
              <div className="space-y-6">
                <DevOpsShowcase embedded={true} />
              </div>
            )}

            {/* STRUCTURE BLUEPRINTS TAB */}
            {activeTab === 'blueprints' && (
              <div className="space-y-6">
                <LayoutShowcase 
                  embedded={true} 
                  onSelectLayout={(layoutName) => {
                    if (onOpenQuoteModal) {
                      onOpenQuoteModal({ selectedLayout: layoutName });
                    }
                    onClose();
                  }} 
                />
              </div>
            )}

            {/* ORIGIN & HERO ARCHIVES TAB */}
            {activeTab === 'origin' && (
              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-white/75 dark:bg-slate-800/60 border border-slate-200/80 dark:border-indigo-500/30 shadow-sm backdrop-blur-md">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider mb-2">
                    <History className="w-4 h-4" /> Visual Evolution &amp; Brand Heritage
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-4">
                    Anthony's journey spans from foundational hardware maintenance, IT enterprise help desk operations, and network diagnostics to contemporary AI workspace engineering. Below are the archival snapshots capturing this trajectory.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* Old Hero Card */}
                    <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center text-center shadow-sm">
                      <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-indigo-400/40 shadow-xl mb-4 relative group">
                        <img 
                          src={oldHeroImage} 
                          alt="Anthony Pate II - Origin Classic" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="inline-block px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 rounded-full text-[10px] font-mono text-indigo-700 dark:text-indigo-300 uppercase tracking-widest font-black mb-1">
                        ORIGIN FOUNDATIONS (CLASSIC)
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                        The original portfolio portrait representing core enterprise IT support, cybersecurity foundations, and client operations.
                      </p>
                    </div>

                    {/* Real Hero Card */}
                    <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900 border border-cyan-300 dark:border-cyan-500/40 flex flex-col items-center text-center shadow-sm">
                      <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border-4 border-cyan-400/50 shadow-xl mb-4 relative group">
                        <img 
                          src={realHeroImage} 
                          alt="Anthony Pate II - Principal Engineer" 
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="inline-block px-3 py-1 bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 rounded-full text-[10px] font-mono text-cyan-700 dark:text-cyan-300 uppercase tracking-widest font-black mb-1">
                        ANTHONY PATE II (CURRENT)
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                        Atlanta-based IT Operations Specialist, Full-Stack Architect, and Cybersecurity Engineer.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Controls with Light Glass Frosted Finish */}
          <div className="p-4 sm:p-5 bg-white/90 dark:bg-slate-950/90 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 backdrop-blur-xl">
            {/* Social & Contact links */}
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/Anthp8ii"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-sm"
              >
                <GitHubIcon className="w-3.5 h-3.5" />
                <span>GitHub</span>
                <ArrowUpRight className="w-3 h-3 text-slate-400" />
              </a>

              <a
                href="https://www.linkedin.com/in/anthpateii/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/40 dark:hover:bg-blue-900/60 text-xs font-bold text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-700/50 transition-colors shadow-sm"
              >
                <LinkedInIcon className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3 h-3 text-blue-500 dark:text-blue-400" />
              </a>

              <a
                href="mailto:anthonypatejr@gmail.com"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-sm"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Email</span>
              </a>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyResume}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-sm"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Summary'}</span>
              </button>

              {onOpenQuoteModal && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenQuoteModal();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hire / Contact Anthony</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AboutModal;

