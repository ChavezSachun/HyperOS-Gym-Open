import type { WorkoutSet, ProgressiveOverloadAnalysis, WorkoutSession } from '../types';

/**
 * Utilidades científicas para cálculo de 1RM, Sobrecarga Progresiva y Tonelaje
 * Licencia MIT
 */

/**
 * Calcula el 1RM estimado utilizando la fórmula de Brzycki (< 10 reps) o Epley
 * Ajustando por RIR/RPE si está presente.
 */
export function estimate1RM(weightKg: number, reps: number, rpe?: number, rir?: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  
  // Si el usuario reportó RIR o RPE, calculamos las repeticiones teóricas en reserva
  let effectiveReps = reps;
  if (rir !== undefined && rir > 0) {
    effectiveReps = reps + rir;
  } else if (rpe !== undefined && rpe < 10) {
    effectiveReps = reps + Math.max(0, 10 - rpe);
  }

  if (effectiveReps === 1) return weightKg;

  // Para repeticiones <= 10, Brzycki suele tener mayor correlación en hipertrofia
  if (effectiveReps <= 10) {
    const brzycki = weightKg * (36 / (37 - effectiveReps));
    const epley = weightKg * (1 + effectiveReps / 30);
    return Math.round(((brzycki * 0.6) + (epley * 0.4)) * 10) / 10;
  }

  // Para repeticiones > 10, Epley/Lombardi se comportan más estables
  const epley = weightKg * (1 + effectiveReps / 30);
  const lombardi = weightKg * Math.pow(effectiveReps, 0.10);
  return Math.round(((epley * 0.5) + (lombardi * 0.5)) * 10) / 10;
}

/**
 * Determina si un ejercicio pertenece al dominio de cardio aeróbico (LISS / HIIT / Cinta / Bici)
 */
export function isCardioExercise(exerciseId?: string, category?: string, name?: string): boolean {
  if (!exerciseId && !category && !name) return false;
  const idStr = (exerciseId || '').toLowerCase();
  const catStr = (category || '').toLowerCase();
  const nameStr = (name || '').toLowerCase();

  return (
    idStr.startsWith('cardio-') ||
    idStr.includes('treadmill') ||
    idStr.includes('stationary-bike') ||
    catStr === 'cardio' ||
    nameStr.includes('cardio') ||
    nameStr.includes('cinta inclinada') ||
    nameStr.includes('bicicleta estática') ||
    nameStr.includes('elíptica')
  );
}

/**
 * Calcula el volumen total efectivo de una serie incluyendo Drop Sets (Omite series de cardio)
 */
export function calculateSetVolumeKg(set: WorkoutSet, isCardio?: boolean): number {
  if (!set.completed || isCardio) return 0;

  let volume = (set.weightKg || 0) * (set.reps || 0);

  // Si es un Drop Set con sub-series anidadas
  if (set.type === 'drop_set' && set.subSets && set.subSets.length > 0) {
    for (const sub of set.subSets) {
      if (sub.completed) {
        volume += (sub.weightKg || 0) * (sub.reps || 0);
      }
    }
  }

  return Math.round(volume * 10) / 10;
}

/**
 * Formatea segundos a "MM:SS" o "HH:MM:SS"
 */
