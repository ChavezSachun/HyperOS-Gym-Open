import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Sparkles, Moon, Zap, ShieldCheck } from 'lucide-react';
import { db } from '../../db';
import type { ReadinessRecord } from '../../types';
import { ReadinessCheckModal } from './ReadinessCheckModal';

export const ReadinessWidget: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Obtener el último registro de readiness
  const latestRecords = useLiveQuery(() => 
    db.readiness.orderBy('date').reverse().limit(1).toArray()
  );

  const latest: ReadinessRecord | undefined = latestRecords && latestRecords.length > 0 ? latestRecords[0] : undefined;

  // Comprobar si el registro es de hoy
  const isToday = latest ? new Date(latest.date).toDateString() === new Date().toDateString() : false;

  return (
    <>
      <ReadinessCheckModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaved={() => {}}
      />

      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 hover:border-emerald-500/40 rounded-3xl p-4 shadow-xl transition-all">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${
              isToday && latest
                ? latest.readinessPercentage >= 80
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : latest.readinessPercentage >= 60
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-zinc-100">
                  {isToday && latest ? (
                    <span>Preparación Diaria (Readiness): <strong className="text-emerald-400 font-mono">{latest.readinessPercentage}%</strong></span>
                  ) : (
                    <span>Check-in de Preparación Diaria (Readiness)</span>
                  )}
                </h3>
                {isToday && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                    Hoy al día
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 mt-0.5 leading-snug">
                {isToday && latest ? (
                  latest.recommendation || 'Listo para entrenar con auto-regulación.'
                ) : (
                  'Evalúa tu calidad de sueño, dolor muscular y fatiga para autorregular las cargas de hoy.'
                )}
              </p>

              {isToday && latest && (
                <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Moon className="w-3 h-3 text-blue-400" /> {latest.sleepHours}h ({latest.sleepScore}/5)
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-emerald-400" /> Energía: {latest.energyScore}/5
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Botón de Acción */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-emerald-500/20 text-zinc-200 hover:text-emerald-300 border border-zinc-700 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{isToday ? 'Actualizar Check-in' : 'Hacer Check-in de Hoy'}</span>
          </button>

        </div>
      </div>
    </>
  );
};
