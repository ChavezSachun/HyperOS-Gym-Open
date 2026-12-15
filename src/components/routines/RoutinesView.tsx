import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Layers, 
  Plus, 
  Edit3, 
  Copy, 
  Trash2, 
  Dumbbell,
  Check,
  CheckCircle2,
  CalendarCheck,
  ChevronDown,
  Zap,
  Activity,
  Info,
} from 'lucide-react';
import type { 
  Routine, 
  RoutineDay, 
  Exercise, 
  WorkoutSession, 
  SessionExercise, 
  WorkoutSet,
  SetType,
  UserGender,
  LayoutMode
} from '../../types';
import { db } from '../../db';
import { RoutineEditorModal } from './RoutineEditorModal';
import { WorkoutStartCard } from './WorkoutStartCard';
import { ReadinessWidget } from '../recovery/ReadinessWidget';
import { isCardioExercise } from '../../utils/calculations';

interface RoutinesViewProps {
  routines: Routine[];
  exercises: Exercise[];
  activeSession: WorkoutSession | null;
  onStartSession: (session: WorkoutSession) => void;
  onResumeSession: () => void;
  onRefreshRoutines: () => void;
  gender?: UserGender;
  layoutMode?: LayoutMode;
}

const muscleLabels: Record<string, string> = {
  chest: 'Pecho',
  back: 'Espalda',
  shoulders: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  forearms: 'Antebrazos',
  quads: 'Cuádriceps',
  hamstrings: 'Isquios',
  glutes: 'Glúteos',
  calves: 'Gemelos',
  abs: 'Abdomen',
  traps: 'Trapecios'
};

