import React, { useState, useMemo } from 'react';
import { Flame, Trophy, Calendar } from 'lucide-react';
import type { WorkoutSession, Exercise } from '../../types';
import { calculateConsistencyStreaks } from '../../utils/calculations';
import { DayWorkoutDetailModal } from './DayWorkoutDetailModal';

interface ConsistencyHeatmapProps {
  sessions: WorkoutSession[];
  exercises?: Exercise[];
  unit?: 'kg' | 'lbs';
  weeksToShow?: number;
}

export const ConsistencyHeatmap: React.FC<ConsistencyHeatmapProps> = ({
  sessions,
  exercises = [],
  unit = 'kg',
  weeksToShow = 18
}) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const stats = useMemo(() => {
    return calculateConsistencyStreaks(sessions);
  }, [sessions]);

  // Generar grid de días para las últimas `weeksToShow` semanas
  const { weeksData, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calcular el domingo de inicio de hace `weeksToShow` semanas
    const totalDays = weeksToShow * 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays + (7 - today.getDay()));

    const weeks: { date: Date; dateStr: string; hasWorkout: boolean; volumeKg: number; isToday: boolean }[][] = [];
    const months: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    let currentWeek: { date: Date; dateStr: string; hasWorkout: boolean; volumeKg: number; isToday: boolean }[] = [];

    // Mapear volumen por fecha
    const sessionVolumeMap = new Map<string, number>();
    for (const s of sessions) {
      if (s.status === 'completed') {
        const dStr = new Date(s.startedAt).toISOString().split('T')[0];
        const prev = sessionVolumeMap.get(dStr) || 0;
        sessionVolumeMap.set(dStr, prev + (s.totalVolumeKg || 0));
      }
    }

    const iter = new Date(startDate);
    for (let d = 0; d < totalDays; d++) {
      const dStr = iter.toISOString().split('T')[0];
      const hasWorkout = stats.activeDaysSet.has(dStr);
      const volumeKg = sessionVolumeMap.get(dStr) || 0;
      const isToday = iter.getTime() === today.getTime();

      const month = iter.getMonth();
      if (month !== lastMonth && currentWeek.length === 0) {
        months.push({
          label: iter.toLocaleDateString('es-ES', { month: 'short' }),
          weekIndex: weeks.length
        });
        lastMonth = month;
      }

      currentWeek.push({
        date: new Date(iter),
        dateStr: dStr,
        hasWorkout,
        volumeKg,
        isToday
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      iter.setDate(iter.getDate() + 1);
    }

    return { weeksData: weeks, monthLabels: months };
  }, [sessions, weeksToShow, stats.activeDaysSet]);

  const daysLabel = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  return (
    <>
      {/* Modal de Detalle Diario de Entrenamiento */}
      <DayWorkoutDetailModal
        dateStr={selectedDate}
        isOpen={selectedDate !== null}
        onClose={() => setSelectedDate(null)}
        sessions={sessions}
        exercises={exercises}
        unit={unit}
      />

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
        {/* Cabecera & Métricas de Racha */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-zinc-800">
          <div>
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Mapa de Calor & Consistencia de Entrenamiento
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Haz clic en cualquier día para ver el desglose completo de ejercicios, series y cargas
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Racha Actual */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <Flame className="w-4 h-4 fill-current animate-pulse text-amber-400" />
              <div>
                <span className="text-xs font-mono font-extrabold">{stats.currentStreakDays}</span>
                <span className="text-[10px] text-amber-400/80 ml-1">días racha</span>
              </div>
            </div>

            {/* Racha Récord */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              <Trophy className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="text-xs font-mono font-extrabold">{stats.longestStreakDays}</span>
                <span className="text-[10px] text-emerald-400/80 ml-1">récord</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid del Heatmap */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[500px]">
            {/* Etiquetas de Meses */}
            <div className="flex text-[10px] font-mono text-zinc-500 mb-1 pl-6">
              {monthLabels.map((m, idx) => (
                <span
                  key={idx}
                  className="capitalize"
                  style={{ width: `${(100 / weeksData.length) * 4}%` }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="flex gap-1.5">
              {/* Días de la semana */}
              <div className="flex flex-col gap-1.5 text-[9px] font-mono text-zinc-600 pr-1 select-none">
                {daysLabel.map((d, i) => (
                  <span key={i} className="h-3.5 flex items-center justify-center">
                    {i % 2 === 1 ? d : ''}
                  </span>
                ))}
              </div>

              {/* Columnas de semanas */}
              <div className="flex gap-1.5">
                {weeksData.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((day, dIdx) => {
                      let cellColor = 'bg-zinc-950/80 border-zinc-800/80 hover:border-zinc-500';

                      if (day.hasWorkout) {
                        if (day.volumeKg > 15000) {
                          cellColor = 'bg-emerald-400 border-emerald-300 shadow-[0_0_6px_rgba(52,211,153,0.6)] hover:brightness-125';
                        } else if (day.volumeKg > 8000) {
                          cellColor = 'bg-emerald-500 border-emerald-400 shadow-sm hover:brightness-125';
                        } else {
                          cellColor = 'bg-emerald-700/80 border-emerald-600/70 hover:brightness-125';
                        }
                      }

                      return (
                        <button
                          key={dIdx}
                          type="button"
                          onClick={() => setSelectedDate(day.dateStr)}
                          title={`${day.dateStr}${day.hasWorkout ? ` • ${day.volumeKg.toLocaleString()} kg tonelaje (Clic para ver detalles)` : ' • Descanso'}`}
                          className={`w-3.5 h-3.5 rounded-md border transition-all hover:scale-135 cursor-pointer focus:outline-none ${cellColor} ${
                            day.isToday ? 'ring-2 ring-emerald-400 ring-offset-1 ring-offset-zinc-900' : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Leyenda */}
            <div className="flex items-center justify-between mt-3 text-[10px] text-zinc-500 font-mono">
              <span className="text-[11px] text-emerald-400/90 font-bold">
                💡 Haz clic en cualquier día para ver la sesión completa
              </span>
              <div className="flex items-center gap-2">
                <span>Menos</span>
                <div className="w-2.5 h-2.5 rounded-sm bg-zinc-950 border border-zinc-800" />
                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-700/80 border border-emerald-600/70" />
                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500 border border-emerald-400" />
                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-400 border border-emerald-300" />
                <span>Más volumen</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

