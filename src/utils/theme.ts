import type { ThemeId, ComplexityMode, LayoutMode } from '../types';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  primaryColor: string;     // Hex para acento
  accentColor: string;      // Hex secundario
  primaryClass: string;     // Clases de texto Tailwind
  bgClass: string;          // Clases de fondo Tailwind
  borderClass: string;      // Clases de borde Tailwind
  glowClass: string;        // Sombra resplandeciente
  badgeBg: string;
  gradientFrom: string;
  gradientTo: string;
  previewBg: string;
}

export const APP_THEMES: Record<ThemeId, ThemeConfig> = {
  emerald: {
    id: 'emerald',
    name: 'Hyper Emerald',
    subtitle: 'Verde Neón Atlético (Predeterminado)',
    primaryColor: '#10b981',
    accentColor: '#34d399',
    primaryClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500/40',
    glowClass: 'shadow-emerald-500/30',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    gradientFrom: 'from-emerald-600',
    gradientTo: 'to-emerald-400',
    previewBg: 'bg-emerald-950/40 border-emerald-500/40'
  },
  violet: {
    id: 'violet',
    name: 'Cyber Violet',
    subtitle: 'Púrpura & Magenta Futurista',
    primaryColor: '#a855f7',
    accentColor: '#c084fc',
    primaryClass: 'text-purple-400',
    bgClass: 'bg-purple-500',
    borderClass: 'border-purple-500/40',
    glowClass: 'shadow-purple-500/30',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    gradientFrom: 'from-purple-600',
    gradientTo: 'to-purple-400',
    previewBg: 'bg-purple-950/40 border-purple-500/40'
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Titan',
    subtitle: 'Rojo Carmesí & Máxima Energía',
    primaryColor: '#ef4444',
    accentColor: '#f87171',
    primaryClass: 'text-rose-400',
    bgClass: 'bg-rose-500',
    borderClass: 'border-rose-500/40',
    glowClass: 'shadow-rose-500/30',
    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    gradientFrom: 'from-rose-600',
    gradientTo: 'to-rose-400',
    previewBg: 'bg-rose-950/40 border-rose-500/40'
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Steel',
    subtitle: 'Azul Zafiro & Cyan Eléctrico',
    primaryColor: '#0ea5e9',
    accentColor: '#38bdf8',
    primaryClass: 'text-sky-400',
    bgClass: 'bg-sky-500',
    borderClass: 'border-sky-500/40',
    glowClass: 'shadow-sky-500/30',
    badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    gradientFrom: 'from-sky-600',
    gradientTo: 'to-sky-400',
    previewBg: 'bg-sky-950/40 border-sky-500/40'
  },
  monochrome: {
    id: 'monochrome',
    name: 'Monochrome Stealth',
    subtitle: 'Gris Carbón & Blanco de Alto Contraste',
    primaryColor: '#f4f4f5',
    accentColor: '#e4e4e7',
    primaryClass: 'text-zinc-100',
    bgClass: 'bg-zinc-100 text-zinc-950',
    borderClass: 'border-zinc-500/50',
    glowClass: 'shadow-zinc-300/20',
    badgeBg: 'bg-zinc-800 text-zinc-100 border-zinc-600',
    gradientFrom: 'from-zinc-300',
    gradientTo: 'to-zinc-100',
    previewBg: 'bg-zinc-900 border-zinc-700'
  },
  gold: {
    id: 'gold',
    name: 'Golden Era',
    subtitle: 'Oro Olímpico & Bronce Pro',
    primaryColor: '#f59e0b',
    accentColor: '#fbbf24',
    primaryClass: 'text-amber-400',
    bgClass: 'bg-amber-500',
    borderClass: 'border-amber-500/40',
    glowClass: 'shadow-amber-500/30',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    gradientFrom: 'from-amber-600',
    gradientTo: 'to-amber-400',
    previewBg: 'bg-amber-950/40 border-amber-500/40'
  }
};

export interface ComplexityConfig {
  id: ComplexityMode;
  name: string;
  tagline: string;
  description: string;
  features: string[];
}

