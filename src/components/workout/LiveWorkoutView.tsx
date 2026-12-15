import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Plus, 
  CheckCheck, 
  Activity, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Dumbbell, 
  SlidersHorizontal,
  LayoutList,
  Eye,
  EyeOff
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { 
  WorkoutSession, 
  Exercise, 
  SessionExercise, 
  WorkoutSet,
  UserGender,
  ComplexityMode,
  LayoutMode
} from '../../types';
import { db } from '../../db';
import { useWorkoutTimers } from '../../hooks/useWorkoutTimers';
import { useTouchScrollGuard } from '../../hooks/useTouchScrollGuard';
import { formatSecondsToTime, calculateSetVolumeKg, analyzeProgressiveOverload, isCardioExercise } from '../../utils/calculations';
import { soundFx } from '../../utils/audio';
import { getExerciseMediaUrls } from '../../utils/offlineExerciseMedia';
import { useExerciseMediaSource } from '../../hooks/useExerciseMediaSource';
import { LiveExerciseCard } from './LiveExerciseCard';
import { ExerciseSelectorModal } from './ExerciseSelectorModal';
import { ExerciseDetailModal } from '../exercises/ExerciseDetailModal';
import { ExerciseMediaViewer } from '../exercises/ExerciseMediaViewer';
import { RestTimerBar } from './RestTimerBar';
import { RecoveryModal } from './RecoveryModal';

interface LiveWorkoutViewProps {
  session: WorkoutSession;
  isVisible: boolean;
  exercises: Exercise[];
  completedPastSessions: WorkoutSession[];
  onFinishWorkout: (completedSession: WorkoutSession) => void;
  onCancelWorkout: () => void;
  onReturnToRoutines: () => void;
  unit?: 'kg' | 'lbs';
  gender?: UserGender;
  complexityMode?: ComplexityMode;
  layoutMode?: LayoutMode;
}

interface ExerciseCarouselItemProps {
  sessionExercise: SessionExercise;
  exerciseDetails: Exercise | undefined;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}

/**
 * Elemento miniatura circular para el carrusel horizontal de ejercicios (Estándar Captura 4)
 */
