import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Clock, CheckCircle2, Trash2 } from 'lucide-react';
import { formatSecondsToTime } from '../../utils/calculations';

interface RecoveryModalProps {
  isOpen: boolean;
  elapsedSeconds: number;
  onSaveWithAdjustedDuration: (adjustedMinutes: number) => void;
  onContinueWorkout: () => void;
  onDiscardWorkout: () => void;
}

export const RecoveryModal: React.FC<RecoveryModalProps> = ({
  isOpen,
  elapsedSeconds,
  onSaveWithAdjustedDuration,
  onContinueWorkout,
  onDiscardWorkout
}) => {
  const [customMinutes, setCustomMinutes] = useState<number>(60);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4 touch-pan-y overscroll-contain">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/20 rounded-2xl border border-amber-500/40 text-amber-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-zinc-100">Duración Excesiva Detectada</h3>
            <p className="text-xs text-amber-300">
              Sesión activa por más de {formatSecondsToTime(elapsedSeconds)}
            </p>
          </div>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">
          Parece que olvidaste finalizar tu sesión anterior o el navegador se cerró durante tu entrenamiento. 
          Todas tus series registradas están a salvo en la memoria local.
        </p>

        {/* Selector de Ajuste de Duración Real */}
        <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2">
          <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-400" />
            Ajustar duración real de la sesión (minutos):
          </label>
          <div className="flex items-center gap-2">
            {[45, 60, 75, 90].map(mins => (
              <button
                key={mins}
                type="button"
                onClick={() => setCustomMinutes(mins)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border ${
                  customMinutes === mins
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="number"
              min="5"
              max="300"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(parseInt(e.target.value, 10) || 60)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-center text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
            <span className="text-xs text-zinc-500 font-mono">minutos</span>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => onSaveWithAdjustedDuration(customMinutes)}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            Guardar lo completado hasta ahora ({customMinutes} min)
          </button>

          <button
            type="button"
            onClick={onContinueWorkout}
            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs rounded-2xl transition-colors"
          >
            Continuar entrenando ahora mismo
          </button>

          <button
            type="button"
            onClick={onDiscardWorkout}
            className="w-full py-2 text-rose-400 hover:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Descartar sesión inconclusa
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
