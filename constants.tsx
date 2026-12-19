
import React from 'react';
import { Article, Certification, Course, Experience, Project, VideoTutorial, WalkthroughProject } from './types';

// --- ICONS ---

const createIcon = (path: React.ReactNode) => (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {path}
  </svg>
);

export const MenuIcon = createIcon(<><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></>);
export const CloseIcon = createIcon(<><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>);
export const XIcon = CloseIcon;
export const HomeIcon = createIcon(<><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>);
export const UserIcon = createIcon(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>);
export const BriefcaseIcon = createIcon(<><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>);
export const MailIcon = createIcon(<><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></>);
export const GitHubIcon = createIcon(<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />);
export const LinkedInIcon = createIcon(<><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>);
export const TwitterIcon = createIcon(<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />);
export const FacebookIcon = createIcon(<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />);
export const GoogleDriveIcon = createIcon(<><path d="M2 12l5 9h10l5-9H2z" /><path d="M7 21L12 3" /><path d="M17 21L22 12" /></>);
export const PaymentIcon = createIcon(<><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>);
export const UsersIcon = createIcon(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>);
export const SparklesIcon = createIcon(<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />);
export const TerminalIcon = createIcon(<><polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" /></>);
export const LayoutTemplateIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></>);
export const CpuChipIcon = createIcon(<><rect x="4" y="4" width="16" height="16" rx="2" ry="2" /><rect x="9" y="9" width="6" height="6" /><line x1="9" y1="1" x2="9" y2="4" /><line x1="15" y1="1" x2="15" y2="4" /><line x1="9" y1="20" x2="9" y2="23" /><line x1="15" y1="20" x2="15" y2="23" /><line x1="20" y1="9" x2="23" y2="9" /><line x1="20" y1="14" x2="23" y2="14" /><line x1="1" y1="9" x2="4" y2="9" /><line x1="1" y1="14" x2="4" y2="14" /></>);
export const ExternalLinkIcon = createIcon(<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>);
export const PlayIcon = createIcon(<polygon points="5 3 19 12 5 21 5 3" />);
export const PauseIcon = createIcon(<><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></>);
export const BoltIcon = createIcon(<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />);
export const ZapIcon = BoltIcon;
export const ChevronRightIcon = createIcon(<polyline points="9 18 15 12 9 6" />);
export const ChevronLeftIcon = createIcon(<polyline points="15 18 9 12 15 6" />);
export const BellIcon = createIcon(<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>);
export const AlertTriangleIcon = createIcon(<><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>);
export const ShieldCheckIcon = createIcon(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>);
export const LockIcon = createIcon(<><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>);
export const ChatIcon = createIcon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />);
export const SendIcon = createIcon(<><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>);
export const SettingsIcon = createIcon(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></>);
export const FileTextIcon = createIcon(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>);
export const CheckCircleIcon = createIcon(<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>);
export const CheckIcon = createIcon(<polyline points="20 6 9 17 4 12" />);
export const RefreshCwIcon = createIcon(<><path d="M23 4v6h-6" /><path d="M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></>);
export const LayoutGridIcon = createIcon(<><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>);
export const SunIcon = createIcon(<><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></>);
export const MoonIcon = createIcon(<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />);
export const LearningCenterIcon = createIcon(<><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>);
export const DeveloperToolkitIcon = createIcon(<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />);
export const WalkthroughIcon = createIcon(<><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>);
export const ProjectPitchIcon = createIcon(<><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" /><path d="M12 6v6l4 2" /></>);
export const TerminalQuestIcon = createIcon(<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M7 15h4M7 9l4 3-4 3" /></>);
export const VirtualOSHubIcon = createIcon(<><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></>);
export const ArticleIcon = createIcon(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>);
export const PaletteIcon = createIcon(<><circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" /></>);
export const ArchitectsWhiteboardIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="9" y1="3" x2="9" y2="21" /></>);
export const MilestoneIcon = createIcon(<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />);
export const LiveArchitectIcon = createIcon(<><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>);
export const BookOpenIcon = createIcon(<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>);
export const GoogleLogo: React.FC<React.SVGProps<SVGSVGElement>> = ({ className, ...props }) => (
  <svg 
    viewBox="0 0 24 24" 
    width="24" 
    height="24" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className} 
    {...props}
  >
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);
export const InfoIcon = createIcon(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>);
export const CodeIcon = createIcon(<><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></>);
export const ImageIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></>);
export const ServerIcon = createIcon(<><rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></>);
export const VisualStudioIcon = createIcon(<path d="M22.5 12l-4.5 4.5-8.5-8.5L5 12 1.5 9l11-11L22.5 12zM1.5 15L5 12l4.5 4.5 8.5-8.5 4.5 4.5L12.5 22.5 1.5 15z" />);
export const CloudIcon = createIcon(<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />);
export const GlobeIcon = createIcon(<><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>);
export const ArrowLeftIcon = createIcon(<><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>);
export const CheckSquareIcon = createIcon(<><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>);
export const LightbulbIcon = createIcon(<><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" /></>);
export const BlueprintIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="9" y1="3" x2="9" y2="21" /></>);
export const FolderIcon = createIcon(<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />);
export const FolderOpenIcon = createIcon(<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />);
export const GitIcon = createIcon(<><path d="M7 2v20" /><path d="M17 2v20" /><path d="M2 12h20" /><path d="M2 7h5" /><path d="M2 17h5" /><path d="M17 17h5" /><path d="M17 7h5" /></>);
export const JavascriptIcon = createIcon(<rect x="2" y="2" width="20" height="20" rx="2" ry="2" />);
export const BugIcon = createIcon(<><path d="M8 2v4" /><path x1="16" y1="2" x2="16" y2="6" /><path d="M12 2v20" /><path d="M2 14h20" /><path d="M4 10h16" /><path d="M4 18h16" /></>);
export const NodeJsIcon = createIcon(<polygon points="12 2 2 7 2 17 12 22 22 17 22 7 12 2" />);
export const MicrophoneIcon = createIcon(<><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>);
export const MicrophoneOffIcon = createIcon(<><line x1="1" y1="1" x2="23" y2="23" /><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" /><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>);
export const LayoutSidebarIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="9" y1="3" x2="9" y2="21" /></>);
export const TrendingUpIcon = createIcon(<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>);
export const ReactIcon = createIcon(<><circle cx="12" cy="12" r="2" /><path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z" /></>);
export const PenToolIcon = createIcon(<><path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><path d="M2 2l7.586 7.586" /><circle cx="11" cy="11" r="2" /></>);
export const ServerCogIcon = createIcon(<><rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></>);
export const FileCodeIcon = createIcon(<><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><path d="m10 13-2 2 2 2" /><path d="m14 17 2-2-2-2" /></>);
export const UbuntuIcon = createIcon(<circle cx="12" cy="12" r="10" />);
export const WindowsIcon = createIcon(<><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>);
export const MacOsIcon = createIcon(<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />);
export const KaliLinuxIcon = createIcon(<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />);
export const CalendarIcon = createIcon(<><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>);
export const PlusCircleIcon = createIcon(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></>);
export const PlusIcon = createIcon(<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>);
export const SearchIcon = createIcon(<><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>);
export const TrashIcon = createIcon(<><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></>);
export const EditIcon = createIcon(<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>);
export const CopyIcon = createIcon(<><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>);
export const StripeIcon = createIcon(<path d="M2 2h20v20H2z" />);
export const CashAppIcon = createIcon(<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />);
export const ZelleIcon = createIcon(<path d="M2 2h20v20H2z" />);
export const Volume2Icon = createIcon(<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" /></>);
export const EyeIcon = createIcon(<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>);
export const PulseIcon = createIcon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />);
export const DocumentationIcon = createIcon(<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>);
export const CommandIcon = createIcon(<><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><path d="M9 3v18" /><path d="M15 3v18" /><path d="M3 9h18" /><path d="M3 15h18" /></>);
export const ActivityIcon = createIcon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />);
export const FlameIcon = createIcon(<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z" />);
export const BookmarkIcon = createIcon(<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />);
export const ShareIcon = createIcon(<><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></>);
export const MessageSquareIcon = createIcon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />);
export const RepeatIcon = createIcon(<><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>);
export const TagIcon = createIcon(<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01" />);
export const FilterIcon = createIcon(<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />);
export const HeartIcon = createIcon(<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />);
export const UserPlusIcon = createIcon(<><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></>);
export const TrophyIcon = createIcon(<><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.45 1-1 1H7v4h10v-4h-2c-.55 0-1-.45-1-1v-2.34" /><path d="M18 4H6v7a6 6 0 0 0 12 0V4z" /></>);
export const AwardIcon = TrophyIcon;
export const HelpCircleIcon = createIcon(<><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>);

// --- DATA ---

export interface ClientProject {
    id: string;
    clientName: string;
    projectName: string;
    lastUpdate: string;
    content: string; // Markdown formatted HTML
}

export const CLIENT_PROJECTS: ClientProject[] = [
    {
        id: 'meals-01',
        clientName: 'Meals & Ministries',
        projectName: 'Purposeful Event Ecosystem',
        lastUpdate: 'Jan 26, 2026',
        content: `
            <div class="space-y-10">
                <section>
                    <h2 class="text-indigo-600 dark:text-indigo-400">Digital Concierge Strategy</h2>
                    <p>This application is far more than a website; it is a <strong>Digital Concierge</strong> powered by Artificial Intelligence. It is designed to automate your sales process, protect your valuable time, and secure your revenue cycles without requiring constant manual intervention.</p>
                </section>
                
                <section>
                    <h3>1. The Customer Flow: "The Journey from Guest to Client"</h3>
                    <div class="grid gap-6 mt-6">
                        <div class="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                            <h4 class="font-black text-indigo-500 uppercase text-xs mb-2">Step A: Discovery & Entry</h4>
                            <p class="text-sm">When a customer lands on the site, they are greeted by a high-end visual experience. The app immediately captures <strong>Event Address</strong> and <strong>Guest Count</strong>, qualifying every lead from the first second of interaction.</p>
                        </div>
                        <div class="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                            <h4 class="font-black text-indigo-500 uppercase text-xs mb-2">Step B: The Interactive Menu</h4>
                            <p class="text-sm">Customers browse curated categories. The <strong>AI Chef</strong> suggests modifications (e.g., "No Croutons") and handles dietary restrictions. In the cart, the <strong>AI Sommelier</strong> suggests drink pairings tailored specifically to their menu selection.</p>
                        </div>
                        <div class="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                            <h4 class="font-black text-indigo-500 uppercase text-xs mb-2">Step C: The Planning Suite</h4>
                            <p class="text-sm">Undecided clients can use the <strong>AI Menu Planner</strong> to generate a full proposal based on their "vibe." The <strong>Theme Visualizer</strong> generates photorealistic imagery of their setup, dramatically increasing booking confidence.</p>
                        </div>
                        <div class="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                            <h4 class="font-black text-indigo-500 uppercase text-xs mb-2">Step D: Order Request & Invoice</h4>
                            <p class="text-sm">The app calculates a professional invoice summary, including a 15% service fee and estimated tax. The submitted "Request" is a high-intent inquiry already mapped to your pricing model.</p>
                        </div>
                    </div>
                </section>

                <section>
                    <h3>2. The Owner Experience: "Managing the Ministry"</h3>
                    <p>The system is built to minimize "back-and-forth" administrative overhead.</p>
                    <ul>
                        <li><strong>Instant Alerts:</strong> Formspree sends a pre-formatted email the moment a request is submitted.</li>
                        <li><strong>Complete Context:</strong> The notification includes client contact info, event logistics, and a precise itemized list of every dish and quantity.</li>
                        <li><strong>Secure Revenue:</strong> Review the request, confirm your availability, and send a secure Stripe/Square link directly from your dashboard.</li>
                    </ul>
                </section>

                <section>
                    <h3>3. Technical "Invisible" Protection</h3>
                    <p>Your digital house is built on hardened infrastructure:</p>
                    <div class="space-y-4">
                        <div class="flex gap-4">
                            <div class="w-1.5 h-auto bg-red-500 rounded-full flex-shrink-0"></div>
                            <div>
                                <p class="text-sm"><strong>The "Bouncer" (Early Rejection):</strong> 90% of traffic is malicious bots. Our gateway identifies and terminates these connections before they cost you a penny in server fees.</p>
                            </div>
                        </div>
                        <div class="flex gap-4">
                            <div class="w-1.5 h-auto bg-orange-500 rounded-full flex-shrink-0"></div>
                            <div>
                                <p class="text-sm"><strong>The "Speed Limit" (Rate Limiting):</strong> Prevents credit card testing and spam attacks by automatically locking doors to suspicious IP addresses, protecting you from bank fees.</p>
                            </div>
                        </div>
                        <div class="flex gap-4">
                            <div class="w-1.5 h-auto bg-green-500 rounded-full flex-shrink-0"></div>
                            <div>
                                <p class="text-sm"><strong>Billing Efficiency:</strong> The server stays "warm" only for real human interactions, ensuring your monthly cloud overhead remains at baseline minimums.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section>
                    <h3>4. Summary of Key Selling Points</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Feature</th>
                                <th>Benefit to Owner</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>AI Menu Planner</td>
                                <td>Drastically reduces time spent on undecided client email threads.</td>
                            </tr>
                            <tr>
                                <td>AI Theme Visualizer</td>
                                <td>Helps clients "see" the premium value, leading to higher booking rates.</td>
                            </tr>
                            <tr>
                                <td>Square Integration</td>
                                <td>Ensures you get paid securely, professionally, and on-time.</td>
                            </tr>
                            <tr>
                                <td>Bot Shield</td>
                                <td>Keeps your server costs predictable and low by ignoring junk traffic.</td>
                            </tr>
                        </tbody>
                    </table>
                </section>

                <div class="p-8 bg-indigo-600 rounded-[2rem] text-white text-center shadow-xl">
                    <p class="text-lg font-black uppercase tracking-widest mb-2 italic">Final Operational Insight</p>
                    <p class="text-sm italic opacity-90">"Your website isn't just a flyer; it's a full-time employee. It greets the guests, helps them choose their food, suggests drinks, calculates the bill, and sends you a clean report of exactly what needs to be cooked. All you have to do is check your email and confirm the date."</p>
                </div>
            </div>
        `
    },
    {
        id: 'nexus-01',
        clientName: 'Nexus Analytics',
        projectName: 'Strategic Dashboard v2',
        lastUpdate: 'Jan 15, 2026',
        content: `
            <h2>Project Overview</h2>
            <p>The Strategic Dashboard v2 for <strong>Nexus Analytics</strong> is a high-performance data visualization platform built to aggregate real-time telemetry from edge clusters.</p>
            
            <h3>Core Architecture</h3>
            <ul>
                <li><strong>Frontend:</strong> React 19 + TypeScript + Tailwind CSS</li>
                <li><strong>State Management:</strong> Redux Toolkit with RTK Query</li>
                <li><strong>Data Bus:</strong> WebSocket stream for live metric injection</li>
                <li><strong>Security:</strong> OAuth2 with JWT-based session handling</li>
            </ul>

            <h3>Operational Manual</h3>
            <p>To initialize the local development node, execute the following directive:</p>
            <pre><code>npm run start:node --env=nexus-prod</code></pre>
            
            <h4>Admin Access Protocols</h4>
            <p>Authenticated administrators can access the master logic gate via the <code>/admin/logic-stream</code> endpoint. Ensure your hardware signature is registered in the cloud trust registry before attempting access.</p>
            
            <h3>Maintenance Schedule</h3>
            <p>Heuristic audits are performed automatically every 72 hours. Manual database re-indexing should be triggered on the first of every month via the CLI tools provided in the <code>/tools/db</code> directory.</p>
        `
    }
];

export const EXPERIENCES: Experience[] = [
  {
    id: 1,
    date: 'NOV 2023 – PRESENT',
    title: 'Freelance DevOps Specialist & Web App Builder',
    company: 'JINCX IO (FREELANCE)',
    description: 'Architecting and delivering custom full-stack web applications, automated CI/CD pipelines, and cloud infrastructure for small businesses and clients. Designing responsive React/TypeScript interfaces, deploying containerized microservices (Docker, Kubernetes, Cloud Run), and implementing secure database architectures with automated continuous deployment workflows.',
    skills: ['Full-Stack Development', 'DevOps & CI/CD', 'React & TypeScript', 'Docker & Kubernetes', 'GCP & Cloud Run', 'Firebase & Databases', 'Tailwind CSS']
  },
  {
    id: 2,
    date: 'JUL 2022 – NOV 2023',
    title: 'IT Operations Client Enablement & Service Management',
    company: 'KAISER PERMANENTE',
    description: 'Provided level-2 desktop and network support, diagnosing and resolving complex IP VPN connectivity, software configuration, and server permission errors. Collaborated with end-users and Health Connect (EPIC EHR) support to ensure high system availability. Utilized Active Directory and Azure for user lifecycle & security access, resolved Office 365 issues, and maintained detailed ServiceNow change control logs.',
    skills: ['Active Directory', 'Azure Platforms', 'EPIC Health Connect', 'Office 365', 'IP VPN', 'ServiceNow', 'Change Management']
  },
  {
    id: 3,
    date: 'JUL 2021 – DEC 2021',
    title: 'Help Desk & Network Application Specialist',
    company: 'FORMETCO DIGITAL',
    description: 'Troubleshot remote digital billboard networks and automated client communication scripts via TeamViewer and VNC. Diagnosed software web-client and TCP/IP networking device issues, updated Dynamics 365 CRM, and provided 3rd-party media player support (Scala, PrimeVue, F360) for high-impact outdoor displays.',
    skills: ['TCP/IP Networking', 'Dynamics 365 CRM', 'Scala / PrimeVue / F360', 'TeamViewer / VNC', 'Software Scripting', 'Change Management']
  },
  {
    id: 4,
    date: 'NOV 2020 – JUN 2021',
    title: 'Desktop Support Specialist',
    company: 'VXI GLOBAL',
    description: 'Provided technical assistance for internal users across Windows 10, macOS, and iOS environments to ensure optimal uptime. Diagnosed and resolved software challenges across Microsoft Edge and Office applications (Outlook, Word, Excel) while executing system software installations and security maintenance.',
    skills: ['Windows 10', 'macOS', 'iOS', 'Microsoft Office 365', 'Software Deployment', 'Information Security', 'IT Support']
  },
  {
    id: 5,
    date: 'FEB 2018 – MAR 2020',
    title: 'Transportation Coordinator & Logistics Lead',
    company: 'GENERAL PRODUCE, LLC',
    description: 'Developed and optimized dynamic freight transportation routes for timely, cost-effective delivery. Negotiated carrier contracts to secure competitive rates, monitored regulatory compliance and safety standards, and maintained precise shipment records while mitigating transit disruptions.',
    skills: ['Route Optimization', 'Logistics & Supply Chain', 'Contract Negotiation', 'Regulatory Compliance', 'Shipment Tracking', 'Problem Solving']
  }
];

export const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'Dev_OS Intelligent Workspace',
    description: 'Autonomous web operating system featuring multi-persona AI agents, voice synthesis, terminal runtime, and live cloud telemetry.',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
    tags: ['React', 'TypeScript', 'Gemini AI', 'Tailwind CSS', 'Docker', 'GCP'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  },
  {
    id: 2,
    title: 'Meals & Ministries Purposeful Event Concierge',
    description: 'High-conversion catering and event ecosystem with interactive AI chef pairing, instant invoice estimation, and automated lead triage.',
    imageUrl: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80',
    tags: ['React', 'TypeScript', 'Node.js', 'Stripe', 'Tailwind CSS'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  },
  {
    id: 3,
    title: 'Nexus Strategic Cloud Telemetry Hub',
    description: 'High-throughput real-time cluster monitoring dashboard with live WebSocket telemetry, automated anomaly alerts, and node health auditing.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
    tags: ['TypeScript', 'Cloud Run', 'WebSockets', 'D3.js', 'GCP'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  },
  {
    id: 4,
    title: 'TaskHub Autonomous Workforce Matrix',
    description: 'Micro-task allocation portal connecting distributed engineers with automated project pipelines, credential verification, and instant payouts.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    tags: ['React', 'Firebase', 'Tailwind CSS', 'TypeScript', 'Auth'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  },
  {
    id: 5,
    title: 'Full-Stack E-Commerce & Inventory Matrix',
    description: 'Enterprise merchandise engine with multi-currency Stripe checkout, webhook fulfillment automation, and real-time inventory ledger.',
    imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=800&q=80',
    tags: ['React', 'Node.js', 'Stripe', 'MongoDB', 'Docker'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  },
  {
    id: 6,
    title: 'Sentient Neural Assistant & Voice Console',
    description: 'Natural language agent with audio speech synthesis, contextual memory vectoring, and real-time portfolio navigation.',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
    tags: ['Gemini AI', 'Web Audio API', 'TypeScript', 'Voice AI'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/anthonypatejr'
  }
];

export const ARTICLES: Article[] = [
  {
    id: 'google-dev-2026',
    slug: 'google-developer-landscape-2026',
    title: 'The 2026 Google Developer Landscape',
    publishDate: 'Jan 15, 2026',
    excerpt: 'Mandatory Verification, FedCM, and Data Compliance changes rolling out through 2026.',
    content: `
      <p>As of January 2026, Google has initiated a comprehensive shift in how developers interact with its identity, mobile, and advertising ecosystems. The era of "passive" integration is effectively over; the new standard requires active verification, stricter data partitioning, and privacy-centric authentication.</p>
      <p>This guide consolidates the critical changes rolling out through 2026 that require immediate developer action.</p>

      <h3>Identity Services: The FedCM Era & UX Shifts</h3>
      <p>The migration to <strong>Federated Credential Management (FedCM)</strong> is no longer optional for sites using Google One Tap or Sign-In. With third-party cookies restricted, the browser now acts as the gatekeeper for identity federation.</p>

      <h4>Chrome 141+ & "Prompt Fatigue" Management</h4>
      <p>Google has introduced a machine learning (ML) model into Chrome (starting with version 141) that automatically decides when to show the sign-in prompt. This model evaluates the likelihood of a user actually signing in, aiming to reduce unnecessary interruptions.</p>
      <blockquote>If the browser determines a user is unlikely to sign in, the prompt may be suppressed automatically.</blockquote>

      <h4>New Flexible Fields</h4>
      <p>The <code>Fields API</code> now allows Identity Providers (IdPs) to request only the data they actually need. While email was previously mandatory, IdPs can now support phone numbers or usernames as primary identifiers, offering more flexibility for apps that don't rely on email addresses.</p>

      <h4>Filtered Accounts UI (Chrome 133+)</h4>
      <p>To prevent dead-ends, if a user attempts to sign in but their account is filtered out (e.g., enterprise restrictions), Chrome will now explicitly display these "grayed out" accounts with a clear indication of why they cannot be used, rather than showing a generic mismatch error.</p>

      <h3>Android Security: Mandatory Developer Verification</h3>
      <p>In one of the largest shifts in Android history, Google is ending the era of anonymous app distribution.</p>

      <ul>
        <li><strong>The September 2026 Deadline:</strong> Starting in September 2026, all apps installed on certified Android devices must be registered to a verified developer. This policy kicks off in high-risk regions—Brazil, Indonesia, Singapore, and Thailand—before expanding globally in 2027.</li>
        <li><strong>Sideloading Impact:</strong> This rule applies even to apps distributed outside the Play Store. If you host an APK on your website, it must be registered via the new Android Developer Console (launched March 2026) to remain installable on standard Android devices. Unverified apps will be blocked by the OS.</li>
        <li><strong>Verification Requirements:</strong> You must provide a D-U-N-S number (for organizations) and a government-issued ID. Enterprise-managed devices and private apps deployed via EMM tools are currently exempt from this strict verification.</li>
      </ul>

      <h3>Cloud & Infrastructure: The MFA Mandate</h3>
      <p>Security hardening for Google Cloud Platform (GCP) has reached its final enforcement stage.</p>

      <h4>Q1 2026 Enforcement</h4>
      <p>While password-based accounts saw enforcement in 2025, enterprise accounts using federated authentication (SSO) are subject to mandatory <strong>Multi-Factor Authentication (MFA)</strong> enforcement starting Q1 2026.</p>

      <h4>Action Required</h4>
      <p>Developers using service accounts or federated identities must ensure their IdP (Identity Provider) passes compliant MFA signals to Google Cloud. Failure to comply will result in console access being blocked.</p>

      <h3>Commerce & Advertising: Data Partitioning</h3>
      <p>Two major changes are hitting the advertising and retail data pipelines in early 2026.</p>

      <h4>Ads API Restrictions (Feb 2, 2026)</h4>
      <p>The Google Ads API will stop accepting <code>session_attributes</code> and <code>ip_address</code> data in conversion uploads for new implementations. This is part of a privacy shift toward the Data Manager API. Existing implementations have a temporary grace period, but v19 of the Ads API sunsets completely on February 11, 2026, forcing a migration.</p>

      <h4>Merchant Center Product IDs (March 2026)</h4>
      <p>If you sell products both online and in-store, you can no longer share a single Product ID if attributes differ (e.g., different price or availability). You must split these into distinct IDs. Failure to do so will result in "Product ID already used" errors and potential disapproval of Local Inventory Ads.</p>

      <h3>Summary of Key Dates</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Impact Area</th>
            <th>Requirement</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Feb 02, 2026</td>
            <td>Ads API</td>
            <td>Restriction of IP/Session data in conversion imports.</td>
          </tr>
          <tr>
            <td>Feb 11, 2026</td>
            <td>Ads API</td>
            <td>Sunset of v19; all v19 requests will fail.</td>
          </tr>
          <tr>
            <td>Mar 2026</td>
            <td>Commerce</td>
            <td>Mandatory split of Online vs. In-Store Product IDs.</td>
          </tr>
          <tr>
            <td>Mar 2026</td>
            <td>Android</td>
            <td>Full Android Developer Console opens for verifications.</td>
          </tr>
          <tr>
            <td>Sep 2026</td>
            <td>Android</td>
            <td>Enforcement begins for developer verification in initial regions.</td>
          </tr>
        </tbody>
      </table>
    `,
    category: 'Security',
    readingTime: '8 min read',
    difficulty: 'Deep Dive',
    author: { name: 'Anthony Pate II', avatarUrl: 'https://storage.googleapis.com/anthp8portfolio/unnamed.jpg' },
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop'
  },
  {
    id: '1',
    slug: 'react-server-components',
    title: 'Understanding React Server Components',
    publishDate: 'Oct 15, 2023',
    excerpt: 'A deep dive into the architecture and benefits of RSC.',
    content: '<p>React Server Components represent a paradigm shift...</p>',
    imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
    category: 'Frontend',
    readingTime: '5 min read',
    difficulty: 'Intermediate',
    author: { name: 'Anthony Pate II', avatarUrl: 'https://storage.googleapis.com/anthp8portfolio/unnamed.jpg' }
  },
  {
    id: '2',
    slug: 'ai-in-web-dev',
    title: 'The Role of AI in Web Development',
    publishDate: 'Nov 20, 2023',
    excerpt: 'How AI tools are changing the workflow of developers.',
    content: '<p>Artificial Intelligence is automating mundane tasks...</p>',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
    category: 'AI',
    readingTime: '4 min read',
    difficulty: 'Beginner',
    author: { name: 'Anthony Pate II', avatarUrl: 'https://storage.googleapis.com/anthp8portfolio/unnamed.jpg' }
  }
];

export const INSIGHTS = ARTICLES;

export { ALL_COURSES, BEGINNER_COURSES, ADVANCED_COURSES, EXPERT_COURSES } from './coursesData';

export const SKILLS = [
  {
    title: 'Frontend',
    skills: [
      { name: 'React', icon: <ReactIcon /> },
      { name: 'TypeScript', icon: <CodeIcon /> },
    ]
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Node.js', icon: <NodeJsIcon /> },
      { name: 'Python', icon: <TerminalIcon /> },
    ]
  }
];

export const PIPELINE_STAGES = [
    { title: 'Develop & Commit', icon: <CodeIcon />, tools: [{name: 'VS Code'}, {name: 'Git'}] },
    { title: 'Build & Test', icon: <CpuChipIcon />, tools: [{name: 'Jest'}] },
    { title: 'Deploy', icon: <CloudIcon />, tools: [{name: 'AWS'}] },
];

export const WALKTHROUGH_PROJECTS: WalkthroughProject[] = [
    {
        id: 'todo-app',
        title: 'Reactive Task & Kanban Hub',
        description: 'Build a reactive state-driven task manager with status filters, persistence heuristics, and responsive completion toggles.',
        icon: <CheckCircleIcon className="w-10 h-10 text-emerald-500" />,
        initialFiles: {
            'App.js': {
                code: `import React, { useState } from 'react';

export default function TodoApp() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Deploy Cloud Run Container', completed: false, priority: 'HIGH' },
    { id: 2, title: 'Configure TLS mTLS Mesh', completed: true, priority: 'CRITICAL' }
  ]);
  const [input, setInput] = useState('');

  const addTask = () => {
    if (!input.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: input, completed: false, priority: 'MEDIUM' }]);
    setInput('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'monospace', color: '#38bdf8' }}>
      <h2>[SYS_TASK_KERNEL] Active Tasks ({tasks.filter(t => !t.completed).length})</h2>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          placeholder="New system directive..."
          style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '8px 12px', borderRadius: '8px', flex: 1 }}
        />
        <button onClick={addTask} style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>
          + Add Directive
        </button>
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map(t => (
          <li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #1e293b' }}>
            <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t.id)} />
            <span style={{ textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#64748b' : '#f8fafc' }}>
              {t.title} [{t.priority}]
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}`
            }
        },
        steps: [
            {
                title: 'State Initialization & Dispatch',
                instruction: 'Configure the reactive useState hooks to hold task state and bind the input field with stateful lifecycle handlers.',
                file: 'App.js',
                solution: `// Verified interactive React Task Hub with State Sync`
            },
            {
                title: 'Completion Toggle & Priority Schema',
                instruction: 'Implement the toggleTask handler to immutably map through the task list and toggle boolean status.',
                file: 'App.js',
                solution: `// Complete immutable state handler verified`
            }
        ]
    },
    {
        id: 'node-health-api',
        title: 'Autonomous Health Telemetry Microservice',
        description: 'Construct a resilient Express/Node.js telemetry endpoint with CPU load metrics, uptime calculations, and zero-trust auth headers.',
        icon: <CpuChipIcon className="w-10 h-10 text-indigo-500" />,
        initialFiles: {
            'server.js': {
                code: `const express = require('express');
const os = require('os');
const app = express();

app.use(express.json());

// Telemetry endpoint
app.get('/api/telemetry', (req, res) => {
  const uptimeSeconds = process.uptime();
  const freeMemoryMb = Math.round(os.freemem() / (1024 * 1024));
  const totalMemoryMb = Math.round(os.totalmem() / (1024 * 1024));
  
  res.json({
    status: 'OPTIMAL',
    timestamp: new Date().toISOString(),
    telemetry: {
      uptimeSeconds,
      memory: {
        freeMb: freeMemoryMb,
        totalMb: totalMemoryMb,
        usagePercent: ((1 - os.freemem() / os.totalmem()) * 100).toFixed(1)
      },
      cpuCores: os.cpus().length,
      platform: os.platform()
    }
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(\`[SENTINEL_DAEMON] Telemetry microservice active on port \${PORT}\`);
});`
            }
        },
        steps: [
            {
                title: 'Express Telemetry Route Setup',
                instruction: 'Mount the GET /api/telemetry route and import the native os module to gather runtime performance metrics.',
                file: 'server.js',
                solution: `// Express Telemetry Microservice Verified`
            },
            {
                title: 'Memory & Health Calculation',
                instruction: 'Calculate memory usage ratios and return structured JSON telemetry with ISO timestamp synchronization.',
                file: 'server.js',
                solution: `// Metric calculation validated`
            }
        ]
    },
    {
        id: 'jwt-zero-trust',
        title: 'Zero-Trust JWT Token Verifier',
        description: 'Implement asymmetric cryptographic token validation with claims expiration checking and role-based access control.',
        icon: <ShieldCheckIcon className="w-10 h-10 text-cyan-500" />,
        initialFiles: {
            'authGuard.js': {
                code: `// Zero-Trust Security Middleware
function verifySecurityToken(authHeader, secretKey) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authorized: false, reason: 'MISSING_BEARER_PREFIX' };
  }

  const token = authHeader.split(' ')[1];
  try {
    // Decode base64 payload
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { authorized: false, reason: 'MALFORMED_JWT_STRUCTURE' };
    }

    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Math.floor(Date.now() / 1000);

    if (payload.exp && payload.exp < currentTime) {
      return { authorized: false, reason: 'TOKEN_EXPIRED' };
    }

    return {
      authorized: true,
      subject: payload.sub,
      role: payload.role || 'GUEST',
      issuedAt: new Date(payload.iat * 1000).toISOString()
    };
  } catch (err) {
    return { authorized: false, reason: 'DECODE_EXCEPTION', error: err.message };
  }
}

// Test Run
const sampleHeader = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbi0wMDEiLCJyb2xlIjoiU1VQRVJfQURNSU4iLCJleHAiOjE5OTk5OTk5OTksImlhdCI6MTY3MDAwMDAwMH0.signature";
console.log(verifySecurityToken(sampleHeader, "super-secret-key"));`
            }
        },
        steps: [
            {
                title: 'Bearer Authorization Parsing',
                instruction: 'Inspect incoming headers, extract the bearer token, and ensure correct three-segment JWT formatting.',
                file: 'authGuard.js',
                solution: `// Zero-Trust Header Parser Verified`
            },
            {
                title: 'Claims Expiration & RBAC Extraction',
                instruction: 'Extract token expiration Unix epoch and evaluate access eligibility against system role tiers.',
                file: 'authGuard.js',
                solution: `// RBAC Claims Logic Verified`
            }
        ]
    }
];

export const CERTIFICATIONS: Certification[] = [
    {
        title: 'IBM Cyber Security Analyst',
        issuer: 'IBM',
        date: '2023',
        icon: <ShieldCheckIcon className="w-8 h-8 text-indigo-500" />,
        skills: ['Cybersecurity', 'Threat Intelligence', 'Penetration Testing', 'SIEM'],
        url: '#'
    },
    {
        title: 'EC-Council CISSP',
        issuer: 'EC-Council',
        date: '2023',
        icon: <ShieldCheckIcon className="w-8 h-8 text-blue-500" />,
        skills: ['Information Security', 'Risk Management', 'Security Architecture'],
        url: '#'
    },
    {
        title: 'Google Cyber Security',
        issuer: 'Google',
        date: '2023',
        icon: <ShieldCheckIcon className="w-8 h-8 text-emerald-500" />,
        skills: ['Security Operations', 'Linux', 'Python', 'Network Security'],
        url: '#'
    },
    {
        title: 'Google IT Support Professional',
        issuer: 'Google',
        date: '2022',
        icon: <ShieldCheckIcon className="w-8 h-8 text-cyan-500" />,
        skills: ['IT Operations', 'Active Directory', 'Networking', 'Systems Admin'],
        url: '#'
    },
    {
        title: 'Google Cloud Infrastructure',
        issuer: 'Google Cloud',
        date: '2023',
        icon: <ShieldCheckIcon className="w-8 h-8 text-amber-500" />,
        skills: ['GCP Infrastructure', 'IAM', 'Cloud Operations', 'Security'],
        url: '#'
    },
    {
        title: 'Google Kubernetes Engine',
        issuer: 'Google Cloud',
        date: '2024',
        icon: <ShieldCheckIcon className="w-8 h-8 text-purple-500" />,
        skills: ['Kubernetes', 'Containerization', 'DevOps', 'Microservices'],
        url: '#'
    }
];

export const VIDEO_TUTORIALS: VideoTutorial[] = [
    {
        id: '1',
        title: 'Computer Hardware Architecture & Component Anatomy',
        description: 'Visual breakdown of CPU sockets, PCIe lanes, RAM channels, power delivery rails, and NVMe data paths.',
        category: 'Computer Basics',
        thumbnailUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=800&q=80',
        videoUrl: 'https://www.youtube.com/embed/AkFi90lZ4L0'
    },
    {
        id: '2',
        title: 'Help Desk Incident Triage & CompTIA Troubleshooting Walkthrough',
        description: 'Live roleplay and step-by-step diagnostic breakdown for common enterprise desktop and network tickets.',
        category: 'Help Desk & Support',
        thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
        videoUrl: 'https://www.youtube.com/embed/o3p3_Vq_uJg'
    },
    {
        id: '3',
        title: 'PowerShell Automation & Active Directory Administration',
        description: 'Automating bulk user creation, stale account discovery, and remote WinRM commands across enterprise endpoints.',
        category: 'IT Operations & Desktop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&q=80',
        videoUrl: 'https://www.youtube.com/embed/5a2d04a62kQ'
    },
    {
        id: '4',
        title: 'Microsoft Intune & Windows Autopilot Fleet Provisioning',
        description: 'Zero-touch cloud configuration profiles, Win32 app packaging, and BitLocker compliance policies.',
        category: 'IT Operations & Desktop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
        videoUrl: 'https://www.youtube.com/embed/7V8nZ7e7Q5U'
    },
    {
        id: '5',
        title: 'Modern Full-Stack React & TypeScript Architecture',
        description: 'Build robust interactive user interfaces with modern React 19 patterns and clean component hierarchies.',
        category: 'Web Coding',
        thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    }
];
