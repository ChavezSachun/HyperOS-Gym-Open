import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Activity, 
  Dumbbell, 
  Download, 
  PieChart,
  Layers,
  Award,
  Search,
  ChevronDown,
  X,
  Check
} from 'lucide-react';
import type { 
  WorkoutSession, 
  Exercise, 
  AnthropometricRecord,
  MajorMuscle,
  MuscleActivation,
  UserGender 
} from '../../types';
import { BackupControls } from '../settings/BackupControls';
import { estimate1RM, calculateSetVolumeKg } from '../../utils/calculations';
import { useTouchScrollGuard } from '../../hooks/useTouchScrollGuard';
import { MuscleMap } from '../anatomy/MuscleMap';
import { ProportionsHubView } from '../body/ProportionsHubView';
import { ConsistencyHeatmap } from './ConsistencyHeatmap';
import { VolumeLandmarksView } from './VolumeLandmarksView';

const ANALYTICS_MUSCLE_LABELS: Record<MajorMuscle, string> = {
  chest: 'Pecho',
  back: 'Espalda',
  shoulders: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  forearms: 'Antebrazos',
  quads: 'Cuádriceps',
  hamstrings: 'Isquiosurales',
  glutes: 'Glúteos',
  calves: 'Gemelos',
  abs: 'Abdomen',
  traps: 'Trapecios'
};

