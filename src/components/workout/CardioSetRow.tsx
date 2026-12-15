import React, { useState, useEffect, useRef } from 'react';
import { Check, Trash2, Play, Pause, RotateCcw, Heart, Flame } from 'lucide-react';
import type { WorkoutSet } from '../../types';
import { soundFx } from '../../utils/audio';
import { formatSecondsToTime } from '../../utils/calculations';

interface CardioSetRowProps {
  set: WorkoutSet;
  index: number;
  onUpdateSet: (updated: WorkoutSet) => void;
  onDeleteSet: () => void;
  onCompleteSet: (set: WorkoutSet) => void;
}

/**
 * Fila de Registro Especializada para Cardio Aeróbico (LISS / HIIT / Zona 2)
 * Incluye temporizador de cuenta regresiva integrado con sonido de campana y vibración
 */
export const CardioSetRow: React.FC<CardioSetRowProps> = ({
  set,
  index,
  onUpdateSet,
  onDeleteSet,
  onCompleteSet
}) => {
  const initialDuration = set.durationMinutes && set.durationMinutes > 0 ? set.durationMinutes : 15;
  const [duration, setDuration] = useState<number>(initialDuration);
  const [distance, setDistance] = useState<number>(set.distanceKm || 0);
  const [incline, setIncline] = useState<number>(set.inclineOrLevel || 10);
  const [heartRate, setHeartRate] = useState<number>(set.heartRateBpm || 128);

  // Estados del temporizador de cardio en vivo
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(initialDuration * 60);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sincronizar duración inicial cuando cambie externamente
  useEffect(() => {
    if (set.durationMinutes && set.durationMinutes !== duration) {
      setDuration(set.durationMinutes);
      if (!isTimerRunning) {
        setSecondsRemaining(set.durationMinutes * 60);
      }
    }
  }, [set.durationMinutes]);

  // Manejador del temporizador
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current as NodeJS.Timeout);
            setIsTimerRunning(false);
            soundFx.playSuccessFanfare();
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              try { navigator.vibrate([200, 100, 200, 100, 300]); } catch {}
            }
            // Marcar serie de cardio como completada automáticamente al sonar la campana
            const completedCardio: WorkoutSet = {
              ...set,
              durationMinutes: duration,
              distanceKm: distance,
              inclineOrLevel: incline,
              heartRateBpm: heartRate,
              completed: true
            };
            onUpdateSet(completedCardio);
            onCompleteSet(completedCardio);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning, duration, distance, incline, heartRate]);

  // Modificación manual de duración
  const handleDurationChange = (newMinutes: number) => {
    const valid = Math.max(1, newMinutes);
    setDuration(valid);
    if (!isTimerRunning) {
      setSecondsRemaining(valid * 60);
    }
    onUpdateSet({
      ...set,
      durationMinutes: valid,
      distanceKm: distance,
      inclineOrLevel: incline,
      heartRateBpm: heartRate
    });
  };

  const handleDistanceChange = (newDist: number) => {
    const valid = Math.max(0, newDist);
    setDistance(valid);
    onUpdateSet({
      ...set,
      durationMinutes: duration,
      distanceKm: valid,
      inclineOrLevel: incline,
      heartRateBpm: heartRate
    });
  };

  const handleInclineChange = (newIncline: number) => {
    const valid = Math.max(0, newIncline);
    setIncline(valid);
    onUpdateSet({
      ...set,
      durationMinutes: duration,
      distanceKm: distance,
      inclineOrLevel: valid,
      heartRateBpm: heartRate
    });
  };

  const handleHeartRateChange = (newBpm: number) => {
    const valid = Math.max(0, newBpm);
    setHeartRate(valid);
    onUpdateSet({
      ...set,
      durationMinutes: duration,
      distanceKm: distance,
      inclineOrLevel: incline,
      heartRateBpm: valid
    });
  };

  const handleToggleComplete = () => {
    const newCompleted = !set.completed;
    const updated: WorkoutSet = {
      ...set,
      durationMinutes: duration,
      distanceKm: distance,
      inclineOrLevel: incline,
      heartRateBpm: heartRate,
      completed: newCompleted
    };
    onUpdateSet(updated);
    if (newCompleted) {
      soundFx.playSuccessFanfare();
      onCompleteSet(updated);
    }
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setSecondsRemaining(duration * 60);
  };

  return (
    <div
      className={`transition-all rounded-2xl p-2.5 sm:p-3 mb-2.5 border ${
        set.completed
          ? 'bg-emerald-950/20 border-emerald-500/40'
          : isTimerRunning
          ? 'bg-zinc-900 border-emerald-500/50 ring-1 ring-emerald-500/30'
          : 'bg-zinc-900/90 border-zinc-800/80 hover:border-zinc-700'
      }`}
    >
      {/* Fila Principal de Entradas Fisiológicas */}
      <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-center">
        {/* Identificador de Bloque */}
        <div className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold text-zinc-500">Bloque</span>
          <span className="w-8 h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center bg-zinc-800 text-emerald-400 border border-zinc-700/80">
            {index + 1}
          </span>
        </div>

        {/* Minutos (Duración) */}
        <div className="col-span-3 sm:col-span-3 flex flex-col">
          <label className="text-[9px] uppercase font-bold text-zinc-400 text-center flex items-center justify-center gap-0.5">
            ⏱ Minutos
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              max="180"
              step="1"
              value={duration || ''}
              onChange={(e) => handleDurationChange(parseFloat(e.target.value) || 0)}
              className="w-full h-9 bg-zinc-950 border border-zinc-800 rounded-xl text-center text-xs sm:text-sm font-mono font-bold text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
              placeholder="15"
            />
            <span className="absolute right-1.5 top-2.5 text-[9px] text-zinc-500 font-mono pointer-events-none hidden sm:inline">
              min
            </span>
          </div>
        </div>

        {/* Distancia (Km) o Inclinación (%) */}
        <div className="col-span-3 sm:col-span-3 flex flex-col">
          <label className="text-[9px] uppercase font-bold text-zinc-400 text-center flex items-center justify-center gap-0.5 truncate">
            <Flame className="w-2.5 h-2.5 text-amber-400" />
            <span>Km / Inc %</span>
          </label>
          <div className="flex gap-1">
            <input
              type="number"
              min="0"
              step="0.1"
              value={distance || ''}
              onChange={(e) => handleDistanceChange(parseFloat(e.target.value) || 0)}
              className="w-1/2 h-9 bg-zinc-950 border border-zinc-800 rounded-xl text-center text-xs font-mono font-bold text-zinc-200 focus:border-emerald-500 focus:outline-none"
              placeholder="Km"
              title="Distancia en kilómetros"
            />
            <input
              type="number"
              min="0"
              max="30"
              step="0.5"
              value={incline || ''}
              onChange={(e) => handleInclineChange(parseFloat(e.target.value) || 0)}
              className="w-1/2 h-9 bg-zinc-950 border border-zinc-800 rounded-xl text-center text-xs font-mono font-bold text-amber-300 focus:border-emerald-500 focus:outline-none"
              placeholder="Inc %"
              title="Inclinación en % o Nivel"
            />
          </div>
        </div>

        {/* Pulsaciones / Zona 2 (Lpm) */}
        <div className="col-span-2 sm:col-span-3 flex flex-col">
          <label className="text-[9px] uppercase font-bold text-zinc-400 text-center flex items-center justify-center gap-0.5 truncate">
            <Heart className="w-2.5 h-2.5 text-rose-400" />
            <span className="hidden sm:inline">Zona 2 (Lpm)</span>
            <span className="sm:hidden">Lpm</span>
          </label>
          <input
            type="number"
            min="60"
            max="220"
            step="1"
            value={heartRate || ''}
            onChange={(e) => handleHeartRateChange(parseInt(e.target.value, 10) || 0)}
            className="w-full h-9 bg-zinc-950 border border-zinc-800 rounded-xl text-center text-xs sm:text-sm font-mono font-bold text-rose-300 focus:border-emerald-500 focus:outline-none"
            placeholder="125"
            title="Pulsaciones en Zona 2 (120-135 lpm)"
          />
        </div>

        {/* Botón Check y Eliminar */}
        <div className="col-span-2 flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={handleToggleComplete}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-md ${
              set.completed
                ? 'bg-emerald-500 text-zinc-950 scale-105'
                : 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50'
            }`}
            title={set.completed ? 'Desmarcar bloque' : 'Completar bloque de cardio'}
          >
            <Check className="w-5 h-5 stroke-[3]" />
          </button>

          {index > 0 && (
            <button
              type="button"
              onClick={onDeleteSet}
              className="p-1.5 text-zinc-600 hover:text-rose-400 transition-colors"
              title="Eliminar bloque de cardio"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Barra de Cronómetro / Cuenta Regresiva de Cardio Integrado */}
      <div className="mt-2 pt-2 border-t border-zinc-800/60 flex items-center justify-between gap-2 bg-zinc-950/60 p-2 rounded-xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all ${
              isTimerRunning
                ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400 animate-pulse'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isTimerRunning ? 'Pausar Cardio' : `Iniciar ${duration} min`}</span>
          </button>

          {(isTimerRunning || secondsRemaining !== duration * 60) && (
            <button
              type="button"
              onClick={handleResetTimer}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              title="Reiniciar cronómetro"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500 uppercase font-bold hidden sm:inline">Restante:</span>
          <span
            className={`text-sm sm:text-base font-mono font-extrabold ${
              isTimerRunning ? 'text-emerald-400' : 'text-zinc-300'
            }`}
          >
            ⏱ {formatSecondsToTime(secondsRemaining)}
          </span>
        </div>
      </div>
    </div>
  );
};