const ExerciseCarouselItem: React.FC<ExerciseCarouselItemProps> = ({
  sessionExercise,
  exerciseDetails,
  index,
  isActive,
  onSelect
}) => {
  const [imgError, setImgError] = useState(false);
  const {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    shouldCancelClick
  } = useTouchScrollGuard(8);
  const imageUrl = exerciseDetails ? getExerciseMediaUrls(exerciseDetails, true)[0] : undefined;
  const source = useExerciseMediaSource(imageUrl);
  const hasImage = Boolean(source) && !imgError;
  const isCompleted = sessionExercise.sets.length > 0 && sessionExercise.sets.every(s => s.completed);
  const completedCount = sessionExercise.sets.filter(s => s.completed).length;

  return (
    <button
      type="button"
      onTouchStart={(e) => handleTouchStart(e)}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onClick={(e) => {
        if (shouldCancelClick(e)) return;
        onSelect();
      }}
      className="relative flex-shrink-0 group flex flex-col items-center gap-1.5 focus:outline-none transition-all duration-200 snap-center select-none"
      title={exerciseDetails?.name || `Ejercicio ${index + 1}`}
    >
      <div className="relative">
        <div
          className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden flex items-center justify-center transition-all duration-200 ${
            isActive
              ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-zinc-950 scale-105 shadow-lg shadow-emerald-500/25 bg-zinc-800'
              : isCompleted
              ? 'border-2 border-emerald-500/60 bg-zinc-900/90 opacity-90 hover:opacity-100'
              : 'border-2 border-zinc-800 bg-zinc-950 opacity-60 hover:opacity-100 hover:border-zinc-700'
          }`}
        >
          {hasImage ? (
            <img
              src={source}
              alt={exerciseDetails?.name || ''}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <Dumbbell className={`w-5 h-5 ${isActive ? 'text-emerald-400' : 'text-zinc-400'}`} />
          )}

          {/* Gradiente para contraste */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

          {/* Número de orden en la esquina superior izquierda */}
          <span
            className={`absolute top-1 left-1.5 text-[9px] font-mono font-bold leading-none px-1.5 py-0.5 rounded-full ${
              isActive ? 'bg-emerald-500 text-zinc-950 font-extrabold' : 'bg-black/75 text-zinc-300'
            }`}
          >
            {index + 1}
          </span>
        </div>

        {/* Badge de Estado: Completado (Check verde) o Progreso numérico */}
        {isCompleted ? (
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-zinc-950 flex items-center justify-center text-zinc-950 shadow-md">
            <Check className="w-3 h-3 stroke-[3]" />
          </span>
        ) : completedCount > 0 ? (
          <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-blue-500 text-white text-[9px] font-mono font-bold border-2 border-zinc-950 shadow-md">
            {completedCount}/{sessionExercise.sets.length}
          </span>
        ) : null}
      </div>

      {/* Nombre abreviado bajo el círculo */}
      <span
        className={`text-[10px] max-w-[64px] truncate text-center ${
          isActive ? 'font-bold text-emerald-400' : 'text-zinc-400'
        }`}
      >
        {exerciseDetails?.name ? exerciseDetails.name.split(' ')[0] : `Ex ${index + 1}`}
      </span>
    </button>
  );
};

export const LiveWorkoutView: React.FC<LiveWorkoutViewProps> = ({
  session,
  isVisible,
  exercises,
  completedPastSessions,
  onFinishWorkout,
  onCancelWorkout,
  onReturnToRoutines,
  unit = 'kg',
  gender = 'male',
  complexityMode = 'normal',
  layoutMode = 'ergonomic_deck'
}) => {
  const [currentSession, setCurrentSession] = useState<WorkoutSession>(session);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'focus_horizontal' | 'vertical_list'>('focus_horizontal');
  const [showTechniqueModal, setShowTechniqueModal] = useState<boolean>(false);
  const [isMediaViewerCollapsed, setIsMediaViewerCollapsed] = useState<boolean>(false);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);
  const [isAddingExercise, setIsAddingExercise] = useState<boolean>(false);
  const [wakeLockEnabled, setWakeLockEnabled] = useState<boolean>(true);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const exerciseListRef = useRef<HTMLDivElement>(null);

  // Asegurar índice seguro dentro de los límites
  const totalExercises = currentSession.exercises.length;
  const safeActiveIndex = totalExercises > 0
    ? Math.min(Math.max(0, activeExerciseIndex), totalExercises - 1)
    : 0;

  const activeSessionExercise = totalExercises > 0 ? currentSession.exercises[safeActiveIndex] : undefined;
  const activeExerciseDetails = activeSessionExercise
    ? exercises.find(e => e.id === activeSessionExercise.exerciseId)
    : undefined;

  // Auto-scroll del carrusel para centrar el ejercicio seleccionado
  useEffect(() => {
    if (!isVisible || totalExercises === 0) return;
    if (viewMode === 'vertical_list') {
      exerciseListRef.current?.children[safeActiveIndex]?.scrollIntoView({ block: 'start' });
      return;
    }
    const activeEl = carouselRef.current?.children[safeActiveIndex];
    activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [isVisible, safeActiveIndex, totalExercises, viewMode]);

  // Screen Wake Lock API: mantiene la pantalla encendida
  useEffect(() => {
    let wakeLockSentinel: WakeLockSentinel | null = null;
    let disposed = false;
    if (!isVisible || !wakeLockEnabled) {
      setWakeLockActive(false);
      return;
    }

    const requestWakeLock = async () => {
      try {
        if (navigator.wakeLock && (!wakeLockSentinel || wakeLockSentinel.released)) {
          const sentinel = await navigator.wakeLock.request('screen');
          if (disposed) {
            await sentinel.release();
            return;
          }
          wakeLockSentinel = sentinel;
          setWakeLockActive(true);
          sentinel.addEventListener('release', () => {
            if (!disposed && wakeLockSentinel === sentinel) setWakeLockActive(false);
          });
        }
      } catch {
        if (!disposed) setWakeLockActive(false);
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && wakeLockEnabled) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockSentinel) {
        try { wakeLockSentinel.release(); } catch {}
      }
    };
  }, [isVisible, wakeLockEnabled]);

  // Hook de temporizadores resilientes
  const {
    elapsedSessionSeconds,
    isExcessiveDuration,
    setIsExcessiveDuration,
    restTimer,
    remainingRestSeconds,
    startRestTimer,
    adjustRestTimer,
    stopRestTimer
  } = useWorkoutTimers(currentSession.startedAt);

  // Persistir cambios de la sesión activa en Dexie
  const persistSessionChanges = async (updated: WorkoutSession) => {
    setCurrentSession(updated);
    try {
      await db.sessions.put(updated);
    } catch (e) {
      console.error('Error al persistir sesión en vivo:', e);
    }
  };

  // Calcular métricas en vivo (Volumen total de pesas, cardio y sets completados)
  const stats = useMemo(() => {
    let volume = 0;
    let completedSetsCount = 0;
    let totalSetsCount = 0;
    let cardioMinutes = 0;

    for (const ex of currentSession.exercises) {
      const isCardio = isCardioExercise(ex.exerciseId);
      for (const set of ex.sets) {
        totalSetsCount++;
        if (set.completed) {
          completedSetsCount++;
          if (isCardio) {
            cardioMinutes += set.durationMinutes || 0;
          } else {
            volume += calculateSetVolumeKg(set);
          }
        }
      }
    }

    return {
      volume: Math.round(volume),
      completedSetsCount,
      totalSetsCount,
      cardioMinutes,
      progressPercentage: totalSetsCount > 0 ? Math.round((completedSetsCount / totalSetsCount) * 100) : 0
    };
  }, [currentSession]);

  // Análisis de sobrecarga progresiva del ejercicio activo
  const activeOverloadAnalysis = useMemo(() => {
    return activeExerciseDetails
      ? analyzeProgressiveOverload(activeExerciseDetails.id, activeExerciseDetails.name, '8-12', completedPastSessions)
      : undefined;
  }, [activeExerciseDetails, completedPastSessions]);

  // Actualizar series de un ejercicio
  const handleUpdateExerciseSets = (exIndex: number, newSets: WorkoutSet[], loadUnit?: import('../../types').LoadUnit) => {
    const updatedExercises = [...currentSession.exercises];
    const previousSets = updatedExercises[exIndex].sets;
    updatedExercises[exIndex] = {
      ...updatedExercises[exIndex],
      sets: newSets,
      ...(loadUnit ? { loadUnit } : {})
    };

    persistSessionChanges({
      ...currentSession,
      exercises: updatedExercises,
      totalVolumeKg: stats.volume
    });

    const completedExercise = newSets.length > 0 && newSets.every(set => set.completed) &&
      previousSets.some(set => !set.completed && newSets.some(updated => updated.id === set.id && updated.completed));
    if (!completedExercise) return;

    const hasPendingSets = (exercise: SessionExercise) => exercise.sets.some(set => !set.completed);
    const nextIndex = updatedExercises.findIndex((exercise, index) => index > exIndex && hasPendingSets(exercise));
    const targetIndex = nextIndex >= 0
      ? nextIndex
      : updatedExercises.findIndex((exercise, index) => index < exIndex && hasPendingSets(exercise));
    if (targetIndex < 0) return;

    setActiveExerciseIndex(targetIndex);
    if (isVisible && viewMode === 'vertical_list' && targetIndex === safeActiveIndex) {
      exerciseListRef.current?.children[targetIndex]?.scrollIntoView({ block: 'start' });
    }
  };

  // Mover ejercicio arriba / abajo (Reordenamiento)
  const handleMoveExercise = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= currentSession.exercises.length) return;
    const newExercises = [...currentSession.exercises];
    const [moved] = newExercises.splice(fromIndex, 1);
    newExercises.splice(toIndex, 0, moved);

    const reordered = newExercises.map((e, idx) => ({ ...e, order: idx + 1 }));
    setActiveExerciseIndex(toIndex);
    persistSessionChanges({
      ...currentSession,
      exercises: reordered
    });
  };

  // Eliminar ejercicio de la sesión en vivo
  const handleDeleteExercise = (index: number) => {
    const filtered = currentSession.exercises.filter((_, idx) => idx !== index);
    const reordered = filtered.map((e, idx) => ({ ...e, order: idx + 1 }));
    setActiveExerciseIndex(prev => Math.max(0, Math.min(prev, filtered.length - 1)));
    persistSessionChanges({
      ...currentSession,
      exercises: reordered
    });
  };

  // Sustitución de ejercicio en caliente (Gimnasio lleno)
  const handleSubstituteExercise = (newEx: Exercise) => {
    if (replacingIndex === null) return;
    const oldEx = currentSession.exercises[replacingIndex];
    const updatedExercises = [...currentSession.exercises];

    updatedExercises[replacingIndex] = {
      ...oldEx,
      exerciseId: newEx.id,
      replacedFromExerciseId: oldEx.exerciseId,
      sets: oldEx.sets.map(s => ({
        ...s,
        restTimeSeconds: newEx.defaultRestSeconds
      }))
    };

    setReplacingIndex(null);
    persistSessionChanges({
      ...currentSession,
      exercises: updatedExercises
    });
  };

  // Añadir ejercicio no planificado (Ad-hoc)
  const handleAddAdHocExercise = (newEx: Exercise) => {
    const newIndex = currentSession.exercises.length;
    const isCardio = isCardioExercise(newEx.id, newEx.category, newEx.name);
    const newSessionExercise: SessionExercise = {
      id: `sex-${Date.now()}`,
      exerciseId: newEx.id,
      order: newIndex + 1,
      isAdHoc: true,
      sets: isCardio ? [
        { id: `set-${Date.now()}-1`, setNumber: 1, type: 'normal', weightKg: 0, reps: 0, durationMinutes: 15, distanceKm: 0, inclineOrLevel: 10, heartRateBpm: 128, completed: false, restTimeSeconds: 60 }
      ] : [
        { id: `set-${Date.now()}-1`, setNumber: 1, type: 'normal', weightKg: 0, reps: 10, completed: false, restTimeSeconds: newEx.defaultRestSeconds },
        { id: `set-${Date.now()}-2`, setNumber: 2, type: 'normal', weightKg: 0, reps: 10, completed: false, restTimeSeconds: newEx.defaultRestSeconds },
        { id: `set-${Date.now()}-3`, setNumber: 3, type: 'normal', weightKg: 0, reps: 10, completed: false, restTimeSeconds: newEx.defaultRestSeconds }
      ]
    };

    setIsAddingExercise(false);
    setActiveExerciseIndex(newIndex);
    persistSessionChanges({
      ...currentSession,
      exercises: [...currentSession.exercises, newSessionExercise]
    });
  };

  // Finalizar entrenamiento con celebración
  const handleFinish = () => {
    const finalSession: WorkoutSession = {
      ...currentSession,
      status: 'completed',
      endedAt: Date.now(),
      durationSeconds: elapsedSessionSeconds,
      totalVolumeKg: stats.volume
    };

    soundFx.playSuccessFanfare();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    onFinishWorkout(finalSession);
  };

  // Recuperación ante duración excesiva
  const handleSaveWithAdjustedDuration = (minutes: number) => {
    const finalSession: WorkoutSession = {
      ...currentSession,
      status: 'completed',
      endedAt: currentSession.startedAt + (minutes * 60 * 1000),
      durationSeconds: minutes * 60,
      totalVolumeKg: stats.volume,
      recoveryPromptDismissed: true
    };
    setIsExcessiveDuration(false);
    onFinishWorkout(finalSession);
  };

  const replacingExerciseDetails = replacingIndex !== null
    ? exercises.find(e => e.id === currentSession.exercises[replacingIndex]?.exerciseId)
    : undefined;

  return (
    <div className="max-w-3xl mx-auto px-2 sm:px-4 pt-[calc(0.5rem+var(--safe-top))] sm:pt-4 pb-[calc(4rem+var(--safe-bottom))] sm:pb-32 animate-fadeIn">
      {/* Scrim superior móvil: protege reloj y batería de la barra de estado al hacer scroll en vivo */}
      <div
        className="fixed top-0 inset-x-0 h-[var(--safe-top)] bg-zinc-950/90 backdrop-blur-md z-30 pointer-events-none sm:hidden"
        aria-hidden="true"
      />
      {/* Barra Superior con Métricas, Temporizador y Selector de Vista (Responsiva Móvil vs Desktop) */}
      <div className="sticky top-[calc(0.25rem+var(--safe-top))] sm:top-2 z-30 bg-zinc-950/95 border border-zinc-800 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 backdrop-blur-xl shadow-2xl mb-3 sm:mb-4">
        <button
          type="button"
          onClick={onReturnToRoutines}
          className="mb-2 inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Volver a Rutinas
        </button>
        {/* ENCABEZADO MÓVIL (< sm): Cero Desbordes y Máxima Altura Útil */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3 h-3" /> En Vivo
              </span>
              <h1 className="text-sm font-extrabold text-zinc-100 truncate">
                {currentSession.name}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onCancelWorkout}
                className="px-2 py-1 rounded-xl text-xs font-semibold text-zinc-400 hover:text-rose-400 bg-zinc-900 border border-zinc-800 transition-all"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-black flex items-center gap-1 shadow-md shadow-emerald-500/20 transition-all"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Finalizar
              </button>
            </div>
          </div>

          {/* Segunda Fila Móvil: Controles Rápidos y Píldoras de Métricas */}
          <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-zinc-800/80">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWakeLockEnabled(!wakeLockEnabled)}
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border transition-all ${
                  wakeLockEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}
                title="Mantiene la pantalla encendida"
              >
                {wakeLockEnabled ? (wakeLockActive ? '🔆 Pantalla' : '🔆 On') : '🌙 Off'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode(prev => prev === 'focus_horizontal' ? 'vertical_list' : 'focus_horizontal')}
                className={`p-1 rounded-lg border transition-all ${
                  viewMode === 'focus_horizontal'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
                title="Alternar entre modo Focus y Lista Completa"
              >
                {viewMode === 'focus_horizontal' ? <SlidersHorizontal className="w-3 h-3" /> : <LayoutList className="w-3 h-3" />}
              </button>
            </div>

            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-mono">
              <span className="text-emerald-400 font-extrabold flex items-center gap-0.5">
                ⏱ {formatSecondsToTime(elapsedSessionSeconds)}
              </span>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-200 font-bold">
                🏋️ {stats.volume.toLocaleString()} {unit}
              </span>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-300 font-bold">
                🔢 {stats.completedSetsCount}/{stats.totalSetsCount}
              </span>
            </div>
          </div>
        </div>

        {/* ENCABEZADO ESCRITORIO (>= sm): Espacioso con Tarjetas */}
        <div className="hidden sm:block">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> Sesión en Vivo
                </span>
                <button
                  type="button"
                  onClick={() => setWakeLockEnabled(!wakeLockEnabled)}
                  title="Mantiene la pantalla encendida durante el entrenamiento"
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                    wakeLockEnabled
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  {wakeLockEnabled ? (wakeLockActive ? '🔆 Pantalla Activa' : '🔆 No Apagar') : '🌙 Auto-Apagar'}
                </button>
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-zinc-100 truncate max-w-xs">
                {currentSession.name}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode(prev => prev === 'focus_horizontal' ? 'vertical_list' : 'focus_horizontal')}
                className={`p-2 rounded-xl text-xs font-semibold border transition-all ${
                  viewMode === 'focus_horizontal'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
                title={viewMode === 'focus_horizontal' ? 'Modo Focus Horizontal Activo' : 'Cambiar a Modo Focus Horizontal'}
              >
                {viewMode === 'focus_horizontal' ? <SlidersHorizontal className="w-4 h-4" /> : <LayoutList className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onCancelWorkout}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 transition-all border border-zinc-800"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <CheckCheck className="w-4 h-4" />
                Finalizar
              </button>
            </div>
          </div>

          {/* Dashboard de Métricas en Vivo Escritorio */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-center">
            <div className="bg-zinc-900/90 rounded-2xl p-2 border border-zinc-800/60">
              <div className="text-[10px] text-zinc-500 uppercase font-bold">Tiempo</div>
              <div className="text-sm sm:text-base font-mono font-extrabold text-emerald-400">
                {formatSecondsToTime(elapsedSessionSeconds)}
              </div>
            </div>
            <div className="bg-zinc-900/90 rounded-2xl p-2 border border-zinc-800/60">
              <div className="text-[10px] text-zinc-500 uppercase font-bold">Volumen</div>
              <div className="text-sm sm:text-base font-mono font-extrabold text-zinc-200">
                {stats.volume.toLocaleString()} <span className="text-[10px] text-zinc-500">{unit}</span>
              </div>
            </div>
            <div className="bg-zinc-900/90 rounded-2xl p-2 border border-zinc-800/60">
              <div className="text-[10px] text-zinc-500 uppercase font-bold">Series</div>
              <div className="text-sm sm:text-base font-mono font-extrabold text-zinc-200">
                {stats.completedSetsCount} / {stats.totalSetsCount}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL: MODO FOCUS HORIZONTAL (CAPTURA 4 OPTIMIZADA) */}
      {viewMode === 'focus_horizontal' ? (
        <>
          {/* 1. MONITOR DE TÉCNICA (Opción B: Píldora Ergonómica en Móvil / Visor Completo en Desktop) */}
          {activeExerciseDetails && (
            <>
              {/* EN MÓVIL (< sm): Píldora de Técnica Compacta que no consume espacio vertical */}
              <div className="sm:hidden mb-2.5 flex items-center justify-between gap-2 px-3 py-2 bg-zinc-950 border border-zinc-800/90 rounded-2xl shadow-lg">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                    <ExerciseMediaViewer
                      exercise={activeExerciseDetails}
                      size="sm"
                      autoAnimate={true}
                      animateOnHover={false}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-zinc-100 truncate">
                      {activeExerciseDetails.name}
                    </h4>
                    <p className="text-[10px] text-zinc-400 capitalize flex items-center gap-1.5 truncate">
                      <span className="text-emerald-400 font-semibold">{activeExerciseDetails.primaryMuscle}</span>
                      {activeExerciseDetails.equipment && (
                        <>
                          <span className="text-zinc-600">•</span>
                          <span>{activeExerciseDetails.equipment}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTechniqueModal(true)}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
                >
                  <Play className="w-3 h-3 fill-current text-emerald-400" />
                  <span>Técnica ⌵</span>
                </button>
              </div>

              {/* EN ESCRITORIO (>= sm): Visor Amplio de Demostración */}
              <div className="hidden sm:block relative mb-3.5 bg-zinc-950 border border-zinc-800/90 rounded-3xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between p-3 pb-2 border-b border-zinc-800/50 bg-zinc-950/80">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      <span className="capitalize">{activeExerciseDetails.primaryMuscle}</span>
                    </span>
                    {activeExerciseDetails.equipment && (
                      <span className="px-2.5 py-1 rounded-xl bg-zinc-900/70 border border-zinc-800 text-[10px] font-mono text-zinc-400 capitalize">
                        {activeExerciseDetails.equipment}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowTechniqueModal(true)}
                      className="px-2.5 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-300 hover:text-emerald-200 border border-zinc-700/80 text-[11px] font-bold flex items-center gap-1.5 shadow-md transition-all hover:scale-105"
                      title="Ver técnica, músculos y pautas biomecánicas"
                    >
                      <Play className="w-3 h-3 fill-current text-emerald-400" />
                      <span>Ver técnica</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsMediaViewerCollapsed(!isMediaViewerCollapsed)}
                      className="p-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                      title={isMediaViewerCollapsed ? 'Mostrar animación' : 'Minimizar animación'}
                    >
                      {isMediaViewerCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {!isMediaViewerCollapsed && (
                  <div className="w-full flex items-center justify-center p-2 bg-gradient-to-b from-zinc-950 to-zinc-900/30">
                    <ExerciseMediaViewer
                      exercise={activeExerciseDetails}
                      size="md"
                      autoAnimate={true}
                      animateOnHover={false}
                      className="border-0 shadow-none bg-transparent h-48 sm:h-52 w-full max-w-sm"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. SELECTOR HORIZONTAL DE EJERCICIOS (Zona Morada Captura 4) */}
          <div className="mb-4 bg-zinc-950/80 border border-zinc-800/90 rounded-3xl p-3 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Rutina en Vivo ({totalExercises} ejercicios)
              </span>
              <span className="text-[10px] text-zinc-500 font-medium">
                Toca para seleccionar
              </span>
            </div>

            <div 
              ref={carouselRef}
              className="flex items-center gap-3 overflow-x-auto pb-1 pt-1 scrollbar-none snap-x touch-pan-x"
            >
              {currentSession.exercises.map((sessionEx, idx) => {
                const exDetails = exercises.find(e => e.id === sessionEx.exerciseId);
                return (
                  <ExerciseCarouselItem
                    key={sessionEx.id || idx}
                    sessionExercise={sessionEx}
                    exerciseDetails={exDetails}
                    index={idx}
                    isActive={idx === safeActiveIndex}
                    onSelect={() => setActiveExerciseIndex(idx)}
                  />
                );
              })}

              {/* Botón circular '+' al final del carrusel */}
              <button
                type="button"
                onClick={() => setIsAddingExercise(true)}
                className="flex-shrink-0 flex flex-col items-center gap-1.5 group focus:outline-none snap-center select-none"
                title="Añadir ejercicio a la sesión"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-zinc-700 group-hover:border-emerald-400 flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 transition-all bg-zinc-950">
                  <Plus className="w-6 h-6 transition-transform group-hover:scale-110" />
                </div>
                <span className="text-[10px] text-zinc-500 group-hover:text-emerald-400 font-semibold">
                  Añadir
                </span>
              </button>
            </div>
          </div>

          {/* Barra de Navegación Rápida Anterior / Siguiente */}
          {totalExercises > 1 && (
            <div className="flex items-center justify-between gap-2 mb-3 px-1">
              <button
                type="button"
                disabled={safeActiveIndex === 0}
                onClick={() => setActiveExerciseIndex(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 disabled:opacity-25 disabled:pointer-events-none transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4 text-emerald-400" />
                <span>Anterior</span>
              </button>

              <div className="text-center min-w-0 flex-1">
                <span className="text-xs font-bold text-zinc-300">
                  {safeActiveIndex + 1} de {totalExercises}
                </span>
                <span className="text-[10px] text-zinc-500 block truncate max-w-[140px] sm:max-w-xs mx-auto font-medium">
                  {activeExerciseDetails?.name || 'Ejercicio activo'}
                </span>
              </div>

              <button
                type="button"
                disabled={safeActiveIndex >= totalExercises - 1}
                onClick={() => setActiveExerciseIndex(prev => Math.min(totalExercises - 1, prev + 1))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 disabled:opacity-25 disabled:pointer-events-none transition-all shadow-sm"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-4 h-4 text-emerald-400" />
              </button>
            </div>
          )}

          {/* 3. MESA ACTIVA DE SERIES Y REGISTRO (Zona Verde Captura 4) */}
          {activeSessionExercise ? (
            <LiveExerciseCard
              key={activeSessionExercise.id || safeActiveIndex}
              isVisible={isVisible}
              sessionExercise={activeSessionExercise}
              exerciseDetails={activeExerciseDetails}
              index={safeActiveIndex}
              totalExercises={totalExercises}
              unit={unit}
              complexityMode={complexityMode}
              layoutMode={layoutMode}
              overloadAnalysis={activeOverloadAnalysis}
              completedPastSessions={completedPastSessions}
              onUpdateSets={(newSets, loadUnit) => handleUpdateExerciseSets(safeActiveIndex, newSets, loadUnit)}
              onReplaceExercise={() => setReplacingIndex(safeActiveIndex)}
              onDeleteExercise={() => handleDeleteExercise(safeActiveIndex)}
              onMoveUp={() => handleMoveExercise(safeActiveIndex, safeActiveIndex - 1)}
              onMoveDown={() => handleMoveExercise(safeActiveIndex, safeActiveIndex + 1)}
              onStartRest={(sec, name, setNum) => startRestTimer(sec, name, setNum)}
            />
          ) : (
            <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-3xl">
              <p className="text-zinc-400 text-sm mb-4">No hay ejercicios en esta rutina aún.</p>
              <button
                type="button"
                onClick={() => setIsAddingExercise(true)}
                className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold rounded-xl text-sm"
              >
                + Añadir primer ejercicio
              </button>
            </div>
          )}
        </>
      ) : (
        /* MODO LISTA VERTICAL COMPLETA (OPCIÓN ALTERNATIVA) */
        <div ref={exerciseListRef} className={layoutMode === 'compact_grid' ? 'grid grid-cols-1 lg:grid-cols-2 gap-4' : 'space-y-4'}>
          {currentSession.exercises.map((sessionEx, idx) => {
            const exDetails = exercises.find(e => e.id === sessionEx.exerciseId);
            const overloadAnalysis = exDetails 
              ? analyzeProgressiveOverload(exDetails.id, exDetails.name, '8-12', completedPastSessions)
              : undefined;

            return (
              <div key={sessionEx.id || idx} className="scroll-mt-[calc(12rem+var(--safe-top))] sm:scroll-mt-64">
                <LiveExerciseCard
                  isVisible={isVisible}
                  sessionExercise={sessionEx}
                  exerciseDetails={exDetails}
                  index={idx}
                  totalExercises={currentSession.exercises.length}
                  unit={unit}
                  complexityMode={complexityMode}
                  layoutMode={layoutMode}
                  overloadAnalysis={overloadAnalysis}
                  completedPastSessions={completedPastSessions}
                  onUpdateSets={(newSets, loadUnit) => handleUpdateExerciseSets(idx, newSets, loadUnit)}
                  onReplaceExercise={() => setReplacingIndex(idx)}
                  onDeleteExercise={() => handleDeleteExercise(idx)}
                  onMoveUp={() => handleMoveExercise(idx, idx - 1)}
                  onMoveDown={() => handleMoveExercise(idx, idx + 1)}
                  onStartRest={(sec, name, setNum) => startRestTimer(sec, name, setNum)}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Botón Añadir Ejercicio No Planificado (Siempre disponible al pie) */}
      <button
        type="button"
        onClick={() => setIsAddingExercise(true)}
        className="mt-6 w-full py-4 border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-3xl text-sm font-bold text-zinc-400 hover:text-emerald-300 hover:bg-emerald-500/5 flex items-center justify-center gap-2 transition-all shadow-md"
      >
        <Plus className="w-5 h-5 text-emerald-400" />
        <span>Añadir Ejercicio Ad-Hoc / No Planificado</span>
      </button>

      {/* Barra de descanso flotante */}
      <RestTimerBar
        restTimer={restTimer}
        remainingSeconds={remainingRestSeconds}
        onAdjustTime={adjustRestTimer}
        onCancelRest={stopRestTimer}
      />

      {/* Modal para ver técnica del monitor superior (Captura 4) */}
      <ExerciseDetailModal
        exercise={activeExerciseDetails || null}
        isOpen={isVisible && showTechniqueModal}
        onClose={() => setShowTechniqueModal(false)}
      />

      {/* Modal de sustitución de ejercicio (Gimnasio lleno) */}
      <ExerciseSelectorModal
        isOpen={isVisible && replacingIndex !== null}
        onClose={() => setReplacingIndex(null)}
        exercises={exercises}
        onSelectExercise={handleSubstituteExercise}
        title="Sustituir Ejercicio"
        isReplacing={true}
        replacingExerciseName={replacingExerciseDetails?.name}
        recommendedSubstituteIds={replacingExerciseDetails?.substitutes}
        gender={gender}
      />

      {/* Modal de adición de ejercicio */}
      <ExerciseSelectorModal
        isOpen={isVisible && isAddingExercise}
        onClose={() => setIsAddingExercise(false)}
        exercises={exercises}
        onSelectExercise={handleAddAdHocExercise}
        title="Añadir Ejercicio a la Sesión"
        gender={gender}
      />

      {/* Modal de recuperación ante duración excesiva */}
      <RecoveryModal
        isOpen={isVisible && isExcessiveDuration}
        elapsedSeconds={elapsedSessionSeconds}
        onSaveWithAdjustedDuration={handleSaveWithAdjustedDuration}
        onContinueWorkout={() => setIsExcessiveDuration(false)}
        onDiscardWorkout={onCancelWorkout}
      />
    </div>
  );
};
