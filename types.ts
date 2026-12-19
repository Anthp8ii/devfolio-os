
// Fix: Import React to resolve namespace errors.
import React from 'react';

declare global {
  interface Window {
    process: {
      env: {
        [key:string]: string | undefined;
      };
    };
  }
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': any;
      'stripe-pricing-table': any;

      a: React.DetailedHTMLProps<React.AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>;
      article: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      aside: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      br: React.DetailedHTMLProps<React.HTMLAttributes<HTMLBRElement>, HTMLBRElement>;
      button: React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;
      canvas: React.DetailedHTMLProps<React.CanvasHTMLAttributes<HTMLCanvasElement>, HTMLCanvasElement>;
      code: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      div: React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
      figure: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      footer: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      form: React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement>;
      h1: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      h2: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      h3: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      h4: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      h5: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      h6: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>;
      header: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      hr: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHRElement>, HTMLHRElement>;
      iframe: React.DetailedHTMLProps<React.IframeHTMLAttributes<HTMLIFrameElement>, HTMLIFrameElement>;
      img: React.DetailedHTMLProps<React.ImgHTMLAttributes<HTMLImageElement>, HTMLImageElement>;
      input: React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
      label: React.DetailedHTMLProps<React.LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement>;
      li: React.DetailedHTMLProps<React.LiHTMLAttributes<HTMLLIElement>, HTMLLIElement>;
      main: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      nav: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      option: React.DetailedHTMLProps<React.OptionHTMLAttributes<HTMLOptionElement>, HTMLOptionElement>;
      p: React.DetailedHTMLProps<React.HTMLAttributes<HTMLParagraphElement>, HTMLParagraphElement>;
      pre: React.DetailedHTMLProps<React.HTMLAttributes<HTMLPreElement>, HTMLPreElement>;
      section: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      select: React.DetailedHTMLProps<React.SelectHTMLAttributes<HTMLSelectElement>, HTMLSelectElement>;
      span: React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>;
      strong: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      style: React.DetailedHTMLProps<React.StyleHTMLAttributes<HTMLStyleElement>, HTMLStyleElement>;
      // Fix: Added table elements to resolve "Property 'table' does not exist on type 'JSX.IntrinsicElements'" and related errors
      table: React.DetailedHTMLProps<React.TableHTMLAttributes<HTMLTableElement>, HTMLTableElement>;
      tbody: React.DetailedHTMLProps<React.HTMLAttributes<HTMLTableSectionElement>, HTMLTableSectionElement>;
      td: React.DetailedHTMLProps<React.TdHTMLAttributes<HTMLTableDataCellElement>, HTMLTableDataCellElement>;
      textarea: React.DetailedHTMLProps<React.TextareaHTMLAttributes<HTMLTextAreaElement>, HTMLTextAreaElement>;
      th: React.DetailedHTMLProps<React.ThHTMLAttributes<HTMLTableHeaderCellElement>, HTMLTableHeaderCellElement>;
      thead: React.DetailedHTMLProps<React.HTMLAttributes<HTMLTableSectionElement>, HTMLTableSectionElement>;
      tr: React.DetailedHTMLProps<React.HTMLAttributes<HTMLTableRowElement>, HTMLTableRowElement>;
      ul: React.DetailedHTMLProps<React.HTMLAttributes<HTMLUListElement>, HTMLUListElement>;
      // Fix: Added video element to resolve "Property 'video' does not exist on type 'JSX.IntrinsicElements'" error
      video: React.DetailedHTMLProps<React.VideoHTMLAttributes<HTMLVideoElement>, HTMLVideoElement>;

      svg: React.SVGProps<SVGSVGElement>;
      path: React.SVGProps<SVGPathElement>;
      rect: React.SVGProps<SVGRectElement>;
      line: React.SVGProps<SVGLineElement>;
      circle: React.SVGProps<SVGCircleElement>;
      polyline: React.SVGProps<SVGPolylineElement>;
      polygon: React.SVGProps<SVGPolygonElement>;
      g: React.SVGProps<SVGGElement>;
      ellipse: React.SVGProps<SVGEllipseElement>;
      defs: React.SVGProps<SVGDefsElement>;
      linearGradient: React.SVGProps<SVGLinearGradientElement>;
      stop: React.SVGProps<SVGStopElement>;
      title: React.SVGProps<SVGTitleElement>;
      // Fix: Add pattern to JSX.IntrinsicElements to resolve errors in TechStack.tsx
      pattern: React.SVGProps<SVGPatternElement>;
      // Fix: Add missing SVG filter elements to resolve errors in AnimatedLogo.tsx
      filter: React.SVGProps<SVGFilterElement>;
      feGaussianBlur: React.SVGProps<SVGFEGaussianBlurElement>;
      feMerge: React.SVGProps<SVGFEMergeElement>;
      feMergeNode: React.SVGProps<SVGFEMergeNodeElement>;
    }
  }
}

