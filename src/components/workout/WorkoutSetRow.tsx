import React, { useState } from 'react';
import { Check, Trash2, Plus, Layers } from 'lucide-react';
import type { WorkoutSet, SetType, DropSubSet, ComplexityMode, LoadUnit } from '../../types';
import { convertWeight } from '../../utils/calculations';

export interface HistoricalSetReference {
  weight: number;
  reps: number;
  unit?: LoadUnit;
}

interface WorkoutSetRowProps {
  set: WorkoutSet;
  index: number;
  unit: 'kg' | 'lbs' | 'plates';
  reference?: HistoricalSetReference;
  complexityMode?: ComplexityMode;
  onUpdateSet: (updated: WorkoutSet) => void;
  onDeleteSet: () => void;
  onCompleteSet: (set: WorkoutSet) => void;
}

export const WorkoutSetRow: React.FC<WorkoutSetRowProps> = ({
  set,
  index,
  unit,
  reference,
  complexityMode = 'normal',
  onUpdateSet,
  onDeleteSet,
  onCompleteSet
}) => {
  const [showRpeSelector, setShowRpeSelector] = useState(false);

  // Colores y etiquetas por tipo de serie
  const setTypeConfig: Record<SetType, { label: string; badge: string; color: string; bg: string }> = {
    normal: { label: `${index + 1}`, badge: 'N', color: 'text-zinc-300', bg: 'bg-zinc-800' },
    warmup: { label: 'W', badge: 'W', color: 'text-amber-400', bg: 'bg-amber-500/20 border-amber-500/40' },
    failure: { label: 'F', badge: 'F', color: 'text-rose-400', bg: 'bg-rose-500/20 border-rose-500/40' },
    drop_set: { label: 'D', badge: 'D', color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-500/40' },
    rest_pause: { label: 'RP', badge: 'RP', color: 'text-cyan-400', bg: 'bg-cyan-500/20 border-cyan-500/40' },
    myo_rep: { label: 'M', badge: 'M', color: 'text-emerald-400', bg: 'bg-emerald-500/20 border-emerald-500/40' }
  };

  const currentConfig = setTypeConfig[set.type] || setTypeConfig.normal;
  let referenceWeight = reference?.weight;
  let referenceUnit = reference?.unit;
  if (reference && reference.unit && reference.unit !== 'plates' && unit !== 'plates') {
    referenceWeight = convertWeight(reference.weight, reference.unit, unit);
    referenceUnit = unit;
  }
  const unitLabel = referenceUnit === 'plates' ? 'placas' : referenceUnit === 'lbs' ? 'lb' : referenceUnit;
  const isWeightRecord = referenceUnit === 'kg' || referenceUnit === 'lbs';

  const handleTypeChange = (newType: SetType) => {
    const updated: WorkoutSet = {
      ...set,
      type: newType,
      // Si cambia a Drop Set y no tiene subseries, inicializamos 1 subserie
      subSets: newType === 'drop_set' && (!set.subSets || set.subSets.length === 0)
        ? [{ id: `sub-${Date.now()}`, weightKg: Math.max(0, set.weightKg * 0.75), reps: set.reps, completed: false }]
        : set.subSets
    };
    onUpdateSet(updated);
  };

  const handleAddDropSubSet = () => {
    const currentSubs = set.subSets || [];
    const lastWeight = currentSubs.length > 0 ? currentSubs[currentSubs.length - 1].weightKg : set.weightKg;
    const newSub: DropSubSet = {
      id: `sub-${Date.now()}`,
      weightKg: Math.max(0, Math.round(lastWeight * 0.75 * 2) / 2),
      reps: set.reps || 8,
      completed: false
    };
    onUpdateSet({
      ...set,
      subSets: [...currentSubs, newSub]
    });
  };

  const handleUpdateDropSubSet = (subId: string, updates: Partial<DropSubSet>) => {
    const updatedSubs = (set.subSets || []).map(s => s.id === subId ? { ...s, ...updates } : s);
    onUpdateSet({
      ...set,
      subSets: updatedSubs
    });
  };

  const handleDeleteDropSubSet = (subId: string) => {
    onUpdateSet({
      ...set,
      subSets: (set.subSets || []).filter(s => s.id !== subId)
    });
  };

  return (
    <div className={`transition-all rounded-2xl p-2 sm:p-2.5 mb-2 border ${
      set.completed 
        ? 'bg-emerald-950/20 border-emerald-500/30' 
        : 'bg-zinc-900/90 border-zinc-800/80 hover:border-zinc-700'
    }`}>
      <div className="flex items-start gap-1 sm:gap-2 min-w-0">
        {/* Selector de Tipo de Serie (Etiqueta visual corta sin texto cortado + select nativo superpuesto) */}
        {complexityMode === 'easy' ? (
          <div className="w-8 h-9 sm:w-9 sm:h-9 shrink-0 rounded-xl font-mono text-xs font-bold flex items-center justify-center text-center bg-zinc-800 text-zinc-300 border border-zinc-700">
            {index + 1}
          </div>
        ) : (
          <div className={`relative w-8 h-9 sm:w-9 sm:h-9 shrink-0 rounded-xl font-mono text-xs font-bold flex items-center justify-center border transition-all ${currentConfig.bg} ${currentConfig.color}`}>
            <span>{currentConfig.label}</span>
            <select
              aria-label="Tipo de serie"
              value={set.type}
              onChange={(e) => handleTypeChange(e.target.value as SetType)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              <option value="normal" className="bg-zinc-900 text-zinc-200">Normal (N)</option>
              <option value="warmup" className="bg-zinc-900 text-amber-400">Calentamiento (W)</option>
              <option value="failure" className="bg-zinc-900 text-rose-400">Al Fallo (F)</option>
              {complexityMode === 'advanced' && (
                <>
                  <option value="drop_set" className="bg-zinc-900 text-purple-400">Drop Set (D)</option>
                  <option value="rest_pause" className="bg-zinc-900 text-cyan-400">Rest-Pause (RP)</option>
                  <option value="myo_rep" className="bg-zinc-900 text-emerald-400">Myo-Reps (M)</option>
                </>
              )}
            </select>
            <span className="absolute -top-1 -right-1 text-[8px] px-1 rounded bg-zinc-950/90 border border-zinc-800 pointer-events-none font-bold leading-tight">
              {currentConfig.badge}
            </span>
          </div>
        )}

        {/* Input de Peso / Placas */}
        <div className="flex-1 min-w-0">
          <div className="relative">
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              aria-label="Carga de la serie"
              value={set.weightKg === 0 ? '' : set.weightKg}
              onChange={(e) => onUpdateSet({ ...set, weightKg: parseFloat(e.target.value) || 0, loadUnit: unit })}
              placeholder={unit === 'plates' ? '#' : '0'}
              className="block h-9 w-full min-w-0 bg-zinc-950 border border-zinc-800 rounded-xl pl-2 pr-6 sm:pl-2.5 sm:pr-7 text-left sm:text-center font-mono text-xs sm:text-sm font-bold text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <span className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-[9px] text-zinc-500 font-mono pointer-events-none uppercase">
              {unit === 'plates' ? 'plk' : unit}
            </span>
          </div>
          {reference && (
            <p className="mt-1 text-center text-[10px] leading-tight tabular-nums text-zinc-400">
              <span className="sr-only">{isWeightRecord ? 'Mejor carga registrada: ' : referenceUnit === 'plates' ? 'Placas de la última sesión: ' : 'Carga anterior: '}</span>
              {isWeightRecord && <span aria-hidden="true">↑ </span>}
              {referenceWeight?.toLocaleString('es', { maximumFractionDigits: 2, useGrouping: false })}
              {unit !== 'plates' && unitLabel && ` ${unitLabel}`}
              {!unitLabel && <span className="block" title="Unidad sin confirmar">Sin unidad</span>}
            </p>
          )}
        </div>

        <span className="flex h-9 w-2 shrink-0 items-center justify-center text-xs font-bold text-zinc-600">×</span>

        {/* Input de Repeticiones */}
        <div className="flex-1 min-w-0">
          <div className="relative">
            <input
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              aria-label="Repeticiones de la serie"
              value={set.reps === 0 ? '' : set.reps}
              onChange={(e) => onUpdateSet({ ...set, reps: parseInt(e.target.value, 10) || 0 })}
              placeholder="0"
              className="block h-9 w-full min-w-0 bg-zinc-950 border border-zinc-800 rounded-xl pl-2 pr-7 sm:pl-2.5 sm:pr-8 text-left sm:text-center font-mono text-xs sm:text-sm font-bold text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <span className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-[9px] sm:text-[10px] text-zinc-500 font-mono pointer-events-none">
              rep
            </span>
          </div>
          {reference && unit !== 'plates' && (
            <p className="mt-1 text-center text-[10px] leading-tight tabular-nums text-zinc-400">
              <span className="sr-only">Repeticiones de la serie de referencia: </span>
              {isWeightRecord && <span aria-hidden="true">↑ </span>}{reference.reps}
            </p>
          )}
        </div>

        {/* Selector de RPE / RIR (Oculto en modo Fácil) */}
        {complexityMode !== 'easy' && (
          <button
            type="button"
            onClick={() => setShowRpeSelector(!showRpeSelector)}
            className={`h-9 w-12 sm:w-[60px] shrink-0 px-1 rounded-xl text-[10px] sm:text-xs font-mono font-semibold border transition-all whitespace-nowrap text-center ${
              set.rir === 0
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 font-extrabold animate-pulse'
                : set.rir !== undefined && set.rir <= 2
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                : set.rpe || set.rir !== undefined
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
            }`}
            title="Ajustar RIR o RPE de esfuerzo percibido"
          >
            {set.rir === 0 ? 'RIR 0🔥' : set.rir !== undefined ? `RIR ${set.rir}` : set.rpe ? `@${set.rpe}` : 'RIR'}
          </button>
        )}

        {/* Check de Completado */}
        <button
          type="button"
          onClick={() => {
            const nextCompleted = !set.completed;
            const updated = { ...set, completed: nextCompleted };
            onUpdateSet(updated);
            if (nextCompleted) {
              onCompleteSet(updated);
            }
          }}
          className={`w-8 h-9 sm:w-9 sm:h-9 shrink-0 rounded-xl flex items-center justify-center transition-all ${
            set.completed
              ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/30 scale-105'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
          }`}
        >
          <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
        </button>

        {/* Botón Borrar Serie */}
        <button
          type="button"
          onClick={onDeleteSet}
          className="grid h-9 w-6 sm:w-7 shrink-0 place-items-center text-zinc-600 hover:text-rose-400 transition-colors"
          title="Eliminar serie"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Chip de 1RM Estimado en Vivo (Modos Normal y Avanzado) */}
      {complexityMode !== 'easy' && set.weightKg > 0 && set.reps > 0 && (
        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pt-1.5 px-1 border-t border-zinc-800/40 mt-1.5">
          <span className="text-zinc-500">
            {unit === 'plates' ? (
              <>Carga: <strong className="text-zinc-300 font-bold">{set.weightKg} placas × {set.reps} reps</strong></>
            ) : (
              <>Volumen: <strong className="text-zinc-300 font-bold">{Math.round(set.weightKg * set.reps)} {unit}</strong></>
            )}
          </span>
          <span className="bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-800 text-emerald-400">
            {unit === 'plates' ? (
              <>Nivel Máquina: <strong>Placa #{set.weightKg}</strong></>
            ) : (
              <>⚡ 1RM Estimado: <strong>{Math.round(set.weightKg * (1 + (set.reps + (set.rir || 0)) / 30) * 10) / 10} {unit}</strong></>
            )}
          </span>
        </div>
      )}

      {/* Selector de RIR / RPE Desplegable */}
      {showRpeSelector && (
        <div className="mt-2.5 pt-2.5 border-t border-zinc-800/80 space-y-2 animate-fadeIn text-xs">
          {/* Fila RIR Rápido */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-zinc-400 font-bold text-[11px]">RIR (Reps en Reserva):</span>
            {[
              { rir: 0, label: '0 (Fallo)', rpe: 10, bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
              { rir: 1, label: '1 (1 rep)', rpe: 9, bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
              { rir: 2, label: '2 (2 reps)', rpe: 8, bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
              { rir: 3, label: '3 (3 reps)', rpe: 7, bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
              { rir: 4, label: '4+', rpe: 6, bg: 'bg-zinc-800 text-zinc-300 border-zinc-700' }
            ].map(item => (
              <button
                key={item.rir}
                type="button"
                onClick={() => {
                  onUpdateSet({ ...set, rir: item.rir, rpe: item.rpe });
                  setShowRpeSelector(false);
                }}
                className={`px-2 py-1 rounded-lg font-mono font-bold border transition-all text-xs ${
                  set.rir === item.rir
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md'
                    : `${item.bg} hover:border-emerald-400`
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Fila RPE Numérico */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-zinc-500 text-[11px]">RPE:</span>
            {[6.5, 7.5, 8.5, 9.5].map(val => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  onUpdateSet({ ...set, rpe: val, rir: Math.max(0, 10 - val) });
                  setShowRpeSelector(false);
                }}
                className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] transition-colors ${
                  set.rpe === val
                    ? 'bg-amber-500 text-zinc-950 font-bold'
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                @{val}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onUpdateSet({ ...set, rpe: undefined, rir: undefined });
                setShowRpeSelector(false);
              }}
              className="text-[11px] text-zinc-500 hover:text-zinc-300 ml-auto"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}

      {/* Bloque Anidado para DROP SETS */}
      {set.type === 'drop_set' && (
        <div className="mt-2.5 pt-2 border-t border-purple-500/20 bg-purple-950/10 rounded-xl p-2">
          <div className="flex items-center justify-between text-xs text-purple-300 font-bold mb-2">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              Subseries Drop Set Descendentes:
            </span>
            <button
              type="button"
              onClick={handleAddDropSubSet}
              className="flex items-center gap-1 text-[11px] bg-purple-500/20 border border-purple-500/40 text-purple-200 px-2 py-0.5 rounded-lg hover:bg-purple-500 hover:text-zinc-950 transition-colors"
            >
              <Plus className="w-3 h-3" /> Añadir Salto
            </button>
          </div>

          <div className="space-y-1.5">
            {(set.subSets || []).map((sub, sIdx) => (
              <div key={sub.id} className="flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-4 border-l-2 border-purple-500/40 min-w-0">
                <span className="text-[10px] font-mono text-purple-400 font-bold shrink-0">
                  ↓ {sIdx + 1}
                </span>

                <div className="flex-1 min-w-0 relative">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    value={sub.weightKg || ''}
                    onChange={(e) => handleUpdateDropSubSet(sub.id, { weightKg: parseFloat(e.target.value) || 0 })}
                    placeholder="Peso"
                    className="w-full min-w-0 bg-zinc-950 border border-zinc-800 rounded-lg pl-2 pr-6 py-1 text-left sm:text-center font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-500 font-mono uppercase pointer-events-none">
                    {unit === 'plates' ? 'plk' : unit}
                  </span>
                </div>

                <span className="text-zinc-600 font-bold text-xs shrink-0">×</span>

                <div className="flex-1 min-w-0 relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={sub.reps || ''}
                    onChange={(e) => handleUpdateDropSubSet(sub.id, { reps: parseInt(e.target.value, 10) || 0 })}
                    placeholder="Reps"
                    className="w-full min-w-0 bg-zinc-950 border border-zinc-800 rounded-lg pl-2 pr-7 py-1 text-left sm:text-center font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-500 font-mono pointer-events-none">
                    rep
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpdateDropSubSet(sub.id, { completed: !sub.completed })}
                  className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center transition-all ${
                    sub.completed
                      ? 'bg-purple-500 text-zinc-950'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteDropSubSet(sub.id)}
                  className="p-1 shrink-0 text-zinc-600 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
