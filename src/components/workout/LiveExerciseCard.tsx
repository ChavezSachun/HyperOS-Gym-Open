import React, { useMemo, useState } from 'react';
import { 
  Replace, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Sparkles, 
  Info,
  TrendingUp,
  Play,
  Scale
} from 'lucide-react';
import type { SessionExercise, Exercise, WorkoutSet, WorkoutSession, ProgressiveOverloadAnalysis, ComplexityMode, LayoutMode, LoadUnit } from '../../types';
import { WorkoutSetRow, type HistoricalSetReference } from './WorkoutSetRow';
import { CardioSetRow } from './CardioSetRow';
import { ExerciseDetailModal } from '../exercises/ExerciseDetailModal';
import { PlateCalculatorModal } from './PlateCalculatorModal';
import { isCardioExercise } from '../../utils/calculations';

interface LiveExerciseCardProps {
  isVisible: boolean;
  sessionExercise: SessionExercise;
  exerciseDetails: Exercise | undefined;
  index: number;
  totalExercises: number;
  unit: 'kg' | 'lbs';
  complexityMode?: ComplexityMode;
  layoutMode?: LayoutMode;
  overloadAnalysis?: ProgressiveOverloadAnalysis;
  completedPastSessions: WorkoutSession[];
  onUpdateSets: (sets: WorkoutSet[], loadUnit?: LoadUnit) => void;
  onReplaceExercise: () => void;
  onDeleteExercise: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onStartRest: (seconds: number, exerciseName: string, setNumber: number) => void;
}

