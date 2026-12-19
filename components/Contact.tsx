
import React, { useState, useEffect, useContext } from 'react';
import MagneticButton from './ui/MagneticButton';
import { CloseIcon, BriefcaseIcon, UserIcon, SendIcon, SparklesIcon, ShieldCheckIcon } from '../constants';
import { AuthContext } from '../App';

interface ContactProps {
    onOpenTaskHubModal: () => void;
    onOpenCustomerPortalModal: () => void;
    onOpenQuoteModal?: (options?: { selectedLayout?: string }) => void;
}

const Contact: React.FC<ContactProps> = ({ onOpenTaskHubModal, onOpenCustomerPortalModal, onOpenQuoteModal }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [transmissionRef, setTransmissionRef] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const { user } = useContext(AuthContext);

  const handleOpenForm = () => {
    setIsModalOpen(true);
    setIsSubmitted(false);
  };

  const handleHireMe = () => {
    if (onOpenQuoteModal) {
      onOpenQuoteModal({ selectedLayout: 'Enterprise Consultation / Hire Request' });
    } else {
      setIsModalOpen(true);
      setFormData(prev => ({
        ...prev,
        message: 'Hello Anthony, I would like to discuss hiring you for an open role or project engagement.'
      }));
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = {
      name: user ? user.name : formData.name,
      email: user ? user.email : formData.email,
      message: formData.message,
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsSubmitted(true);
        setTransmissionRef(data.referenceId);
      } else {
        alert(data.message || 'Signal transmission failed. Please try again.');
      }
    } catch (err) {
      console.error('Contact transmission error:', err);
      alert('Network transmission failed. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };

    if (isModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isModalOpen]);

  return (
    <>
      <section id="contact" className="py-32 bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
        {/* HUD Overlay */}
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.02] pointer-events-none">
             <div className="absolute top-0 left-1/4 w-px h-full bg-slate-900 dark:bg-white"></div>
             <div className="absolute top-0 right-1/4 w-px h-full bg-slate-900 dark:bg-white"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-8">
                <ShieldCheckIcon className="w-3 h-3 text-indigo-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Direct Contact</span>
            </div>

            <h2 className="text-4xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-8 uppercase">
              Get In <span className="text-indigo-600">Touch</span> & Connect
            </h2>
            
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 font-medium italic">
              Have an open role, a technical inquiry, or a project in mind? Send a direct message or connect via the options below.
            </p>
            
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-5 mb-16">
              {/* Button 1: Start Working on a Project (Flips to Built Around Your Budget App) */}
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('jincx-open-standalone-app', { detail: { appId: 'pricing' } }));
                }}
                className="group relative w-full sm:w-auto px-9 py-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.22em] transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/25 overflow-hidden border border-emerald-400/40 hover:border-emerald-200 flex items-center justify-center gap-3"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                <SparklesIcon className="w-4 h-4 text-emerald-200 animate-pulse" />
                <span className="relative z-10 font-mono">Start a Project ($300 Plan &amp; Meter)</span>
              </button>

              {/* Button 2: Send Message (Futuristic Iridescent Glow Pulse) */}
              <button
                onClick={handleOpenForm}
                className="group relative w-full sm:w-auto px-9 py-5 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.25em] transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl shadow-indigo-500/25 overflow-hidden border border-indigo-400/40 hover:border-cyan-300 flex items-center justify-center gap-3"
              >
                {/* Radiant sweep aura */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <SendIcon className="w-4 h-4 text-cyan-300 group-hover:rotate-12 transition-transform duration-300" />
                <span className="relative z-10 font-mono">Send Message</span>
              </button>

              {/* Button 3: Hire Me (High-Impact Golden Neon Magnetic Pulse) */}
              <button
                onClick={handleHireMe}
                className="group relative w-full sm:w-auto px-9 py-5 bg-gradient-to-r from-amber-500 via-emerald-600 to-teal-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.25em] transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/25 overflow-hidden border border-emerald-300/40 hover:border-amber-300 flex items-center justify-center gap-3"
              >
                {/* Radiant emerald/gold sweep */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-300/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                <BriefcaseIcon className="w-4 h-4 text-amber-200 group-hover:scale-125 transition-transform duration-300" />
                <span className="relative z-10 font-mono">Hire Me</span>
                <SparklesIcon className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              </button>
            </div>

            {/* Upgraded Collaboration Hub & Client Portal Cards */}
            <div className="grid md:grid-cols-2 gap-8 mt-16 text-left">
                {/* Collaboration Hub Card */}
                <div className="relative p-8 sm:p-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-2 border-emerald-500/20 dark:border-emerald-500/30 rounded-3xl text-left hover:border-emerald-500/60 dark:hover:border-emerald-400/60 transition-all duration-300 group hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
                    
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <div className="inline-flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-4 rounded-2xl border border-emerald-500/30 group-hover:scale-110 group-hover:border-emerald-400 transition-all duration-300 shadow-lg shadow-emerald-500/5">
                            <BriefcaseIcon className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-[9px] font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 tracking-wider">
                          LIVE CONTRACTS ACTIVE
                        </span>
                      </div>

                      <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-3 uppercase tracking-tight font-mono group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        Collaboration Hub
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed font-sans">
                        Access the task-based talent matrix for immediate operational opportunities, open project sprints, and joint-logic architectural initiatives.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                      <button
                        onClick={onOpenTaskHubModal}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold uppercase tracking-widest shadow-md shadow-emerald-600/20 hover:scale-105 transition-all"
                      >
                        <span>Synchronize With Hub</span>
                        <SparklesIcon className="w-3 h-3 text-emerald-200" />
                      </button>
                      <span className="text-[10px] font-mono text-emerald-600/80 dark:text-emerald-400/80 font-bold">NODE_SPRINT</span>
                    </div>
                </div>

                {/* Client Portal Card */}
                <div className="relative p-8 sm:p-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-2 border-indigo-500/20 dark:border-indigo-500/30 rounded-3xl text-left hover:border-indigo-500/60 dark:hover:border-indigo-400/60 transition-all duration-300 group hover:shadow-2xl hover:shadow-indigo-500/10 flex flex-col justify-between overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />

                    <div>
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <div className="inline-flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-purple-500/10 p-4 rounded-2xl border border-indigo-500/30 group-hover:scale-110 group-hover:border-indigo-400 transition-all duration-300 shadow-lg shadow-indigo-500/5">
                            <UserIcon className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <span className="text-[9px] font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 tracking-wider">
                          AUTHENTICATED NODE
                        </span>
                      </div>

                      <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-3 uppercase tracking-tight font-mono group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        Client Portal
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed font-sans">
                        Secure, authenticated gateway for established clients. Manage subscription heuristics, track live deployment telemetry, and view project milestones.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                      <button
                        onClick={onOpenCustomerPortalModal}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[10px] font-bold uppercase tracking-widest shadow-md shadow-indigo-600/20 hover:scale-105 transition-all"
                      >
                        <span>Access Client Portal</span>
                        <SparklesIcon className="w-3 h-3 text-cyan-200" />
                      </button>
                      <span className="text-[10px] font-mono text-indigo-600/80 dark:text-indigo-400/80 font-bold">SECURE_GATE</span>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-slate-950/90 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 backdrop-blur-xl"
          onClick={handleCloseModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-500 animate-slide-up border border-indigo-500/20"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between p-8 border-b border-slate-100 dark:border-white/5 flex-shrink-0">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">
                    Secure Handshake
                </h2>
                <div className="flex items-center gap-2 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">TLS_ENCRYPTION_ACTIVE</span>
                </div>
              </div>
              <button onClick={handleCloseModal} className="p-2 rounded-full text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" aria-label="Close modal">
                <CloseIcon className="w-7 h-7" />
              </button>
            </header>
            
            <div className="flex-grow overflow-auto p-10">
              {isSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-green-500 font-bold text-2xl">
                    ✓
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Signal Transmitted</h3>
                  <p className="text-xs font-mono text-indigo-500 font-bold mb-4 uppercase">REF: {transmissionRef || 'SIG-RECORDED'}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mb-6">Your signal has been routed via SendGrid/Twilio integration. We will respond promptly.</p>
                  <button onClick={handleCloseModal} className="px-8 py-3 bg-indigo-600 text-white rounded-full font-black text-xs uppercase tracking-widest">
                    Acknowledge
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-8">
                  {user ? (
                      <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-indigo-500/20 flex items-center gap-4">
                          <img src={user.picture} alt={user.name} className="w-12 h-12 rounded-full border-2 border-indigo-500" />
                          <div>
                              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Identity_Verified</p>
                              <p className="font-bold text-slate-900 dark:text-white">{user.name}</p>
                              <p className="text-xs text-slate-500 font-mono">{user.email}</p>
                          </div>
                      </div>
                  ) : (
                      <>
                          <div className="relative group">
                          <label htmlFor="name" className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 group-focus-within:text-indigo-500 transition-colors">Originator_Identity</label>
                          <input 
                              type="text" 
                              name="name" 
                              id="name" 
                              required 
                              value={formData.name}
                              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                              className="w-full bg-transparent border-b-2 border-slate-100 dark:border-slate-800 p-3 text-lg font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700" 
                              placeholder="E.G. NODE_ARCHITECT" 
                          />
                          </div>
                          <div className="relative group">
                          <label htmlFor="email" className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 group-focus-within:text-indigo-500 transition-colors">Signal_Coordinate</label>
                          <input 
                              type="email" 
                              name="email" 
                              id="email" 
                              required 
                              value={formData.email}
                              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                              className="w-full bg-transparent border-b-2 border-slate-100 dark:border-slate-800 p-3 text-lg font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700" 
                              placeholder="EMAIL@NETWORK.COM" 
                          />
                          </div>
                      </>
                  )}
                  <div className="relative group">
                    <label htmlFor="message" className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 group-focus-within:text-indigo-500 transition-colors">Transmission_Payload</label>
                    <textarea 
                      name="message" 
                      id="message" 
                      required 
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      className="w-full bg-transparent border-b-2 border-slate-100 dark:border-slate-800 p-3 text-lg font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all resize-none placeholder:text-slate-300 dark:placeholder:text-slate-700" 
                      placeholder="DESCRIBE_PROJECT_SCOPE..."
                    ></textarea>
                  </div>
                  <div className="pt-4">
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-black text-xs uppercase tracking-[0.3em] rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-3"
                    >
                      {isSubmitting ? (
                        <span className="animate-pulse">Transmitting Signal...</span>
                      ) : (
                        <>
                          <SendIcon className="w-5 h-5" />
                          Finalize Handshake
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Contact;
