import React, { useMemo } from 'react';
import { Layers, AlertTriangle, CheckCircle2, TrendingUp, Info } from 'lucide-react';
import type { WorkoutSession, Exercise } from '../../types';
import { analyzeWeeklyMuscleVolume, type VolumeStatus } from '../../utils/calculations';

interface VolumeLandmarksViewProps {
  sessions: WorkoutSession[];
  exercises: Exercise[];
}

export const VolumeLandmarksView: React.FC<VolumeLandmarksViewProps> = ({
  sessions,
  exercises
}) => {
  const volumeAnalyses = useMemo(() => {
    return analyzeWeeklyMuscleVolume(sessions, exercises, 7);
  }, [sessions, exercises]);

  const getStatusBadge = (status: VolumeStatus) => {
    switch (status) {
      case 'suboptimal':
        return {
          bg: 'bg-zinc-800 text-zinc-400 border-zinc-700',
          icon: <Info className="w-3.5 h-3.5 text-zinc-400" />
        };
      case 'mev':
        return {
          bg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
        };
      case 'optimal':
        return {
          bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
        };
      case 'mrv_warning':
        return {
          bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        };
      case 'overreaching':
        return {
          bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
        };
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-5">
      {/* Cabecera Explicativa */}
      <div className="pb-3 border-b border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              Puntos de Referencia de Volumen Semanal (MEV / MAV / MRV)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Basado en las pautas científicas de hipertrofia de <em>Renaissance Periodization</em> (últimos 7 días)
            </p>
          </div>
        </div>

        {/* Leyenda de Puntos de Referencia */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-zinc-800/80 text-[11px]">
          <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800">
            <span className="font-bold text-zinc-400">Sub-óptimo:</span>
            <p className="text-[10px] text-zinc-500 mt-0.5">&lt; MEV (Mantenimiento)</p>
          </div>
          <div className="p-2 rounded-xl bg-blue-950/30 border border-blue-500/30">
            <span className="font-bold text-blue-300">MEV:</span>
            <p className="text-[10px] text-blue-400/70 mt-0.5">Mínimo Efectivo</p>
          </div>
          <div className="p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
            <span className="font-bold text-emerald-300">MAV:</span>
            <p className="text-[10px] text-emerald-400/70 mt-0.5">Hipertrofia Óptima</p>
          </div>
          <div className="p-2 rounded-xl bg-rose-950/30 border border-rose-500/30">
            <span className="font-bold text-rose-300">MRV:</span>
            <p className="text-[10px] text-rose-400/70 mt-0.5">Límite Recuperable</p>
          </div>
        </div>
      </div>

      {/* Grid de Grupos Musculares */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {volumeAnalyses.map(item => {
          const badge = getStatusBadge(item.status);
          const maxScale = Math.max(item.landmark.mrv + 4, item.weeklySets + 2);
          const currentPct = Math.min(100, (item.weeklySets / maxScale) * 100);
          const mevPct = (item.landmark.mev / maxScale) * 100;
          const mavMinPct = (item.landmark.mavMin / maxScale) * 100;
          const mavMaxPct = (item.landmark.mavMax / maxScale) * 100;
          const mrvPct = (item.landmark.mrv / maxScale) * 100;

          return (
            <div
              key={item.muscleKey}
              className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800/90 space-y-2.5 hover:border-zinc-700 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-zinc-100">{item.muscleName}</h3>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
                    <span className="text-emerald-400 font-extrabold text-xs">{item.weeklySets}</span>
                    <span>series hechas</span>
                    <span>•</span>
                    <span className="text-zinc-500">MAV: {item.landmark.mavMin}-{item.landmark.mavMax}s</span>
                  </div>
                </div>

                <div className={`flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-bold border ${badge.bg}`}>
                  {badge.icon}
                  <span>{item.statusLabel}</span>
                </div>
              </div>

              {/* Barra de Progreso con Marcadores Visuales */}
              <div className="relative pt-1">
                <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden relative border border-zinc-800">
                  {/* Zona MEV */}
                  <div
                    className="absolute top-0 bottom-0 bg-blue-500/20"
                    style={{ left: `${mevPct}%`, width: `${mavMinPct - mevPct}%` }}
                  />
                  {/* Zona MAV Óptima */}
                  <div
                    className="absolute top-0 bottom-0 bg-emerald-500/20"
                    style={{ left: `${mavMinPct}%`, width: `${mavMaxPct - mavMinPct}%` }}
                  />
                  {/* Zona MRV Riesgo */}
                  <div
                    className="absolute top-0 bottom-0 bg-rose-500/20"
                    style={{ left: `${mavMaxPct}%`, width: `${mrvPct - mavMaxPct}%` }}
                  />

                  {/* Barra de Relleno Real del Usuario */}
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.status === 'optimal'
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                        : item.status === 'mev'
                        ? 'bg-blue-400'
                        : item.status === 'mrv_warning'
                        ? 'bg-amber-400'
                        : item.status === 'overreaching'
                        ? 'bg-rose-500'
                        : 'bg-zinc-600'
                    }`}
                    style={{ width: `${currentPct}%` }}
                  />
                </div>

                {/* Etiquetas de Valores MEV / MAV / MRV */}
                <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 pt-1">
                  <span>0</span>
                  <span>MEV ({item.landmark.mev})</span>
                  <span className="text-emerald-400 font-bold">MAV ({item.landmark.mavMin}-{item.landmark.mavMax})</span>
                  <span className="text-rose-400">MRV ({item.landmark.mrv})</span>
                </div>
              </div>

              {/* Recomendación Textual */}
              <p className="text-[11px] text-zinc-400 leading-snug">
                {item.recommendation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
