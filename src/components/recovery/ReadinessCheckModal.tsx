import React, { useState } from 'react';
import { X, Moon, Flame, Zap, Brain, Sparkles, Check } from 'lucide-react';
import { db } from '../../db';
import type { ReadinessRecord } from '../../types';
import { calculateReadinessScore } from '../../utils/calculations';

interface ReadinessCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (record: ReadinessRecord) => void;
}

export const ReadinessCheckModal: React.FC<ReadinessCheckModalProps> = ({
  isOpen,
  onClose,
  onSaved
}) => {
  const [sleepScore, setSleepScore] = useState<number>(4);
  const [sleepHours, setSleepHours] = useState<number>(7.5);
  const [sorenessScore, setSorenessScore] = useState<number>(2); // 1 = sin dolor, 5 = mucho dolor
  const [energyScore, setEnergyScore] = useState<number>(4);
  const [stressScore, setStressScore] = useState<number>(2);
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const currentScore = calculateReadinessScore(sleepScore, sleepHours, sorenessScore, stressScore, energyScore);

  const handleSave = async () => {
    const record: ReadinessRecord = {
      id: `readiness-${Date.now()}`,
      date: Date.now(),
      sleepScore,
      sleepHours,
      sorenessScore,
      stressScore,
      energyScore,
      readinessPercentage: currentScore.percentage,
      recommendation: currentScore.recommendation,
      notes: notes.trim() || undefined
    };

    try {
      await db.readiness.put(record);
      onSaved(record);
      onClose();
    } catch (err) {
      console.error('Error al guardar registro de preparación:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 my-8">
        
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-400">
              Ciencias del Deporte & Autorregulación
            </span>
            <h2 className="text-lg font-extrabold text-zinc-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Check-in de Preparación & Fatiga (Readiness)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Puntuación en Tiempo Real */}
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-300">Nivel de Preparación Óptima (Readiness):</span>
            <span className={`text-xl font-mono font-black ${currentScore.color}`}>
              {currentScore.percentage}%
            </span>
          </div>
          <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                currentScore.percentage >= 80 ? 'bg-emerald-500' : currentScore.percentage >= 60 ? 'bg-amber-400' : 'bg-rose-500'
              }`}
              style={{ width: `${currentScore.percentage}%` }}
            />
          </div>
          <p className="text-xs text-zinc-300 leading-snug">
            {currentScore.recommendation}
          </p>
        </div>

        {/* Cuestionario de Variables */}
        <div className="space-y-4 text-xs">
          
          {/* 1. Calidad del Sueño */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Moon className="w-4 h-4 text-blue-400" />
                Calidad del Sueño
              </span>
              <span className="font-mono text-zinc-400 font-bold">{sleepHours}h ({sleepScore}/5)</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { val: 1, label: 'Pésimo' },
                { val: 2, label: 'Malo' },
                { val: 3, label: 'Regular' },
                { val: 4, label: 'Bueno' },
                { val: 5, label: 'Excelente' }
              ].map(s => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setSleepScore(s.val)}
                  className={`py-2 rounded-xl border text-[11px] font-bold transition-all ${
                    sleepScore === s.val
                      ? 'bg-blue-500/30 border-blue-400 text-blue-300 shadow-sm'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Horas de Sueño */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-zinc-400 text-[11px]">
              <span>Horas dormidas:</span>
              <span className="font-mono font-bold text-zinc-200">{sleepHours} horas</span>
            </div>
            <input
              type="range"
              min="4"
              max="11"
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* 3. Dolor Muscular / Agujetas (DOMS) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-rose-400" />
                Dolor Muscular / Agujetas (DOMS)
              </span>
              <span className="font-mono text-zinc-400 font-bold">{sorenessScore}/5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { val: 1, label: 'Ninguno' },
                { val: 2, label: 'Leve' },
                { val: 3, label: 'Moderado' },
                { val: 4, label: 'Fuerte' },
                { val: 5, label: 'Extremo' }
              ].map(s => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setSorenessScore(s.val)}
                  className={`py-2 rounded-xl border text-[11px] font-bold transition-all ${
                    sorenessScore === s.val
                      ? 'bg-rose-500/30 border-rose-400 text-rose-300 shadow-sm'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Nivel de Energía */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400" />
                Nivel de Energía / Motivación
              </span>
              <span className="font-mono text-zinc-400 font-bold">{energyScore}/5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { val: 1, label: 'Agotado' },
                { val: 2, label: 'Bajo' },
                { val: 3, label: 'Normal' },
                { val: 4, label: 'Alto' },
                { val: 5, label: 'Al Máximo' }
              ].map(s => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setEnergyScore(s.val)}
                  className={`py-2 rounded-xl border text-[11px] font-bold transition-all ${
                    energyScore === s.val
                      ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300 shadow-sm'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Nivel de Estrés */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-purple-400" />
                Nivel de Estrés Mental / Laboral
              </span>
              <span className="font-mono text-zinc-400 font-bold">{stressScore}/5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { val: 1, label: 'Bajo' },
                { val: 2, label: 'Normal' },
                { val: 3, label: 'Medio' },
                { val: 4, label: 'Alto' },
                { val: 5, label: 'Extremo' }
              ].map(s => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setStressScore(s.val)}
                  className={`py-2 rounded-xl border text-[11px] font-bold transition-all ${
                    stressScore === s.val
                      ? 'bg-purple-500/30 border-purple-400 text-purple-300 shadow-sm'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-400 mb-1">Notas adicionales (opcional):</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ej: Dormí poco por viaje, molestia leve en hombro izquierdo..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

        </div>

        {/* Botón de Guardar */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            Guardar Check-in de Hoy
          </button>
        </div>

      </div>
    </div>
  );
};
