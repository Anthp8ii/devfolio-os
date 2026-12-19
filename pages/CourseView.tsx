import React, { useState } from 'react';
import { Course } from '../types';
import { 
  ArrowLeftIcon, 
  TerminalIcon, 
  BookOpenIcon, 
  SparklesIcon, 
  CheckCircleIcon, 
  CopyIcon, 
  CheckIcon, 
  ShieldCheckIcon,
  HelpCircleIcon,
  TagIcon
} from '../constants';
import CourseAIHelper from '../components/CourseAIHelper';

interface CourseViewProps {
  course: Course;
  onBack: () => void;
}

const CourseView: React.FC<CourseViewProps> = ({ course, onBack }) => {
  const [activeTab, setActiveTab] = useState<'content' | 'cheatsheet' | 'scenario'>('content');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [scenarioState, setScenarioState] = useState<{ revealed: boolean; selectedOption: number | null }>({
    revealed: false,
    selectedOption: null
  });
  const [completedModules, setCompletedModules] = useState<string[]>([]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toggleModuleCompletion = (modTitle: string) => {
    setCompletedModules(prev => 
      prev.includes(modTitle) ? prev.filter(t => t !== modTitle) : [...prev, modTitle]
    );
  };

  // Sample scenario generator based on course category
  const getScenario = () => {
    if (course.category === 'Help Desk') {
      return {
        title: 'Executive Conference Room Presentation Failure',
        prompt: 'The VP of Sales is attempting to present to a major client in 5 minutes via Microsoft Teams in Boardroom A. The external 85" display shows "No Signal (HDMI 1)" and Teams does not detect any connected microphone. What is your priority diagnostic step?',
        options: [
          'Immediately reboot the domain controller to refresh Kerberos tickets.',
          'Verify physical cable seated firmly, test Windows Key + P (Duplicate), and check Audio input device in Teams Settings.',
          'Re-image the boardroom laptop with Windows Autopilot.',
          'Tell the VP to postpone the meeting for 24 hours while IT opens a change request.'
        ],
        correctIndex: 1,
        explanation: 'According to the CompTIA 6-step troubleshooting theory, always test the most probable and least invasive cause first (Physical Layer 1 cable seating and Windows Display Projector mode).'
      };
    }
    if (course.category === 'Desktop Analyst') {
      return {
        title: 'BitLocker Recovery Loop After Firmware Update',
        prompt: 'Following a scheduled UEFI BIOS update, a remote employee laptop boots directly into a blue screen requesting a 48-digit BitLocker recovery key. The user does not have this key.',
        options: [
          'Format the SSD and install an unencrypted copy of Windows 10.',
          'Access Microsoft Intune / Microsoft Entra ID admin center, locate the device object, and retrieve the BitLocker recovery key from the device properties.',
          'Replace the motherboard TPM 2.0 security chip physically.',
          'Disable Secure Boot in BIOS and boot into Safe Mode.'
        ],
        correctIndex: 1,
        explanation: 'BitLocker automatically stores its 48-digit recovery keys in Microsoft Entra ID / Active Directory when the endpoint is enrolled. IT Analysts can retrieve the key from Intune device properties.'
      };
    }
    if (course.category === 'IT Operations') {
      return {
        title: 'Spike in Failed SSH / RDP Login Attempts',
        prompt: 'Your SIEM monitoring dashboard alerts that an Internet-facing jump host is receiving 1,500 failed login attempts per minute from foreign IP ranges against user "administrator". What is the first remediation step?',
        options: [
          'Ignore it because the password is strong.',
          'Immediately restrict management ports (SSH 22 / RDP 3389) behind an encrypted VPN / IP allowlist and block the attacking IP subnet at the perimeter firewall.',
          'Delete the administrator account while active sessions are running.',
          'Restart the server without saving event logs.'
        ],
        correctIndex: 1,
        explanation: 'Management ports should never be exposed directly to the public Internet. Placing them behind a VPN gateway and blocking malicious source ranges prevents brute-force credential stuffing.'
      };
    }
    return {
      title: 'Sudden High CPU & Memory Thrashing',
      prompt: 'A system becomes unresponsive with fan running at 100% speed. What diagnostic utility quickly identifies the offending process and memory consumption?',
      options: [
        'Open Task Manager (Ctrl + Shift + Esc) or run "tasklist" / "top" in terminal to isolate the rogue process.',
        'Delete system32 folder.',
        'Immediately unplug the power supply without inspection.',
        'Clear browser cookies and restart monitor.'
      ],
      correctIndex: 0,
      explanation: 'Task Manager (Windows) or "top" / "htop" (Linux) allows you to inspect active CPU and RAM consumption per process and terminate runaway threads cleanly.'
    };
  };

  const scenario = getScenario();

  return (
    <section id="course-view" className="py-10 px-4 sm:px-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white">
      <div className="container mx-auto max-w-7xl">
        
        {/* Navigation & Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 hover:border-indigo-400 dark:hover:border-cyan-500/40 transition-all shadow-sm"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>BACK TO LEARNING CENTER</span>
          </button>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-400">TRACK:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-bold uppercase">
              {course.category || 'General IT'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold uppercase">
              {course.level || 'Beginner'}
            </span>
          </div>
        </div>

        {/* Hero Course Header Card */}
        <div className="relative mb-8 rounded-3xl overflow-hidden bg-slate-900 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl text-white">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="text-4xl sm:text-5xl p-4 bg-slate-800/80 border border-white/10 rounded-2xl shadow-inner shrink-0">
                {course.icon}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] font-black uppercase tracking-wider">
                    INTERACTIVE LAB COURSE
                  </span>
                  {course.duration && (
                    <span className="text-slate-400 font-mono text-xs">
                      ⏱️ {course.duration}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
                  {course.title}
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
                  {course.description}
                </p>
              </div>
            </div>

            {/* Progress Summary */}
            {course.modules && course.modules.length > 0 && (
              <div className="p-4 bg-slate-800/80 border border-slate-700/60 rounded-2xl font-mono text-xs shrink-0 space-y-2 w-full md:w-auto">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400">Lab Progress:</span>
                  <span className="text-cyan-400 font-bold">
                    {completedModules.length} / {course.modules.length} Modules ({Math.round((completedModules.length / course.modules.length) * 100)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full transition-all duration-500"
                    style={{ width: `${(completedModules.length / course.modules.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Skills Acquired Tags */}
          {course.skills && course.skills.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">
                Skills Covered:
              </span>
              {course.skills.map((skill, idx) => (
                <span 
                  key={idx}
                  className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700 text-[10px] font-mono font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* View Layout: Content Area & AI Helper */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Course Content & Tabs */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* View Sub-Tabs */}
            <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-mono text-xs shadow-sm">
              <button
                onClick={() => setActiveTab('content')}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'content'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpenIcon className="w-4 h-4" />
                <span>CURRICULUM & GUIDE</span>
              </button>

              {course.labCheatSheet && course.labCheatSheet.length > 0 && (
                <button
                  onClick={() => setActiveTab('cheatsheet')}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                    activeTab === 'cheatsheet'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <TerminalIcon className="w-4 h-4" />
                  <span>COMMAND CHEAT-SHEET ({course.labCheatSheet.length})</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('scenario')}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'scenario'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <HelpCircleIcon className="w-4 h-4" />
                <span>HANDS-ON DRILL</span>
              </button>
            </div>

            {/* TAB 1: CURRICULUM */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                
                {/* Modules Checklist Preview */}
                {course.modules && course.modules.length > 0 && (
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-2">
                        <CheckCircleIcon className="w-4 h-4" />
                        <span>Module Curriculum Checklist</span>
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400">
                        Click checkbox to track completion
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {course.modules.map((mod, idx) => {
                        const isDone = completedModules.includes(mod.title);
                        return (
                          <div 
                            key={idx}
                            onClick={() => toggleModuleCompletion(mod.title)}
                            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                              isDone 
                                ? 'bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-950/20' 
                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 hover:border-indigo-400'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                                isDone 
                                  ? 'bg-emerald-500 border-emerald-400 text-white' 
                                  : 'border-slate-400 dark:border-slate-600'
                              }`}>
                                {isDone && <CheckIcon className="w-3.5 h-3.5" />}
                              </div>
                              <div>
                                <h4 className={`text-xs font-bold ${isDone ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                  {idx + 1}. {mod.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {mod.summary}
                                </p>
                              </div>
                            </div>
                            {mod.duration && (
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {mod.duration}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Main Content Body */}
                <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div 
                    className="prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: course.content.replace(/\n/g, '<br />') }}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: COMMAND CHEAT-SHEET */}
            {activeTab === 'cheatsheet' && course.labCheatSheet && (
              <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white font-mono uppercase">
                      Operational Command Reference
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Copy and execute these verified commands during live troubleshooting
                    </p>
                  </div>
                  <TerminalIcon className="w-6 h-6 text-indigo-500" />
                </div>

                <div className="space-y-3">
                  {course.labCheatSheet.map((cmd, idx) => (
                    <div 
                      key={idx}
                      className="p-4 bg-slate-950 border border-slate-800 rounded-2xl font-mono text-xs flex items-center justify-between gap-4 group"
                    >
                      <div className="text-cyan-300 font-medium overflow-x-auto select-all">
                        <span className="text-slate-500 select-none mr-2">$</span>
                        {cmd}
                      </div>

                      <button
                        onClick={() => handleCopy(cmd, idx)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-all shrink-0 flex items-center gap-1.5 text-[10px]"
                        title="Copy command"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <CopyIcon className="w-3.5 h-3.5" />
                            <span>COPY</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: HANDS-ON SCENARIO DRILL */}
            {activeTab === 'scenario' && (
              <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                    <ShieldCheckIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-500">
                      LIVE INCIDENT SCENARIO DRILL
                    </span>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      {scenario.title}
                    </h3>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  <strong>Scenario Situation:</strong> {scenario.prompt}
                </div>

                {/* Multiple Choice Options */}
                <div className="space-y-2.5">
                  {scenario.options.map((opt, idx) => {
                    const isSelected = scenarioState.selectedOption === idx;
                    const isCorrect = idx === scenario.correctIndex;
                    let optionStyle = "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-500";

                    if (scenarioState.revealed) {
                      if (isCorrect) {
                        optionStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-300";
                      } else if (isSelected && !isCorrect) {
                        optionStyle = "bg-rose-500/15 border-rose-500 text-rose-300";
                      }
                    } else if (isSelected) {
                      optionStyle = "bg-indigo-500/15 border-indigo-500 text-indigo-300";
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => !scenarioState.revealed && setScenarioState(prev => ({ ...prev, selectedOption: idx }))}
                        className={`w-full text-left p-4 rounded-2xl border transition-all text-xs font-mono flex items-start gap-3 ${optionStyle}`}
                      >
                        <span className="font-black opacity-60">[{String.fromCharCode(65 + idx)}]</span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Action & Explanation */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setScenarioState({ revealed: false, selectedOption: null })}
                    className="text-xs font-mono text-slate-400 hover:text-white underline"
                  >
                    Reset Scenario
                  </button>

                  <button
                    onClick={() => setScenarioState(prev => ({ ...prev, revealed: true }))}
                    disabled={scenarioState.selectedOption === null || scenarioState.revealed}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/25 disabled:opacity-40 transition-all"
                  >
                    Submit Response
                  </button>
                </div>

                {scenarioState.revealed && (
                  <div className={`p-4 rounded-2xl border text-xs font-mono leading-relaxed ${
                    scenarioState.selectedOption === scenario.correctIndex 
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' 
                      : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  }`}>
                    <strong>
                      {scenarioState.selectedOption === scenario.correctIndex ? '✓ Correct Diagnostic Approach!' : '✗ Suboptimal Approach.'}
                    </strong>
                    <p className="mt-1">{scenario.explanation}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* AI Helper Sidebar (Tutor & Interactive Quiz) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <CourseAIHelper course={course} />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .prose { color: #475569; }
        .dark .prose { color: #94a3b8; }
        .prose h1, .prose h2, .prose h3, .prose h4, .prose strong { color: #1e293b; }
        .dark .prose h1, .dark .prose h2, .dark .prose h3, .dark .prose h4, .dark .prose strong { color: #f1f5f9; }
        .prose strong { font-weight: 700; }
        .prose code { color: #4338ca; background-color: #eef2ff; padding: .2em .4em; border-radius: 0.25rem; font-weight: 600; font-family: monospace; font-size: 0.85em; }
        .dark .prose code { color: #67e8f9; background-color: #0f172a; border: 1px solid #1e293b; }
        .prose pre { background-color: #020617; border: 1px solid #1e293b; border-radius: 1rem; padding: 1rem; overflow-x: auto; }
        .prose pre code { background-color: transparent; border: none; color: #a5f3fc; padding: 0; }
        .prose table { width: 100%; border-collapse: collapse; margin-top: 1rem; margin-bottom: 1rem; font-size: 0.85em; }
        .prose th, .prose td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
        .dark .prose th, .dark .prose td { border: 1px solid #334155; }
        .prose th { background-color: #f1f5f9; font-weight: bold; }
        .dark .prose th { background-color: #1e293b; }
      `}</style>
    </section>
  );
};

export default CourseView;
