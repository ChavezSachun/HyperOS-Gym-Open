import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  showText = true, 
  className = '' 
}) => {
  const sizeMap = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizeMap = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl'
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Isotipo SVG Neón */}
      <div className={`${sizeMap[size]} relative flex-shrink-0 group`}>
        <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-md group-hover:bg-emerald-500/35 transition-all"></div>
        <img 
          src="/logo.svg" 
          alt="HyperOS Logo" 
          className="w-full h-full object-contain relative z-10 drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Tipografía de Marca */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`${textSizeMap[size]} font-extrabold tracking-tight text-zinc-100`}>
              HYPER<span className="text-emerald-400">OS</span>
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              PRO
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono tracking-wider mt-0.5">
            CONSOLA DE RENDIMIENTO
          </span>
        </div>
      )}
    </div>
  );
};