export const LiveExerciseCard: React.FC<LiveExerciseCardProps> = ({
  isVisible,
  sessionExercise,
  exerciseDetails,
  index,
  totalExercises,
  unit,
  complexityMode = 'normal',
  layoutMode = 'ergonomic_deck',
  overloadAnalysis,
  completedPastSessions,
  onUpdateSets,
  onReplaceExercise,
  onDeleteExercise,
  onMoveUp,
  onMoveDown,
  onStartRest
}) => {
  const [showTips, setShowTips] = useState(false);
  const [isGifModalOpen, setIsGifModalOpen] = useState(false);
  const [isPlateModalOpen, setIsPlateModalOpen] = useState(false);

  const isCardio = isCardioExercise(exerciseDetails?.id, exerciseDetails?.category, exerciseDetails?.name);
  const isCableOrMachine = exerciseDetails?.equipment === 'cable' || exerciseDetails?.equipment === 'machine';
  const currentLoadUnit: LoadUnit = sessionExercise.loadUnit || (isCableOrMachine ? 'plates' : (unit || 'kg'));

  const sets = sessionExercise.sets;
  const currentTargetWeight = sets.find(s => s.weightKg > 0)?.weightKg || 60;

  const referencesBySet = useMemo(() => {
    const references = new Map<number, Partial<Record<'weight' | 'plates' | 'unknown', HistoricalSetReference & {
      comparableWeight: number;
      startedAt: number;
    }>>>();
    if (isCardio) return references;

    for (const session of completedPastSessions) {
      if (session.status !== 'completed') continue;
      for (const exercise of session.exercises) {
        if (exercise.exerciseId !== sessionExercise.exerciseId) continue;
        for (const set of exercise.sets) {
          if (!set.completed || !Number.isFinite(set.weightKg) || set.weightKg <= 0 || !Number.isFinite(set.reps) || set.reps <= 0) continue;

          const storedUnit = set.loadUnit ?? exercise.loadUnit ?? (session.id.startsWith('demo-session-') ? 'kg' : undefined);
          const group = storedUnit === 'plates' ? 'plates' : storedUnit ? 'weight' : 'unknown';
          const comparableWeight = storedUnit === 'lbs' ? set.weightKg * 0.45359237 : set.weightKg;
          const byGroup = references.get(set.setNumber) ?? {};
          const best = byGroup[group];
          if (best) {
            const shouldReplace = group === 'weight'
              ? comparableWeight > best.comparableWeight || (comparableWeight === best.comparableWeight && set.reps > best.reps)
              : session.startedAt > best.startedAt;
            if (!shouldReplace) continue;
          }

          byGroup[group] = { weight: set.weightKg, reps: set.reps, unit: storedUnit, comparableWeight, startedAt: session.startedAt };
          references.set(set.setNumber, byGroup);
        }
      }
    }
    return references;
  }, [completedPastSessions, isCardio, sessionExercise.exerciseId]);

  const handleUnitChange = (newUnit: LoadUnit) => {
    onUpdateSets(sets.map(set => {
      if (!set.weightKg) return { ...set, loadUnit: newUnit };
      const originalUnit = set.loadUnit ?? sessionExercise.loadUnit;
      if (!originalUnit || originalUnit === 'plates' || newUnit === 'plates') return set;
      const factor = originalUnit === newUnit ? 1 : originalUnit === 'lbs' ? 1 / 2.2046226218 : 2.2046226218;
      return {
        ...set,
        weightKg: Math.round(set.weightKg * factor * 100) / 100,
        loadUnit: newUnit,
        subSets: set.subSets?.map(subSet => ({ ...subSet, weightKg: Math.round(subSet.weightKg * factor * 100) / 100 }))
      };
    }), newUnit);
  };

  const handleAddSet = () => {
    const lastSet = sets.length > 0 ? sets[sets.length - 1] : null;
    const newSet: WorkoutSet = {
      id: `set-${Date.now()}`,
      setNumber: sets.length + 1,
      type: lastSet ? lastSet.type : 'normal',
      weightKg: 0,
      reps: isCardio ? 0 : (lastSet ? lastSet.reps : 10),
      durationMinutes: isCardio ? (lastSet?.durationMinutes || 15) : undefined,
      distanceKm: isCardio ? (lastSet?.distanceKm || 0) : undefined,
      inclineOrLevel: isCardio ? (lastSet?.inclineOrLevel || 10) : undefined,
      heartRateBpm: isCardio ? (lastSet?.heartRateBpm || 128) : undefined,
      completed: false,
      restTimeSeconds: exerciseDetails?.defaultRestSeconds || (isCardio ? 60 : 90)
    };
    onUpdateSets([...sets, newSet]);
  };

  const handleUpdateSet = (setIndex: number, updatedSet: WorkoutSet) => {
    const newSets = [...sets];
    newSets[setIndex] = updatedSet;
    onUpdateSets(newSets);
  };

  const handleDeleteSet = (setIndex: number) => {
    const newSets = sets.filter((_, idx) => idx !== setIndex).map((s, idx) => ({
      ...s,
      setNumber: idx + 1
    }));
    onUpdateSets(newSets);
  };

  const handleCompleteSet = (completedSet: WorkoutSet) => {
    const rest = completedSet.restTimeSeconds || exerciseDetails?.defaultRestSeconds || 90;
    onStartRest(rest, exerciseDetails?.name || 'Ejercicio', completedSet.setNumber);
  };

  return (
    <div className={`transition-all overflow-hidden ${
      layoutMode === 'compact_grid'
        ? 'bg-zinc-900 border border-zinc-800 rounded-2xl p-2.5 sm:p-3.5 shadow-lg mb-3'
        : layoutMode === 'minimal_focus'
        ? 'bg-zinc-900/95 border border-purple-500/30 rounded-3xl p-3.5 sm:p-5 shadow-2xl mb-5 ring-1 ring-purple-500/20'
        : 'bg-zinc-900 border border-zinc-800 rounded-3xl p-3 sm:p-4 shadow-xl mb-4'
    }`}>
      
      {/* Modal para ver GIF y Técnica en Vivo */}
      <ExerciseDetailModal
        exercise={exerciseDetails || null}
        isOpen={isVisible && isGifModalOpen}
        onClose={() => setIsGifModalOpen(false)}
      />

      {/* Modal de Calculadora de Discos y Calentamiento */}
      <PlateCalculatorModal
        isOpen={isVisible && isPlateModalOpen}
        onClose={() => setIsPlateModalOpen(false)}
        targetWeightKg={currentTargetWeight}
        exerciseName={exerciseDetails?.name}
        unit={unit}
      />

      {/* Cabecera del Ejercicio */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          {/* Controles de Reordenamiento */}
          <div className="flex flex-col gap-0.5 sm:gap-1 items-center justify-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-zinc-500 shrink-0">
            <button
              type="button"
              disabled={index === 0}
              onClick={onMoveUp}
              className="p-1 hover:text-emerald-400 disabled:opacity-20 disabled:hover:text-zinc-500 transition-colors"
              title="Mover arriba"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono font-bold text-zinc-400">{index + 1}</span>
            <button
              type="button"
              disabled={index === totalExercises - 1}
              onClick={onMoveDown}
              className="p-1 hover:text-emerald-400 disabled:opacity-20 disabled:hover:text-zinc-500 transition-colors"
              title="Mover abajo"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-zinc-100 leading-snug">
                {exerciseDetails?.name || 'Ejercicio no encontrado'}
              </h3>
              {sessionExercise.isAdHoc && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Ad-hoc +
                </span>
              )}
              {sessionExercise.replacedFromExerciseId && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Sustituido ⇄
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>{exerciseDetails?.equipment} • {exerciseDetails?.category}</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20">
                ⏱️ Descanso: {sets[0]?.restTimeSeconds || exerciseDetails?.defaultRestSeconds || 90}s
              </span>
            </p>
          </div>
        </div>

        {/* Acciones de la Tarjeta */}
        <div className="flex items-center justify-end gap-1.5 shrink-0 flex-wrap">
          {/* Botón Calculadora de Discos (Solo para Ejercicios con Barra/Pesas) */}
          {!isCardio && (
            <button
              type="button"
              onClick={() => setIsPlateModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 border border-zinc-800 text-blue-300 hover:border-blue-500 hover:bg-blue-950/20 transition-all shadow-sm"
              title="Calculadora de discos y rampa de calentamiento"
            >
              <Scale className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Discos</span>
            </button>
          )}

          {/* Botón Ver GIF de Técnica */}
          <button
            type="button"
            onClick={() => setIsGifModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 border border-zinc-800 text-emerald-300 hover:border-emerald-500 hover:bg-emerald-950/20 transition-all shadow-sm"
            title="Ver animación GIF y técnica"
          >
            <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
            <span className="hidden sm:inline">Técnica</span>
          </button>

          {/* Botón de Sustitución en Caliente */}
          <button
            type="button"
            onClick={onReplaceExercise}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 border border-zinc-800 text-amber-300 hover:border-amber-400 hover:bg-amber-950/20 transition-all"
            title="Sustituir por máquina libre / variante alternativa"
          >
            <Replace className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Sustituir</span>
          </button>

          {exerciseDetails?.tips && (
            <button
              type="button"
              onClick={() => setShowTips(!showTips)}
              className="p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              title="Ver consejos de ejecución"
            >
              <Info className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onDeleteExercise}
            className="p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
            title="Eliminar ejercicio de la sesión"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notas Programadas de la Rutina (RIR, Straps, Pauta Biomecánica) */}
      {sessionExercise.notes && (
        <div className="p-2.5 bg-amber-950/20 border border-amber-500/25 rounded-2xl mb-3 text-xs text-amber-200/90 leading-relaxed">
          {sessionExercise.notes}
        </div>
      )}

      {/* Consejo Desplegable */}
      {showTips && exerciseDetails?.tips && (
        <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-800/80 mb-3 text-xs text-zinc-300 flex items-start gap-2 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-emerald-400">Pista biomecánica: </span>
            {exerciseDetails.tips}
          </div>
        </div>
      )}

      {/* Recomendación de Sobrecarga Progresiva o Protocolo Zona 2 */}
      {isCardio ? (
        <div className="p-2.5 bg-amber-950/15 border border-amber-500/25 rounded-2xl mb-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-extrabold flex items-center gap-1">
              🔥 Protocolo Cardio Zona 2
            </span>
            <span className="text-zinc-300 font-medium">Oxidación de grasa (120-135 lpm) sin interferencia mTOR.</span>
          </div>
        </div>
      ) : (
        overloadAnalysis && overloadAnalysis.sessionsCount > 0 && (
          <div className="p-2.5 bg-emerald-950/15 border border-emerald-500/20 rounded-2xl mb-3 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-zinc-300 font-semibold">{overloadAnalysis.recommendation}</span>
            </div>
            <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">
              1RM Est: {overloadAnalysis.currentEstimated1RM} {unit}
            </span>
          </div>
        )
      )}

      {/* Tabla de Series (Cardio Especializado vs Musculación Estándar) */}
      {isCardio ? (
        <div className="space-y-2">
          {sets.map((set, setIndex) => (
            <CardioSetRow
              key={set.id || setIndex}
              set={set}
              index={setIndex}
              onUpdateSet={(updated) => handleUpdateSet(setIndex, updated)}
              onDeleteSet={() => handleDeleteSet(setIndex)}
              onCompleteSet={handleCompleteSet}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-1.5">
          {/* Selector de Modalidad de Carga por Ejercicio (Kg / Lbs / Placas) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 px-1">
            <span className="text-[11px] font-bold text-zinc-400">Modalidad de Carga:</span>
            <div className="inline-flex items-center bg-zinc-950 border border-zinc-800 rounded-xl p-0.5 text-[10px] font-mono font-bold">
              <button
                type="button"
                onClick={() => handleUnitChange('kg')}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  currentLoadUnit === 'kg' ? 'bg-emerald-500 text-zinc-950 font-extrabold shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Kg
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange('lbs')}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  currentLoadUnit === 'lbs' ? 'bg-emerald-500 text-zinc-950 font-extrabold shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Lbs
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange('plates')}
                className={`px-2 py-0.5 rounded-lg transition-all flex items-center gap-1 ${
                  currentLoadUnit === 'plates' ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Registrar en placas o pines de la máquina"
              >
                <span>Placas</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 text-[9px] sm:text-[10px] uppercase font-bold text-zinc-500 px-2 sm:px-2.5">
            <span className="w-8 sm:w-9 shrink-0 text-center">Set</span>
            <span className="flex-1 min-w-0 text-center">{currentLoadUnit === 'plates' ? 'Placa #' : currentLoadUnit.toUpperCase()}</span>
            <span className="w-2 shrink-0" aria-hidden="true" />
            <span className="flex-1 min-w-0 text-center">Reps</span>
            {complexityMode !== 'easy' && (
              <span className="w-12 sm:w-[60px] shrink-0 text-center">RIR</span>
            )}
            <span className="w-8 sm:w-9 shrink-0 text-center">Check</span>
            <span className="w-6 sm:w-7 shrink-0" aria-hidden="true" />
          </div>

          {sets.map((set, setIndex) => {
            const rowUnit = set.loadUnit ?? currentLoadUnit;
            const references = referencesBySet.get(set.setNumber);
            const reference = rowUnit === 'plates'
              ? references?.plates
              : references?.weight ?? references?.plates ?? references?.unknown;

            return (
              <WorkoutSetRow
                key={set.id || setIndex}
                set={set}
                index={setIndex}
                unit={rowUnit}
                reference={reference}
                complexityMode={complexityMode}
                onUpdateSet={(updated) => handleUpdateSet(setIndex, updated)}
                onDeleteSet={() => handleDeleteSet(setIndex)}
                onCompleteSet={handleCompleteSet}
              />
            );
          })}
        </div>
      )}

      {/* Botón Añadir Serie o Bloque de Cardio */}
      <button
        type="button"
        onClick={handleAddSet}
        className="w-full mt-3 py-2 border border-dashed border-zinc-800 hover:border-emerald-500/40 rounded-xl text-xs font-semibold text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all flex items-center justify-center gap-1"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>{isCardio ? 'Añadir Bloque de Cardio' : 'Añadir Serie'}</span>
      </button>
    </div>
  );
};
