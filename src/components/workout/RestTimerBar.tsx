import React from 'react';
import { Timer, X } from 'lucide-react';
import type { ActiveRestTimer } from '../../types';
import { formatSecondsToTime } from '../../utils/calculations';

interface RestTimerBarProps {
  restTimer: ActiveRestTimer | null;
  remainingSeconds: number;
  onAdjustTime: (seconds: number) => void;
  onCancelRest: () => void;
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  restTimer,
  remainingSeconds,
  onAdjustTime,
  onCancelRest
}) => {
  if (!restTimer || !restTimer.active || remainingSeconds <= 0) return null;

  const total = restTimer.targetSeconds || 1;
  const progressPercent = Math.min(100, Math.max(0, ((total - remainingSeconds) / total) * 100));

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-8 md:w-96 z-40 animate-slideUp">
      <div className="bg-zinc-900/95 border border-emerald-500/50 rounded-3xl p-3.5 shadow-2xl backdrop-blur-xl flex flex-col gap-2">
        {/* Barra de progreso de fondo */}
        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-500 h-full transition-all duration-500 ease-linear rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Timer className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-mono font-extrabold text-emerald-400 tracking-wider">
                  {formatSecondsToTime(remainingSeconds)}
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold">descanso</span>
              </div>
              {restTimer.exerciseName && (
                <p className="text-[11px] text-zinc-400 truncate max-w-[130px]">
                  Serie {restTimer.setNumber} • {restTimer.exerciseName}
                </p>
              )}
            </div>
          </div>

          {/* Presets Rápidos y Controles */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onAdjustTime(-15)}
              className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-300 hover:border-zinc-700 text-xs font-mono font-bold transition-all"
              title="-15 segundos"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => onAdjustTime(30)}
              className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded-xl text-emerald-400 hover:border-emerald-500/50 text-xs font-mono font-bold transition-all"
              title="+30 segundos"
            >
              +30s
            </button>
            <button
              type="button"
              onClick={onCancelRest}
              className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-xl transition-colors ml-1"
              title="Saltar descanso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fila de Presets Rápidos Directos */}
        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-zinc-800/60 text-[10px] font-mono">
          <span className="text-zinc-500 text-[9px] font-sans font-bold">Fijar:</span>
          {[45, 60, 90, 120, 180].map(sec => (
            <button
              key={sec}
              type="button"
              onClick={() => onAdjustTime(sec - remainingSeconds)}
              className={`px-2 py-0.5 rounded-lg border transition-all ${
                Math.abs(remainingSeconds - sec) < 5
                  ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/50 font-bold'
                  : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
