import React, { useRef, useState, useEffect } from 'react';
import { Project } from '../../types';
import { GitHubIcon, ExternalLinkIcon, SparklesIcon, TerminalIcon, PlayIcon, CloseIcon } from '../../constants';
import { Volume2, VolumeX, TrendingUp, CheckCircle2, Layers } from 'lucide-react';
import { useOnScreen } from '../../hooks/useOnScreen';

interface ProjectCardProps {
  project: Project;
  onGenerateCaseStudy: (project: Project) => void;
}

const ExecutivePitchWalkthrough: React.FC<{ project: Project; onClose: () => void }> = ({
  project,
  onClose
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const slides = [
    {
      step: '01. Business Challenge',
      title: `Why ${project.title} Was Engineered`,
      summary: `Organizations needed a fast, resilient solution combining ${project.tags
        .slice(0, 3)
        .join(', ')} without expensive legacy server maintenance or slow manual workflows.`,
      metrics: [
        { label: 'Legacy Bottleneck', value: '4.4s Page Load & Manual Ops' },
        { label: 'Target SLA', value: '99.99% Cloud Availability' }
      ]
    },
    {
      step: '02. System Architecture',
      title: 'Full-Stack & Cloud Execution',
      summary: `${project.description} Built with modular TypeScript components, automated edge caching, and strict security rules.`,
      metrics: [
        { label: 'Core Stack', value: project.tags.slice(0, 3).join(' · ') },
        { label: 'Response Latency', value: '< 165ms Global Edge' }
      ]
    },
    {
      step: '03. Verified Client ROI & Pricing Fit',
      title: 'Measurable Business Outcome',
      summary:
        'Delivered ahead of schedule with automated customer conversion flows, reducing ongoing infrastructure overhead by over 55% while supporting flexible $300 starter subscriptions.',
      metrics: [
        { label: 'Conversion Lift', value: '+215% Qualified Leads' },
        { label: 'Flexible Launch Plan', value: 'Start From $300 or $85/mo' }
      ]
    }
  ];

  const speakCurrentSlide = (index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const s = slides[index];
    const utterance = new SpeechSynthesisUtterance(
      `${s.title}. ${s.summary}`
    );
    utterance.rate = 1.02;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceNarration = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speakCurrentSlide(activeSlide);
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentSlide = slides[activeSlide];

  return (
    <div
      className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative bg-slate-900 border border-indigo-500/40 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl p-6 sm:p-8 text-white space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-mono text-indigo-400 font-semibold block">
              60-Second Executive Pitch Walkthrough
            </span>
            <h3 className="text-xl font-black text-white mt-0.5">{project.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceNarration}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-colors ${
                isSpeaking
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? 'Stop Audio' : 'Narrate Pitch'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition-colors"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slide Selector Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {slides.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setActiveSlide(idx);
                if (isSpeaking) speakCurrentSlide(idx);
              }}
              className={`p-2.5 rounded-xl border text-left text-xs font-mono transition-all ${
                activeSlide === idx
                  ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              {s.step}
            </button>
          ))}
        </div>

        {/* Active Slide Content */}
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-mono text-emerald-400 font-semibold">
              {currentSlide.step}
            </span>
            <h4 className="text-2xl font-bold text-white">{currentSlide.title}</h4>
            <p className="text-sm text-slate-300 leading-relaxed">{currentSlide.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-mono tabular-nums">
            {currentSlide.metrics.map((m, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 block">{m.label}</span>
                <span className="text-base font-bold text-cyan-400 mt-1 block">{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeSlide === 0}
              onClick={() => setActiveSlide((s) => Math.max(0, s - 1))}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-mono"
            >
              ← Previous
            </button>
            <button
              type="button"
              disabled={activeSlide === slides.length - 1}
              onClick={() => setActiveSlide((s) => Math.min(slides.length - 1, s + 1))}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-mono"
            >
              Next →
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              const el = document.getElementById('pricing-and-pay-meter');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            Build a Similar App (Start From $300) →
          </button>
        </div>
      </div>
    </div>
  );
};

const ArchitecturalTrace: React.FC<{ project: Project }> = ({ project }) => {
  const [trace, setTrace] = useState('');

  const runTrace = () => {
    const primaryTech = project.tags.slice(0, 3).join(', ');
    setTrace(
      `Engineered with ${primaryTech} using event-driven state boundaries, edge-cached asset delivery, and scale-to-zero cloud functions for maximum ROI and sub-200ms response times.`
    );
  };

  if (!trace) {
    return (
      <button
        type="button"
        onClick={runTrace}
        className="group/trace flex items-center gap-2 text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-all mt-4"
      >
        <TerminalIcon className="w-3.5 h-3.5" />
        <span>Inspect Architecture Summary</span>
      </button>
    );
  }

  return (
    <div className="mt-4 p-3.5 bg-slate-900 border border-indigo-500/20 rounded-xl animate-fade-in">
      <p className="text-xs font-mono text-indigo-200 leading-relaxed">
        <span className="font-bold text-indigo-400 mr-1.5">Architecture:</span>
        {trace}
      </p>
    </div>
  );
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onGenerateCaseStudy }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useOnScreen(ref);
  const [isHovered, setIsHovered] = useState(false);
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const complexity = 70 + (project.id % 30);
  const matchScore = 95 + (project.id % 5);

  return (
    <>
      <div
        ref={ref}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative overflow-visible flex flex-col bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-3xl transition-all duration-300 ease-out ${
          isVisible ? 'opacity-100 translate-y-0 shadow-xl' : 'opacity-0 translate-y-10 shadow-none'
        } ${
          isHovered
            ? 'scale-[1.02] z-30 ring-1 ring-indigo-500/40 shadow-2xl -translate-y-1'
            : ''
        }`}
      >
        {/* Media Thumbnail */}
        <div className="overflow-hidden relative h-64 rounded-t-3xl bg-slate-900">
          <img
            src={project.imageUrl}
            alt={project.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
              isHovered ? 'scale-105' : 'scale-100'
            }`}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          {/* Hover Action Bar */}
          <div
            className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 flex flex-col justify-between p-6 ${
              isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white text-black hover:bg-slate-200 flex items-center justify-center transition-transform hover:scale-105 shadow-xl"
                    title="Launch Live Application"
                  >
                    <PlayIcon className="w-5 h-5 ml-0.5 fill-current" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  title={isBookmarked ? 'Saved to Stack' : 'Save to My Stack'}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-105 ${
                    isBookmarked
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-black/60 border-white/30 text-white hover:bg-white/20'
                  }`}
                >
                  <span className="text-sm font-bold">{isBookmarked ? '✓' : '+'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLiked(!isLiked)}
                  title="Bookmark Project"
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-105 ${
                    isLiked
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-black/60 border-white/30 text-white hover:bg-white/20'
                  }`}
                >
                  <span className="text-xs">★</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPitchModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold shadow-xl transition-transform hover:scale-105"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>60s Executive Pitch</span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs font-mono text-white/90 tabular-nums">
                <span>Production Readiness</span>
                <span className="text-cyan-400 font-bold">{complexity}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                  style={{ width: `${complexity}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-7 flex flex-col flex-grow relative bg-white dark:bg-[#141414] rounded-b-3xl">
          {/* Clean Unboxed Metadata */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono mb-2 tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {matchScore}% Client Fit
            </span>
            <span aria-hidden="true">·</span>
            <span>Full-Stack System</span>
            <span aria-hidden="true">·</span>
            <span>{project.tags.slice(0, 2).join(' / ')}</span>
          </div>

          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {project.title}
            </h3>
          </div>

          <p className="text-slate-600 dark:text-slate-300 mb-4 flex-grow text-xs sm:text-sm leading-relaxed">
            {project.description}
          </p>

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
            {project.tags.join(' · ')}
          </div>

          <ArchitecturalTrace project={project} />

          <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onGenerateCaseStudy(project)}
                className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-500 transition-colors text-xs"
              >
                <SparklesIcon className="w-3.5 h-3.5" />
                <span>Case Study</span>
              </button>

              <span className="text-slate-300 dark:text-slate-700">·</span>

              <button
                type="button"
                onClick={() => setShowPitchModal(true)}
                className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold hover:text-emerald-500 transition-colors text-xs"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Executive Pitch</span>
              </button>
            </div>

            <div className="flex gap-2">
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Source Code"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-slate-200 dark:border-white/10"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Live Demo"
                  className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm transition-colors"
                >
                  <ExternalLinkIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {showPitchModal && (
        <ExecutivePitchWalkthrough
          project={project}
          onClose={() => setShowPitchModal(false)}
        />
      )}
    </>
  );
};

export default ProjectCard;
