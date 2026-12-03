import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ModuleCardProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  imageUrl?: string;
  badgeText: string;
  gradientClass: string;
  glowClass: string;
  iconBgClass: string;
  iconColorClass: string;
  onClick: () => void;
}

export default function ModuleCard({
  id,
  title,
  description,
  icon: Icon,
  imageUrl,
  badgeText,
  gradientClass,
  glowClass,
  iconBgClass,
  iconColorClass,
  onClick
}: ModuleCardProps) {
  // Determine gradient and borders based on the id or gradientClass to match the reference image exactly
  let cardBgClass = '';
  let squircleBgClass = '';

  if (id === 'tile-customer') {
    cardBgClass = 'bg-gradient-to-br from-sky-500/80 via-blue-950/65 to-[#0b0f19] border-sky-500/20 hover:border-sky-400/40 shadow-sky-500/5';
    squircleBgClass = 'bg-sky-500';
  } else if (id === 'tile-training') {
    cardBgClass = 'bg-gradient-to-br from-indigo-500/85 via-purple-950/65 to-[#0b0f19] border-indigo-500/20 hover:border-indigo-400/40 shadow-indigo-500/5';
    squircleBgClass = 'bg-indigo-500';
  } else if (id === 'tile-case') {
    cardBgClass = 'bg-gradient-to-br from-emerald-600/80 via-emerald-950/65 to-[#0b0f19] border-emerald-500/20 hover:border-emerald-400/40 shadow-emerald-500/5';
    squircleBgClass = 'bg-emerald-500';
  } else {
    // SQL / AI
    cardBgClass = 'bg-gradient-to-br from-amber-600/80 via-amber-950/65 to-[#0b0f19] border-amber-500/20 hover:border-amber-400/40 shadow-amber-500/5';
    squircleBgClass = 'bg-amber-500';
  }

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-3xl p-7 flex justify-between h-[240px] cursor-pointer transition-all duration-300 group hover:scale-[1.01] hover:shadow-2xl border ${cardBgClass} ${glowClass}`}
      id={id}
    >
      {/* Left Content Side */}
      <div className="flex flex-col justify-between h-full z-10 text-left select-none max-w-[55%]">
        <div>
          {/* Squirclish Solid Icon Container */}
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/25 transform group-hover:scale-105 transition-transform duration-300 ${squircleBgClass}`}>
            <Icon className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>

          {/* Badge */}
          <div className="inline-block bg-white/10 hover:bg-white/15 border border-white/10 text-white text-[10px] font-bold px-2.5 py-1 rounded-md mt-4 w-fit tracking-wide uppercase backdrop-blur-md">
            {badgeText}
          </div>

          {/* Title */}
          <h3 className="text-base lg:text-lg font-bold font-display text-white mt-2.5 tracking-wide leading-tight group-hover:text-white transition-colors">
            {title}
          </h3>

        </div>

        {/* Bottom Link Button */}
        <div className="text-xs font-bold text-white/80 group-hover:text-white transition-colors duration-300 flex items-center gap-1.5 mt-2">
          <span>Uygulamaya Git</span>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={3} 
            stroke="currentColor" 
            className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform duration-300 text-white"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </div>
      </div>

      {/* Right Side: Huge 3D illustration with screen blend mode to disappear the dark background */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 h-full flex items-center justify-end overflow-hidden pointer-events-none">
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full h-full object-cover scale-[1.08] group-hover:scale-112 transition-transform duration-700 ease-out select-none mix-blend-screen opacity-90"
            style={{ mixBlendMode: 'screen' }}
            referrerPolicy="no-referrer"
          />
        )}
      </div>
    </div>
  );
}
