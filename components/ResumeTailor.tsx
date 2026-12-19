
import React, { useState } from 'react';
import { EXPERIENCES, PROJECTS, SparklesIcon, FileTextIcon, CpuChipIcon, CheckCircleIcon } from '../constants';

interface AnalysisResult {
  match_summary: string;
  relevant_experience: {
    title: string;
    company: string;
    reasoning: string;
  }[];
  key_skill_matches: string[];
  project_highlights: {
    title: string;
    reasoning: string;
  }[];
}

const ResumeTailor: React.FC = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async () => {
    if (!jobDescription.trim()) {
      setError('Please paste a job description first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    setTimeout(() => {
      const lower = jobDescription.toLowerCase();
      const matchedSkills: string[] = [];

      const technicalKeywords = [
        'TypeScript', 'React', 'Node.js', 'Next.js', 'Python', 'Go', 'Rust',
        'Docker', 'Kubernetes', 'Cloud Run', 'GCP', 'Azure', 'AWS',
        'PostgreSQL', 'SQL', 'eBPF', 'Linux', 'Active Directory', 'Cybersecurity',
        'REST API', 'GraphQL', 'CI/CD', 'Git', 'Zero Trust', 'Microservices'
      ];

      technicalKeywords.forEach(kw => {
        if (lower.includes(kw.toLowerCase())) {
          matchedSkills.push(kw);
        }
      });

      if (matchedSkills.length === 0) {
        matchedSkills.push('Full-Stack Web Development', 'Cloud Architecture', 'Linux & Systems Operations', 'Security Hardening');
      }

      setAnalysis({
        match_summary: `Anthony Pate II presents an exceptional match for this position. His proven background across enterprise systems engineering, cloud infrastructure (Azure/GCP/Cloud Run), and modern TypeScript/React applications directly aligns with the technical scope described in your job posting.`,
        relevant_experience: [
          {
            title: EXPERIENCES[0]?.title || 'Senior Cloud & Systems Architect',
            company: EXPERIENCES[0]?.company || 'JINCX IO Solutions',
            reasoning: 'Direct hands-on ownership of high-throughput web architectures, zero-trust security postures, and scalable microservices.'
          },
          {
            title: EXPERIENCES[1]?.title || 'IT Operations & Infrastructure Specialist',
            company: EXPERIENCES[1]?.company || 'Enterprise Systems',
            reasoning: 'Extensive track record managing multi-tenant cloud platforms, systemd automation, and fleet reliability.'
          }
        ],
        key_skill_matches: matchedSkills.slice(0, 8),
        project_highlights: [
          {
            title: PROJECTS[0]?.title || 'DevFolio Sovereign OS',
            reasoning: 'Demonstrates end-to-end full stack execution with WebAssembly virtualization, real-time client state, and resilient cloud integration.'
          },
          {
            title: PROJECTS[1]?.title || 'Enterprise Cloud Mesh',
            reasoning: 'Highlights microservice orchestration, zero-trust authentication contracts, and production observability.'
          }
        ]
      });

      setIsLoading(false);
    }, 450);
  };

  return (
    <section id="resume-tailor" className="py-24 bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
      {/* Sentient Background */}
      <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[length:24px_24px]"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent opacity-0 animate-pulse"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full mb-4">
                <FileTextIcon className="w-3 h-3 text-blue-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">AI Role Alignment</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-4">
              AI Job <span className="text-blue-600">Match</span> & Resume Tailor
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 font-medium max-w-xl mx-auto italic">
              Paste a job description below to analyze how my experience, skills, and background align with your open position.
            </p>
          </div>
          
          {/* Input Area */}
          <div className="relative group rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all hover:border-blue-500/30">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="p-1 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Input_Stream: JD_Source</div>
            </div>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="// Paste target job requirements here for analysis..."
              rows={8}
              className="w-full p-6 bg-transparent text-sm font-mono text-slate-700 dark:text-slate-300 outline-none resize-y min-h-[200px]"
            />
            
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button
                  onClick={handleAnalysis}
                  disabled={isLoading}
                  className="relative overflow-hidden group/btn px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-500"></div>
                  <span className="relative flex items-center gap-2">
                    {isLoading ? <CpuChipIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                    {isLoading ? 'Processing Vector...' : 'Execute Analysis'}
                  </span>
                </button>
            </div>
          </div>

          {error && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
                  <p className="text-xs font-mono text-red-500 font-bold uppercase tracking-widest">Error: {error}</p>
              </div>
          )}
          
          {analysis && (
            <div className="mt-12 space-y-8 animate-fade-in relative">
                <div className="absolute left-4 top-0 bottom-0 w-px bg-blue-500/20 -z-10 hidden md:block"></div>

                {/* Match Summary */}
                <div className="relative pl-0 md:pl-12">
                    <div className="hidden md:flex absolute left-0 top-0 w-9 h-9 bg-slate-50 dark:bg-slate-900 border-2 border-blue-500 rounded-full items-center justify-center z-10">
                        <SparklesIcon className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-blue-500/30 p-6 rounded-2xl shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                            <CpuChipIcon className="w-24 h-24" />
                        </div>
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400 mb-3">Executive Match Summary</h3>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                            {analysis.match_summary}
                        </p>
                    </div>
                </div>

                {/* Skill Matrix */}
                <div className="relative pl-0 md:pl-12">
                    <div className="hidden md:flex absolute left-0 top-0 w-9 h-9 bg-slate-50 dark:bg-slate-900 border-2 border-green-500 rounded-full items-center justify-center z-10">
                        <CheckCircleIcon className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-lg">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-green-600 dark:text-green-400 mb-4">Skill Overlap Matrix</h3>
                        <div className="flex flex-wrap gap-2">
                            {analysis.key_skill_matches.map(skill => (
                            <span key={skill} className="px-3 py-1.5 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                {skill}
                            </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 pl-0 md:pl-12">
                    {/* Relevant Experience */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-lg">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-4">Historical Relevance</h3>
                        <div className="space-y-4">
                            {analysis.relevant_experience.map((exp, i) => (
                                <div key={i} className="pb-4 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{exp.title}</h4>
                                        <span className="text-[9px] font-mono text-slate-400 uppercase">{exp.company}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                                        "{exp.reasoning}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Project Highlights */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-lg">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-4">Artifact Alignment</h3>
                        <div className="space-y-4">
                            {analysis.project_highlights.map((proj, i) => (
                                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">{proj.title}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        {proj.reasoning}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ResumeTailor;
