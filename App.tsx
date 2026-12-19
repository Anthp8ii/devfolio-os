
import React, { useState, useEffect, createContext, useCallback } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Project, GeneratedCourse, Article, User } from './types';
import { ARTICLES } from './constants';
import { auth, onAuthStateChanged, signInWithGoogle, signOutUser } from './lib/firebase';
import Desktop from './pages/Desktop';
import SidebarLayout from './pages/SidebarLayout';
import { QuoteModal } from './components/QuoteModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import CaseStudyModal from './components/CaseStudyModal';
import ChatBot from './components/ChatBot';
import GoogleDriveCourseModal from './components/GoogleDriveCourseModal';
import GeneratedCoursePage from './pages/GeneratedCoursePage';
import PersonaModal from './components/PersonaModal';
import ArchitectsWhiteboardPage from './pages/ArchitectsWhiteboardPage';
import VoiceControl from './components/VoiceControl';
import TourGuide, { TourStep } from './components/TourGuide';
import { TaskHubModal } from './components/TaskHubModal';
import { PaymentModal } from './components/PaymentModal';
import CustomerPortalModal from './components/CustomerPortalModal';
import SentientHelper from './components/SentientHelper';
import SentientLoader from './components/SentientLoader';
import CommandPalette from './components/CommandPalette';
import GamificationToast from './components/GamificationToast';
import LegalModal from './components/LegalModal';
import CookieBanner from './components/CookieBanner';
import AboutModal from './components/AboutModal';
import PulseSocialApp from './pages/PulseSocialApp';
import StandaloneAppRenderer from './components/StandaloneAppRenderer';
import StickyConversionBar from './components/StickyConversionBar';


export const ThemeContext = createContext<{ theme: string; toggleTheme: () => void; } | null>(null);
export const PersonaContext = createContext<{ persona: string; changePersona: (p: string) => void; isPersonaLoading: boolean; } | null>(null);
export const NavigationContext = createContext<{
  activePage: string;
  setActivePage: (pageId: string) => void;
  isWindowOpen: boolean;
  setIsWindowOpen: (isOpen: boolean) => void;
  isPulseAppOpen: boolean;
  openPulseApp: () => void;
  closePulseApp: () => void;
  togglePulseApp: () => void;
  standaloneApp: string | null;
  openStandaloneApp: (appId: string) => void;
  closeStandaloneApp: () => void;
} | null>(null);
export const LayoutContext = createContext<{
  isDesktop: boolean;
  toggleLayout: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  toggleSidebarCollapse: () => void;
}>({
  isDesktop: false,
  toggleLayout: () => {},
  isSidebarCollapsed: false,
  setIsSidebarCollapsed: () => {},
  toggleSidebarCollapse: () => {},
});
export const AuthContext = createContext<{ 
    user: User | null; 
    isLoading: boolean; 
    signIn: () => void; 
    signOut: () => void; 
}>({
    user: null,
    isLoading: true,
    signIn: () => {},
    signOut: () => {},
});