interface AnalyticsViewProps {
  sessions: WorkoutSession[];
  exercises: Exercise[];
  measurements: AnthropometricRecord[];
  onRefreshData: () => void;
  unit?: 'kg' | 'lbs';
  gender?: UserGender;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  sessions,
  exercises,
  measurements,
  onRefreshData,
  unit = 'kg',
  gender = 'male'
}) => {
  const [activeTab, setActiveTab] = useState<'progress' | 'landmarks' | 'volume' | 'muscles' | 'body' | 'backup'>('progress');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(exercises[0]?.id || 'bench-press-barbell');
  const [hasManualExerciseSelection, setHasManualExerciseSelection] = useState(false);
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false);
  const [pickerSearchTerm, setPickerSearchTerm] = useState('');
  const [pickerScope, setPickerScope] = useState<'trained' | 'all'>('trained');
  const [pickerMuscleFilter, setPickerMuscleFilter] = useState<MajorMuscle | 'all'>('all');
  const [oneRmFormula, setOneRmFormula] = useState<'brzycki' | 'epley' | 'hybrid'>('hybrid');

  const {
    handleTouchStart: guardTouchStart,
    handleTouchMove: guardTouchMove,
    handleTouchEnd: guardTouchEnd,
    handleTouchCancel: guardTouchCancel,
    shouldCancelClick
  } = useTouchScrollGuard(10);

  // Filtrar sesiones completadas
  const completedSessions = useMemo(() => {
    return sessions
      .filter(s => s.status === 'completed')
      .sort((a, b) => a.startedAt - b.startedAt);
  }, [sessions]);

  // Índice de ejercicios con sesiones reales registradas (ordenados por última vez entrenado)
  const exerciseUsageMap = useMemo(() => {
    const map = new Map<string, { sessionsCount: number; lastTrainedAt: number }>();

    for (const session of completedSessions) {
      const recordedExerciseIds = new Set(
        session.exercises
          .filter(exercise => exercise.sets.some(set => set.completed))
          .map(exercise => exercise.exerciseId)
      );
      for (const exerciseId of recordedExerciseIds) {
        const existing = map.get(exerciseId);
        if (existing) {
          existing.sessionsCount += 1;
          existing.lastTrainedAt = Math.max(existing.lastTrainedAt, session.startedAt);
        } else {
          map.set(exerciseId, {
            sessionsCount: 1,
            lastTrainedAt: session.startedAt
          });
        }
      }
    }

    return map;
  }, [completedSessions]);

  const trainedExercises = useMemo(() => {
    return exercises
      .filter(ex => exerciseUsageMap.has(ex.id))
      .sort((a, b) => {
        const usageB = exerciseUsageMap.get(b.id)?.lastTrainedAt || 0;
        const usageA = exerciseUsageMap.get(a.id)?.lastTrainedAt || 0;
        if (usageB !== usageA) return usageB - usageA;
        return a.name.localeCompare(b.name);
      });
  }, [exercises, exerciseUsageMap]);

  // Seleccionar automáticamente el ejercicio entrenado más reciente si hay historial y el usuario no eligió otro
  useEffect(() => {
    const mostRecentExercise = trainedExercises[0];
    if (!hasManualExerciseSelection && mostRecentExercise) {
      setSelectedExerciseId(mostRecentExercise.id);
    }
  }, [trainedExercises, hasManualExerciseSelection]);

  const selectedExercise = useMemo(() => {
    return exercises.find(ex => ex.id === selectedExerciseId) || exercises[0];
  }, [exercises, selectedExerciseId]);

  const filteredPickerExercises = useMemo(() => {
    const baseList = pickerScope === 'trained' ? trainedExercises : exercises;
    const term = pickerSearchTerm.trim().toLowerCase();

    return baseList.filter(ex => {
      if (pickerMuscleFilter !== 'all' && ex.primaryMuscle !== pickerMuscleFilter) {
        return false;
      }
      if (!term) return true;
      const muscleLabel = ANALYTICS_MUSCLE_LABELS[ex.primaryMuscle]?.toLowerCase() || '';
      return (
        ex.name.toLowerCase().includes(term) ||
        muscleLabel.includes(term) ||
        (ex.equipment && ex.equipment.toLowerCase().includes(term))
      );
    });
  }, [pickerScope, trainedExercises, exercises, pickerMuscleFilter, pickerSearchTerm]);

  // Datos para gráfica de 1RM del ejercicio seleccionado
  const exercise1RMData = useMemo(() => {
    const data: { date: string; maxWeight: number; estimated1RM: number; reps: number; rir?: number }[] = [];

    for (const session of completedSessions) {
      const sessionEx = session.exercises.find(e => e.exerciseId === selectedExerciseId);
      if (sessionEx) {
        let best1RM = 0;
        let topWeight = 0;
        let topReps = 0;
        let topRir: number | undefined = undefined;

        for (const set of sessionEx.sets) {
          if (set.completed && set.type !== 'warmup' && set.weightKg > 0) {
            let calculated1RM = 0;
            const effectiveReps = set.reps + (set.rir || 0);

            if (oneRmFormula === 'brzycki') {
              calculated1RM = effectiveReps <= 36 ? Math.round(set.weightKg * (36 / (37 - effectiveReps)) * 10) / 10 : set.weightKg;
            } else if (oneRmFormula === 'epley') {
              calculated1RM = Math.round(set.weightKg * (1 + effectiveReps / 30) * 10) / 10;
            } else {
              calculated1RM = estimate1RM(set.weightKg, set.reps, set.rpe, set.rir);
            }

            if (calculated1RM > best1RM) {
              best1RM = calculated1RM;
              topWeight = set.weightKg;
              topReps = set.reps;
              topRir = set.rir;
            }
          }
        }

        if (best1RM > 0) {
          data.push({
            date: new Date(session.startedAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
            maxWeight: topWeight,
            estimated1RM: best1RM,
            reps: topReps,
            rir: topRir
          });
        }
      }
    }

    return data;
  }, [completedSessions, selectedExerciseId, oneRmFormula]);

  // Tabla de Mejores Récords Históricos (PRs) de todos los ejercicios
  const allExercisesPRs = useMemo(() => {
    const prMap = new Map<string, { exerciseName: string; maxWeight: number; best1RM: number; reps: number; date: string }>();

    for (const s of completedSessions) {
      for (const sEx of s.exercises) {
        const ex = exercises.find(e => e.id === sEx.exerciseId);
        if (!ex) continue;

        for (const set of sEx.sets) {
          if (set.completed && set.type !== 'warmup' && set.weightKg > 0) {
            const cur1RM = estimate1RM(set.weightKg, set.reps, set.rpe, set.rir);
            const prev = prMap.get(sEx.exerciseId);

            if (!prev || cur1RM > prev.best1RM) {
              prMap.set(sEx.exerciseId, {
                exerciseName: ex.name,
                maxWeight: set.weightKg,
                best1RM: cur1RM,
                reps: set.reps,
                date: new Date(s.startedAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: '2-digit' })
              });
            }
          }
        }
      }
    }

    return Array.from(prMap.values()).sort((a, b) => b.best1RM - a.best1RM);
  }, [completedSessions, exercises]);

  // Datos de volumen total por sesión
  const volumeHistoryData = useMemo(() => {
    return completedSessions.map(session => {
      let vol = 0;
      for (const ex of session.exercises) {
        for (const set of ex.sets) {
          vol += calculateSetVolumeKg(set);
        }
      }
      return {
        date: new Date(session.startedAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
        volume: Math.round(vol),
        name: session.name
      };
    });
  }, [completedSessions]);

  // Cálculo de distribución de volumen y activación por grupo muscular
  const muscleDistribution = useMemo(() => {
    const totals: Record<MajorMuscle, number> = {
      chest: 0,
      back: 0,
      shoulders: 0,
      biceps: 0,
      triceps: 0,
      forearms: 0,
      quads: 0,
      hamstrings: 0,
      glutes: 0,
      calves: 0,
      abs: 0,
      traps: 0
    };

    let totalSetsAll = 0;

    for (const session of completedSessions) {
      for (const sEx of session.exercises) {
        const ex = exercises.find(e => e.id === sEx.exerciseId);
        if (ex) {
          const validSets = sEx.sets.filter(s => s.completed && s.type !== 'warmup').length;
          if (validSets > 0) {
            // Músculo primario
            totals[ex.primaryMuscle] += validSets;
            totalSetsAll += validSets;
            // Músculos secundarios (peso ponderado del 50%)
            for (const sec of ex.secondaryMuscles) {
              totals[sec] += validSets * 0.5;
            }
          }
        }
      }
    }

    const activations: MuscleActivation[] = Object.entries(totals).map(([m, count]) => ({
      muscle: m as MajorMuscle,
      percentage: totalSetsAll > 0 ? Math.min(100, Math.round((count / (totalSetsAll * 0.35)) * 100)) : 0,
      isPrimary: true
    }));

    return { totals, activations, totalSetsAll };
  }, [completedSessions, exercises]);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 animate-fadeIn pb-24 space-y-5 sm:space-y-6 min-w-0">
      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 shrink-0" />
              <span>Analítica & Ciencias del Deporte</span>
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
              {completedSessions.length} sesiones
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Progresión de 1RM, landmarks de volumen (MEV/MRV), heatmap de consistencia y proporciones
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            try {
              const { seed3MonthsHistoricalData } = await import('../../data/demoDataGenerator');
              const res = await seed3MonthsHistoricalData();
              alert(`¡Historial de 3 meses cargado! Se han añadido ${res.sessionsCount} sesiones de entrenamiento y ${res.measurementsCount} registros corporales.`);
              onRefreshData();
            } catch (err) {
              console.error(err);
            }
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/20 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-300 border border-emerald-500/40 rounded-2xl text-xs font-bold transition-all shadow-sm self-start sm:self-auto"
        >
          <span>⚡ Cargar 3 Meses Demo</span>
        </button>
      </div>

      {/* Heatmap de Consistencia Estilo GitHub */}
      <ConsistencyHeatmap 
        sessions={completedSessions} 
        exercises={exercises} 
        unit={unit} 
        weeksToShow={18} 
      />

      {/* Pestañas de Analíticas */}
      <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-2xl overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'progress' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Fuerza & 1RM
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('landmarks')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
            activeTab === 'landmarks' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Landmarks (MEV/MRV)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('volume')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'volume' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Volumen Total
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('muscles')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'muscles' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Balance Muscular
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('body')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'body' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Proporciones & V-Taper
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'backup' ? 'bg-emerald-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Backup JSON
        </button>
      </div>

      {/* PESTAÑA 1: PROGRESIÓN DE 1RM & TABLA DE RÉCORDS */}
      {activeTab === 'progress' && (
        <div className="space-y-6 min-w-0">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4 overflow-hidden">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 border-b border-zinc-800 min-w-0">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Curva de Fuerza & 1RM Estimado</span>
                </h2>
                <p className="text-xs text-zinc-400">
                  Cálculo continuo de repetición máxima ponderada con RIR/RPE
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto min-w-0">
                {/* Selector de Fórmula de 1RM */}
                <div className="flex items-center self-start bg-zinc-950 border border-zinc-800 rounded-xl p-0.5 text-[11px] font-mono font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => setOneRmFormula('hybrid')}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      oneRmFormula === 'hybrid' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                    title="Híbrido Brzycki/Epley con RIR"
                  >
                    Híbrida
                  </button>
                  <button
                    type="button"
                    onClick={() => setOneRmFormula('brzycki')}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      oneRmFormula === 'brzycki' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Brzycki
                  </button>
                  <button
                    type="button"
                    onClick={() => setOneRmFormula('epley')}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      oneRmFormula === 'epley' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Epley
                  </button>
                </div>

                {/* Selector Inteligente de Ejercicio con Buscador y Filtro de Historial */}
                <button
                  type="button"
                  onClick={() => {
                    setPickerSearchTerm('');
                    setPickerScope('trained');
                    setIsExercisePickerOpen(true);
                  }}
                  className="w-full sm:w-64 max-w-full min-w-0 flex items-center justify-between gap-2 bg-zinc-950 border border-zinc-800 hover:border-emerald-500/60 rounded-xl px-3 py-2 text-xs font-bold text-zinc-100 transition-all shadow-sm"
                  title="Buscar y filtrar ejercicio para analizar su curva"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate text-left">
                      {selectedExercise?.name || 'Seleccionar ejercicio'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {exerciseUsageMap.has(selectedExerciseId) && (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                        {exerciseUsageMap.get(selectedExerciseId)?.sessionsCount} ses.
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  </div>
                </button>
              </div>
            </div>

            {exercise1RMData.length === 0 ? (
              <div className="text-center py-16 text-zinc-500">
                <Activity className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Aún no hay registros de este ejercicio en sesiones completadas.</p>
              </div>
            ) : (
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={exercise1RMData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                    <YAxis stroke="#71717a" fontSize={11} domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '16px' }}
                      labelStyle={{ color: '#a1a1aa', fontWeight: 'bold' }}
                      formatter={(val: any, name: any) => [
                        `${val} ${unit}`,
                        name === 'estimated1RM' ? '1RM Estimado' : 'Carga Top'
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="estimated1RM"
                      name="estimated1RM"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: '#10b981', r: 4 }}
                      activeDot={{ r: 6, fill: '#34d399' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="maxWeight"
                      name="maxWeight"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ fill: '#3b82f6', r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Tabla de Mejores Marcas (PRs) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                Récords Personales (PRs) y 1RM Máximos
              </h3>
              <span className="text-[11px] text-zinc-500 font-mono font-bold">
                {allExercisesPRs.length} ejercicios registrados
              </span>
            </div>

            <div className="overflow-x-auto max-h-72 pr-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-500 border-b border-zinc-800 text-[10px] uppercase font-bold">
                    <th className="py-2 px-3">Ejercicio</th>
                    <th className="py-2 px-3 text-center">Carga Máxima</th>
                    <th className="py-2 px-3 text-center">1RM Estimado</th>
                    <th className="py-2 px-3 text-right">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-mono">
                  {allExercisesPRs.map((pr, idx) => (
                    <tr key={idx} className="hover:bg-zinc-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-sans font-bold text-zinc-200">
                        {pr.exerciseName}
                      </td>
                      <td className="py-2.5 px-3 text-center text-zinc-300">
                        {pr.maxWeight} {unit} × {pr.reps}
                      </td>
                      <td className="py-2.5 px-3 text-center text-emerald-400 font-extrabold">
                        {pr.best1RM} {unit}
                      </td>
                      <td className="py-2.5 px-3 text-right text-zinc-500 text-[11px]">
                        {pr.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 2: LANDMARKS DE VOLUMEN (MEV / MAV / MRV) */}
      {activeTab === 'landmarks' && (
        <VolumeLandmarksView sessions={sessions} exercises={exercises} />
      )}

      {/* PESTAÑA 2: VOLUMEN DE TONELAJE */}
      {activeTab === 'volume' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div>
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Tonelaje y Volumen Total de Carga (kg × reps)
            </h2>
            <p className="text-xs text-zinc-400">
              Evolución del estímulo mecánico acumulado por sesión
            </p>
          </div>

          {volumeHistoryData.length === 0 ? (
            <div className="text-center py-16 text-zinc-500">
              <p className="text-sm">Completa tus primeras sesiones para visualizar el volumen acumulado.</p>
            </div>
          ) : (
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeHistoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '16px' }}
                    formatter={(val: any) => [`${val.toLocaleString()} ${unit}`, 'Volumen Total']}
                  />
                  <Area
                    type="monotone"
                    dataKey="volume"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#volGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 3: BALANCE MUSCULAR & MAPA DE CALOR */}
      {activeTab === 'muscles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-emerald-400" />
              Mapa de Calor Anatómico Acumulado
            </h2>
            <p className="text-xs text-zinc-400">
              Distribución de volumen efectivo en todas las sesiones registradas
            </p>

            <MuscleMap
              activations={muscleDistribution.activations}
              interactive={true}
              size="lg"
              showLegend={true}
              gender={gender}
            />
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-zinc-200">Series Efectivas por Grupo Muscular</h3>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {Object.entries(muscleDistribution.totals).map(([muscle, count]) => {
                const pct = muscleDistribution.totalSetsAll > 0 
                  ? Math.round((count / (muscleDistribution.totalSetsAll || 1)) * 100) 
                  : 0;

                return (
                  <div key={muscle} className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-zinc-200 capitalize">{muscle}</span>
                      <span className="font-mono text-emerald-400 font-bold">{count} series ({pct}%)</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, pct * 2.5)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 4: PROPORCIONES CORPORALES & V-TAPER */}
      {activeTab === 'body' && (
        <ProportionsHubView
          measurements={measurements}
          gender={gender}
          unit={unit}
          onRefreshData={onRefreshData}
        />
      )}

      {/* PESTAÑA 5: BACKUP & PRIVACIDAD TOTAL */}
      {activeTab === 'backup' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div>
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Download className="w-5 h-5 text-emerald-400" />
              Soberanía de Datos & Respaldo JSON Offline
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Tus entrenamientos, rutinas y datos antropométricos se guardan 100% de forma local en tu dispositivo con IndexedDB. Cero servidores externos, cero telemetría.
            </p>
          </div>

          <BackupControls filesOnly onRestored={onRefreshData} />
        </div>
      )}

      {/* MODAL BUSCABLE DE SELECCIÓN DE EJERCICIO EN MÉTRICAS (Portal Fullscreen en Móvil) */}
      {isExercisePickerOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setIsExercisePickerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 sm:border sm:border-zinc-800 rounded-none sm:rounded-3xl w-full h-full sm:h-auto sm:max-w-xl sm:max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Cabecera */}
            <div className="shrink-0 pt-[calc(0.75rem+var(--safe-top))] pb-3 pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] sm:p-4 border-b border-zinc-800 bg-zinc-950/95 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-zinc-100 truncate">
                    Seleccionar Ejercicio para Analizar
                  </h3>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {trainedExercises.length > 0
                      ? `${trainedExercises.length} ejercicios con sesiones registradas`
                      : 'Explora y busca en todo el catálogo'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsExercisePickerOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors shrink-0"
                title="Cerrar buscador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Buscador + Filtros */}
            <div className="shrink-0 p-3 sm:p-4 border-b border-zinc-800 space-y-2.5 bg-zinc-900/70">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={pickerSearchTerm}
                  onChange={(e) => setPickerSearchTerm(e.target.value)}
                  placeholder="Buscar por nombre, músculo o máquina..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                {pickerSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setPickerSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Alcance: Solo con registros vs Todos */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPickerScope('trained')}
                  aria-pressed={pickerScope === 'trained'}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    pickerScope === 'trained'
                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  Con registros ({trainedExercises.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPickerScope('all')}
                  aria-pressed={pickerScope === 'all'}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    pickerScope === 'all'
                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  Todo el catálogo ({exercises.length})
                </button>
              </div>

              {/* Píldoras horizontales por músculo */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none touch-pan-x">
                <button
                  type="button"
                  onClick={() => setPickerMuscleFilter('all')}
                  className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                    pickerMuscleFilter === 'all'
                      ? 'bg-zinc-100 text-zinc-950 border-white'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  Todos
                </button>
                {(Object.keys(ANALYTICS_MUSCLE_LABELS) as MajorMuscle[]).map(muscleKey => (
                  <button
                    key={muscleKey}
                    type="button"
                    onClick={() => setPickerMuscleFilter(muscleKey)}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                      pickerMuscleFilter === muscleKey
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {ANALYTICS_MUSCLE_LABELS[muscleKey]}
                  </button>
                ))}
              </div>
            </div>

            {/* Listado Filtrado con Guardián Táctil */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 pb-[calc(2rem+var(--safe-bottom))] sm:pb-4 space-y-2 custom-scrollbar touch-pan-y overscroll-contain">
              {filteredPickerExercises.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 space-y-2">
                  <Dumbbell className="w-9 h-9 mx-auto opacity-30" />
                  <p className="text-xs sm:text-sm">
                    {pickerScope === 'trained' && trainedExercises.length === 0
                      ? 'Aún no tienes ejercicios registrados en entrenamientos completados.'
                      : 'No se encontraron ejercicios con ese filtro.'}
                  </p>
                  {pickerScope === 'trained' && (
                    <button
                      type="button"
                      onClick={() => setPickerScope('all')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25 transition-all"
                    >
                      Buscar en todo el catálogo ({exercises.length})
                    </button>
                  )}
                </div>
              ) : (
                filteredPickerExercises.map(ex => {
                  const usage = exerciseUsageMap.get(ex.id);
                  const isSelected = ex.id === selectedExerciseId;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onTouchStart={(e) => guardTouchStart(e)}
                      onTouchMove={guardTouchMove}
                      onTouchEnd={guardTouchEnd}
                      onTouchCancel={guardTouchCancel}
                      onClick={(e) => {
                        if (shouldCancelClick(e)) return;
                        setSelectedExerciseId(ex.id);
                        setHasManualExerciseSelection(true);
                        setIsExercisePickerOpen(false);
                      }}
                      className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all select-none ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500/60 shadow-md'
                          : 'bg-zinc-950/90 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-zinc-100 truncate">
                          {ex.name}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                          {ANALYTICS_MUSCLE_LABELS[ex.primaryMuscle] || ex.primaryMuscle} • {ex.equipment || ex.category}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {usage ? (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300">
                            {usage.sessionsCount} {usage.sessionsCount === 1 ? 'sesión' : 'sesiones'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-zinc-600">Sin datos</span>
                        )}
                        {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
