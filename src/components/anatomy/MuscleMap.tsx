import React, { useState } from 'react';
import type { MajorMuscle, MuscleActivation, UserGender } from '../../types';

export type BodySide = 'front' | 'back';

interface MuscleMapProps {
  activations?: MuscleActivation[];
  highlightedMuscles?: MajorMuscle[];
  selectedMuscle?: MajorMuscle | null;
  onSelectMuscle?: (muscle: MajorMuscle) => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLegend?: boolean;
  gender?: UserGender;
  initialSide?: BodySide;
}

/**
 * Componente SVG interactivo de anatomía y distribución muscular de alta fidelidad
 * Sistema de diseño y siluetas fieles a: https://github.com/melihcolpan/MuscleMap
 * Licencia MIT
 */
export const MuscleMap: React.FC<MuscleMapProps> = ({
  activations = [],
  highlightedMuscles = [],
  selectedMuscle = null,
  onSelectMuscle,
  interactive = true,
  size = 'md',
  showLegend = true,
  gender = 'male',
  initialSide = 'front'
}) => {
  const [side, setSide] = useState<BodySide>(initialSide);
  const [hoveredMuscle, setHoveredMuscle] = useState<{ muscle: MajorMuscle; name: string; pct?: number } | null>(null);

  const muscleDisplayNames: Record<MajorMuscle, string> = {
    chest: 'Pectoral Mayor & Menor',
    back: 'Espalda & Dorsal Ancho',
    shoulders: 'Deltoides (Hombros)',
    biceps: 'Bíceps & Braquial',
    triceps: 'Tríceps Braquial',
    forearms: 'Antebrazos & Agarre',
    quads: 'Cuádriceps Femoral',
    hamstrings: 'Isquiosurales',
    glutes: 'Glúteos (Mayor & Medio)',
    calves: 'Gemelos & Sóleo',
    abs: 'Abdomen (Recto & Oblicuos)',
    traps: 'Trapecios (Sup/Med/Inf)'
  };

  // Colorimetría vibrante de mapas de calor biomecánicos
  const getMuscleColor = (muscle: MajorMuscle): string => {
    const isSelected = selectedMuscle === muscle;
    const isHighlighted = highlightedMuscles.includes(muscle);
    const activation = activations.find(a => a.muscle === muscle);

    if (isSelected) return '#10b981'; // Esmeralda / Resalte activo
    if (isHighlighted) return '#34d399'; // Esmeralda claro

    if (activation) {
      const pct = activation.percentage;
      if (pct >= 80) return '#ef4444'; // Rojo intenso (Motor primario >80%)
      if (pct >= 60) return '#f97316'; // Naranja brillante (Sinergia alta 60-80%)
      if (pct >= 40) return '#eab308'; // Amarillo (Sinergia media 40-60%)
      return '#3b82f6';                // Azul (Secundario)
    }

    // Color base neutro de silueta corporal no activa (estilo MuscleMap)
    return '#3f3f46'; // Zinc 700 / Grafito atlético suave
  };

  const getStrokeProps = (muscle: MajorMuscle) => {
    const isSelected = selectedMuscle === muscle;
    return {
      stroke: isSelected ? '#6ee7b7' : '#27272a',
      strokeWidth: isSelected ? 2 : 1,
      filter: isSelected ? 'drop-shadow(0px 0px 6px rgba(16,185,129,0.8))' : undefined
    };
  };

  const handleMouseEnter = (muscle: MajorMuscle) => {
    if (!interactive) return;
    const act = activations.find(a => a.muscle === muscle);
    setHoveredMuscle({
      muscle,
      name: muscleDisplayNames[muscle],
      pct: act?.percentage
    });
  };

  const handleMouseLeave = () => {
    setHoveredMuscle(null);
  };

  const handleClick = (muscle: MajorMuscle) => {
    if (interactive && onSelectMuscle) {
      onSelectMuscle(muscle);
    }
  };

  const heightClasses = {
    sm: 'h-64',
    md: 'h-[390px]',
    lg: 'h-[470px]'
  };

  return (
    <div className="relative flex flex-col items-center bg-zinc-900/90 border border-zinc-800/80 rounded-3xl p-4 backdrop-blur-xl shadow-2xl transition-all w-full">
      
      {/* Selector de Vista: Frente / Dorso e Indicador de Morfología Activa */}
      <div className="w-full flex items-center justify-between gap-2 mb-3">
        {/* Toggle Vista Frontal / Dorsal */}
        <div className="flex items-center gap-1 bg-zinc-950/90 p-1 rounded-2xl border border-zinc-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSide('front')}
            className={`px-3.5 py-1 rounded-xl transition-all ${
              side === 'front'
                ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Frente
          </button>
          <button
            type="button"
            onClick={() => setSide('back')}
            className={`px-3.5 py-1 rounded-xl transition-all ${
              side === 'back'
                ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Dorso
          </button>
        </div>

        {/* Indicador de Morfología del Usuario */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-950/80 border border-zinc-800 rounded-2xl text-[11px] font-bold text-zinc-400">
          <span className="text-emerald-400">{gender === 'male' ? '♂' : '♀'}</span>
          <span className="capitalize">{gender === 'male' ? 'Masc' : 'Fem'}</span>
        </div>
      </div>

      {/* Tooltip flotante interactivo */}
      {hoveredMuscle && (
        <div className="absolute top-16 z-20 px-3.5 py-1.5 rounded-2xl bg-zinc-950/95 border border-emerald-500/60 shadow-2xl text-center pointer-events-none animate-fadeIn">
          <div className="text-xs font-extrabold text-emerald-300">{hoveredMuscle.name}</div>
          {hoveredMuscle.pct !== undefined ? (
            <div className="text-[10px] text-zinc-300 font-mono font-semibold">
              Activación: <span className="text-emerald-400 font-bold">{hoveredMuscle.pct}%</span>
            </div>
          ) : (
            <div className="text-[10px] text-zinc-400 font-mono">Haz clic para ver ejercicios</div>
          )}
        </div>
      )}

      {/* Contenedor del Gráfico Vectorial SVG Fiel a MuscleMap */}
      <div className={`relative w-full max-w-[320px] ${heightClasses[size]} flex items-center justify-center`}>
        {gender === 'male' ? (
          /* ========================================================================= */
          /*                       MODELO MASCULINO (MUSCLEMAP)                        */
          /* ========================================================================= */
          side === 'front' ? (
            /* --- Masculino: Vista Frontal --- */
            <svg
              viewBox="0 0 240 460"
              className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)] select-none"
            >
              {/* Cabeza Masculina con peinado corto y cuello base */}
              <path
                d="M 120 18 C 110 18 102 26 102 38 C 102 48 108 58 116 62 L 115 76 C 117 77 123 77 125 76 L 124 62 C 132 58 138 48 138 38 C 138 26 130 18 120 18 Z"
                fill="#52525b"
                stroke="#27272a"
                strokeWidth="1"
              />
              {/* Esternocleidomastoideo / Clavícula */}
              <path d="M 96 78 C 104 82 116 84 120 84 C 124 84 136 82 144 78" fill="none" stroke="#27272a" strokeWidth="1.5" />

              {/* Trapecios Superiores */}
              <path
                d="M 114 66 C 104 72 94 77 86 82 C 92 86 102 88 108 88 C 112 82 114 74 114 66 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />
              <path
                d="M 126 66 C 136 72 146 77 154 82 C 148 86 138 88 132 88 C 128 82 126 74 126 66 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />

              {/* Deltoides Hombros (Anterior & Lateral) */}
              <path
                d="M 84 83 C 72 86 58 97 60 116 C 62 130 73 136 82 128 C 88 116 89 98 84 83 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />
              <path
                d="M 156 83 C 168 86 182 97 180 116 C 178 130 167 136 158 128 C 152 116 151 98 156 83 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />

              {/* Pectorales (Clavicular & Esternal) */}
              <path
                d="M 86 86 C 100 88 116 89 118 91 C 119 104 119 125 117 135 C 105 143 88 141 81 127 C 79 113 83 97 86 86 Z"
                fill={getMuscleColor('chest')}
                {...getStrokeProps('chest')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('chest')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('chest')}
              />
              <path
                d="M 154 86 C 140 88 124 89 122 91 C 121 104 121 125 123 135 C 135 143 152 141 159 127 C 161 113 157 97 154 86 Z"
                fill={getMuscleColor('chest')}
                {...getStrokeProps('chest')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('chest')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('chest')}
              />

              {/* Bíceps Braquial */}
              <path
                d="M 64 125 C 58 135 58 153 66 167 C 73 165 77 153 76 137 C 75 129 70 125 64 125 Z"
                fill={getMuscleColor('biceps')}
                {...getStrokeProps('biceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('biceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('biceps')}
              />
              <path
                d="M 176 125 C 182 135 182 153 174 167 C 167 165 163 153 164 137 C 165 129 170 125 176 125 Z"
                fill={getMuscleColor('biceps')}
                {...getStrokeProps('biceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('biceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('biceps')}
              />

              {/* Antebrazos Frontales */}
              <path
                d="M 65 171 C 55 185 52 207 58 225 C 63 225 68 219 70 211 C 75 197 76 181 72 171 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />
              <path
                d="M 175 171 C 185 185 188 207 182 225 C 177 225 172 219 170 211 C 165 197 164 181 168 171 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />

              {/* Manos / Dedos */}
              <path d="M 57 227 C 55 233 56 243 60 249 C 64 249 67 241 66 231 Z" fill="#52525b" />
              <path d="M 183 227 C 185 233 184 243 180 249 C 176 249 173 241 174 231 Z" fill="#52525b" />

              {/* Recto Abdominal 6-Pack Segmentado */}
              {/* Superior Izq & Der */}
              <path
                d="M 104 139 C 110 139 116 140 117 141 C 117 149 116 155 116 156 C 110 156 104 155 103 154 C 103 147 103 141 104 139 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 136 139 C 130 139 124 140 123 141 C 123 149 124 155 124 156 C 130 156 136 155 137 154 C 137 147 137 141 136 139 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              {/* Medio Izq & Der */}
              <path
                d="M 104 158 C 110 159 116 159 117 160 C 117 168 116 174 116 175 C 110 175 104 174 103 173 C 103 166 103 160 104 158 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 136 158 C 130 159 124 159 123 160 C 123 168 124 174 124 175 C 130 175 136 174 137 173 C 137 166 137 160 136 158 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              {/* Inferior Izq & Der */}
              <path
                d="M 104 177 C 110 178 116 178 117 179 C 117 191 114 201 112 205 C 108 201 105 189 104 177 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 136 177 C 130 178 124 178 123 179 C 123 191 126 201 128 205 C 132 201 135 189 136 177 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />

              {/* Oblicuos y Serratos Laterales */}
              <path
                d="M 83 137 C 95 141 101 145 102 154 C 102 179 98 199 90 209 C 80 193 78 161 83 137 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 157 137 C 145 141 139 145 138 154 C 138 179 142 199 150 209 C 160 193 162 161 157 137 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />

              {/* Cuádriceps (Vasto Lateral, Recto Femoral, Vasto Medial) */}
              <path
                d="M 89 213 C 74 231 70 274 80 307 C 92 311 104 309 110 303 C 117 279 118 243 113 217 C 104 215 96 213 89 213 Z"
                fill={getMuscleColor('quads')}
                {...getStrokeProps('quads')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('quads')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('quads')}
              />
              <path
                d="M 151 213 C 166 231 170 274 160 307 C 148 311 136 309 130 303 C 123 279 122 243 127 217 C 136 215 144 213 151 213 Z"
                fill={getMuscleColor('quads')}
                {...getStrokeProps('quads')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('quads')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('quads')}
              />

              {/* Rótula / Rodilla */}
              <circle cx="95" cy="315" r="5.5" fill="#52525b" stroke="#27272a" strokeWidth="1" />
              <circle cx="145" cy="315" r="5.5" fill="#52525b" stroke="#27272a" strokeWidth="1" />

              {/* Gemelos & Tibial Anterior */}
              <path
                d="M 88 325 C 78 343 76 385 86 413 C 92 413 98 407 100 395 C 104 373 105 343 102 325 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />
              <path
                d="M 152 325 C 162 343 164 385 154 413 C 148 413 142 407 140 395 C 136 373 135 343 138 325 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />

              {/* Pies */}
              <path d="M 84 417 C 82 425 84 435 90 439 L 98 439 C 102 435 100 423 98 417 Z" fill="#52525b" />
              <path d="M 156 417 C 158 425 156 435 150 439 L 142 439 C 138 435 140 423 142 417 Z" fill="#52525b" />
            </svg>
          ) : (
            /* --- Masculino: Vista Posterior (Dorso) --- */
            <svg
              viewBox="0 0 240 460"
              className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)] select-none"
            >
              {/* Cabeza Masculina Posterior */}
              <path
                d="M 120 18 C 110 18 102 26 102 38 C 102 48 108 58 116 62 L 115 76 C 117 77 123 77 125 76 L 124 62 C 132 58 138 48 138 38 C 138 26 130 18 120 18 Z"
                fill="#52525b"
                stroke="#27272a"
                strokeWidth="1"
              />

              {/* Trapecio Completo en Diamante */}
              <path
                d="M 112 67 C 104 73 92 77 84 83 C 98 87 116 103 120 147 C 124 103 142 87 156 83 C 148 77 136 73 128 67 C 124 73 116 73 112 67 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />

              {/* Deltoides Posterior */}
              <path
                d="M 82 83 C 70 86 58 96 60 115 C 62 129 73 135 82 127 C 88 115 89 97 82 83 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />
              <path
                d="M 158 83 C 170 86 182 96 180 115 C 178 129 167 135 158 127 C 152 115 151 97 158 83 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />

              {/* Tríceps Braquial */}
              <path
                d="M 64 125 C 58 137 58 155 66 169 C 74 167 78 153 77 137 C 76 129 70 125 64 125 Z"
                fill={getMuscleColor('triceps')}
                {...getStrokeProps('triceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('triceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('triceps')}
              />
              <path
                d="M 176 125 C 182 137 182 155 174 169 C 166 167 162 153 163 137 C 164 129 170 125 176 125 Z"
                fill={getMuscleColor('triceps')}
                {...getStrokeProps('triceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('triceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('triceps')}
              />

              {/* Dorsales Anchos (Lats) & Espalda Media */}
              <path
                d="M 82 91 C 75 115 77 151 86 179 C 98 195 112 201 116 203 C 118 179 116 149 110 127 C 96 105 88 95 82 91 Z"
                fill={getMuscleColor('back')}
                {...getStrokeProps('back')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('back')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('back')}
              />
              <path
                d="M 158 91 C 165 115 163 151 154 179 C 142 195 128 201 124 203 C 122 179 124 149 130 127 C 144 105 152 95 158 91 Z"
                fill={getMuscleColor('back')}
                {...getStrokeProps('back')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('back')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('back')}
              />

              {/* Antebrazos Dorsales */}
              <path
                d="M 65 171 C 55 185 52 207 58 225 C 63 225 68 219 70 211 C 75 197 76 181 72 171 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />
              <path
                d="M 175 171 C 185 185 188 207 182 225 C 177 225 172 219 170 211 C 165 197 164 181 168 171 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />

              {/* Manos Base */}
              <path d="M 57 227 C 55 233 56 243 60 249 C 64 249 67 241 66 231 Z" fill="#52525b" />
              <path d="M 183 227 C 185 233 184 243 180 249 C 176 249 173 241 174 231 Z" fill="#52525b" />

              {/* Glúteos (Glúteo Mayor & Medio) */}
              <path
                d="M 88 201 C 78 213 76 237 86 257 C 96 261 110 257 116 243 C 118 225 118 207 116 201 C 106 199 96 199 88 201 Z"
                fill={getMuscleColor('glutes')}
                {...getStrokeProps('glutes')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('glutes')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('glutes')}
              />
              <path
                d="M 152 201 C 162 213 164 237 154 257 C 144 261 130 257 124 243 C 122 225 122 207 124 201 C 134 199 144 199 152 201 Z"
                fill={getMuscleColor('glutes')}
                {...getStrokeProps('glutes')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('glutes')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('glutes')}
              />

              {/* Isquiosurales (Bíceps Femoral / Semitendinoso) */}
              <path
                d="M 86 263 C 78 279 76 301 84 315 C 94 317 106 315 112 307 C 116 293 116 273 114 261 C 104 261 94 261 86 263 Z"
                fill={getMuscleColor('hamstrings')}
                {...getStrokeProps('hamstrings')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('hamstrings')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('hamstrings')}
              />
              <path
                d="M 154 263 C 162 279 164 301 156 315 C 146 317 134 315 128 307 C 124 293 124 273 126 261 C 136 261 146 261 154 263 Z"
                fill={getMuscleColor('hamstrings')}
                {...getStrokeProps('hamstrings')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('hamstrings')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('hamstrings')}
              />

              {/* Hueco Poplíteo */}
              <circle cx="95" cy="319" r="4" fill="#52525b" />
              <circle cx="145" cy="319" r="4" fill="#52525b" />

              {/* Gemelos Posteriores (Gastrocnemio y Sóleo) */}
              <path
                d="M 88 325 C 76 343 74 383 86 413 C 92 413 98 407 100 395 C 105 373 106 343 102 325 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />
              <path
                d="M 152 325 C 164 343 166 383 154 413 C 148 413 142 407 140 395 C 135 373 134 343 138 325 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />

              {/* Pies */}
              <path d="M 84 417 C 82 425 84 435 90 439 L 98 439 C 102 435 100 423 98 417 Z" fill="#52525b" />
              <path d="M 156 417 C 158 425 156 435 150 439 L 142 439 C 138 435 140 423 142 417 Z" fill="#52525b" />
            </svg>
          )
        ) : (
          /* ========================================================================= */
          /*                        MODELO FEMENINO (MUSCLEMAP)                        */
          /* ========================================================================= */
          side === 'front' ? (
            /* --- Femenino: Vista Frontal con Coleta y Proporciones Atléticas --- */
            <svg
              viewBox="0 0 240 460"
              className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)] select-none"
            >
              {/* Cabeza Femenina con silueta de Coleta (Ponytail) */}
              <path
                d="M 120 18 C 111 18 103 26 103 38 C 103 48 109 56 116 60 L 115 74 C 117 75 123 75 125 74 L 124 60 C 131 56 137 48 137 38 C 137 26 129 18 120 18 Z"
                fill="#52525b"
                stroke="#27272a"
                strokeWidth="1"
              />
              {/* Coleta lateral femenina */}
              <path d="M 103 30 C 92 34 88 48 91 60 C 94 54 98 44 104 42 Z" fill="#52525b" />

              {/* Trapecios Superiores Femeninos */}
              <path
                d="M 113 65 C 105 71 96 76 88 80 C 93 84 102 86 108 86 C 112 80 113 73 113 65 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />
              <path
                d="M 127 65 C 135 71 144 76 152 80 C 147 84 138 86 132 86 C 128 80 127 73 127 65 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />

              {/* Deltoides Hombros Femeninos */}
              <path
                d="M 84 81 C 74 85 64 94 66 110 C 68 122 76 128 83 123 C 87 112 88 96 84 81 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />
              <path
                d="M 156 81 C 166 85 176 94 174 110 C 172 122 164 128 157 123 C 153 112 152 96 156 81 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />

              {/* Pectorales Femeninos */}
              <path
                d="M 86 84 C 98 86 114 88 116 90 C 117 102 116 120 113 130 C 102 138 88 136 81 126 C 79 114 82 96 86 84 Z"
                fill={getMuscleColor('chest')}
                {...getStrokeProps('chest')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('chest')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('chest')}
              />
              <path
                d="M 154 84 C 142 86 126 88 124 90 C 123 102 124 120 127 130 C 138 138 152 136 159 126 C 161 114 158 96 154 84 Z"
                fill={getMuscleColor('chest')}
                {...getStrokeProps('chest')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('chest')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('chest')}
              />

              {/* Bíceps Femeninos */}
              <path
                d="M 66 123 C 60 133 60 149 67 163 C 73 161 76 151 75 135 C 74 127 70 123 66 123 Z"
                fill={getMuscleColor('biceps')}
                {...getStrokeProps('biceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('biceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('biceps')}
              />
              <path
                d="M 174 123 C 180 133 180 149 173 163 C 167 161 164 151 165 135 C 166 127 170 123 174 123 Z"
                fill={getMuscleColor('biceps')}
                {...getStrokeProps('biceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('biceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('biceps')}
              />

              {/* Antebrazos Femeninos */}
              <path
                d="M 66 167 C 58 181 55 201 60 219 C 64 219 68 213 70 205 C 74 193 75 177 71 167 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />
              <path
                d="M 174 167 C 182 181 185 201 180 219 C 176 219 172 213 170 205 C 166 193 165 177 169 167 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />

              {/* Manos */}
              <path d="M 59 221 C 57 227 58 237 62 243 C 66 243 68 235 67 225 Z" fill="#52525b" />
              <path d="M 181 221 C 183 227 182 237 178 243 C 174 243 172 235 173 225 Z" fill="#52525b" />

              {/* Abdomen Tónico & Oblicuos */}
              <path
                d="M 105 137 C 110 137 115 138 116 139 C 116 147 115 153 115 154 C 110 154 105 153 104 152 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 135 137 C 130 137 125 138 124 139 C 124 147 125 153 125 154 C 130 154 135 153 136 152 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 105 156 C 110 157 115 157 116 158 C 116 166 115 172 115 173 C 110 173 105 172 104 171 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 135 156 C 130 157 125 157 124 158 C 124 166 125 172 125 173 C 130 173 135 172 136 171 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 105 175 C 110 176 115 176 116 177 C 116 189 113 199 111 203 C 107 199 105 187 105 175 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 135 175 C 130 176 125 176 124 177 C 124 189 127 199 129 203 C 133 199 135 187 135 175 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 86 136 C 96 140 101 144 102 153 C 102 176 98 194 90 204 C 82 190 80 160 86 136 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />
              <path
                d="M 154 136 C 144 140 139 144 138 153 C 138 176 142 194 150 204 C 158 190 160 160 154 136 Z"
                fill={getMuscleColor('abs')}
                {...getStrokeProps('abs')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('abs')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('abs')}
              />

              {/* Cuádriceps Femeninos con Curva de Cadera */}
              <path
                d="M 92 208 C 78 226 74 266 82 300 C 92 304 102 302 108 296 C 114 274 116 240 112 212 C 104 210 98 208 92 208 Z"
                fill={getMuscleColor('quads')}
                {...getStrokeProps('quads')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('quads')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('quads')}
              />
              <path
                d="M 148 208 C 162 226 166 266 158 300 C 148 304 138 302 132 296 C 126 274 124 240 128 212 C 136 210 142 208 148 208 Z"
                fill={getMuscleColor('quads')}
                {...getStrokeProps('quads')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('quads')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('quads')}
              />

              {/* Rodillas */}
              <circle cx="95" cy="310" r="5" fill="#52525b" stroke="#27272a" strokeWidth="1" />
              <circle cx="145" cy="310" r="5" fill="#52525b" stroke="#27272a" strokeWidth="1" />

              {/* Gemelos Femeninos */}
              <path
                d="M 88 320 C 78 338 76 380 86 408 C 92 408 98 402 100 390 C 104 368 105 338 102 320 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />
              <path
                d="M 152 320 C 162 338 164 380 154 408 C 148 408 142 402 140 390 C 136 368 135 338 138 320 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />

              {/* Pies */}
              <path d="M 84 412 C 82 420 84 430 90 434 L 98 434 C 102 430 100 418 98 412 Z" fill="#52525b" />
              <path d="M 156 412 C 158 420 156 430 150 434 L 142 434 C 138 430 140 418 142 412 Z" fill="#52525b" />
            </svg>
          ) : (
            /* --- Femenino: Vista Posterior (Dorso) con Coleta y Silueta Femenina --- */
            <svg
              viewBox="0 0 240 460"
              className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)] select-none"
            >
              {/* Cabeza Femenina con Coleta Posterior */}
              <path
                d="M 120 18 C 111 18 103 26 103 38 C 103 48 109 56 116 60 L 115 74 C 117 75 123 75 125 74 L 124 60 C 131 56 137 48 137 38 C 137 26 129 18 120 18 Z"
                fill="#52525b"
                stroke="#27272a"
                strokeWidth="1"
              />
              <path d="M 120 32 C 114 44 110 60 114 74 C 122 74 126 58 126 42 Z" fill="#52525b" />

              {/* Trapecio Femenino */}
              <path
                d="M 112 66 C 104 72 94 76 86 82 C 98 86 116 102 120 144 C 124 102 142 86 154 82 C 146 76 136 72 128 66 Z"
                fill={getMuscleColor('traps')}
                {...getStrokeProps('traps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('traps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('traps')}
              />

              {/* Deltoides Posterior Femenino */}
              <path
                d="M 84 81 C 74 85 64 94 66 110 C 68 122 76 128 83 123 C 87 112 88 96 84 81 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />
              <path
                d="M 156 81 C 166 85 176 94 174 110 C 172 122 164 128 157 123 C 153 112 152 96 156 81 Z"
                fill={getMuscleColor('shoulders')}
                {...getStrokeProps('shoulders')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('shoulders')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('shoulders')}
              />

              {/* Tríceps Femeninos */}
              <path
                d="M 66 123 C 60 135 60 153 68 167 C 76 165 80 151 79 135 C 78 127 72 123 66 123 Z"
                fill={getMuscleColor('triceps')}
                {...getStrokeProps('triceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('triceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('triceps')}
              />
              <path
                d="M 174 123 C 180 135 180 153 172 167 C 164 165 160 151 161 135 C 162 127 168 123 174 123 Z"
                fill={getMuscleColor('triceps')}
                {...getStrokeProps('triceps')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('triceps')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('triceps')}
              />

              {/* Dorsales Femeninos */}
              <path
                d="M 84 92 C 78 114 80 146 88 172 C 98 186 112 194 116 196 C 117 176 116 148 112 128 C 98 106 90 96 84 92 Z"
                fill={getMuscleColor('back')}
                {...getStrokeProps('back')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('back')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('back')}
              />
              <path
                d="M 156 92 C 162 114 160 146 152 172 C 142 186 128 194 124 196 C 123 176 124 148 128 128 C 142 106 150 96 156 92 Z"
                fill={getMuscleColor('back')}
                {...getStrokeProps('back')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('back')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('back')}
              />

              {/* Antebrazos */}
              <path
                d="M 66 167 C 58 181 55 201 60 219 C 64 219 68 213 70 205 C 74 193 75 177 71 167 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />
              <path
                d="M 174 167 C 182 181 185 201 180 219 C 176 219 172 213 170 205 C 166 193 165 177 169 167 Z"
                fill={getMuscleColor('forearms')}
                {...getStrokeProps('forearms')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('forearms')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('forearms')}
              />

              {/* Glúteos Femeninos Destacados */}
              <path
                d="M 88 196 C 76 208 74 238 84 260 C 96 264 112 260 118 246 C 120 226 118 204 116 196 C 104 194 94 194 88 196 Z"
                fill={getMuscleColor('glutes')}
                {...getStrokeProps('glutes')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('glutes')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('glutes')}
              />
              <path
                d="M 152 196 C 164 208 166 238 156 260 C 144 264 128 260 122 246 C 120 226 122 204 124 196 C 136 194 146 194 152 196 Z"
                fill={getMuscleColor('glutes')}
                {...getStrokeProps('glutes')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('glutes')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('glutes')}
              />

              {/* Isquiosurales Femeninos */}
              <path
                d="M 86 262 C 78 278 76 300 84 314 C 94 316 106 314 112 306 C 116 292 116 272 114 260 Z"
                fill={getMuscleColor('hamstrings')}
                {...getStrokeProps('hamstrings')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('hamstrings')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('hamstrings')}
              />
              <path
                d="M 154 262 C 162 278 164 300 156 314 C 146 316 134 314 128 306 C 124 292 124 272 126 260 Z"
                fill={getMuscleColor('hamstrings')}
                {...getStrokeProps('hamstrings')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('hamstrings')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('hamstrings')}
              />

              {/* Gemelos Femeninos */}
              <path
                d="M 88 320 C 76 338 74 378 86 408 C 92 408 98 402 100 390 C 105 368 106 338 102 320 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />
              <path
                d="M 152 320 C 164 338 166 378 154 408 C 148 408 142 402 140 390 C 135 368 134 338 138 320 Z"
                fill={getMuscleColor('calves')}
                {...getStrokeProps('calves')}
                className="cursor-pointer transition-all duration-200 hover:brightness-125"
                onMouseEnter={() => handleMouseEnter('calves')}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick('calves')}
              />

              {/* Pies */}
              <path d="M 84 412 C 82 420 84 430 90 434 L 98 434 C 102 430 100 418 98 412 Z" fill="#52525b" />
              <path d="M 156 412 C 158 420 156 430 150 434 L 142 434 C 138 430 140 418 142 412 Z" fill="#52525b" />
            </svg>
          )
        )}
      </div>

      {/* Leyenda de Mapa de Calor / Intensidad */}
      {showLegend && (
        <div className="w-full mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between text-[11px] text-zinc-400 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
            <span>Motor Primario (&gt;80%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]"></span>
            <span>Sinergia Alta (60%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <span>Secundario (40%)</span>
          </div>
        </div>
      )}
    </div>
  );
};