export interface User {
  name: string;
  email: string;
  picture: string;
  sub: string;
}

export interface Experience {
  id: number;
  date: string;
  title: string;
  company: string;
  description: string;
  skills: string[];
}

export interface Project {
  id: number;
  title:string;
  description: string;
  imageUrl: string;
  tags: string[];
  liveUrl?: string;
  sourceUrl?: string;
}

export interface CourseModule {
  title: string;
  duration?: string;
  summary: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  icon: string;
  bgColor: string;
  content: string;
  category?: 'Help Desk' | 'IT Operations' | 'Desktop Analyst' | 'Computer Basics' | 'Web Development' | 'Cybersecurity' | 'Systems & Cloud';
  level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  duration?: string;
  skills?: string[];
  modules?: CourseModule[];
  labCheatSheet?: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  date?: string;
  credentialId?: string;
  skills?: string[];
  url?: string;
  icon: string | React.ReactNode;
}

export interface WalkthroughProject {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  initialFiles: {
    [filename: string]: {
      code: string;
    };
  };
  steps: {
    title: string;
    instruction: string;
    file: string;
    solution: string;
  }[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  publishDate: string;
  updatedDate?: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  category?: 'Security' | 'Cloud' | 'Frontend' | 'Development' | 'AI' | 'Operating Systems';
  readingTime?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Deep Dive';
  authorEmail?: string;
  isOfficial?: boolean;
  tags?: string[];
  viewsCount?: number;
  author?: {
    name: string;
    avatarUrl: string;
  };
}

export interface GeneratedCourseModule {
    title: string;
    content: string;
    quiz: {
        question: string;
        options: string[];
        correct_answer_index: number;
        explanation: string;
    };
}

export interface GeneratedCourse {
    title: string;
    description: string;
    modules: GeneratedCourseModule[];
}

export interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  category: 'Computer Basics' | 'Help Desk & Support' | 'IT Operations & Desktop' | 'Cybersecurity' | 'Web Coding' | 'Operating Systems';
  thumbnailUrl: string;
  videoUrl: string;
}

export interface LearningVideo {
  id: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Architect';
  authorEmail: string;
  authorName: string;
  viewsCount?: number;
  matchScore?: number;
  tags: string[];
  createdAt: string;
  isFeatured?: boolean;
  resources?: { title: string; url: string }[];
}

export interface IntelPost {
  id: string;
  content: string;
  category: string;
  sentiment?: 'HOT' | 'IDEA' | 'LAUNCH' | 'ANALYSIS' | 'BREAKING';
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  authorRole?: string;
  codeSnippet?: string;
  imageUrl?: string;
  tags?: string[];
  likesCount: number;
  likedBy: string[];
  repostCount?: number;
  commentCount: number;
  createdAt: string;
}

export interface IntelNews {
  id: string;
  title: string;
  summary: string;
  source: string;
  category: string;
  url?: string;
  imageUrl?: string;
  publishedAt: string;
  likesCount: number;
  likedBy: string[];
  commentCount: number;
  impactScore?: number;
  keyTakeaways?: string[];
  authorUid?: string;
  authorName?: string;
  authorPhoto?: string;
}

export interface IntelComment {
  id: string;
  postId: string;
  content: string;
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  createdAt: string;
}
