import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Activity } from 'lucide-react';
import type { Exercise } from '../../types';
import { ExerciseTechniqueMedia } from './ExerciseTechniqueMedia';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  isOpen,
  onClose
}) => {
  // Cerrar con la tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !exercise) return null;

  const activations = exercise.activations && exercise.activations.length > 0
    ? exercise.activations
    : [
        { muscle: exercise.primaryMuscle, percentage: 85, isPrimary: true },
        ...(exercise.secondaryMuscles || []).map(m => ({ muscle: m, percentage: 40, isPrimary: false }))
      ];

  const instructions = exercise.instructions || [];

  return createPortal(
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[125] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        
        {/* Cabecera del Modal */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/90">
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase inline-block">
              {exercise.primaryMuscle} • {exercise.equipment || exercise.category}
            </span>
            <h2 className="text-base sm:text-xl font-extrabold text-zinc-100 mt-1 truncate">
              {exercise.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo con Animación GIF e Instrucciones */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 touch-pan-y overscroll-contain">
          
          {/* Animación GIF / Demostración Técnica */}
          <ExerciseTechniqueMedia key={exercise.id} exercise={exercise} />

          {/* Activación Muscular & Cabezas */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              Activación Biomecánica & Cabezas Musculares
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activations.map((act, idx) => (
                <div key={idx} className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-zinc-200 capitalize">{act.muscle}</span>
                    {act.head && (
                      <span className="text-[10px] text-zinc-400 block font-mono">
                        {act.head.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <span className={`font-mono font-extrabold px-2 py-0.5 rounded-md text-[11px] ${
                    act.isPrimary
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {act.percentage}% {act.isPrimary ? 'Motor' : 'Sinergia'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Instrucciones Técnicas Paso a Paso */}
          {instructions.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Instrucciones de Ejecución
              </h3>
              <div className="space-y-2">
                {instructions.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 bg-zinc-950 rounded-xl border border-zinc-800/80 text-xs text-zinc-300 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Claves y Consejos de Hipertrofia */}
          {exercise.tips && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-200 leading-relaxed">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-300">Consejo / Pista Técnica: </span>
                {exercise.tips}
              </div>
            </div>
          )}

        </div>

        {/* Pie del Modal */}
        <div className="shrink-0 p-4 border-t border-zinc-800 bg-zinc-950/90 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-xl transition-all"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