const App: React.FC = () => {
  const [isAwakened, setIsAwakened] = useState(true);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isTaskHubModalOpen, setIsTaskHubModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCustomerPortalModalOpen, setIsCustomerPortalModalOpen] = useState(false);
  const [quoteModalOptions, setQuoteModalOptions] = useState<{
    selectedLayout?: string;
    prefilledBudget?: string;
    prefilledMessage?: string;
    enableWeb?: boolean;
    enableMarketing?: boolean;
  }>({});
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState<GeneratedCourse | null>(null);
  const [initialArticle, setInitialArticle] = useState<Article | null>(null);
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);
  const [isPersonaLoading, setIsPersonaLoading] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'cookies' | 'privacy' | 'terms' | 'security'>('privacy');
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  const [activePage, setActivePage] = useState('devfolio');
  const [isWindowOpen, setIsWindowOpen] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    }
    return false;
  });

  // Standalone Fullscreen 3D Apps State (defaults to null so Devfolio is always first landing page)
  const [standaloneApp, setStandaloneApp] = useState<string | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [showGlossShine, setShowGlossShine] = useState(false);
  const [shineKey, setShineKey] = useState(0);

  // Signature polyphonic FM harmonic audio chime for 3D flip transition & tactile UI acoustics
  const playFlipSound = useCallback(() => {
    import('./lib/soundEffects').then(({ playAppFlipChord }) => {
      playAppFlipChord();
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleGlobalClickSound = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const btn = target.closest('button, a, [role="tab"], [role="button"]');
      if (!btn) return;
      import('./lib/soundEffects').then(({ playTactileClick }) => {
        const isTab = btn.getAttribute('role') === 'tab' || btn.textContent?.includes('Tab');
        playTactileClick(isTab ? 'tab' : 'soft');
      }).catch(() => {});
    };
    window.addEventListener('click', handleGlobalClickSound, { passive: true });
    return () => window.removeEventListener('click', handleGlobalClickSound);
  }, []);

  const openStandaloneApp = useCallback((appId: string) => {
    if (appId === 'devfolio') {
      closeStandaloneApp();
      return;
    }
    if (isFlipping) return;

    // If already in standalone mode, do a smooth gloss shine light sweep transition
    if (standaloneApp) {
      if (standaloneApp === appId) return;
      setShowGlossShine(true);
      setShineKey(prev => prev + 1);
      playFlipSound();
      setStandaloneApp(appId);
      setActivePage(appId);
      window.location.hash = `/${appId}`;
      setTimeout(() => {
        setShowGlossShine(false);
      }, 700);
      return;
    }

    // Flipping from DevFolio OS to Standalone App
    setIsFlipping(true);
    setShowGlossShine(true);
    setShineKey(prev => prev + 1);
    playFlipSound();
    setStandaloneApp(appId);
    setActivePage(appId);
    window.location.hash = `/${appId}`;
    setTimeout(() => {
      setIsFlipping(false);
      setShowGlossShine(false);
    }, 850);
  }, [isFlipping, playFlipSound, standaloneApp]);

  const closeStandaloneApp = useCallback(() => {
    if (isFlipping) return;
    setIsFlipping(true);
    setShowGlossShine(true);
    setShineKey(prev => prev + 1);
    playFlipSound();
    setStandaloneApp(null);
    setActivePage('devfolio');
    window.location.hash = '';
    setTimeout(() => {
      setIsFlipping(false);
      setShowGlossShine(false);
    }, 850);
  }, [isFlipping, playFlipSound]);

  const isStandaloneAppOpen = Boolean(standaloneApp && standaloneApp !== 'devfolio');
  const isPulseAppOpen = standaloneApp === 'pulse';
  const openPulseApp = useCallback(() => openStandaloneApp('pulse'), [openStandaloneApp]);
  const closePulseApp = useCallback(() => closeStandaloneApp(), [closeStandaloneApp]);
  const togglePulseApp = useCallback(() => {
    if (standaloneApp === 'pulse') {
      closeStandaloneApp();
    } else {
      openStandaloneApp('pulse');
    }
  }, [standaloneApp, closeStandaloneApp, openStandaloneApp]);

  // Global Event Listeners for 3D App Flip
  useEffect(() => {
    const handleFlipToPulse = () => openStandaloneApp('pulse');
    const handleFlipToJincx = () => closeStandaloneApp();
    const handleTogglePulse = () => togglePulseApp();
    const handleOpenApp = (e: any) => {
      if (e.detail?.appId) openStandaloneApp(e.detail.appId);
    };

    window.addEventListener('jincx-flip-to-pulse', handleFlipToPulse);
    window.addEventListener('jincx-flip-to-jincx', handleFlipToJincx);
    window.addEventListener('jincx-toggle-pulse-app', handleTogglePulse);
    window.addEventListener('jincx-open-standalone-app', handleOpenApp);

    return () => {
      window.removeEventListener('jincx-flip-to-pulse', handleFlipToPulse);
      window.removeEventListener('jincx-flip-to-jincx', handleFlipToJincx);
      window.removeEventListener('jincx-toggle-pulse-app', handleTogglePulse);
      window.removeEventListener('jincx-open-standalone-app', handleOpenApp);
    };
  }, [openStandaloneApp, closeStandaloneApp, togglePulseApp]);

  const toggleSidebarCollapse = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('sidebar_collapsed', String(next));
      }
      return next;
    });
  }, []);

  // Keyboard Shortcuts (Cmd+K for command palette, Alt+P for Pulse Social 3D Flip)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            setIsCommandPaletteOpen(prev => !prev);
        } else if ((e.altKey && e.key.toLowerCase() === 'p') || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p')) {
            e.preventDefault();
            togglePulseApp();
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePulseApp]);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('theme')) {
        return localStorage.getItem('theme') as 'light' | 'dark';
    }
    return 'light';
  });
  
  const [persona, setPersona] = useState<string>(() => localStorage.getItem('persona') || 'professional');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name: firebaseUser.displayName || 'Community Member',
          email: firebaseUser.email || '',
          picture: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop',
          sub: firebaseUser.uid,
        });
      } else {
        const token = localStorage.getItem('auth_token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.exp * 1000 > Date.now()) {
              setUser({
                name: payload.name,
                email: payload.email,
                picture: payload.picture,
                sub: payload.sub,
              });
            } else {
              localStorage.removeItem('auth_token');
              setUser(null);
            }
          } catch (e) {
            localStorage.removeItem('auth_token');
            setUser(null);
          }
        } else {
          setUser(null);
        }
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    try {
      await signInWithGoogle();
    } catch (e: any) {
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') {
        return;
      }
      console.warn("Sign-in process failed:", e);
    }
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('auth_token');
    await signOutUser();
  };

  useEffect(() => {
    document.documentElement.dataset.persona = persona;
    localStorage.setItem('persona', persona);
  }, [persona]);

  const [caseStudyState, setCaseStudyState] = useState({
    isOpen: false,
    project: null as Project | null,
    content: null as string | null,
    isLoading: false,
    error: null as string | null,
  });
  
  const navigate = useCallback((pageId: string) => {
    if (pageId === 'devfolio') {
        if (standaloneApp) {
            closeStandaloneApp();
        } else {
            setActivePage('devfolio');
            window.location.hash = '';
        }
        return;
    }

    // Open any other page in the sidebar as a standalone app with the 3D flip animation!
    openStandaloneApp(pageId);
  }, [standaloneApp, closeStandaloneApp, openStandaloneApp]);
  
  const toggleLayout = () => {
      setIsDesktop(prev => !prev);
  };

  const changePersona = async (newPersona: string) => {
    if (newPersona === persona) {
        setIsPersonaModalOpen(false);
        return;
    }
    setIsPersonaLoading(true);

    if (newPersona === 'professional' || newPersona === 'glass') {
        const styleElement = document.getElementById('persona-styles');
        if (styleElement) {
            styleElement.innerHTML = '';
        }
        setPersona(newPersona);
        setIsPersonaLoading(false);
        setIsPersonaModalOpen(false);
        return;
    }
    
    if (!process.env.API_KEY) {
        alert("Cannot change persona: API_KEY is not configured.");
        setIsPersonaLoading(false);
        return;
    }

    try {
        const ai = new GoogleGenAI({ 
            apiKey: process.env.API_KEY,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });
        const schema = {
            type: Type.OBJECT,
            properties: {
                fontPrimary: { type: Type.STRING },
                light: { 
                    type: Type.OBJECT,
                    properties: {
                        bgPrimary: { type: Type.STRING },
                        bgSecondary: { type: Type.STRING },
                        bgTertiary: { type: Type.STRING },
                        textPrimary: { type: Type.STRING },
                        textSecondary: { type: Type.STRING },
                        textAccent: { type: Type.STRING },
                        accentPrimary: { type: Type.STRING },
                        accentPrimaryHover: { type: Type.STRING },
                        accentSecondary: { type: Type.STRING },
                        borderPrimary: { type: Type.STRING },
                        borderSecondary: { type: Type.STRING },
                        glowColor: { type: Type.STRING }
                    },
                    required: ["bgPrimary", "bgSecondary", "bgTertiary", "textPrimary", "textSecondary", "textAccent", "accentPrimary", "accentPrimaryHover", "accentSecondary", "borderPrimary", "borderSecondary", "glowColor"]
                },
                 dark: { 
                    type: Type.OBJECT,
                    properties: {
                        bgPrimary: { type: Type.STRING },
                        bgSecondary: { type: Type.STRING },
                        bgTertiary: { type: Type.STRING },
                        textPrimary: { type: Type.STRING },
                        textSecondary: { type: Type.STRING },
                        textAccent: { type: Type.STRING },
                        accentPrimary: { type: Type.STRING },
                        accentPrimaryHover: { type: Type.STRING },
                        accentSecondary: { type: Type.STRING },
                        borderPrimary: { type: Type.STRING },
                        borderSecondary: { type: Type.STRING },
                        glowColor: { type: Type.STRING }
                    },
                    required: ["bgPrimary", "bgSecondary", "bgTertiary", "textPrimary", "textSecondary", "textAccent", "accentPrimary", "accentPrimaryHover", "accentSecondary", "borderPrimary", "borderSecondary", "glowColor"]
                }
            },
            required: ["fontPrimary", "light", "dark"]
        };

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: `Generate a theme for the '${newPersona}' persona for Jan 2026. Hacker persona should use a monospaced font and green accents. Creative persona should use a more playful or elegant font and vibrant, artistic colors.`,
            config: {
                systemInstruction: "You are a CSS theme generator. Create a JSON object representing a color and font theme for a persona. Adhere strictly to the provided schema.",
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        
        const text = response.text;
        if (!text) throw new Error("No text returned from AI");
        const themeJson = JSON.parse(text);
        
        const buildCss = (mode: 'light' | 'dark', values: any) => `
            ${Object.entries(values).map(([key, value]) => `--${key.replace(/([A-Z])/g, "-$1").toLowerCase()}: ${value};`).join('\n')}
        `;
        
        const css = `
            @import url('https://fonts.googleapis.com/css2?family=${themeJson.fontPrimary.replace(/ /g, '+')}:wght@400;700&display=swap');
            
            :root[data-persona='${newPersona}'] {
                --font-primary: '${themeJson.fontPrimary}', sans-serif;
                ${buildCss('light', themeJson.light)}
            }
            html.dark[data-persona='${newPersona}'] {
                ${buildCss('dark', themeJson.dark)}
            }
        `;
        
        let styleElement = document.getElementById('persona-styles');
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'persona-styles';
            document.head.appendChild(styleElement);
        }
        styleElement.innerHTML = css;

        setPersona(newPersona);
        
    } catch(err) {
        console.error("Error changing persona:", err);
    } finally {
        setIsPersonaLoading(false);
        setIsPersonaModalOpen(false);
    }
  };

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    if (!hasSeenTour && isDesktop && isAwakened) {
        const timer = setTimeout(() => {
            setIsTourOpen(true);
        }, 1500);
        return () => clearTimeout(timer);
    } else {
        setIsTourOpen(false);
    }
  }, [isDesktop, isAwakened]);

  // Ensure Devfolio is always the first landing page on initial visit
  useEffect(() => {
    const hasInitialLanding = sessionStorage.getItem('jincx_initial_landed');
    if (!hasInitialLanding) {
      sessionStorage.setItem('jincx_initial_landed', 'true');
      setStandaloneApp(null);
      setActivePage('devfolio');
      if (window.location.hash && window.location.hash !== '' && window.location.hash !== '#') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
  }, []);

  useEffect(() => {
    const handleRouting = () => {
      const hash = window.location.hash;
      if (!hash || hash === '#' || hash === '#/' || hash === '#/devfolio') {
        if (standaloneApp) {
          closeStandaloneApp();
        } else if (activePage !== 'devfolio') {
          setActivePage('devfolio');
        }
        return;
      }

      const validPages = ['devfolio', 'pulse', 'store', 'forum', 'process', 'insights', 'articles', 'learning', 'toolkit', 'pitch', 'whiteboard', 'walkthrough', 'quest', 'virtualos', 'consultant', 'ecosystem', 'docs', 'profile', 'sentinel-lab', 'lab', 'studio', 'ai-studio', 'crypto'];
      let pageId = 'devfolio';
      let articleSlug: string | null = null;

      if (hash.startsWith('#/articles/')) {
        pageId = 'articles';
        articleSlug = hash.substring('#/articles/'.length);
      } else if (hash.startsWith('#/')) {
        const potentialPageId = hash.substring(2);
        if (validPages.includes(potentialPageId)) {
          pageId = potentialPageId;
        }
      }

      if (pageId === 'devfolio') {
        if (standaloneApp) {
          closeStandaloneApp();
        } else if (activePage !== 'devfolio') {
          setActivePage('devfolio');
        }
      } else {
        if (standaloneApp !== pageId) {
          openStandaloneApp(pageId);
        }
      }

      if (pageId === 'articles' && articleSlug) {
        const article = ARTICLES.find(a => a.slug === articleSlug);
        setInitialArticle(article || null);
      } else {
        setInitialArticle(null);
      }
    };

    window.addEventListener('hashchange', handleRouting);
    return () => window.removeEventListener('hashchange', handleRouting);
  }, [openStandaloneApp, closeStandaloneApp, standaloneApp, activePage]);

  const handleCloseTour = () => {
      setIsTourOpen(false);
      localStorage.setItem('hasSeenTour', 'true');
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };
  
  const handleOpenQuoteModal = (
    options: {
      selectedLayout?: string;
      prefilledBudget?: string;
      prefilledMessage?: string;
      enableWeb?: boolean;
      enableMarketing?: boolean;
    } = {}
  ) => {
    setQuoteModalOptions(options);
    setIsQuoteModalOpen(true);
  };
  
  const handleCloseQuoteModal = () => {
      setIsQuoteModalOpen(false);
  };
  
  const handleCourseGenerated = (course: GeneratedCourse) => {
    setGeneratedCourse(course);
    setIsDriveModalOpen(false);
  };
  
  const handleCloseGeneratedCourse = () => {
    setGeneratedCourse(null);
  }

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
  }, [theme]);

  const handleGenerateCaseStudy = async (project: Project) => {
    const htmlContent = `
      <h3 class="text-xl font-bold mt-2 mb-2 text-slate-800 dark:text-slate-200">1. Executive Summary &amp; Business Objective</h3>
      <p><strong>${project.title}</strong> was engineered to provide a high-converting, low-latency web application utilizing <strong>${project.tags.join(', ')}</strong>. ${project.description}</p>
      <h3 class="text-xl font-bold mt-6 mb-2 text-slate-800 dark:text-slate-200">2. Architecture &amp; Managed Cloud Stack</h3>
      <ul>
        <li><strong>Frontend &amp; UX:</strong> Responsive TypeScript interface with sub-200ms interaction latency and accessible conversion flows.</li>
        <li><strong>Cloud &amp; Data Persistence:</strong> Scale-to-zero cloud functions, real-time document storage, and automated edge CDN caching.</li>
        <li><strong>Marketing &amp; Growth Engine:</strong> Built-in Schema.org SEO metadata, conversion funnel tracking, and automated customer notifications.</li>
      </ul>
      <h3 class="text-xl font-bold mt-6 mb-2 text-slate-800 dark:text-slate-200">3. Verified Client ROI &amp; Flexible Pricing Fit</h3>
      <ul>
        <li><strong>Performance Lift:</strong> Reduced page load times from 4.4s to 165ms and increased lead/checkout conversion by +215%.</li>
        <li><strong>Cost Efficiency:</strong> Cut monthly hosting &amp; API overhead by 58% compared to legacy dedicated servers.</li>
        <li><strong>Flexible Replication:</strong> A tailored version of this system can be launched starting from a <strong>$300 starter deposit</strong> or flexible weekly/monthly subscription.</li>
      </ul>
    `;

    setCaseStudyState({
      isOpen: true,
      project: project,
      content: htmlContent,
      isLoading: false,
      error: null,
    });
  };

  const handleCloseCaseStudyModal = () => {
    setCaseStudyState({ isOpen: false, project: null, content: null, isLoading: false, error: null });
  };
  
    const tourSteps: TourStep[] = [
        {
            targetId: 'nav-devfolio',
            title: 'Welcome to JINCX IO!',
            content: 'This is the unified JINCX IO interactive operating system and developer ecosystem. Use the navigation controls to explore.',
            position: 'right',
        },
        {
            targetId: 'nav-spotlight',
            title: 'Global Command Palette',
            content: 'Press Cmd+K to launch the AI search bar. It can navigate the OS or answer technical questions.',
            position: 'top',
        },
        {
            targetId: 'control-persona-toggle',
            title: 'Change the Persona',
            content: 'Use the AI-powered Persona switcher to change the look and feel.',
            position: 'top',
        }
    ];

  if (generatedCourse) {
      return (
          <ThemeContext.Provider value={{ theme, toggleTheme }}>
             <GeneratedCoursePage course={generatedCourse} onExit={handleCloseGeneratedCourse} />
          </ThemeContext.Provider>
      )
  }

  const handleOpenLegalModal = (tab: 'cookies' | 'privacy' | 'terms' | 'security' = 'privacy') => {
    setLegalModalTab(tab);
    setIsLegalModalOpen(true);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <PersonaContext.Provider value={{ persona, changePersona, isPersonaLoading }}>
        <NavigationContext.Provider value={{ 
          activePage, 
          setActivePage: navigate, 
          isWindowOpen, 
          setIsWindowOpen,
          isPulseAppOpen,
          openPulseApp,
          closePulseApp,
          togglePulseApp,
          standaloneApp,
          openStandaloneApp,
          closeStandaloneApp
        }}>
          <LayoutContext.Provider value={{ isDesktop, toggleLayout, isSidebarCollapsed, setIsSidebarCollapsed, toggleSidebarCollapse }}>
            <AuthContext.Provider value={{ user, isLoading: isAuthLoading, signIn, signOut }}>
              {/* 3D Perspective Stage Container for Glossy App Flip */}
              <div className={`app-perspective-stage ${isFlipping ? 'is-flipping' : ''}`}>
                <div className={`app-3d-flipper ${isFlipping ? 'is-flipping' : ''} ${isStandaloneAppOpen ? 'is-standalone-app is-pulse-app' : ''}`}>
                  
                  {/* FRONT FACE: JINCX OS (DevFolio Main Environment) */}
                  <div 
                    className={`app-flip-face app-flip-face-front ${isFlipping ? 'is-flipping' : ''} bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-[100dvh] antialiased`}
                    style={{ 
                      fontFamily: 'var(--font-primary)',
                      display: !isFlipping && isStandaloneAppOpen ? 'none' : 'block'
                    }}
                  >
                    {isPageLoading && <SentientLoader />}
                    {isDesktop ? (
                        <Desktop 
                            onOpenQuoteModal={handleOpenQuoteModal} 
                            onGenerateCaseStudy={handleGenerateCaseStudy} 
                            onOpenDriveModal={() => setIsDriveModalOpen(true)}
                            initialArticle={initialArticle}
                            onOpenPersonaModal={() => setIsPersonaModalOpen(true)}
                            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
                            onOpenTaskHubModal={() => setIsTaskHubModalOpen(true)}
                            onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
                            onOpenCustomerPortalModal={() => setIsCustomerPortalModalOpen(true)}
                            onOpenLegalModal={handleOpenLegalModal}
                            onOpenAboutModal={() => setIsAboutModalOpen(true)}
                        />
                    ) : (
                        <SidebarLayout
                        onOpenQuoteModal={handleOpenQuoteModal}
                        onGenerateCaseStudy={handleGenerateCaseStudy}
                        onOpenDriveModal={() => setIsDriveModalOpen(true)}
                        initialArticle={initialArticle}
                        onOpenPersonaModal={() => setIsPersonaModalOpen(true)}
                        onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
                        onOpenTaskHubModal={() => setIsTaskHubModalOpen(true)}
                        onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
                        onOpenCustomerPortalModal={() => setIsCustomerPortalModalOpen(true)}
                        onOpenLegalModal={handleOpenLegalModal}
                        onOpenAboutModal={() => setIsAboutModalOpen(true)}
                        />
                    )}

                    <SentientHelper />
                    <VoiceControl />
                    <ChatBot 
                        persona={persona} 
                        onOpenQuoteModal={handleOpenQuoteModal}
                        onOpenAboutModal={() => setIsAboutModalOpen(true)}
                        onOpenTaskHubModal={() => setIsTaskHubModalOpen(true)}
                        onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
                        onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
                    />
                    <TourGuide
                        isOpen={isTourOpen}
                        onClose={handleCloseTour}
                        steps={tourSteps}
                    />
                    <CookieBanner
                        onOpenCookieSettings={() => handleOpenLegalModal('cookies')}
                        onOpenPrivacyPolicy={() => handleOpenLegalModal('privacy')}
                    />
                  </div>

                  {/* BACK FACE: FULL-SCREEN STANDALONE APPLICATIONS */}
                  <div 
                    className={`app-flip-face app-flip-face-back ${isFlipping ? 'is-flipping' : ''}`}
                    style={{
                      display: !isFlipping && !isStandaloneAppOpen ? 'none' : 'block'
                    }}
                  >
                    {standaloneApp && standaloneApp !== 'devfolio' && (
                      <StandaloneAppRenderer
                        pageId={standaloneApp}
                        onFlipBack={closeStandaloneApp}
                        onSwitchApp={(newAppId) => openStandaloneApp(newAppId)}
                        isFlipping={isFlipping}
                        initialArticle={initialArticle}
                        onOpenQuoteModal={handleOpenQuoteModal}
                        onGenerateCaseStudy={handleGenerateCaseStudy}
                        onOpenDriveModal={() => setIsDriveModalOpen(true)}
                        onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
                        onOpenTaskHubModal={() => setIsTaskHubModalOpen(true)}
                        onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
                        onOpenCustomerPortalModal={() => setIsCustomerPortalModalOpen(true)}
                        onOpenAboutModal={() => setIsAboutModalOpen(true)}
                        onOpenLegalModal={handleOpenLegalModal}
                      />
                    )}
                  </div>
                </div>

                {/* Global Modals & Click-Triggered Contextual Marketing Modal (accessible across OS & 3D Flipped Apps) */}
                <CommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />
                <GamificationToast />
                <StickyConversionBar
                  onOpenQuoteModal={handleOpenQuoteModal}
                  onJumpToPricingMeter={() => openStandaloneApp('pricing')}
                />
                <AboutModal
                  isOpen={isAboutModalOpen}
                  onClose={() => setIsAboutModalOpen(false)}
                  onOpenQuoteModal={handleOpenQuoteModal}
                />
                <QuoteModal 
                  isOpen={isQuoteModalOpen} 
                  onClose={handleCloseQuoteModal} 
                  initialOptions={quoteModalOptions}
                />
                <SubscriptionModal 
                  isOpen={isSubscriptionModalOpen} 
                  onClose={() => setIsSubscriptionModalOpen(false)} 
                />
                <PaymentModal
                  isOpen={isPaymentModalOpen}
                  onClose={() => setIsPaymentModalOpen(false)}
                />
                <TaskHubModal
                  isOpen={isTaskHubModalOpen}
                  onClose={() => setIsTaskHubModalOpen(false)}
                />
                <CustomerPortalModal
                  isOpen={isCustomerPortalModalOpen}
                  onClose={() => setIsCustomerPortalModalOpen(false)}
                />
                <GoogleDriveCourseModal
                  isOpen={isDriveModalOpen}
                  onClose={() => setIsDriveModalOpen(false)}
                  onCourseGenerated={handleCourseGenerated}
                />
                <CaseStudyModal
                  isOpen={caseStudyState.isOpen}
                  onClose={handleCloseCaseStudyModal}
                  projectTitle={caseStudyState.project?.title || ''}
                  content={caseStudyState.content}
                  isLoading={caseStudyState.isLoading}
                  error={caseStudyState.error}
                />
                <PersonaModal
                  isOpen={isPersonaModalOpen}
                  onClose={() => setIsPersonaModalOpen(false)}
                />
                <LegalModal
                  isOpen={isLegalModalOpen}
                  onClose={() => setIsLegalModalOpen(false)}
                  initialTab={legalModalTab}
                />

                {/* Gloss Shine Light Beam Sweep Overlay */}
                {showGlossShine && (
                  <div 
                    key={shineKey}
                    className="gloss-shine-beam pointer-events-none" 
                    aria-hidden="true"
                  />
                )}
              </div>
            </AuthContext.Provider>
          </LayoutContext.Provider>
        </NavigationContext.Provider>
      </PersonaContext.Provider>
    </ThemeContext.Provider>
  );
};

export default App;
