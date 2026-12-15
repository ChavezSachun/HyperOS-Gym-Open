import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Dumbbell, Flame, Scale } from 'lucide-react';
import type { UnitSystem } from '../../types';

interface PlateCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetWeightKg: number;
  exerciseName?: string;
  unit?: UnitSystem;
}

export const PlateCalculatorModal: React.FC<PlateCalculatorModalProps> = ({
  isOpen,
  onClose,
  targetWeightKg,
  exerciseName = 'Ejercicio con Barra',
  unit = 'kg'
}) => {
  const [weight, setWeight] = useState<number>(targetWeightKg || 60);
  const [barWeight, setBarWeight] = useState<number>(20); // 20kg barra olímpica estándar
  const [activeTab, setActiveTab] = useState<'plates' | 'warmup'>('plates');

  // Actualizar cuando cambie el target
  React.useEffect(() => {
    if (targetWeightKg > 0) {
      setWeight(targetWeightKg);
    }
  }, [targetWeightKg]);

  // Cálculo de Discos por Lado
  const plateCalculation = useMemo(() => {
    const remainingWeight = Math.max(0, weight - barWeight);
    const weightPerSide = remainingWeight / 2;

    const availablePlates = [
      { weight: 25, color: 'bg-red-500 text-white border-red-400', label: '25' },
      { weight: 20, color: 'bg-blue-600 text-white border-blue-400', label: '20' },
      { weight: 15, color: 'bg-amber-400 text-zinc-950 border-amber-300', label: '15' },
      { weight: 10, color: 'bg-emerald-500 text-zinc-950 border-emerald-400', label: '10' },
      { weight: 5, color: 'bg-zinc-100 text-zinc-950 border-zinc-300', label: '5' },
      { weight: 2.5, color: 'bg-zinc-800 text-zinc-200 border-zinc-600', label: '2.5' },
      { weight: 1.25, color: 'bg-zinc-600 text-zinc-100 border-zinc-500', label: '1.25' }
    ];

    let currentPerSide = weightPerSide;
    const platesUsed: { weight: number; count: number; color: string; label: string }[] = [];

    for (const plate of availablePlates) {
      const count = Math.floor(currentPerSide / plate.weight);
      if (count > 0) {
        platesUsed.push({
          weight: plate.weight,
          count,
          color: plate.color,
          label: plate.label
        });
        currentPerSide = parseFloat((currentPerSide - count * plate.weight).toFixed(2));
      }
    }

    const loadedPerSide = platesUsed.reduce((acc, p) => acc + p.weight * p.count, 0);
    const totalLoaded = barWeight + loadedPerSide * 2;
    const remainder = parseFloat((weight - totalLoaded).toFixed(2));

    return {
      weightPerSide,
      platesUsed,
      totalLoaded,
      remainder
    };
  }, [weight, barWeight]);

  // Rampas de Calentamiento / Series de Aproximación
  const warmupSets = useMemo(() => {
    const target = weight;
    return [
      {
        step: 1,
        percentage: 0,
        weight: barWeight,
        reps: 10,
        restSec: 60,
        purpose: 'Entrada en calor & lubricación articular (Solo barra)'
      },
      {
        step: 2,
        percentage: 50,
        weight: Math.round((target * 0.5) / 2.5) * 2.5,
        reps: 5,
        restSec: 60,
        purpose: 'Activación del patrón motor y reclutamiento'
      },
      {
        step: 3,
        percentage: 70,
        weight: Math.round((target * 0.7) / 2.5) * 2.5,
        reps: 3,
        restSec: 90,
        purpose: 'Potenciación post-activación (PAP)'
      },
      {
        step: 4,
        percentage: 85,
        weight: Math.round((target * 0.85) / 2.5) * 2.5,
        reps: 1,
        restSec: 120,
        purpose: 'Calibración neural de la carga de trabajo'
      },
      {
        step: 5,
        percentage: 100,
        weight: target,
        reps: 'Objetivo',
        restSec: 150,
        isTarget: true,
        purpose: 'Series efectivas de hipertrofia y fuerza'
      }
    ];
  }, [weight, barWeight]);

  if (!isOpen) return null;

  return createPortal(
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        
        {/* Cabecera del Modal */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/90">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-zinc-100 truncate">Calculadora de Discos & Calentamiento</h2>
              <p className="text-xs text-zinc-400 truncate">{exerciseName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pestañas: Carga de Discos vs Series de Calentamiento */}
        <div className="shrink-0 flex items-center gap-2 p-3 bg-zinc-950 border-b border-zinc-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('plates')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'plates'
                ? 'bg-emerald-500 text-zinc-950 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Carga de Discos ({weight} {unit})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('warmup')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'warmup'
                ? 'bg-emerald-500 text-zinc-950 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Rampa de Calentamiento</span>
          </button>
        </div>

        {/* Controles de Peso */}
        <div className="shrink-0 p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Peso Total Objetivo
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="2.5"
                min="20"
                max="500"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 20)}
                className="w-28 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-lg font-bold font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
              <span className="font-mono text-sm text-zinc-400">{unit}</span>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Barra
            </span>
            <select
              value={barWeight}
              onChange={(e) => setBarWeight(parseFloat(e.target.value))}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="20">Olímpica (20 kg)</option>
              <option value="15">Olímpica Mujer (15 kg)</option>
              <option value="10">Barra Z / Corta (10 kg)</option>
              <option value="0">Máquina Multipower (0 kg)</option>
            </select>
          </div>
        </div>

        {/* Cuerpo del Modal */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 touch-pan-y overscroll-contain">
          
          {/* VISTA 1: CARGA VISUAL DE DISCOS */}
          {activeTab === 'plates' && (
            <div className="space-y-4">
              
              {/* Representación Gráfica de la Barra */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden">
                <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-4">
                  Cargar <span className="font-bold text-emerald-400">{plateCalculation.weightPerSide} {unit}</span> por cada lado
                </div>

                {/* Barra Visual */}
                <div className="flex items-center w-full max-w-md justify-center">
                  {/* Manga Izquierda con Discos */}
                  <div className="flex items-center gap-1 justify-end flex-1">
                    {plateCalculation.platesUsed.slice().reverse().map((p, idx) => (
                      Array.from({ length: p.count }).map((_, cIdx) => (
                        <div
                          key={`left-${idx}-${cIdx}`}
                          className={`w-3.5 sm:w-4 rounded-md border text-[9px] font-extrabold flex items-center justify-center shadow-md ${p.color}`}
                          style={{ height: `${Math.min(76, Math.max(38, p.weight * 2.8))}px` }}
                          title={`Disco de ${p.weight} ${unit}`}
                        >
                          <span className="-rotate-90 text-[8px]">{p.label}</span>
                        </div>
                      ))
                    ))}
                  </div>

                  {/* Centro de la Barra (Agarre) */}
                  <div className="w-20 sm:w-28 h-3 bg-zinc-600 rounded-sm border-y border-zinc-500 relative flex items-center justify-center">
                    <span className="text-[8px] font-mono text-zinc-300 font-bold bg-zinc-900/80 px-1 rounded">
                      {barWeight}kg
                    </span>
                  </div>

                  {/* Manga Derecha con Discos */}
                  <div className="flex items-center gap-1 justify-start flex-1">
                    {plateCalculation.platesUsed.map((p, idx) => (
                      Array.from({ length: p.count }).map((_, cIdx) => (
                        <div
                          key={`right-${idx}-${cIdx}`}
                          className={`w-3.5 sm:w-4 rounded-md border text-[9px] font-extrabold flex items-center justify-center shadow-md ${p.color}`}
                          style={{ height: `${Math.min(76, Math.max(38, p.weight * 2.8))}px` }}
                          title={`Disco de ${p.weight} ${unit}`}
                        >
                          <span className="-rotate-90 text-[8px]">{p.label}</span>
                        </div>
                      ))
                    ))}
                  </div>
                </div>

                {plateCalculation.remainder > 0 && (
                  <p className="text-[10px] text-amber-400 mt-4 font-mono">
                    ⚠️ Resto de {plateCalculation.remainder} {unit} no divisible exactamente con los discos estándar.
                  </p>
                )}
              </div>

              {/* Lista Detallada de Discos Requeridos */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Discos a Colocar en CADA Extremo
                </h4>

                {plateCalculation.platesUsed.length === 0 ? (
                  <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 text-center text-xs text-zinc-400">
                    Solo la barra sin discos adicionales ({barWeight} {unit}).
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {plateCalculation.platesUsed.map((p, idx) => (
                      <div 
                        key={idx}
                        className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-6 rounded border flex items-center justify-center text-[8px] font-bold ${p.color}`}>
                            {p.label}
                          </div>
                          <div>
                            <span className="font-bold text-zinc-200">{p.weight} {unit}</span>
                            <span className="text-[10px] text-zinc-500 block">Disco</span>
                          </div>
                        </div>

                        <span className="font-mono font-extrabold px-2.5 py-1 bg-zinc-900 border border-zinc-700 rounded-xl text-emerald-400">
                          {p.count}x lado
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* VISTA 2: RAMPA DE CALENTAMIENTO Y APROXIMACIÓN */}
          {activeTab === 'warmup' && (
            <div className="space-y-3">
              <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-2xl text-xs text-amber-200 flex items-start gap-2">
                <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">Protocolo Científico de Aproximación: </span>
                  Calienta los tendones y prepara el sistema nervioso central sin generar fatiga por lactato antes de las series pesadas.
                </div>
              </div>

              <div className="space-y-2">
                {warmupSets.map((s, idx) => (
                  <div 
                    key={idx}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                      s.isTarget
                        ? 'bg-emerald-950/30 border-emerald-500/60 ring-1 ring-emerald-500/30'
                        : 'bg-zinc-950 border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                        s.isTarget ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {s.step}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-zinc-100 font-mono">
                            {s.weight} {unit}
                          </span>
                          <span className="text-xs text-zinc-400">
                            × {s.reps} reps
                          </span>
                          {s.percentage > 0 && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                              {s.percentage}%
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {s.purpose}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-lg">
                      Descanso: {s.restSec}s
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Pie del Modal */}
        <div className="shrink-0 p-4 border-t border-zinc-800 bg-zinc-950/90 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
