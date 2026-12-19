import React, { useState } from 'react';

export const JINCX_BRAND_LOGO = "https://storage.googleapis.com/globla-images/JINCX%20IO%20LOGO_LE_upscale_balanced_x4_remove_background_general_clip_to_object_off.png";

interface JincxLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textSize?: string;
  showSubtitle?: boolean;
  interactive?: boolean;
}

export const JincxLogo: React.FC<JincxLogoProps> = ({
  size = 40,
  className = '',
  showText = false,
  textSize = 'text-base',
  showSubtitle = false,
  interactive = true
}) => {
  const [hasImageError, setHasImageError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div 
        className={`relative flex-shrink-0 flex items-center justify-center ${interactive ? 'group/logo cursor-pointer' : ''}`} 
        style={{ width: size, height: size }}
      >
        {/* Outer Iridescent Ambient Glow */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/30 via-fuchsia-500/20 to-purple-600/35 blur-md group-hover/logo:blur-lg group-hover/logo:scale-110 transition-all duration-300 pointer-events-none"></div>
        
        {/* High-Resolution JINCX IO Mascot Image */}
        {!hasImageError ? (
          <img
            src={JINCX_BRAND_LOGO}
            alt="JINCX IO Logo"
            onError={() => setHasImageError(true)}
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_4px_12px_rgba(34,211,238,0.25)] group-hover/logo:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
        ) : (
          /* SVG Fallback */
          <svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 drop-shadow-md"
          >
            <circle cx="100" cy="100" r="92" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
            <circle cx="100" cy="102" r="62" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
            <ellipse cx="100" cy="102" rx="52" ry="42" fill="#020617" />
            <circle cx="76" cy="102" r="12" fill="#22d3ee" />
            <circle cx="124" cy="102" r="12" fill="#22d3ee" />
            <path d="M 90,102 L 110,102" stroke="#22d3ee" strokeWidth="2" />
          </svg>
        )}
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-black tracking-tight text-slate-900 dark:text-white uppercase font-mono ${textSize}`}>
            JINCX<span className="text-indigo-500 dark:text-indigo-400">.IO</span>
          </span>
          {showSubtitle && (
            <span className="text-[9px] font-mono text-cyan-500 font-bold tracking-widest uppercase -mt-0.5">
              DEV_OS & CORE TECH
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default JincxLogo;
