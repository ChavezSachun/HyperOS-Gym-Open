import React, { useState } from 'react';
import { 
  Palette, 
  Sliders, 
  Check, 
  Sparkles, 
  Layers, 
  Timer, 
  Dumbbell,
  Layout,
  Smartphone,
  Grid,
  Focus,
  Sidebar
} from 'lucide-react';
import type { ThemeId, ComplexityMode, LayoutMode } from '../../types';
import { APP_THEMES, APP_COMPLEXITY_MODES, APP_LAYOUT_MODES, applyAppTheme, saveLayoutToStorage } from '../../utils/theme';

interface ThemeComplexitySelectorProps {
  currentTheme: ThemeId;
  currentComplexity: ComplexityMode;
  currentLayout: LayoutMode;
  onThemeChange: (theme: ThemeId) => void;
  onComplexityChange: (mode: ComplexityMode) => void;
  onLayoutChange: (layout: LayoutMode) => void;
  onApplyChanges?: (theme: ThemeId, layout: LayoutMode, complexity: ComplexityMode) => void;
}

export const ThemeComplexitySelector: React.FC<ThemeComplexitySelectorProps> = ({
  currentTheme,
  currentComplexity,
  currentLayout,
  onThemeChange,
  onComplexityChange,
  onLayoutChange,
  onApplyChanges
}) => {
  // Estado local para previsualizar antes de confirmar
  const [previewTheme, setPreviewTheme] = useState<ThemeId>(currentTheme);
  const [previewComplexity, setPreviewComplexity] = useState<ComplexityMode>(currentComplexity);
  const [previewLayout, setPreviewLayout] = useState<LayoutMode>(currentLayout || 'ergonomic_deck');
  const [appliedNotification, setAppliedNotification] = useState(false);

  const selectedThemeConfig = APP_THEMES[previewTheme] || APP_THEMES.emerald;
  const selectedComplexityConfig = APP_COMPLEXITY_MODES[previewComplexity] || APP_COMPLEXITY_MODES.normal;
  const selectedLayoutConfig = APP_LAYOUT_MODES[previewLayout] || APP_LAYOUT_MODES.ergonomic_deck;

  const handleApplyAll = () => {
    onThemeChange(previewTheme);
    onComplexityChange(previewComplexity);
    onLayoutChange(previewLayout);
    applyAppTheme(previewTheme);
    
    if (onApplyChanges) {
      onApplyChanges(previewTheme, previewLayout, previewComplexity);
    }

    setAppliedNotification(true);
    setTimeout(() => setAppliedNotification(false), 2500);
  };

  const getLayoutIcon = (type: string) => {
    switch (type) {
      case 'deck': return <Smartphone className="w-4 h-4 text-emerald-400" />;
      case 'grid': return <Grid className="w-4 h-4 text-cyan-400" />;
      case 'focus': return <Focus className="w-4 h-4 text-purple-400" />;
      case 'sidebar': return <Sidebar className="w-4 h-4 text-amber-400" />;
      default: return <Layout className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SECCIÓN 1: Distribución & Arquitectura de Interfaz (Layout Modes) */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Layout className="w-4 h-4 text-emerald-400" />
          <div>
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Distribución & Arquitectura de Interfaz (Layouts)
            </h2>
            <p className="text-xs text-zinc-400">
              Personaliza la colocación de la barra de navegación, paneles y disposición de botones
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(APP_LAYOUT_MODES) as LayoutMode[]).map((layoutKey) => {
            const layout = APP_LAYOUT_MODES[layoutKey];
            const isSelected = previewLayout === layoutKey;

            return (
              <div
                key={layoutKey}
                onClick={() => {
                  setPreviewLayout(layoutKey);
                  onLayoutChange(layoutKey);
                  saveLayoutToStorage(layoutKey);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-950/20 border-emerald-500/60 ring-1 ring-emerald-500/40 shadow-lg shadow-emerald-950/20'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5">
                      {getLayoutIcon(layout.iconType)}
                      <span className="text-xs font-bold text-zinc-100">{layout.name.split('(')[0]}</span>
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    )}
                  </div>

                  <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                    {layout.tagline}
                  </p>
                </div>

                {/* Mini Wireframe Visual del Layout */}
                <div className="mt-3 pt-2 border-t border-zinc-900">
                  <div className="h-14 bg-zinc-900/90 rounded-lg border border-zinc-800/80 p-1.5 flex gap-1 relative overflow-hidden">
                    {layoutKey === 'ergonomic_deck' && (
                      <div className="w-full h-full flex flex-col justify-between">
                        <div className="h-2 w-12 bg-zinc-700 rounded-sm" />
                        <div className="h-5 bg-zinc-800 rounded border border-zinc-700/50 flex items-center justify-around px-1">
                          <div className="w-3 h-1.5 bg-emerald-400 rounded-xs" />
                          <div className="w-3 h-1.5 bg-zinc-600 rounded-xs" />
                        </div>
                        <div className="h-2 w-full bg-emerald-500/30 rounded-xs border border-emerald-500/50" />
                      </div>
                    )}
                    {layoutKey === 'compact_grid' && (
                      <div className="w-full h-full grid grid-cols-2 gap-1">
                        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded p-0.5" />
                        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded p-0.5" />
                        <div className="bg-zinc-800 rounded p-0.5" />
                        <div className="bg-zinc-800 rounded p-0.5" />
                      </div>
                    )}
                    {layoutKey === 'minimal_focus' && (
                      <div className="w-full h-full flex flex-col items-center justify-center p-1 bg-purple-950/20 border border-purple-500/30 rounded">
                        <div className="h-2.5 w-16 bg-purple-400 rounded-xs mb-1" />
                        <div className="h-3 w-8 bg-zinc-700 rounded-xs" />
                      </div>
                    )}
                    {layoutKey === 'pro_sidebar' && (
                      <div className="w-full h-full flex gap-1">
                        <div className="w-3.5 h-full bg-amber-500/30 border-r border-amber-500/40 rounded-l-xs flex flex-col items-center py-1 gap-1">
                          <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                          <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="h-2 bg-zinc-800 rounded-xs" />
                          <div className="h-6 bg-zinc-800/80 rounded border border-zinc-700/40" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN 2: Nivel de Complejidad de Uso (Fácil, Normal, Avanzado) */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <div>
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Modo de Uso & Densidad de Datos
            </h2>
            <p className="text-xs text-zinc-400">
              Adapta la cantidad de controles según tu nivel y método de entrenamiento
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.keys(APP_COMPLEXITY_MODES) as ComplexityMode[]).map((modeKey) => {
            const mode = APP_COMPLEXITY_MODES[modeKey];
            const isSelected = previewComplexity === modeKey;

            return (
              <div
                key={modeKey}
                onClick={() => {
                  setPreviewComplexity(modeKey);
                  onComplexityChange(modeKey);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-950/20 border-emerald-500/60 ring-1 ring-emerald-500/40 shadow-lg shadow-emerald-950/20'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase border ${
                      modeKey === 'easy'
                        ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                        : modeKey === 'normal'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                    }`}>
                      {modeKey === 'easy' ? '🟢 Simple' : modeKey === 'normal' ? '🟡 Equilibrado' : '🔥 Avanzado Pro'}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-zinc-100">{mode.name}</h3>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                    {mode.tagline}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-900 space-y-1 text-[10px] text-zinc-400">
                  {mode.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN 3: Galería de Temas Visuales */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Palette className="w-4 h-4 text-emerald-400" />
          <div>
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Temas Cromáticos & Paletas de Color
            </h2>
            <p className="text-xs text-zinc-400">
              Personaliza los colores de acento, resplandores y gráficos
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {(Object.keys(APP_THEMES) as ThemeId[]).map((themeKey) => {
            const theme = APP_THEMES[themeKey];
            const isSelected = previewTheme === themeKey;

            return (
              <button
                key={themeKey}
                type="button"
                onClick={() => {
                  setPreviewTheme(themeKey);
                  onThemeChange(themeKey);
                  applyAppTheme(themeKey);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? `${theme.previewBg} ring-2 ring-offset-2 ring-offset-zinc-950 ring-zinc-400 shadow-xl`
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span 
                        className="w-4 h-4 rounded-full border border-black/40 shadow-sm"
                        style={{ backgroundColor: theme.primaryColor }}
                      />
                      <span 
                        className="w-3 h-3 rounded-full border border-black/40 opacity-70"
                        style={{ backgroundColor: theme.accentColor }}
                      />
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-white font-extrabold" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-zinc-100 block">{theme.name}</span>
                  <span className="text-[10px] text-zinc-400 block mt-0.5 line-clamp-1">{theme.subtitle}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN 4: PREVISUALIZADOR INTERACTIVO EN TIEMPO REAL (Sandbox Preview) */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 leading-snug">
              Previsualización en Vivo de Distribución & Apariencia
            </h3>
          </div>
          <span className="text-[11px] font-mono text-zinc-400 leading-snug">
            Layout: <strong className="text-emerald-400">{selectedLayoutConfig.name.split('(')[0]}</strong> • Modo: <strong>{selectedComplexityConfig.name.split('/')[0]}</strong> • Color: <strong style={{ color: selectedThemeConfig.primaryColor }}>{selectedThemeConfig.name}</strong>
          </span>
        </div>

        {/* Tarjeta de Muestra Adaptada según Layout y Complejidad */}
        <div className={`transition-all overflow-hidden ${
          previewLayout === 'pro_sidebar' 
            ? 'flex gap-2.5 sm:gap-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-2.5 sm:p-3'
            : 'bg-zinc-900 border border-zinc-800/90 rounded-2xl p-3 sm:p-4 space-y-3 shadow-lg'
        }`}>

          {/* Mini Sidebar de Muestra si está en modo Pro Sidebar */}
          {previewLayout === 'pro_sidebar' && (
            <div className="w-11 sm:w-14 shrink-0 bg-zinc-950 rounded-xl border border-zinc-800 p-1.5 sm:p-2 flex flex-col items-center justify-between py-2.5 sm:py-3">
              <div 
                className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-zinc-950 shadow-md"
                style={{ backgroundColor: selectedThemeConfig.primaryColor }}
              >
                <Dumbbell className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-2">
                <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-[9px] text-zinc-400">📊</div>
                <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-[9px] text-zinc-400">⚙️</div>
              </div>
            </div>
          )}

          {/* Cuerpo Central de la Tarjeta */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div 
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-950 font-bold shadow-md shrink-0"
                  style={{ backgroundColor: selectedThemeConfig.primaryColor }}
                >
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className={`font-bold text-zinc-100 leading-tight ${previewLayout === 'minimal_focus' ? 'text-sm sm:text-base font-black' : 'text-xs sm:text-sm'}`}>
                    Press de Banca Plano con Barra
                  </h4>
                  <p className="text-[10px] text-zinc-400 font-mono truncate">Barra Olímpica • Pecho Mayor</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span 
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border whitespace-nowrap"
                  style={{
                    backgroundColor: `${selectedThemeConfig.primaryColor}20`,
                    color: selectedThemeConfig.accentColor,
                    borderColor: `${selectedThemeConfig.primaryColor}50`
                  }}
                >
                  Serie 1 de 3
                </span>
              </div>
            </div>

            {/* Fila de Muestra según Layout & Complejidad */}
            {previewLayout === 'compact_grid' ? (
              // Modo Grid Compacto: En línea condensado
              <div className="grid grid-cols-4 gap-1 sm:gap-1.5 bg-zinc-950 p-1.5 sm:p-2 rounded-xl border border-zinc-800 text-[10px] sm:text-[11px] font-mono">
                <div className="bg-zinc-900 p-1.5 rounded text-center text-zinc-300 font-bold truncate">80.0 kg</div>
                <div className="bg-zinc-900 p-1.5 rounded text-center text-zinc-300 font-bold truncate">8 reps</div>
                <div 
                  className="p-1.5 rounded text-center font-bold truncate"
                  style={{ color: selectedThemeConfig.primaryColor }}
                >
                  RIR 1
                </div>
                <div 
                  className="p-1.5 rounded flex items-center justify-center text-zinc-950 font-bold shadow-sm"
                  style={{ backgroundColor: selectedThemeConfig.primaryColor }}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>
            ) : (
              // Modo Normal / Focus / Deck
              <div className={`bg-zinc-950 p-2 sm:p-2.5 rounded-xl border border-zinc-800 flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs ${
                previewLayout === 'minimal_focus' ? 'ring-1 ring-purple-500/30' : ''
              }`}>
                <span className="w-6 h-6 shrink-0 rounded-lg bg-zinc-900 text-center font-mono font-bold text-zinc-400 flex items-center justify-center text-[10px]">
                  1
                </span>
                <div className="flex-1 min-w-[54px] text-center font-mono font-bold text-zinc-200 bg-zinc-900/80 py-1 px-1 rounded-lg border border-zinc-800 whitespace-nowrap">
                  80.0 kg
                </div>
                <span className="text-zinc-600 font-bold shrink-0">×</span>
                <div className="flex-1 min-w-[50px] text-center font-mono font-bold text-zinc-200 bg-zinc-900/80 py-1 px-1 rounded-lg border border-zinc-800 whitespace-nowrap">
                  8 reps
                </div>

                {previewComplexity !== 'easy' && (
                  <span 
                    className="px-1.5 sm:px-2 py-1 rounded-lg font-mono font-bold text-[10px] border shrink-0 whitespace-nowrap"
                    style={{
                      backgroundColor: `${selectedThemeConfig.primaryColor}25`,
                      color: selectedThemeConfig.accentColor,
                      borderColor: `${selectedThemeConfig.primaryColor}40`
                    }}
                  >
                    RIR 1 🟢
                  </span>
                )}

                <div 
                  className="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-zinc-950 font-bold shadow-md cursor-pointer"
                  style={{ backgroundColor: selectedThemeConfig.primaryColor }}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            )}

            {/* Métricas Pro (Modo Avanzado) */}
            {previewComplexity === 'advanced' && (
              <div className="p-2 bg-purple-950/20 border border-purple-500/30 rounded-xl text-[10px] text-purple-300 flex flex-wrap items-center justify-between gap-1.5">
                <span className="flex items-center gap-1 font-bold min-w-0">
                  <Layers className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="leading-tight">Drop Sets, Rest-Pause & Landmarks Activos</span>
                </span>
                <span className="font-mono text-[9px] bg-purple-500/20 px-1.5 py-0.5 rounded shrink-0">
                  MAV: 12-20s
                </span>
              </div>
            )}

            {/* Temporizador de Muestra */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2 sm:p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div 
                  className="w-6 h-6 rounded-lg flex items-center justify-center font-bold shrink-0"
                  style={{
                    backgroundColor: `${selectedThemeConfig.primaryColor}20`,
                    color: selectedThemeConfig.accentColor
                  }}
                >
                  <Timer className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <span 
                  className="font-mono font-extrabold"
                  style={{ color: selectedThemeConfig.primaryColor }}
                >
                  01:30
                </span>
                <span className="text-[10px] text-zinc-500">descanso</span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {[60, 90, 120].map(s => (
                  <span 
                    key={s} 
                    className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-zinc-900 border border-zinc-800 text-zinc-400"
                  >
                    {s}s
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Botón de Aplicación Global */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleApplyAll}
            className="w-full px-3 py-3.5 text-zinc-950 font-extrabold text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 text-center shadow-xl transition-all hover:brightness-110 active:scale-95"
            style={{ 
              backgroundColor: selectedThemeConfig.primaryColor,
              boxShadow: `0 0 20px ${selectedThemeConfig.primaryColor}40`
            }}
          >
            <Check className="w-4 h-4 stroke-[3] shrink-0" />
            <span className="leading-snug">Aplicar Distribución {selectedLayoutConfig.name.split('(')[0]} y Tema {selectedThemeConfig.name}</span>
          </button>

          {appliedNotification && (
            <p className="text-center text-xs font-bold text-emerald-400 mt-2 animate-fadeIn">
              ✓ ¡Distribución, nivel de complejidad y tema aplicados con éxito!
            </p>
          )}
        </div>

      </div>

    </div>
  );
};


