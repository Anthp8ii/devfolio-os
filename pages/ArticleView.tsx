
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Article } from '../types';
import { ArrowLeftIcon, TwitterIcon, FacebookIcon, LinkedInIcon, CopyIcon, CheckCircleIcon, SparklesIcon, InfoIcon, CloseIcon } from '../constants';
import SpeakButton from '../components/ui/SpeakButton';
import ImageContextModal from '../components/ImageContextModal';

interface ArticleViewProps {
  article: Article;
  onBack: () => void;
}

const ArticleView: React.FC<ArticleViewProps> = ({ article, onBack }) => {
  const [copied, setCopied] = useState(false);
  const [displayImageUrl, setDisplayImageUrl] = useState<string | undefined>(article.imageUrl);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [showUpdateNotice, setShowUpdateNotice] = useState(false);
  
  // Image Context State
  const [activeContextQuery, setActiveContextQuery] = useState<string | null>(null);
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    const generateImage = async () => {
      setIsImageLoading(true);

      if (!process.env.API_KEY) {
        if (isMounted) {
          setDisplayImageUrl(article.imageUrl);
          setIsImageLoading(false);
        }
        return;
      }

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `A professional, high-quality, conceptual, minimalist illustration for a curated intelligence report titled "${article.title}". Theme: ${article.category || 'Technology'}. Use a high-tech color palette with deep blues and glowing accents. 16:9 aspect ratio.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: prompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: '16:9',
            },
          },
        });
        
        if (isMounted) {
          const candidate = response.candidates?.[0];
          if (candidate?.content?.parts) {
            const imagePart = candidate.content.parts.find(part => part.inlineData);
            if (imagePart?.inlineData?.data) {
              const base64EncodeString: string = imagePart.inlineData.data;
              const imageUrl = `data:image/png;base64,${base64EncodeString}`;
              setDisplayImageUrl(imageUrl);
            } else {
              setDisplayImageUrl(article.imageUrl);
            }
          } else {
            setDisplayImageUrl(article.imageUrl);
          }
        }

      } catch (err) {
        if (isMounted) {
          setDisplayImageUrl(article.imageUrl);
        }
      } finally {
        if (isMounted) {
          setIsImageLoading(false);
        }
      }
    };

    generateImage();
    
    return () => {
      isMounted = false;
    }

  }, [article]);

  const shareUrl = `${window.location.origin}${window.location.pathname}#/articles/${article.slug}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  const shareOptions = [
    {
      name: 'Twitter',
      icon: <TwitterIcon className="w-6 h-6" />,
      url: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`
    },
    {
      name: 'Facebook',
      icon: <FacebookIcon className="w-6 h-6" />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    },
    {
      name: 'LinkedIn',
      icon: <LinkedInIcon className="w-6 h-6" />,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Handle Context Triggers via Event Delegation
  const handleContentClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const trigger = target.closest('.image-context-trigger');
    
    if (trigger) {
      e.preventDefault();
      const query = trigger.getAttribute('data-image-context');
      if (query) {
        setActiveContextQuery(query);
        setIsContextModalOpen(true);
      }
    }
  };

  return (
    <section id="article-view" className="py-12 px-4 sm:px-6 bg-white dark:bg-slate-900 min-h-full animate-fade-in relative">
      {/* Enhancements Notice Modal */}
      {showUpdateNotice && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl animate-slide-up text-center">
            <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <InfoIcon className="w-8 h-8 text-indigo-500" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-3">System Update</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium leading-relaxed mb-8">
              We are working on making the article page better. Please enjoy this preview of our high-density intelligence reports.
            </p>
            <button 
              onClick={() => setShowUpdateNotice(false)}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-xl shadow-indigo-600/20"
            >
              Continue Reading
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <button
                onClick={onBack}
                className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline font-bold group text-sm uppercase tracking-wider"
            >
                <ArrowLeftIcon className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                Archive Index
            </button>
            <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:inline">Play Audio Briefing</span>
                <SpeakButton text={`${article.title}. Summary: ${article.excerpt}`} />
            </div>
          </div>
          
          <article>
            <header className="mb-12">
                <div className="flex flex-wrap items-center gap-4 mb-6">
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-lg text-xs font-black uppercase tracking-widest border border-indigo-200 dark:border-indigo-800">
                        {article.category || 'Intelligence'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {article.readingTime || '10 min read'}
                    </div>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest">{article.difficulty || 'Analysis'}</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-8 leading-[1.05] tracking-tighter uppercase">
                    {article.title}
                </h1>
            </header>

            <div className="relative w-full aspect-video rounded-3xl overflow-hidden mb-12 shadow-2xl border border-slate-200 dark:border-slate-800 group">
                <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
                <img 
                    src={displayImageUrl} 
                    alt={article.title} 
                    className={`w-full h-full object-cover transition-all duration-700 ${isImageLoading ? 'opacity-0' : 'opacity-100 group-hover:scale-105'}`}
                    onLoad={() => setIsImageLoading(false)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent opacity-60"></div>
                <div className="absolute bottom-6 right-6 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest text-white/80">
                    <SparklesIcon className="w-3 h-3 text-indigo-400" />
                    AI_Visual_Synthesis
                </div>
            </div>

            {/* Sentient Analysis Summary Block */}
            <div className="mb-12 p-6 bg-indigo-50 dark:bg-indigo-900/10 border-l-4 border-indigo-500 rounded-r-2xl">
                <div className="flex items-center gap-2 mb-2">
                    <SparklesIcon className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Sentient Analysis</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium italic leading-relaxed">
                    "{article.excerpt}"
                </p>
            </div>

            <div 
                ref={contentRef}
                className="article-content prose prose-lg dark:prose-invert max-w-none 
                prose-headings:font-black prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white
                prose-p:text-slate-600 dark:prose-p:text-slate-400 prose-p:leading-relaxed prose-p:font-medium
                prose-li:text-slate-600 dark:prose-li:text-slate-400 prose-li:marker:text-indigo-500
                prose-strong:text-indigo-600 dark:prose-strong:text-indigo-400
                prose-img:rounded-3xl prose-img:shadow-2xl prose-img:border prose-img:border-slate-200 dark:prose-img:border-slate-800
                prose-blockquote:border-l-indigo-500 prose-blockquote:bg-slate-50 dark:prose-blockquote:bg-slate-900/50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
                image-context-trigger"
                onClick={handleContentClick}
                dangerouslySetInnerHTML={{ __html: article.content }} 
            />
          </article>

            {/* Author Profile Block */}
            <div className="mt-14 p-6 sm:p-8 bg-slate-50 dark:bg-slate-900/60 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <img 
                        src={article.author?.avatarUrl || "https://storage.googleapis.com/anthp8portfolio/unnamed.jpg"} 
                        alt={article.author?.name || "Anthony Pate II"} 
                        className="w-14 h-14 rounded-2xl border-2 border-indigo-500/40 object-cover shadow-md"
                    />
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                {article.author?.name || "Anthony Pate II"}
                            </h4>
                            <span className="px-2 py-0.5 bg-indigo-500/20 text-cyan-400 border border-indigo-500/30 rounded-full text-[9px] font-mono font-bold">
                                DEVELOPER_VERIFIED
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                            Lead Architect & Full-Stack Systems Engineer • anthonypatejr@gmail.com
                        </p>
                    </div>
                </div>

                {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {article.tags.map((tag, i) => (
                            <span key={i} className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-mono font-bold">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Engagement Footer */}
          <div className="mt-16 pt-10 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="flex gap-4">
                  {shareOptions.map((option) => (
                      <a 
                          key={option.name} 
                          href={option.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          aria-label={`Share on ${option.name}`}
                      >
                          {option.icon}
                      </a>
                  ))}
                  <button 
                      onClick={handleCopy} 
                      className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-green-600 dark:hover:text-green-400 transition-colors relative"
                      aria-label="Copy Link"
                  >
                      {copied ? <CheckCircleIcon className="w-6 h-6" /> : <CopyIcon className="w-6 h-6" />}
                  </button>
              </div>
              <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm font-bold text-slate-400 hover:text-indigo-500 transition-colors uppercase tracking-widest"
              >
                  Return to Top
              </button>
          </div>

        </div>
      </div>

      <ImageContextModal 
        isOpen={isContextModalOpen} 
        onClose={() => setIsContextModalOpen(false)} 
        query={activeContextQuery || ''} 
      />

      <style>{`
        .image-context-trigger strong {
            cursor: help;
            border-bottom: 2px dashed rgba(99, 102, 241, 0.4);
            transition: all 0.2s;
        }
        .image-context-trigger strong:hover {
            color: #6366f1;
            border-bottom-color: #6366f1;
            background-color: rgba(99, 102, 241, 0.1);
        }
      `}</style>
    </section>
  );
};

export default ArticleView;