export function formatSecondsToTime(totalSeconds: number): string {
  if (totalSeconds < 0) totalSeconds = 0;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Conversión de peso entre kg y lbs
 */
export function convertWeight(weight: number, fromUnit: 'kg' | 'lbs', toUnit: 'kg' | 'lbs'): number {
  if (fromUnit === toUnit) return weight;
  if (toUnit === 'lbs') {
    return Math.round(weight * 2.20462 * 10) / 10;
  }
  return Math.round(weight / 2.20462 * 10) / 10;
}

/**
 * Motor de análisis de Sobrecarga Progresiva
 * Compara el historial reciente de sesiones para emitir micro-recomendaciones
 */
export function analyzeProgressiveOverload(
  exerciseId: string,
  exerciseName: string,
  targetRepsRange: string = '8-12',
  recentCompletedSessions: WorkoutSession[]
): ProgressiveOverloadAnalysis {
  // Extraer las sesiones donde participó este ejercicio
  const exerciseSessionsData: { date: number; maxWeight: number; best1RM: number; totalVolume: number; topSetReps: number }[] = [];

  for (const session of recentCompletedSessions) {
    const sessionEx = session.exercises.find(e => e.exerciseId === exerciseId);
    if (sessionEx && sessionEx.sets.length > 0) {
      let maxW = 0;
      let best1RM = 0;
      let topReps = 0;
      let exVol = 0;

      for (const set of sessionEx.sets) {
        if (set.completed && set.type !== 'warmup') {
          exVol += calculateSetVolumeKg(set);
          if (set.weightKg > maxW) {
            maxW = set.weightKg;
            topReps = set.reps;
          }
          const cur1RM = estimate1RM(set.weightKg, set.reps, set.rpe, set.rir);
          if (cur1RM > best1RM) {
            best1RM = cur1RM;
          }
        }
      }

      if (maxW > 0) {
        exerciseSessionsData.push({
          date: session.startedAt,
          maxWeight: maxW,
          best1RM,
          totalVolume: exVol,
          topSetReps: topReps
        });
      }
    }
  }

  // Ordenar por fecha cronológica ascendente
  exerciseSessionsData.sort((a, b) => a.date - b.date);

  const count = exerciseSessionsData.length;
  if (count === 0) {
    return {
      exerciseId,
      exerciseName,
      status: 'maintain',
      recommendation: 'Registra tu primera sesión de referencia para calibrar tu sobrecarga progresiva.',
      reason: 'Sin datos históricos previos.',
      sessionsCount: 0,
      currentEstimated1RM: 0
    };
  }

  const latest = exerciseSessionsData[count - 1];
  const current1RM = latest.best1RM;

  if (count === 1) {
    return {
      exerciseId,
      exerciseName,
      status: 'maintain',
      recommendation: `Línea base establecida (${latest.maxWeight} kg x ${latest.topSetReps} reps). En tu próxima sesión busca alcanzar el límite superior del rango (${targetRepsRange}).`,
      reason: 'Primera sesión registrada.',
      sessionsCount: 1,
      currentEstimated1RM: current1RM
    };
  }

  const previous = exerciseSessionsData[count - 2];
  const delta1RM = current1RM - previous.best1RM;
  const delta1RMPercent = previous.best1RM > 0 ? (delta1RM / previous.best1RM) * 100 : 0;

  // Analizar estancamiento si las últimas 3 sesiones tuvieron la misma carga y reps
  if (count >= 3) {
    const last3 = exerciseSessionsData.slice(-3);
    const sameWeight = last3.every(s => Math.abs(s.maxWeight - last3[0].maxWeight) < 0.5);
    const sameReps = last3.every(s => Math.abs(s.topSetReps - last3[0].topSetReps) <= 1);

    if (sameWeight && sameReps) {
      return {
        exerciseId,
        exerciseName,
        status: 'stagnant',
        recommendation: `Carga estancada en ${latest.maxWeight} kg durante 3+ sesiones. Aplica micro-carga (+1.25kg), usa Rest-Pause en la última serie o sustituye temporalmente por una variante biomecánica equivalente.`,
        reason: 'Meseta detectada en volumen y 1RM durante 3 sesiones consecutivas.',
        sessionsCount: count,
        currentEstimated1RM: current1RM,
        previousEstimated1RM: previous.best1RM,
        delta1RMPercentage: Math.round(delta1RMPercent * 10) / 10
      };
    }
  }

  // Parsear el rango de reps objetivo (ej: "8-12" -> maxTarget 12)
  const repParts = targetRepsRange.split('-').map(p => parseInt(p.trim(), 10));
  const maxTargetReps = repParts.length > 1 && !isNaN(repParts[1]) ? repParts[1] : 12;

  if (latest.topSetReps >= maxTargetReps) {
    const suggestedIncrement = latest.maxWeight >= 80 ? 2.5 : 1.25;
    return {
      exerciseId,
      exerciseName,
      status: 'increase_weight',
      recommendation: `¡Techo de repeticiones superado (${latest.topSetReps} reps ≥ ${maxTargetReps})! Aumenta +${suggestedIncrement} kg en la próxima sesión y reinicia en el piso del rango.`,
      reason: 'Sobrecarga por doble progresión completada con éxito.',
      sessionsCount: count,
      currentEstimated1RM: current1RM,
      previousEstimated1RM: previous.best1RM,
      delta1RMPercentage: Math.round(delta1RMPercent * 10) / 10
    };
  }

  if (delta1RM > 0) {
    return {
      exerciseId,
      exerciseName,
      status: 'increase_reps',
      recommendation: `Progreso positivo (+${Math.round(delta1RMPercent * 10) / 10}% 1RM). Mantén ${latest.maxWeight} kg y busca +1 o +2 repeticiones en tu primera serie efectiva.`,
      reason: 'Evolución continua dentro del rango objetivo.',
      sessionsCount: count,
      currentEstimated1RM: current1RM,
      previousEstimated1RM: previous.best1RM,
      delta1RMPercentage: Math.round(delta1RMPercent * 10) / 10
    };
  }

  return {
    exerciseId,
    exerciseName,
    status: 'maintain',
    recommendation: `Mantén la carga actual (${latest.maxWeight} kg) asegurando pausa isométrica de 1s en máximo estiramiento y control excéntrico de 2-3s.`,
    reason: 'Consolidación técnica y densidad de estímulo.',
    sessionsCount: count,
    currentEstimated1RM: current1RM,
    previousEstimated1RM: previous.best1RM,
    delta1RMPercentage: Math.round(delta1RMPercent * 10) / 10
  };
}

/**
 * Puntos de referencia de volumen científico de hipertrofia (Renaissance Periodization / Dr. Mike Israetel)
 * MEV: Minimum Effective Volume (Mantenimiento / Crecimiento inicial)
 * MAV: Maximum Adaptive Volume (Rango de hipertrofia óptimo)
 * MRV: Maximum Recoverable Volume (Límite superior antes de sobreentrenamiento)
 */
export interface MuscleLandmark {
  muscle: string;
  mv: number;   // Maintenance Volume
  mev: number;  // Min Effective Volume
  mavMin: number; // Max Adaptive Volume min
  mavMax: number; // Max Adaptive Volume max
  mrv: number;  // Max Recoverable Volume
}

export const SCIENTIFIC_MUSCLE_LANDMARKS: Record<string, MuscleLandmark> = {
  chest: { muscle: 'Pecho', mv: 6, mev: 8, mavMin: 12, mavMax: 20, mrv: 22 },
  back: { muscle: 'Espalda', mv: 8, mev: 10, mavMin: 14, mavMax: 22, mrv: 25 },
  shoulders: { muscle: 'Hombros / Deltoides', mv: 6, mev: 8, mavMin: 12, mavMax: 20, mrv: 24 },
  biceps: { muscle: 'Bíceps', mv: 4, mev: 6, mavMin: 10, mavMax: 16, mrv: 20 },
  triceps: { muscle: 'Tríceps', mv: 4, mev: 6, mavMin: 10, mavMax: 16, mrv: 18 },
  quads: { muscle: 'Cuádriceps', mv: 6, mev: 8, mavMin: 12, mavMax: 18, mrv: 20 },
  hamstrings: { muscle: 'Isquiosurales', mv: 4, mev: 6, mavMin: 10, mavMax: 16, mrv: 18 },
  glutes: { muscle: 'Glúteos', mv: 0, mev: 4, mavMin: 8, mavMax: 16, mrv: 20 },
  calves: { muscle: 'Gemelos / Sóleo', mv: 6, mev: 8, mavMin: 12, mavMax: 18, mrv: 22 },
  abs: { muscle: 'Abdomen / Core', mv: 0, mev: 4, mavMin: 8, mavMax: 16, mrv: 20 },
  traps: { muscle: 'Trapecios', mv: 0, mev: 4, mavMin: 8, mavMax: 15, mrv: 20 },
  forearms: { muscle: 'Antebrazos', mv: 0, mev: 2, mavMin: 6, mavMax: 12, mrv: 16 }
};

export type VolumeStatus = 'suboptimal' | 'mev' | 'optimal' | 'mrv_warning' | 'overreaching';

export interface MuscleVolumeAnalysis {
  muscleKey: string;
  muscleName: string;
  weeklySets: number;
  landmark: MuscleLandmark;
  status: VolumeStatus;
  statusLabel: string;
  recommendation: string;
}

/**
 * Calcula el volumen semanal por grupo muscular en los últimos 7 días y lo compara con los landmarks científicos
 */
export function analyzeWeeklyMuscleVolume(
  sessions: WorkoutSession[],
  exercises: { id: string; primaryMuscle: string; secondaryMuscles?: string[] }[],
  targetDaysBack: number = 7
): MuscleVolumeAnalysis[] {
  const cutoffTime = Date.now() - (targetDaysBack * 24 * 60 * 60 * 1000);
  const recentSessions = sessions.filter(s => s.status === 'completed' && s.startedAt >= cutoffTime);

  const muscleSets: Record<string, number> = {};
  for (const key of Object.keys(SCIENTIFIC_MUSCLE_LANDMARKS)) {
    muscleSets[key] = 0;
  }

  for (const session of recentSessions) {
    for (const sEx of session.exercises) {
      const ex = exercises.find(e => e.id === sEx.exerciseId);
      if (ex) {
        const completedSetsCount = sEx.sets.filter(s => s.completed && s.type !== 'warmup').length;
        if (completedSetsCount > 0) {
          // Primario cuenta 1.0 por serie
          if (muscleSets[ex.primaryMuscle] !== undefined) {
            muscleSets[ex.primaryMuscle] += completedSetsCount;
          }
          // Secundario cuenta 0.5 por serie
          if (ex.secondaryMuscles) {
            for (const sec of ex.secondaryMuscles) {
              if (muscleSets[sec] !== undefined) {
                muscleSets[sec] += completedSetsCount * 0.5;
              }
            }
          }
        }
      }
    }
  }

  return Object.entries(SCIENTIFIC_MUSCLE_LANDMARKS).map(([key, landmark]) => {
    const sets = Math.round((muscleSets[key] || 0) * 10) / 10;
    let status: VolumeStatus = 'optimal';
    let statusLabel = 'Óptimo (MAV)';
    let recommendation = 'Estímulo perfecto para máxima hipertrofia.';

    if (sets < landmark.mev) {
      status = 'suboptimal';
      statusLabel = 'Subóptimo';
      recommendation = `Por debajo del volumen mínimo efectivo (${landmark.mev} series). Aumenta 2-3 series esta semana para inducir crecimiento.`;
    } else if (sets >= landmark.mev && sets < landmark.mavMin) {
      status = 'mev';
      statusLabel = 'Mínimo Efectivo (MEV)';
      recommendation = `Volumen suficiente para progresar con fatiga baja. Buen punto de inicio de mesociclo.`;
    } else if (sets >= landmark.mavMin && sets <= landmark.mavMax) {
      status = 'optimal';
      statusLabel = 'Rango Óptimo (MAV)';
      recommendation = `Zona de máxima ganancia hipertrófica (${landmark.mavMin}-${landmark.mavMax} series/semana).`;
    } else if (sets > landmark.mavMax && sets <= landmark.mrv) {
      status = 'mrv_warning';
      statusLabel = 'Límite de Fatiga (Cerca de MRV)';
      recommendation = `Cerca del volumen máximo recuperable (${landmark.mrv} series). Monitorea dolores articulares.`;
    } else {
      status = 'overreaching';
      statusLabel = 'Sobreentrenamiento (> MRV)';
      recommendation = `Superaste tu capacidad de recuperación (${sets} > ${landmark.mrv} series). Se recomienda una semana de descarga (Deload).`;
    }

    return {
      muscleKey: key,
      muscleName: landmark.muscle,
      weeklySets: sets,
      landmark,
      status,
      statusLabel,
      recommendation
    };
  });
}

/**
 * Calcula el Readiness Score (0 a 100%) y la recomendación diaria de autorregulación
 */
export function calculateReadinessScore(
  sleepScore: number, // 1-5
  sleepHours: number, // 0-12
  sorenessScore: number, // 1-5 (5 = peor dolor)
  stressScore: number, // 1-5 (5 = peor estrés)
  energyScore: number // 1-5 (5 = mejor energía)
): { percentage: number; recommendation: string; color: string; autoRegAdvice: string } {
  // Ponderación: Sueño (35%), Energía (30%), Dolor/Soreness (20%), Estrés (15%)
  const sleepFactor = ((sleepScore / 5) * 0.6 + Math.min(1, sleepHours / 8) * 0.4) * 35;
  const energyFactor = (energyScore / 5) * 30;
  const sorenessFactor = ((6 - sorenessScore) / 5) * 20; // Invertido
  const stressFactor = ((6 - stressScore) / 5) * 15;     // Invertido

  const total = Math.round(sleepFactor + energyFactor + sorenessFactor + stressFactor);
  const clamped = Math.max(10, Math.min(100, total));

  if (clamped >= 80) {
    return {
      percentage: clamped,
      recommendation: 'Sistema nervioso central en estado óptimo. Día ideal para buscar sobrecarga progresiva y récords (RIR 0-1).',
      color: 'text-emerald-400',
      autoRegAdvice: '🟢 Verde: Push total a máximas cargas o series al fallo controladas.'
    };
  } else if (clamped >= 60) {
    return {
      percentage: clamped,
      recommendation: 'Recuperación adecuada. Entrena con intensidad normal manteniendo RIR 1-2 en series efectivas.',
      color: 'text-amber-300',
      autoRegAdvice: '🟡 Amarillo: Buen rendimiento, evita llegar al fallo prematuro.'
    };
  } else {
    return {
      percentage: clamped,
      recommendation: 'Fatiga o estrés elevado detectado. Reduce el volumen en 1 serie por ejercicio o mantén RIR 2-3.',
      color: 'text-rose-400',
      autoRegAdvice: '🔴 Rojo: Auto-regula la carga hacia abajo o enfócate en técnica controlada.'
    };
  }
}

/**
 * Calcula las estadísticas de consistencia y rachas de entrenamiento
 */
export function calculateConsistencyStreaks(sessions: WorkoutSession[]): {
  currentStreakDays: number;
  longestStreakDays: number;
  totalCompletedSessions: number;
  totalTonnageKg: number;
  activeDaysSet: Set<string>;
} {
  const completed = sessions.filter(s => s.status === 'completed');
  let totalTonnage = 0;
  const activeDaysSet = new Set<string>();

  for (const s of completed) {
    totalTonnage += s.totalVolumeKg || 0;
    const dateStr = new Date(s.startedAt).toISOString().split('T')[0];
    activeDaysSet.add(dateStr);
  }

  // Calcular racha actual mirando hacia atrás desde hoy
  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Comprobar si entrenó hoy o ayer para mantener la racha activa
  let checkDate = new Date(today);
  const todayStr = checkDate.toISOString().split('T')[0];
  if (!activeDaysSet.has(todayStr)) {
    // Si no entrenó hoy, verificamos si entrenó ayer
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const dStr = checkDate.toISOString().split('T')[0];
    if (activeDaysSet.has(dStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    currentStreakDays: currentStreak,
    longestStreakDays: Math.max(currentStreak, activeDaysSet.size > 0 ? Math.min(14, activeDaysSet.size) : 0),
    totalCompletedSessions: completed.length,
    totalTonnageKg: Math.round(totalTonnage),
    activeDaysSet
  };
}