export const APP_COMPLEXITY_MODES: Record<ComplexityMode, ComplexityConfig> = {
  easy: {
    id: 'easy',
    name: 'Fácil / Simplificado',
    tagline: 'Para quienes solo desean anotar peso y repeticiones sin complicaciones',
    description: 'Oculta selectores avanzados de RIR/RPE complejos, Drop Sets anidados y tecnicismos, dejando una interfaz veloz y directa.',
    features: [
      'Solo Peso y Repeticiones por serie',
      'Botón grande de serie completada',
      'Temporizador de descanso básico',
      'Sin distracciones ni fórmulas complejas'
    ]
  },
  normal: {
    id: 'normal',
    name: 'Normal / Estándar',
    tagline: 'Equilibrio perfecto entre ciencia, control de esfuerzo y agilidad',
    description: 'La experiencia equilibrada de HyperOS con control de esfuerzo RIR/RPE, cálculo en tiempo real de 1RM estimado y racha de entrenamientos.',
    features: [
      'Selector rápido de RIR (0 al fallo, 1-2 óptimo)',
      'Chip de 1RM estimado por serie en tiempo real',
      'Temporizador con presets directos (45s, 60s, 90s, 120s, 180s)',
      'Racha de días de entrenamiento y Heatmap'
    ]
  },
  advanced: {
    id: 'advanced',
    name: 'Avanzado / Científico Pro',
    tagline: 'Todo el arsenal de hipertrofia avanzada y periodización biomecánica',
    description: 'Habilita todas las técnicas avanzadas: Drop Sets descendentes, Myo-reps, Rest-Pause, Landmarks de volumen semanal MEV/MRV y recomendaciones de sobrecarga progresiva.',
    features: [
      'Series Drop Sets con subseries anidadas, Rest-Pause y Myo-Reps',
      'Puntos de referencia de volumen científico (MEV, MAV, MRV por músculo)',
      'Motor de Doble Progresión y Sobrecarga Continua',
      'Calculadora de discos olímpicos y pirámides de calentamiento'
    ]
  }
};

export interface LayoutConfig {
  id: LayoutMode;
  name: string;
  tagline: string;
  description: string;
  iconType: 'deck' | 'grid' | 'focus' | 'sidebar';
  features: string[];
}

export const APP_LAYOUT_MODES: Record<LayoutMode, LayoutConfig> = {
  ergonomic_deck: {
    id: 'ergonomic_deck',
    name: '📱 Ergonomic Deck (Estándar Móvil)',
    tagline: 'Navegación inferior flotante y botones al alcance del pulgar',
    description: 'El diseño clásico ergonómico optimizado para uso con una sola mano en el gimnasio, con tarjetas verticales completas.',
    iconType: 'deck',
    features: [
      'Barra de navegación inferior con efecto translúcido',
      'Botones de acción ergonómicos en la parte inferior',
      'Espaciado cómodo entre tarjetas y ejercicios'
    ]
  },
  compact_grid: {
    id: 'compact_grid',
    name: '⚡ Compact Grid (Tablero Táctico)',
    tagline: 'Alta densidad de información y menos desplazamiento vertical',
    description: 'Organización condensada en filas e inputs compactos en línea para ver más series y datos de un solo vistazo.',
    iconType: 'grid',
    features: [
      'Disposición compacta con altura optimizada',
      'Inputs de series y botones en micro-formato',
      'Ideal para visualizar rutinas completas sin hacer tanto scroll'
    ]
  },
  minimal_focus: {
    id: 'minimal_focus',
    name: '🧘 Minimal Focus (Modo Enfoque Zen)',
    tagline: 'Máxima concentración: enfocado en el ejercicio activo',
    description: 'Oculta elementos secundarios y resalta la serie actual con números grandes y limpios para no perder la concentración bajo la barra.',
    iconType: 'focus',
    features: [
      'Tipografía ampliada de alto contraste',
      'Oculta distracciones y paneles auxiliares',
      'Enfoque visual inmediato en el ejercicio en curso'
    ]
  },
  pro_sidebar: {
    id: 'pro_sidebar',
    name: '🖥️ Pro Sidebar (Consola Lateral Desktop/Tablet)',
    tagline: 'Navegación lateral fija a la izquierda y panel de control expandido',
    description: 'Distribución tipo estación de trabajo con barra vertical fija a la izquierda y área central panorámica.',
    iconType: 'sidebar',
    features: [
      'Dock de navegación lateral vertical fijo',
      'Barra superior de estado y métricas de sesión',
      'Distribución óptima para tablets, portátiles y pantallas anchas'
    ]
  }
};

/**
 * Aplica el tema seleccionado a nivel de atributos globales del documento y localStorage
 */
export function applyAppTheme(themeId: ThemeId) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', themeId);
    if (document.body) {
      document.body.setAttribute('data-theme', themeId);
    }
    try {
      localStorage.setItem('hyperos_theme', themeId);
    } catch (e) {
      // Ignore localStorage errors
    }
  }
}

/**
 * Obtiene el tema guardado en localStorage o fallback
 */
export function getSavedTheme(): ThemeId {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('hyperos_theme') as ThemeId;
      if (saved && APP_THEMES[saved]) return saved;
    } catch (e) {
      // fallback
    }
  }
  return 'emerald';
}

/**
 * Obtiene el layout guardado en localStorage o fallback
 */
export function getSavedLayout(): LayoutMode {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('hyperos_layout') as LayoutMode;
      if (saved && APP_LAYOUT_MODES[saved]) return saved;
    } catch (e) {
      // fallback
    }
  }
  return 'ergonomic_deck';
}

/**
 * Guarda el layout en localStorage
 */
export function saveLayoutToStorage(layout: LayoutMode) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('hyperos_layout', layout);
    } catch (e) {
      // Ignore
    }
  }
}

