import React, { useEffect, useState } from 'react';
import { 
  Sparkles, 
  Smartphone, 
  Grid, 
  Focus, 
  Sidebar,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import type { ThemeId, ComplexityMode, LayoutMode } from '../../types';
import { APP_THEMES, APP_LAYOUT_MODES, APP_COMPLEXITY_MODES } from '../../utils/theme';

interface ThemeTransitionOverlayProps {
  isOpen: boolean;
  theme: ThemeId;
  layout: LayoutMode;
  complexity: ComplexityMode;
  onComplete: () => void;
}

export const ThemeTransitionOverlay: React.FC<ThemeTransitionOverlayProps> = ({
  isOpen,
  theme,
  layout,
  complexity,
  onComplete
}) => {
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState('Iniciando reconfiguración...');

  const themeConfig = APP_THEMES[theme] || APP_THEMES.emerald;
  const layoutConfig = APP_LAYOUT_MODES[layout] || APP_LAYOUT_MODES.ergonomic_deck;
  const complexityConfig = APP_COMPLEXITY_MODES[complexity] || APP_COMPLEXITY_MODES.normal;

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      return;
    }

    setProgress(15);
    setStageText(`Reconfigurando distribución a ${layoutConfig.name.split('(')[0]}...`);

    const t1 = setTimeout(() => {
      setProgress(55);
      setStageText(`Aplicando paleta cromática ${themeConfig.name}...`);
    }, 250);

    const t2 = setTimeout(() => {
      setProgress(88);
      setStageText(`Ajustando densidad a Modo ${complexityConfig.name.split('/')[0]}...`);
    }, 500);

    const t3 = setTimeout(() => {
      setProgress(100);
      setStageText('¡Entorno personalizado con éxito!');
    }, 750);

    const t4 = setTimeout(() => {
      onComplete();
    }, 1050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isOpen, theme, layout, complexity, onComplete, layoutConfig, themeConfig, complexityConfig]);

  if (!isOpen) return null;

  const getLayoutIcon = (type: string) => {
    switch (type) {
      case 'deck': return <Smartphone className="w-8 h-8" />;
      case 'grid': return <Grid className="w-8 h-8" />;
      case 'focus': return <Focus className="w-8 h-8" />;
      case 'sidebar': return <Sidebar className="w-8 h-8" />;
      default: return <Sliders className="w-8 h-8" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 backdrop-blur-2xl transition-all duration-300 animate-fadeIn">
      {/* Resplandor ambiental de fondo */}
      <div 
        className="absolute w-96 h-96 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: themeConfig.primaryColor }}
      />

      <div className="relative z-10 w-full max-w-sm mx-4 bg-zinc-900/95 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
        
        {/* Ícono animado central */}
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <div 
            className="absolute inset-0 rounded-2xl animate-spin"
            style={{
              border: `2px dashed ${themeConfig.primaryColor}`,
              animationDuration: '6s'
            }}
          />
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-zinc-950 font-bold shadow-2xl transition-all duration-500 scale-105"
            style={{ 
              backgroundColor: themeConfig.primaryColor,
              boxShadow: `0 0 30px ${themeConfig.primaryColor}60`
            }}
          >
            {getLayoutIcon(layoutConfig.iconType)}
          </div>
        </div>

        {/* Textos de Estado */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>TRANSICIÓN DE ENTORNO HYPEROS</span>
          </div>

          <h3 className="text-lg font-black text-zinc-100">
            {layoutConfig.name.split('(')[0]}
          </h3>

          <div className="flex items-center justify-center gap-2 pt-1">
            <span 
              className="text-[11px] font-bold px-2 py-0.5 rounded-md border"
              style={{
                backgroundColor: `${themeConfig.primaryColor}20`,
                color: themeConfig.accentColor,
                borderColor: `${themeConfig.primaryColor}50`
              }}
            >
              🎨 {themeConfig.name}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700">
              ⚡ Modo {complexityConfig.name.split('/')[0]}
            </span>
          </div>
        </div>

        {/* Barra de Progreso */}
        <div className="space-y-2 pt-2">
          <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
            <div 
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{ 
                width: `${progress}%`,
                backgroundColor: themeConfig.primaryColor,
                boxShadow: `0 0 10px ${themeConfig.primaryColor}`
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs font-mono text-zinc-400">
            {progress === 100 ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
            ) : (
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            )}
            <span>{stageText}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
