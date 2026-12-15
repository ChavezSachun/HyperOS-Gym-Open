import React, { useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Moon
} from 'lucide-react';
import type { WorkoutSession, Exercise, SetType } from '../../types';
import { formatSecondsToTime, estimate1RM, calculateSetVolumeKg } from '../../utils/calculations';

interface DayWorkoutDetailModalProps {
  dateStr: string | null;
  isOpen: boolean;
  onClose: () => void;
  sessions: WorkoutSession[];
  exercises: Exercise[];
  unit?: 'kg' | 'lbs';
}

export const DayWorkoutDetailModal: React.FC<DayWorkoutDetailModalProps> = ({
  dateStr,
  isOpen,
  onClose,
  sessions,
  exercises,
  unit = 'kg'
}) => {
  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !dateStr) return null;

  // Filtrar sesiones de este día
  const daySessions = sessions.filter(s => {
    if (s.status !== 'completed') return false;
    const sessionDate = new Date(s.startedAt).toISOString().split('T')[0];
    return sessionDate === dateStr;
  });

  // Formatear fecha bonita en español (ej. "Lunes, 15 de junio de 2026")
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  const formattedDate = dateObj.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Totales acumulados del día
  let totalDayVolume = 0;
  let totalDayDurationSec = 0;
  let totalDaySets = 0;

  for (const s of daySessions) {
    totalDayDurationSec += s.durationSeconds || 0;
    for (const ex of s.exercises) {
      for (const set of ex.sets) {
        if (set.completed) {
          totalDaySets++;
          totalDayVolume += calculateSetVolumeKg(set);
        }
      }
    }
  }

  const setTypeLabels: Record<SetType, { label: string; bg: string; color: string }> = {
    normal: { label: 'Normal', bg: 'bg-zinc-800', color: 'text-zinc-300' },
    warmup: { label: 'Calentamiento', bg: 'bg-amber-500/20 border border-amber-500/40', color: 'text-amber-400' },
    failure: { label: 'Al Fallo', bg: 'bg-rose-500/20 border border-rose-500/40', color: 'text-rose-400' },
    drop_set: { label: 'Drop Set', bg: 'bg-purple-500/20 border border-purple-500/40', color: 'text-purple-400' },
    rest_pause: { label: 'Rest-Pause', bg: 'bg-cyan-500/20 border border-cyan-500/40', color: 'text-cyan-400' },
    myo_rep: { label: 'Myo-Reps', bg: 'bg-emerald-500/20 border border-emerald-500/40', color: 'text-emerald-400' }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del Modal */}
        <div className="p-5 pb-4 border-b border-zinc-800/80 flex items-start justify-between gap-3 bg-zinc-900/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Calendar className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-wider">
                  Historial Diario
                </span>
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-100 capitalize">
                  {formattedDate}
                </h2>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resumen Superior si hubo entrenamientos */}
        {daySessions.length > 0 && (
          <div className="grid grid-cols-3 gap-2 p-4 bg-zinc-900/40 border-b border-zinc-800/60 text-center text-xs">
            <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 font-bold uppercase">Tonelaje Total</div>
              <div className="text-sm font-mono font-extrabold text-emerald-400 mt-0.5">
                {Math.round(totalDayVolume).toLocaleString()} <span className="text-[10px] text-zinc-500">{unit}</span>
              </div>
            </div>
            <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 font-bold uppercase">Duración</div>
              <div className="text-sm font-mono font-extrabold text-zinc-200 mt-0.5">
                {totalDayDurationSec > 0 ? formatSecondsToTime(totalDayDurationSec) : '—'}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 font-bold uppercase">Series Efectivas</div>
              <div className="text-sm font-mono font-extrabold text-zinc-200 mt-0.5">
                {totalDaySets} series
              </div>
            </div>
          </div>
        )}

        {/* Contenido Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {daySessions.length === 0 ? (
            /* Estado de Día de Descanso */
            <div className="text-center py-12 px-4 space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 mx-auto">
                <Moon className="w-8 h-8 text-blue-400/60" />
              </div>
              <h3 className="text-base font-bold text-zinc-200">Día de Descanso & Recuperación</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                No se registraron sesiones de entrenamiento en esta fecha. El descanso muscular y la regeneración del SNC son pilares fundamentales para el crecimiento hipertrófico.
              </p>
            </div>
          ) : (
            /* Desglose de Sesiones del Día */
            daySessions.map((session, sIdx) => (
              <div key={session.id || sIdx} className="space-y-4">
                {/* Cabecera de la Sesión */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                    <h3 className="text-sm font-extrabold text-zinc-100">{session.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{new Date(session.startedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                    {session.endedAt && (
                      <>
                        <span>–</span>
                        <span>{new Date(session.endedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Lista de Ejercicios */}
                <div className="space-y-3">
                  {session.exercises.map((sessionEx, eIdx) => {
                    const ex = exercises.find(e => e.id === sessionEx.exerciseId);

                    return (
                      <div 
                        key={sessionEx.id || eIdx}
                        className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3.5 space-y-2.5"
                      >
                        {/* Nombre del Ejercicio */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[10px] font-mono font-bold text-zinc-400">
                              {eIdx + 1}
                            </span>
                            <div>
                              <h4 className="text-xs font-bold text-zinc-100">{ex?.name || sessionEx.exerciseId}</h4>
                              <p className="text-[10px] text-zinc-500 font-mono">
                                {ex?.equipment} • {ex?.category}
                              </p>
                            </div>
                          </div>

                          <div className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/30 px-2 py-0.5 rounded-md border border-emerald-500/20">
                            {sessionEx.sets.filter(s => s.completed).length} / {sessionEx.sets.length} completadas
                          </div>
                        </div>

                        {/* Tabla de Series */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-[11px] font-mono">
                            <thead>
                              <tr className="text-zinc-500 border-b border-zinc-800/80 text-[9px] uppercase font-bold">
                                <th className="py-1 px-2 text-center w-8">Set</th>
                                <th className="py-1 px-2">Tipo</th>
                                <th className="py-1 px-2 text-center">Carga</th>
                                <th className="py-1 px-2 text-center">Reps</th>
                                <th className="py-1 px-2 text-center">RIR / RPE</th>
                                <th className="py-1 px-2 text-center">1RM Est.</th>
                                <th className="py-1 px-2 text-center w-8">Check</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/40">
                              {sessionEx.sets.map((set, setIdx) => {
                                const typeCfg = setTypeLabels[set.type] || setTypeLabels.normal;
                                const set1RM = estimate1RM(set.weightKg, set.reps, set.rpe, set.rir);

                                return (
                                  <React.Fragment key={set.id || setIdx}>
                                    <tr className={`transition-colors ${set.completed ? 'text-zinc-200' : 'text-zinc-600'}`}>
                                      <td className="py-1.5 px-2 text-center font-bold">
                                        {setIdx + 1}
                                      </td>
                                      <td className="py-1.5 px-2">
                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${typeCfg.bg} ${typeCfg.color}`}>
                                          {typeCfg.label}
                                        </span>
                                      </td>
                                      <td className="py-1.5 px-2 text-center font-bold text-zinc-100">
                                        {set.weightKg > 0 ? `${set.weightKg} ${unit}` : '—'}
                                      </td>
                                      <td className="py-1.5 px-2 text-center font-bold text-zinc-100">
                                        {set.reps} reps
                                      </td>
                                      <td className="py-1.5 px-2 text-center">
                                        {set.rir === 0 ? (
                                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40 text-[9px]">
                                            RIR 0 🔥
                                          </span>
                                        ) : set.rir !== undefined ? (
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 text-[9px]">
                                            RIR {set.rir}
                                          </span>
                                        ) : set.rpe ? (
                                          <span className="text-amber-300">@{set.rpe}</span>
                                        ) : (
                                          <span className="text-zinc-600">—</span>
                                        )}
                                      </td>
                                      <td className="py-1.5 px-2 text-center text-emerald-400 font-bold">
                                        {set1RM > 0 ? `${set1RM} ${unit}` : '—'}
                                      </td>
                                      <td className="py-1.5 px-2 text-center">
                                        {set.completed ? (
                                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                                        ) : (
                                          <span className="w-2 h-2 rounded-full bg-zinc-700 mx-auto block"></span>
                                        )}
                                      </td>
                                    </tr>

                                    {/* Subseries Drop Set si existen */}
                                    {set.type === 'drop_set' && set.subSets && set.subSets.length > 0 && (
                                      set.subSets.map((sub, subIdx) => (
                                        <tr key={sub.id || subIdx} className="bg-purple-950/15 text-purple-300 text-[10px]">
                                          <td className="py-1 px-2 text-center text-purple-400">
                                            ↳ {subIdx + 1}
                                          </td>
                                          <td className="py-1 px-2 text-purple-400">
                                            Drop
                                          </td>
                                          <td className="py-1 px-2 text-center font-bold">
                                            {sub.weightKg} {unit}
                                          </td>
                                          <td className="py-1 px-2 text-center font-bold">
                                            {sub.reps} reps
                                          </td>
                                          <td className="py-1 px-2 text-center text-zinc-500">—</td>
                                          <td className="py-1 px-2 text-center text-zinc-500">—</td>
                                          <td className="py-1 px-2 text-center">
                                            {sub.completed ? (
                                              <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 mx-auto" />
                                            ) : (
                                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 mx-auto block"></span>
                                            )}
                                          </td>
                                        </tr>
                                      ))
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pie del modal */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/60 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition-all border border-zinc-700"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