export const RoutinesView: React.FC<RoutinesViewProps> = ({
  routines,
  exercises,
  activeSession,
  onStartSession,
  onResumeSession,
  gender = 'male',
  layoutMode = 'ergonomic_deck'
}) => {
  // Rutina activa elegida para planificar y entrenar en la semana (persistente en localStorage)
  const [activeRoutineId, setActiveRoutineId] = useState<string>(() => {
    const saved = localStorage.getItem('hyperos_active_routine_id');
    if (saved && (routines.length === 0 || routines.some(r => r.id === saved))) {
      return saved;
    }
    const custom = routines.find(r => !r.isTemplate);
    return custom?.id || routines[0]?.id || '';
  });

  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(() => {
    const saved = localStorage.getItem('hyperos_active_routine_id');
    const found = routines.find(r => r.id === saved);
    return found || routines[0] || null;
  });

  const [activeTab, setActiveTab] = useState<'routines' | 'planner'>('routines');
  // Modo de visualización en el planificador: automático (según tipo de rutina), ciclo o semanal
  const [plannerMode, setPlannerMode] = useState<'auto' | 'weekly' | 'cycle'>('auto');
  // Estado para desplegar el análisis biomecánico por músculo bajo demanda
  const [showMuscleAnalytics, setShowMuscleAnalytics] = useState<boolean>(false);
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<string | null>(null);

  // Estado para el modal de creación y edición
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [routineToEdit, setRoutineToEdit] = useState<Routine | null>(null);

  // Estado para selección de sesión activa en la vista de rutina (Pestañas horizontales de días)
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});

  const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  // Sincronizar día activo (priorizando el día de hoy) al cambiar de rutina seleccionada
  useEffect(() => {
    if (selectedRoutine && selectedRoutine.days.length > 0) {
      const todayDayOfWeek = new Date().getDay();
      const todayIndex = selectedRoutine.days.findIndex(d => d.dayOfWeek === todayDayOfWeek);
      setSelectedDayIndex(todayIndex !== -1 ? todayIndex : 0);
      setExpandedNotes({});
    }
  }, [selectedRoutine?.id]);

  // Sincronizar si cambian las rutinas externas
  useEffect(() => {
    if (routines.length > 0) {
      if (!routines.some(r => r.id === activeRoutineId)) {
        const custom = routines.find(r => !r.isTemplate);
        const fallback = custom?.id || routines[0].id;
        setActiveRoutineId(fallback);
        localStorage.setItem('hyperos_active_routine_id', fallback);
      }
      if (!selectedRoutine || !routines.some(r => r.id === selectedRoutine.id)) {
        const found = routines.find(r => r.id === activeRoutineId) || routines[0];
        setSelectedRoutine(found);
      }
    }
  }, [routines]);

  // Manejador para marcar una rutina como la activa para la semana
  const handleSetActiveRoutine = (routineId: string) => {
    setActiveRoutineId(routineId);
    localStorage.setItem('hyperos_active_routine_id', routineId);
    const target = routines.find(r => r.id === routineId);
    if (target) {
      setSelectedRoutine(target);
    }
  };

  // Iniciar entrenamiento a partir de un día de rutina
  const handleStartWorkoutFromDay = (routine: Routine, day: RoutineDay) => {
    const sessionExercises: SessionExercise[] = day.exercises.map((cfg, idx) => {
      const ex = exercises.find(e => e.id === cfg.exerciseId);
      const totalSets = cfg.defaultSets || 3;
      const parsedReps = (() => {
        if (!cfg.targetRepsRange) return 10;
        const matches = cfg.targetRepsRange.match(/\d+/g);
        if (!matches || matches.length === 0) return 10;
        if (matches.length >= 2) {
          return parseInt(matches[1], 10) || 10;
        }
        return parseInt(matches[0], 10) || 10;
      })();

      const isCardio = isCardioExercise(cfg.exerciseId, ex?.category, ex?.name);

      const defaultSets: WorkoutSet[] = Array.from({ length: totalSets }).map((_, sIdx) => {
        if (isCardio) {
          const parsedMinutes = (() => {
            const matches = (cfg.targetRepsRange || '').match(/\d+/g);
            return matches && matches.length > 0 ? parseInt(matches[0], 10) : 15;
          })();

          return {
            id: `set-${Date.now()}-${idx}-${sIdx}`,
            setNumber: sIdx + 1,
            type: 'normal',
            weightKg: 0,
            reps: 0,
            durationMinutes: parsedMinutes || 15,
            distanceKm: 0,
            inclineOrLevel: 10,
            heartRateBpm: 128,
            completed: false,
            restTimeSeconds: cfg.restSeconds || ex?.defaultRestSeconds || 60
          };
        }

        const isLastSet = totalSets > 1 && sIdx === totalSets - 1;
        const setType: SetType = cfg.defaultSetType === 'failure'
          ? (isLastSet ? 'failure' : 'normal')
          : (cfg.defaultSetType || 'normal');
        const setRir = cfg.defaultSetType === 'failure'
          ? (isLastSet ? 0 : 1)
          : undefined;
        const setRpe = cfg.defaultSetType === 'failure'
          ? (isLastSet ? 10 : 9)
          : undefined;

        return {
          id: `set-${Date.now()}-${idx}-${sIdx}`,
          setNumber: sIdx + 1,
          type: setType,
          weightKg: 0,
          reps: parsedReps,
          targetReps: parsedReps,
          rir: setRir,
          rpe: setRpe,
          completed: false,
          restTimeSeconds: cfg.restSeconds || ex?.defaultRestSeconds || 90
        };
      });

      return {
        id: `sex-${Date.now()}-${idx}`,
        exerciseId: cfg.exerciseId,
        order: idx + 1,
        sets: defaultSets,
        notes: cfg.notes
      };
    });

    const newSession: WorkoutSession = {
      id: `session-${Date.now()}`,
      routineId: routine.id,
      routineDayId: day.id,
      name: `${routine.name} — ${day.name}`,
      startedAt: Date.now(),
      status: 'active',
      exercises: sessionExercises,
      totalVolumeKg: 0,
      durationSeconds: 0
    };

    onStartSession(newSession);
  };

  // Abrir creador de nueva rutina desde cero
  const handleCreateNewRoutine = () => {
    setRoutineToEdit(null);
    setIsEditorOpen(true);
  };

  // Abrir editor para una rutina existente
  const handleEditRoutine = (routine: Routine) => {
    setRoutineToEdit(routine);
    setIsEditorOpen(true);
  };

  // Clonar / Duplicar una plantilla predeterminada para personalizarla
  const handleCloneTemplate = async (templateRoutine: Routine) => {
    const cloned: Routine = {
      ...templateRoutine,
      id: `routine-custom-${Date.now()}`,
      name: `${templateRoutine.name} (Mi Versión)`,
      isTemplate: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      days: templateRoutine.days.map((d, dIdx) => ({
        ...d,
        id: `day-${Date.now()}-${dIdx + 1}`
      }))
    };

    try {
      await db.routines.put(cloned);
      setSelectedRoutine(cloned);
      setActiveRoutineId(cloned.id);
      localStorage.setItem('hyperos_active_routine_id', cloned.id);
      setRoutineToEdit(cloned);
      setIsEditorOpen(true);
    } catch (err) {
      console.error('Error al clonar rutina:', err);
    }
  };

  // Eliminar rutina personalizada
  const handleDeleteRoutine = async (routineId: string) => {
    const confirmed = window.confirm('¿Estás seguro de eliminar esta rutina personalizada?');
    if (!confirmed) return;

    try {
      await db.routines.delete(routineId);
      const remaining = routines.filter(r => r.id !== routineId);
      if (selectedRoutine?.id === routineId) {
        setSelectedRoutine(remaining[0] || null);
      }
      if (activeRoutineId === routineId) {
        const nextActive = remaining[0]?.id || '';
        setActiveRoutineId(nextActive);
        localStorage.setItem('hyperos_active_routine_id', nextActive);
      }
    } catch (err) {
      console.error('Error al eliminar rutina:', err);
    }
  };

  // Rutina asignada al planificador (la activa guardada o fallback)
  const plannedRoutine = routines.find(r => r.id === activeRoutineId) || selectedRoutine || routines[0];

  // CÁLCULOS ANALÍTICOS Y BIOMECÁNICOS INDIVIDUALIZADOS POR MÚSCULO
  const isRotational = plannedRoutine ? (
    plannedRoutine.days.some(d => d.dayOfWeek === -1) || plannedRoutine.days.length > 7
  ) : false;

  interface MuscleDetailedData {
    name: string;
    frequency: number; // Veces que se entrena en la rutina (1x, 2x, etc.)
    totalSets: number; // Series acumuladas
    sessions: {
      dayIndex: number;
      dayName: string;
      dayDow?: number;
      exercises: string[];
    }[];
    restDaysDescription: string;
  }

  const detailedMusclesMap: Record<string, MuscleDetailedData> = {};

  if (plannedRoutine) {
    plannedRoutine.days.forEach((day, dIdx) => {
      day.exercises.forEach(cfg => {
        if (cfg.exerciseId.startsWith('cardio-')) return;
        const ex = exercises.find(e => e.id === cfg.exerciseId);
        const muscleName = ex?.primaryMuscle ? (muscleLabels[ex.primaryMuscle] || ex.primaryMuscle) : null;
        const sets = cfg.defaultSets || 3;

        if (muscleName) {
          if (!detailedMusclesMap[muscleName]) {
            detailedMusclesMap[muscleName] = {
              name: muscleName,
              frequency: 0,
              totalSets: 0,
              sessions: [],
              restDaysDescription: ''
            };
          }
          detailedMusclesMap[muscleName].totalSets += sets;

          let existingSession = detailedMusclesMap[muscleName].sessions.find(s => s.dayIndex === dIdx);
          if (!existingSession) {
            existingSession = {
              dayIndex: dIdx,
              dayName: day.name,
              dayDow: day.dayOfWeek,
              exercises: []
            };
            detailedMusclesMap[muscleName].sessions.push(existingSession);
          }
          if (ex && !existingSession.exercises.includes(ex.name)) {
            existingSession.exercises.push(ex.name);
          }
        }
      });
    });

    // Calcular frecuencia y recuperación específica para cada músculo
    Object.values(detailedMusclesMap).forEach(m => {
      m.frequency = m.sessions.length;

      if (m.frequency <= 1) {
        m.restDaysDescription = isRotational 
          ? '6 a 7 días de recuperación (se entrena 1 vez por microciclo)' 
          : '6 días de recuperación hasta la siguiente semana';
      } else if (m.frequency === 2) {
        m.restDaysDescription = isRotational
          ? '~3 a 4 días de descanso entre cada sesión de este músculo'
          : '~2 a 3 días de descanso entre sesiones (48h - 72h óptimo para hipertrofia)';
      } else if (m.frequency === 3) {
        m.restDaysDescription = '~1 a 2 días de descanso entre sesiones (frecuencia alta)';
      } else {
        m.restDaysDescription = 'Frecuencia muy alta (se estimula con frecuencia 4x o casi diaria)';
      }
    });
  }

  const detailedMusclesList = Object.values(detailedMusclesMap).sort(
    (a, b) => b.frequency - a.frequency || b.totalSets - a.totalSets
  );

  const activeMuscleData = selectedMuscleFilter 
    ? detailedMusclesMap[selectedMuscleFilter] 
    : detailedMusclesList[0] || null;

  return (
    <div className={`${
      layoutMode === 'pro_sidebar' ? 'max-w-7xl' : layoutMode === 'compact_grid' ? 'max-w-6xl' : 'max-w-4xl'
    } mx-auto px-4 py-6 animate-fadeIn pb-24 space-y-6`}>
      
      {/* Modal de Creación / Edición de Rutinas */}
      <RoutineEditorModal
        key={routineToEdit ? routineToEdit.id : 'new-routine'}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialRoutine={routineToEdit}
        exercises={exercises}
        gender={gender}
        onSaved={(saved) => {
          setSelectedRoutine(saved);
          if (!activeRoutineId) {
            handleSetActiveRoutine(saved.id);
          }
        }}
      />

      <WorkoutStartCard
        key={plannedRoutine?.id ?? 'workout-start'}
        routine={plannedRoutine}
        isRotational={isRotational}
        activeSession={activeSession}
        onStartDay={handleStartWorkoutFromDay}
        onResume={onResumeSession}
      />

      {/* Encabezado y Selector de Sub-pestañas */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-400" />
            Gestión de Rutinas & Planificador
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Diseña tus propias rutinas a medida o entrena con plantillas científicas
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Botón Crear Nueva Rutina */}
          <button
            type="button"
            onClick={handleCreateNewRoutine}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs rounded-2xl flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Crear Rutina Propia</span>
          </button>

          {/* Selector de Pestañas: Biblioteca / Planificador */}
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('routines')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'routines'
                  ? 'bg-zinc-800 text-emerald-300 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Biblioteca
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('planner')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'planner'
                  ? 'bg-zinc-800 text-emerald-300 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Planificador</span>
            </button>
          </div>
        </div>
      </div>

      {/* Widget de Preparación Diaria (Readiness & Autorregulación) */}
      <ReadinessWidget />

      {/* PESTAÑA 1: BIBLIOTECA DE RUTINAS */}
      {activeTab === 'routines' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Columna Izquierda: Selector de Rutina */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Rutinas Disponibles ({routines.length})
              </h2>
            </div>

            <div className="space-y-2.5">
              {routines.map(r => {
                const isActive = r.id === activeRoutineId;
                const isSelected = selectedRoutine?.id === r.id;

                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRoutine(r)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all relative overflow-hidden ${
                      isSelected
                        ? 'bg-emerald-950/25 border-emerald-500/60 shadow-lg shadow-emerald-950/30 ring-1 ring-emerald-500/40'
                        : 'bg-zinc-900/80 border-zinc-800/90 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase border ${
                          r.isTemplate
                            ? 'bg-zinc-950 border-zinc-800 text-zinc-400'
                            : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        }`}>
                          {r.isTemplate ? 'Plantilla' : 'Personalizada'}
                        </span>

                        {isActive && (
                          <span className="flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-500 text-zinc-950 shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Activa en Planificador</span>
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] text-zinc-500 font-mono font-semibold shrink-0">
                        {r.days.length} {r.days.length === 1 ? 'día' : 'días'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-zinc-100 mt-1">{r.name}</h3>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                      {r.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Columna Derecha: Detalle de Días de la Rutina Seleccionada */}
          <div className="md:col-span-7 space-y-4">
            {selectedRoutine ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-5">
                
                {/* Cabecera de la Rutina Seleccionada */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        selectedRoutine.isTemplate
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-400'
                          : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      }`}>
                        {selectedRoutine.isTemplate ? 'Plantilla Científica' : 'Rutina Personalizada'}
                      </span>
                      <span className="text-xs text-zinc-400 font-mono">
                        {selectedRoutine.days.length > 7 || selectedRoutine.days.some(d => d.dayOfWeek === -1)
                        ? `⚡ Ciclo Rotativo (${selectedRoutine.days.length} sesiones)`
                        : `${selectedRoutine.daysPerWeek || selectedRoutine.days.length} sesiones/sem`}
                      </span>
                    </div>

                    <h2 className="text-xl font-extrabold text-zinc-100">{selectedRoutine.name}</h2>
                    <p className="text-xs text-zinc-400 leading-relaxed">{selectedRoutine.description}</p>
                    
                    {/* Botón de Selección como Rutina Activa Semanal */}
                    <div className="pt-2">
                      {selectedRoutine.id === activeRoutineId ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-sm shadow-emerald-500/10">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>✓ Rutina Seleccionada para esta Semana</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetActiveRoutine(selectedRoutine.id)}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-emerald-500/20 text-zinc-300 hover:text-emerald-300 border border-zinc-700 hover:border-emerald-500/40 text-xs font-bold transition-all shadow-sm group"
                        >
                          <Check className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
                          <span>Elegir como mi Rutina Activa Semanal</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Acciones de la Rutina (Editar / Clonar / Eliminar) */}
                  <div className="flex items-center gap-1.5 self-start shrink-0">
                    {!selectedRoutine.isTemplate ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEditRoutine(selectedRoutine)}
                          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl border border-zinc-700 flex items-center gap-1.5 transition-all"
                          title="Modificar ejercicios, series o días"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteRoutine(selectedRoutine.id)}
                          className="p-1.5 bg-zinc-950 hover:bg-rose-950/30 text-zinc-500 hover:text-rose-400 text-xs font-bold rounded-xl border border-zinc-800 transition-all"
                          title="Eliminar rutina personalizada"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCloneTemplate(selectedRoutine)}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-emerald-500/20 text-zinc-200 hover:text-emerald-300 text-xs font-bold rounded-xl border border-zinc-700 flex items-center gap-1.5 transition-all"
                        title="Crear una copia editable de esta plantilla"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Personalizar Copia</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Días y Ejercicios: Vista Enfocada con Selector Horizontal */}
                <div className="space-y-4 pt-1">
                  {selectedRoutine.days.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500 bg-zinc-950 border border-zinc-800/80 rounded-2xl p-6">
                      <p className="text-sm">Esta rutina no tiene sesiones ni días configurados aún.</p>
                    </div>
                  ) : (() => {
                    const safeDayIndex = Math.min(Math.max(0, selectedDayIndex), selectedRoutine.days.length - 1);
                    const activeDay = selectedRoutine.days[safeDayIndex];
                    const todayDayOfWeek = new Date().getDay();

                    return (
                      <div className="space-y-4">
                        {/* Selector Horizontal de Sesiones / Días */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <h3 className="font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                              <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Sesiones del Plan ({selectedRoutine.days.length})</span>
                            </h3>
                            <span className="text-zinc-500 font-mono text-[11px]">
                              Sesión {safeDayIndex + 1} de {selectedRoutine.days.length}
                            </span>
                          </div>

                          {/* Pestañas Horizontales Deslizables */}
                          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pt-0.5">
                            {selectedRoutine.days.map((day, dIdx) => {
                              const isSelected = dIdx === safeDayIndex;
                              const isToday = day.dayOfWeek === todayDayOfWeek;

                              return (
                                <button
                                  key={day.id || dIdx}
                                  type="button"
                                  onClick={() => setSelectedDayIndex(dIdx)}
                                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
                                    isSelected
                                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md shadow-emerald-500/25'
                                      : 'bg-zinc-950/80 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                                  }`}
                                >
                                  <span className="font-extrabold">{`Día ${dIdx + 1}`}</span>
                                  <span className={`text-[11px] font-semibold max-w-[120px] truncate ${isSelected ? 'text-zinc-950' : 'text-zinc-400'}`}>
                                    {day.name}
                                  </span>
                                  {isToday && (
                                    <span className={`text-[9px] uppercase tracking-wider font-black px-1.5 py-0.2 rounded ${
                                      isSelected
                                        ? 'bg-zinc-950 text-emerald-400'
                                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    }`}>
                                      Hoy
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Tarjeta de Sesión Enfocada Única */}
                        {activeDay && (
                          <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                            {/* Cabecera del Día Seleccionado con CTA de Inicio */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-900">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-mono font-bold">
                                    Sesión {safeDayIndex + 1}
                                  </span>
                                  <h4 className="text-base font-extrabold text-zinc-100">{activeDay.name}</h4>
                                  {activeDay.dayOfWeek === -1 ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                      <Zap className="w-2.5 h-2.5" />
                                      <span>Sin día fijo (Rotativo)</span>
                                    </span>
                                  ) : activeDay.dayOfWeek !== undefined ? (
                                    <span className="text-[10px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                                      {daysOfWeek[activeDay.dayOfWeek] || 'Sin asignar'}
                                    </span>
                                  ) : null}
                                  <span className="text-[11px] text-zinc-500 font-mono">
                                    • {activeDay.exercises.length} {activeDay.exercises.length === 1 ? 'ejercicio' : 'ejercicios'}
                                  </span>
                                </div>
                                {activeDay.description && (
                                  <p className="text-xs text-zinc-400 leading-snug">{activeDay.description}</p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => handleStartWorkoutFromDay(selectedRoutine, activeDay)}
                                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all shrink-0"
                              >
                                <Play className="w-4 h-4 fill-current" />
                                <span>Iniciar este Entrenamiento</span>
                              </button>
                            </div>

                            {/* Lista Compacta de Alta Densidad de Ejercicios */}
                            <div className="space-y-1.5">
                              {activeDay.exercises.length === 0 ? (
                                <div className="text-xs text-zinc-500 py-6 text-center">
                                  No hay ejercicios configurados en este día.
                                </div>
                              ) : (
                                activeDay.exercises.map((cfg, eIdx) => {
                                  const ex = exercises.find(e => e.id === cfg.exerciseId);
                                  const isCardio = cfg.exerciseId.startsWith('cardio-');
                                  const muscleLabel = isCardio
                                    ? '🔥 Cardio Zona 2'
                                    : (ex?.primaryMuscle ? (muscleLabels[ex.primaryMuscle] || ex.primaryMuscle) : '');
                                  const restFormatted = cfg.restSeconds >= 60 && cfg.restSeconds % 60 === 0
                                    ? `${cfg.restSeconds / 60}m`
                                    : cfg.restSeconds > 60
                                    ? `${Math.floor(cfg.restSeconds / 60)}m ${cfg.restSeconds % 60}s`
                                    : `${cfg.restSeconds}s`;

                                  const noteKey = `${activeDay.id || safeDayIndex}-${cfg.exerciseId}-${eIdx}`;
                                  const isNoteExpanded = !!expandedNotes[noteKey];

                                  return (
                                    <div
                                      key={noteKey}
                                      className={`text-xs p-2.5 sm:px-3 sm:py-2.5 rounded-xl border transition-all ${
                                        isCardio
                                          ? 'bg-emerald-950/20 border-emerald-500/30 text-zinc-200'
                                          : 'bg-zinc-900/60 text-zinc-300 border-zinc-900/80 hover:border-zinc-800'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        {/* Nombre y Músculo */}
                                        <div className="flex items-center gap-2 min-w-0">
                                          <span className="w-4 shrink-0 text-[11px] font-mono text-emerald-400 font-extrabold">
                                            {eIdx + 1}.
                                          </span>
                                          <span className="font-bold text-zinc-100 truncate text-xs sm:text-sm">
                                            {ex?.name || cfg.exerciseId}
                                          </span>
                                          {muscleLabel && (
                                            <span className={`hidden sm:inline-block shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                              isCardio
                                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                                            }`}>
                                              {muscleLabel}
                                            </span>
                                          )}
                                        </div>

                                        {/* Métricas Compactas y Botón de Nota Técnica */}
                                        <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-mono">
                                          <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-bold text-emerald-400 whitespace-nowrap">
                                            {isCardio ? `${cfg.defaultSets} blq` : `${cfg.defaultSets}×`}
                                          </span>
                                          <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-bold text-zinc-200 whitespace-nowrap">
                                            {isCardio ? cfg.targetRepsRange : `${cfg.targetRepsRange} reps`}
                                          </span>
                                          {!isCardio && (
                                            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-teal-300 text-[10px] whitespace-nowrap" title="Tiempo de descanso">
                                              ⏱️ {restFormatted}
                                            </span>
                                          )}
                                          {!isCardio && cfg.defaultSetType === 'failure' && (
                                            <span className="hidden md:inline-block px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-[9px] whitespace-nowrap">
                                              Fallo
                                            </span>
                                          )}
                                          {cfg.notes && (
                                            <button
                                              type="button"
                                              onClick={() => setExpandedNotes(prev => ({ ...prev, [noteKey]: !prev[noteKey] }))}
                                              className={`p-1 rounded-lg border transition-all ${
                                                isNoteExpanded
                                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                                              }`}
                                              title={isNoteExpanded ? 'Ocultar nota técnica' : 'Ver nota técnica'}
                                            >
                                              <Info className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      </div>

                                      {/* Nota Técnica Colapsable */}
                                      {cfg.notes && isNoteExpanded && (
                                        <div className="mt-2 text-[11px] text-zinc-400 pl-6 pr-2 py-1.5 bg-zinc-950/80 border border-zinc-800/80 rounded-lg leading-relaxed animate-in fade-in duration-200">
                                          <span className="text-emerald-400 font-bold mr-1">Técnica:</span>
                                          {cfg.notes}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

              </div>
            ) : (
              <div className="text-center py-12 text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <Dumbbell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Selecciona una rutina para ver el desglose o crea tu propia rutina personalizada.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PESTAÑA 2: PLANIFICADOR SEMANAL (EXCLUSIVO DE LA RUTINA ACTIVA) */}
      {activeTab === 'planner' && (
        <div className="space-y-6">
          {plannedRoutine ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-5">
              
              {/* Encabezado del Planificador con Selector de Rutina Activa */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400">
                      <CalendarCheck className="w-4 h-4" />
                    </span>
                    <h2 className="text-base font-extrabold text-zinc-100">
                      Planificación Semanal de la Rutina
                    </h2>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Distribución de estímulos y días de descanso para tu rutina seleccionada
                  </p>
                </div>

                {/* Selector rápido de Rutina Activa */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Selector rápido de Rutina Activa */}
                  <div className="flex items-center gap-2.5 bg-zinc-950 border border-zinc-800/90 px-3.5 py-2 rounded-2xl">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">
                      Rutina:
                    </span>
                    <div className="relative">
                      <select
                        value={plannedRoutine.id}
                        onChange={(e) => handleSetActiveRoutine(e.target.value)}
                        className="bg-transparent text-xs font-bold text-emerald-400 focus:outline-none cursor-pointer pr-6 appearance-none"
                      >
                        {routines.map(r => (
                          <option key={r.id} value={r.id} className="bg-zinc-900 text-zinc-200">
                            {r.name} ({r.days.length}d)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <span className="text-xs font-mono text-zinc-500 shrink-0">
                      {plannedRoutine.days.length} sesiones/sem
                    </span>
                  </div>

                  {/* BOTÓN PARA DESPLEGAR EL ANÁLISIS POR MÚSCULO BAJO DEMANDA */}
                  <button
                    type="button"
                    onClick={() => {
                      const nextState = !showMuscleAnalytics;
                      setShowMuscleAnalytics(nextState);
                      if (!nextState) setSelectedMuscleFilter(null);
                    }}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 border shadow-sm ${
                      showMuscleAnalytics || selectedMuscleFilter
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/50 shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                        : 'bg-zinc-950 hover:bg-zinc-800/80 text-zinc-300 border-zinc-800'
                    }`}
                    title="Inspeccionar distribución biomecánica y frecuencia de cada músculo"
                  >
                    <Activity className={`w-3.5 h-3.5 ${showMuscleAnalytics || selectedMuscleFilter ? 'text-emerald-400 animate-pulse' : 'text-zinc-400'}`} />
                    <span>Inspector Biomecánico</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">
                      {detailedMusclesList.length}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${showMuscleAnalytics ? 'rotate-180 text-emerald-400' : ''}`} />
                  </button>
                </div>
              </div>

              {/* PANEL DE INSPECCIÓN BIOMECÁNICA: ESTÉTICO, ENRIQUECIDO Y NO HOSTIGANTE */}
              {showMuscleAnalytics && detailedMusclesList.length > 0 && (
                <div className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/90 rounded-3xl p-4 sm:p-5 space-y-4 shadow-2xl transition-all animate-fadeIn">
                  
                  {/* Encabezado y Selector Horizontal de Músculos */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-zinc-900">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                          Distribución de Estímulo y Recuperación
                        </h4>
                        <p className="text-[11px] text-zinc-400">
                          Selecciona un grupo muscular para ver su cadencia, descanso biológico e iluminarlo en el calendario
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="text-[11px] font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-xl border border-zinc-800">
                        {detailedMusclesList.length} grupos trabajados
                      </span>
                    </div>
                  </div>

                  {/* Selector Horizontal en Píldoras con Scroll Táctil */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {/* Botón Ver Todos */}
                    <button
                      type="button"
                      onClick={() => setSelectedMuscleFilter(null)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 ${
                        selectedMuscleFilter === null
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                          : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-400 border-zinc-800'
                      }`}
                    >
                      <span>🎯 Vista Global</span>
                    </button>

                    {/* Chips de grupos musculares */}
                    {detailedMusclesList.map(stat => {
                      const isSelected = selectedMuscleFilter === stat.name;
                      const isOptimal = stat.frequency >= 2;

                      return (
                        <button
                          key={stat.name}
                          type="button"
                          onClick={() => {
                            setSelectedMuscleFilter(isSelected ? null : stat.name);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border shrink-0 ${
                            isSelected
                              ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md shadow-emerald-500/25 scale-[1.02]'
                              : isOptimal
                              ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-emerald-500/30'
                              : 'bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 border-zinc-800'
                          }`}
                        >
                          <span>{stat.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-extrabold font-mono ${
                            isSelected
                              ? 'bg-zinc-950/20 text-zinc-950'
                              : isOptimal
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {stat.frequency}x
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* VISTA 1: DETALLE BIOMECÁNICO COMPLETO CUANDO HAY UN MÚSCULO EN FOCO */}
                  {activeMuscleData && selectedMuscleFilter ? (
                    <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-4 space-y-3.5 shadow-lg animate-fadeIn">
                      
                      {/* Cabecera del Músculo */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/80">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50"></span>
                          <h4 className="text-base font-extrabold text-zinc-100 flex items-center gap-2">
                            <span>{activeMuscleData.name}</span>
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              Frecuencia {activeMuscleData.frequency}x
                            </span>
                          </h4>
                        </div>

                        <div className="flex items-center gap-3 self-start sm:self-auto">
                          <span className="text-xs font-mono text-zinc-300 font-bold bg-zinc-950 px-2.5 py-1 rounded-xl border border-zinc-800">
                            {activeMuscleData.totalSets} series directas
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedMuscleFilter(null)}
                            className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors underline underline-offset-2"
                          >
                            ✕ Ver vista global
                          </button>
                        </div>
                      </div>

                      {/* 2 Columnas Balanceadas: Días de Estímulo y Días de Descanso */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        
                        {/* 1. Días de Estímulo */}
                        <div className="bg-zinc-950/90 p-3.5 rounded-xl border border-zinc-800/80 space-y-2">
                          <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Dumbbell className="w-3.5 h-3.5" />
                            <span>Días de Estímulo ({activeMuscleData.sessions.length} sesiones)</span>
                          </span>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {activeMuscleData.sessions.map((s, idx) => (
                              <div
                                key={idx}
                                className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 flex items-center gap-2 font-medium"
                              >
                                <span className="text-[10px] font-bold text-emerald-400 uppercase">
                                  {s.dayDow !== undefined && s.dayDow !== -1 ? daysOfWeek[s.dayDow] : '⚡ Rotativo'}
                                </span>
                                <span className="text-zinc-400">·</span>
                                <span>{s.dayName}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 2. Días de Descanso y Recuperación */}
                        <div className="bg-zinc-950/90 p-3.5 rounded-xl border border-zinc-800/80 space-y-1.5">
                          <span className="text-[10px] font-extrabold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5" />
                            <span>Días de Descanso y Recuperación</span>
                          </span>

                          <div className="text-xs font-bold text-teal-300">
                            {activeMuscleData.restDaysDescription}
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-snug pt-0.5">
                            {activeMuscleData.frequency >= 2
                              ? 'Tiempo de supercompensación óptimo (48h - 72h) entre cada sesión para maximizar la síntesis proteica miofibrilar.'
                              : 'Recuperación completa. Se recomienda evaluar si elevar la frecuencia a 2x favorece mayor estímulo hipertrófico.'}
                          </p>
                        </div>
                      </div>

                      {/* 3. Ejercicios Asignados en la Rutina */}
                      <div className="flex items-center gap-2 pt-1 flex-wrap">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">
                          Ejercicios del grupo:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from(new Set(activeMuscleData.sessions.flatMap(s => s.exercises))).map((exName, exI) => (
                            <span
                              key={exI}
                              className="text-xs px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300"
                            >
                              {exName}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  ) : (
                    /* VISTA 2: RESUMEN GLOBAL ELEGANTE CUANDO ESTÁ EN "TODOS" */
                    <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs animate-fadeIn">
                      <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                          Músculos con Frecuencia Óptima (2x+)
                        </span>
                        <div className="text-lg font-extrabold text-zinc-100 font-mono">
                          {detailedMusclesList.filter(m => m.frequency >= 2).length} de {detailedMusclesList.length}
                        </div>
                        <p className="text-[10px] text-zinc-400">Estimulados 2 o más veces por microciclo</p>
                      </div>

                      <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-teal-400 uppercase tracking-wider">
                          Volumen Total Programado
                        </span>
                        <div className="text-lg font-extrabold text-zinc-100 font-mono">
                          {detailedMusclesList.reduce((acc, m) => acc + m.totalSets, 0)} series
                        </div>
                        <p className="text-[10px] text-zinc-400">Distribuidas en {plannedRoutine.days.length} sesiones</p>
                      </div>

                      <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/80 flex flex-col justify-between">
                        <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">
                          Interactividad Visual
                        </span>
                        <p className="text-[11px] text-zinc-300 leading-snug py-1">
                          👆 Toca cualquier músculo arriba para <strong>iluminar sus días exactos en el calendario</strong> y revisar descansos.
                        </p>
                        <span className="text-[10px] text-emerald-400/90 font-bold">Resaltado dinámico activo</span>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* Controles de Modo de Planificación (Ciclo Secuencial vs Calendario Semanal) */}
              {(() => {
                const isRotational = plannedRoutine.days.some(d => d.dayOfWeek === -1) || plannedRoutine.days.length > 7;
                const effectiveMode = plannerMode === 'auto' ? (isRotational ? 'cycle' : 'weekly') : plannerMode;

                return (
                  <div className="space-y-4">
                    {/* Barra de alternancia de vista */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800/90">
                      <div className="flex items-center gap-2 text-xs">
                        {isRotational ? (
                          <div className="flex items-center gap-2 text-emerald-300">
                            <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>
                              <strong>Ciclo Rotativo Continuo ({plannedRoutine.days.length} sesiones)</strong>: Entrenas en secuencia progresiva sin depender de un día fijo de la semana.
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-zinc-300">
                            <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>
                              <strong>Calendario Fijo Semanal</strong>: Sesiones asignadas a días fijos (Lunes a Domingo).
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-end sm:self-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => setPlannerMode('cycle')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            effectiveMode === 'cycle'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="Ver sesiones en secuencia ordenada continua"
                        >
                          <Zap className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Ciclo Secuencial ({plannedRoutine.days.length}d)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPlannerMode('weekly')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            effectiveMode === 'weekly'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="Ver distribución en días fijos de la semana (7 días)"
                        >
                          <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Calendario Semanal</span>
                        </button>
                      </div>
                    </div>

                    {/* VISTA 1: CICLO SECUENCIAL CONTINUO (Ideal para >7 días o sin día fijo) */}
                    {effectiveMode === 'cycle' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {plannedRoutine.days.map((day, dIdx) => {
                            // Extraer músculos únicos de este día (excluyendo cardio)
                            const hasCardio = day.exercises.some(cfg => cfg.exerciseId.startsWith('cardio-'));
                            const dayMuscles = Array.from(new Set(
                              day.exercises.map(cfg => {
                                if (cfg.exerciseId.startsWith('cardio-')) return null;
                                const ex = exercises.find(e => e.id === cfg.exerciseId);
                                return ex?.primaryMuscle ? (muscleLabels[ex.primaryMuscle] || ex.primaryMuscle) : null;
                              }).filter(Boolean) as string[]
                            ));

                            const isMuscleTargeted = selectedMuscleFilter ? dayMuscles.includes(selectedMuscleFilter) : false;
                            const isMuscleDimmed = selectedMuscleFilter ? !isMuscleTargeted : false;

                            return (
                              <div
                                key={day.id || dIdx}
                                className={`bg-zinc-950 border rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all duration-200 shadow-md group ${
                                  isMuscleTargeted
                                    ? 'border-emerald-400 ring-2 ring-emerald-400/80 bg-emerald-950/25 shadow-xl shadow-emerald-500/20 scale-[1.01]'
                                    : isMuscleDimmed
                                    ? 'border-zinc-900 opacity-35 grayscale-[20%]'
                                    : 'border-zinc-800/90 hover:border-zinc-700'
                                }`}
                              >
                                <div className="space-y-2">
                                  {/* Encabezado de la sesión en el ciclo */}
                                  <div className="flex items-center justify-between gap-1 pb-2 border-b border-zinc-900">
                                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 uppercase tracking-wider">
                                      Paso {dIdx + 1} de {plannedRoutine.days.length}
                                    </span>

                                    {day.dayOfWeek === -1 || day.dayOfWeek === undefined ? (
                                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                                        <Zap className="w-3 h-3" />
                                        <span>Rotativo</span>
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-mono text-zinc-500">
                                        {daysOfWeek[day.dayOfWeek]}
                                      </span>
                                    )}
                                  </div>

                                  <div>
                                    <h4 className="text-sm font-bold text-zinc-100 group-hover:text-emerald-300 transition-colors">
                                      {day.name}
                                    </h4>
                                    {day.description && (
                                      <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                                        {day.description}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-[10px] text-zinc-400 font-mono">
                                    {day.exercises.length} {day.exercises.length === 1 ? 'bloque' : 'ejercicios programados'}
                                  </div>

                                  {/* Músculos trabajados */}
                                  {(dayMuscles.length > 0 || hasCardio) && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {dayMuscles.map(m => {
                                        const isMatch = selectedMuscleFilter === m;
                                        return (
                                          <span
                                            key={m}
                                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all ${
                                              isMatch
                                                ? 'bg-emerald-500 text-zinc-950 border border-emerald-400 font-extrabold shadow-sm shadow-emerald-500/30 ring-1 ring-emerald-400 scale-105'
                                                : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                            }`}
                                          >
                                            {m}
                                          </span>
                                        );
                                      })}
                                      {hasCardio && (
                                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                          🔥 Cardio 15-20m
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  {/* Previsualización rápida de ejercicios */}
                                  {day.exercises.length > 0 && (
                                    <div className="space-y-1 pt-1.5 border-t border-zinc-900/80">
                                      {day.exercises.slice(0, 4).map((cfg, exIdx) => {
                                        const ex = exercises.find(e => e.id === cfg.exerciseId);
                                        return (
                                          <div key={exIdx} className="text-[10px] text-zinc-400 truncate flex items-center justify-between gap-1.5">
                                            <div className="truncate flex items-center gap-1">
                                              <span className="w-3 text-zinc-600 font-mono">{exIdx + 1}.</span>
                                              <span className="truncate">{ex?.name || cfg.exerciseId}</span>
                                            </div>
                                            <span className="text-[9px] font-mono text-zinc-500 shrink-0">
                                              {cfg.defaultSets}×{cfg.targetRepsRange}
                                            </span>
                                          </div>
                                        );
                                      })}
                                      {day.exercises.length > 4 && (
                                        <div className="text-[9px] text-zinc-600 font-mono pl-4">
                                          + {day.exercises.length - 4} ejercicios más...
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* Botón de iniciar entreno */}
                                <button
                                  type="button"
                                  onClick={() => handleStartWorkoutFromDay(plannedRoutine, day)}
                                  className="mt-3 w-full py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-zinc-950 text-xs font-extrabold rounded-xl transition-all text-center flex items-center justify-center gap-1.5 shadow-sm"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>Entrenar Sesión</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* VISTA 2: CALENDARIO SEMANAL FIJO (7 DÍAS) */}
                    {effectiveMode === 'weekly' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3">
                        {daysOfWeek.map((dayName, dayIndex) => {
                          // Mapear los días asignados a este día de la semana
                          const assignedDays = plannedRoutine.days
                            .filter(d => d.dayOfWeek === dayIndex)
                            .map(d => ({ routine: plannedRoutine, day: d }));

                          const isToday = new Date().getDay() === dayIndex;
                          const routineHasCardio = plannedRoutine.days.some(d => d.exercises.some(c => c.exerciseId.startsWith('cardio-')));

                          // Verificar si algún ejercicio asignado a este día trabaja el músculo filtrado (excluyendo cardio)
                          const isMuscleTargeted = selectedMuscleFilter 
                            ? assignedDays.some(({ day }) => day.exercises.some(cfg => {
                                if (cfg.exerciseId.startsWith('cardio-')) return false;
                                const ex = exercises.find(e => e.id === cfg.exerciseId);
                                return ex?.primaryMuscle && (muscleLabels[ex.primaryMuscle] || ex.primaryMuscle) === selectedMuscleFilter;
                              }))
                            : false;
                          const isMuscleDimmed = selectedMuscleFilter ? !isMuscleTargeted : false;

                          return (
                            <div
                              key={dayName}
                              className={`rounded-2xl p-3.5 border flex flex-col justify-between min-h-[175px] transition-all duration-200 ${
                                isMuscleTargeted
                                  ? 'bg-emerald-950/30 border-emerald-400 ring-2 ring-emerald-400/80 shadow-xl shadow-emerald-500/20 scale-[1.02]'
                                  : isMuscleDimmed
                                  ? 'bg-zinc-950/30 border-zinc-900/60 opacity-35 grayscale-[20%]'
                                  : isToday
                                  ? 'bg-emerald-950/20 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/30'
                                  : assignedDays.length > 0
                                  ? 'bg-zinc-950 border-zinc-800/90 hover:border-zinc-700'
                                  : 'bg-zinc-950/60 border-zinc-900/80'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-2.5">
                                  <span className={`text-xs font-extrabold ${
                                    isToday ? 'text-emerald-400' : assignedDays.length > 0 ? 'text-zinc-200' : 'text-zinc-400'
                                  }`}>
                                    {dayName}
                                  </span>
                                  {isToday && (
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" title="Hoy"></span>
                                  )}
                                </div>

                                {assignedDays.length > 0 ? (
                                  <div className="space-y-2">
                                    {assignedDays.map(({ day }) => {
                                      const hasCardio = day.exercises.some(cfg => cfg.exerciseId.startsWith('cardio-'));
                                      const dayMuscles = Array.from(new Set(
                                        day.exercises.map(cfg => {
                                          if (cfg.exerciseId.startsWith('cardio-')) return null;
                                          const ex = exercises.find(e => e.id === cfg.exerciseId);
                                          return ex?.primaryMuscle ? (muscleLabels[ex.primaryMuscle] || ex.primaryMuscle) : null;
                                        }).filter(Boolean) as string[]
                                      ));

                                      return (
                                        <div
                                          key={day.id}
                                          className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/90 text-[11px] space-y-1.5"
                                        >
                                          <div className="font-bold text-zinc-100 line-clamp-2 leading-snug">
                                            {day.name}
                                          </div>
                                          
                                          <div className="text-[10px] text-zinc-400 font-mono">
                                            {day.exercises.length} bloques
                                          </div>

                                          {(dayMuscles.length > 0 || hasCardio) && (
                                            <div className="flex flex-wrap gap-1 pt-1 border-t border-zinc-800/60">
                                              {dayMuscles.map(m => (
                                                <span
                                                  key={m}
                                                  className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                                                >
                                                  {m}
                                                </span>
                                              ))}
                                              {hasCardio && (
                                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                                  🔥 Cardio 15-20m
                                                </span>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="p-2.5 rounded-xl bg-zinc-900/50 border border-zinc-800/60 text-center space-y-1.5 my-1">
                                    <div className="text-[11px] text-teal-300 font-extrabold">
                                      🛌 Descanso Total
                                    </div>
                                    <div className="text-[9px] text-zinc-400 leading-tight">
                                      Recuperación SNC & Tejido Conectivo (Sin Cargas)
                                    </div>
                                    {routineHasCardio && (
                                      <div className="pt-1 border-t border-zinc-800/60">
                                        <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                          🔥 Cardio LISS: 20m (Zona 2)
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              {assignedDays.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleStartWorkoutFromDay(assignedDays[0].routine, assignedDays[0].day)}
                                  className="mt-3 w-full py-1.5 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-zinc-950 text-[11px] font-extrabold rounded-xl transition-all text-center flex items-center justify-center gap-1 shadow-sm"
                                >
                                  <Play className="w-3 h-3 fill-current" /> Entrenar
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="text-center py-12 text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
              <Dumbbell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No tienes ninguna rutina seleccionada para planificar.</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
