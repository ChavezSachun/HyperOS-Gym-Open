import type { WorkoutSession, AnthropometricRecord, SessionExercise, WorkoutSet } from '../types';
import { db } from '../db';

/**
 * Generador de Historial Realista de 3 Meses (12 Semanas) de Entrenamiento
 * Simula sobrecarga progresiva científica, registro de RPE/RIR, volumen acumulado y antropometría.
 * Licencia MIT
 */
export async function seed3MonthsHistoricalData(): Promise<{ sessionsCount: number; measurementsCount: number }> {
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const sessions: WorkoutSession[] = [];
  const measurements: AnthropometricRecord[] = [];

  // Rutina de 4 días: Torso A, Pierna A, Torso B, Pierna B
  const workoutPlan = [
    {
      dayName: 'Torso A - Énfasis Pectoral & Tracción',
      exercises: [
        { id: 'bench-press-barbell', name: 'Press de Banca Plano con Barra', baseWeight: 60, weightGain: 22.5, sets: 4, reps: 8, rpeBase: 7.5 },
        { id: 'chest-supported-row-machine', name: 'Remo en Máquina con Apoyo de Pecho', baseWeight: 45, weightGain: 25, sets: 4, reps: 10, rpeBase: 8 },
        { id: 'incline-dumbbell-press', name: 'Press Inclinado con Mancuernas (30°)', baseWeight: 20, weightGain: 10, sets: 3, reps: 10, rpeBase: 8.5 },
        { id: 'lat-pulldown-cable', name: 'Jalón al Pecho en Polea Agarre Neutro', baseWeight: 45, weightGain: 25, sets: 3, reps: 10, rpeBase: 8 },
        { id: 'lateral-raise-dumbbell', name: 'Elevaciones Laterales con Mancuerna', baseWeight: 8, weightGain: 6, sets: 4, reps: 15, rpeBase: 9 },
        { id: 'triceps-pushdown-cable', name: 'Extensiones de Tríceps en Polea con Cuerda', baseWeight: 20, weightGain: 15, sets: 3, reps: 12, rpeBase: 8.5 }
      ]
    },
    {
      dayName: 'Pierna A - Énfasis Cuádriceps & Glúteo',
      exercises: [
        { id: 'squat-barbell', name: 'Sentadilla Trasera con Barra Alta', baseWeight: 80, weightGain: 35, sets: 4, reps: 8, rpeBase: 8 },
        { id: 'leg-press-45', name: 'Prensa Inclinada a 45°', baseWeight: 140, weightGain: 90, sets: 4, reps: 10, rpeBase: 8.5 },
        { id: 'leg-extension-machine', name: 'Extensiones de Cuádriceps en Máquina', baseWeight: 40, weightGain: 30, sets: 3, reps: 12, rpeBase: 9 },
        { id: 'seated-leg-curl-machine', name: 'Curl Femoral Sentado', baseWeight: 35, weightGain: 25, sets: 4, reps: 12, rpeBase: 8.5 },
        { id: 'standing-calf-raise', name: 'Elevación de Talones en Máquina de Pie', baseWeight: 50, weightGain: 35, sets: 4, reps: 15, rpeBase: 9 }
      ]
    },
    {
      dayName: 'Torso B - Énfasis Deltoides & Dorsal',
      exercises: [
        { id: 'seated-dumbbell-shoulder-press', name: 'Press Militar Sentado con Mancuernas', baseWeight: 18, weightGain: 10, sets: 4, reps: 8, rpeBase: 8 },
        { id: 'lat-pulldown-cable', name: 'Jalón al Pecho en Polea Agarre Neutro', baseWeight: 50, weightGain: 22.5, sets: 4, reps: 10, rpeBase: 8 },
        { id: 'cable-chest-flyes', name: 'Aperturas en Poleas Cruzadas', baseWeight: 12.5, weightGain: 10, sets: 3, reps: 12, rpeBase: 8.5 },
        { id: 'barbell-bent-over-row', name: 'Remo con Barra 45°', baseWeight: 50, weightGain: 25, sets: 4, reps: 8, rpeBase: 8 },
        { id: 'face-pull-rope', name: 'Face Pull con Cuerda en Polea', baseWeight: 20, weightGain: 15, sets: 4, reps: 15, rpeBase: 8.5 },
        { id: 'incline-dumbbell-bicep-curl', name: 'Curl de Bíceps en Banco Inclinado', baseWeight: 10, weightGain: 6, sets: 3, reps: 10, rpeBase: 8.5 }
      ]
    },
    {
      dayName: 'Pierna B - Énfasis Cadena Posterior',
      exercises: [
        { id: 'romanian-deadlift', name: 'Peso Muerto Rumano con Barra', baseWeight: 70, weightGain: 35, sets: 4, reps: 10, rpeBase: 8 },
        { id: 'hip-thrust-barbell', name: 'Hip Thrust con Barra', baseWeight: 90, weightGain: 50, sets: 4, reps: 10, rpeBase: 8.5 },
        { id: 'walking-lunges-dumbbell', name: 'Zancadas Caminando con Mancuernas', baseWeight: 14, weightGain: 8, sets: 3, reps: 12, rpeBase: 9 },
        { id: 'lying-leg-curl-machine', name: 'Curl Femoral Tumbado en Máquina', baseWeight: 30, weightGain: 20, sets: 3, reps: 12, rpeBase: 8.5 },
        { id: 'cable-crunches', name: 'Crunches Abdominales en Polea Alta', baseWeight: 35, weightGain: 25, sets: 4, reps: 15, rpeBase: 8.5 }
      ]
    }
  ];

  const totalWeeks = 12;

  for (let week = 0; week < totalWeeks; week++) {
    // Progresión continua con descarga planificada en semana 7
    const isDeload = week === 6;
    const progressFactor = isDeload ? (week / totalWeeks) * 0.7 : week / (totalWeeks - 1);

    // Registro Antropométrico Semanal
    const measurementDaysAgo = (totalWeeks - 1 - week) * 7;
    const measurementDate = now - measurementDaysAgo * ONE_DAY_MS;
    
    measurements.push({
      id: `measurement-w${week + 1}`,
      date: measurementDate,
      weightKg: parseFloat((79.2 - progressFactor * 2.6 + (Math.random() * 0.3 - 0.15)).toFixed(1)),
      bodyFatPercentage: parseFloat((18.0 - progressFactor * 4.2 + (Math.random() * 0.2)).toFixed(1)),
      chestCm: parseFloat((100.5 + progressFactor * 6.0).toFixed(1)),
      waistCm: parseFloat((86.5 - progressFactor * 6.5).toFixed(1)),
      armsCm: parseFloat((35.2 + progressFactor * 2.6).toFixed(1)),
      thighsCm: parseFloat((56.8 + progressFactor * 3.2).toFixed(1)),
      calvesCm: parseFloat((36.5 + progressFactor * 1.2).toFixed(1)),
      notes: isDeload 
        ? 'Semana 7: Descarga activa y recuperación articular' 
        : `Semana ${week + 1}: Gran estímulo y aumento de fuerza en básicos`
    });

    // 4 Entrenamientos semanales (Lunes, Martes, Jueves, Viernes)
    const dayOffsets = [0, 1, 3, 4];

    for (let planIdx = 0; planIdx < 4; planIdx++) {
      const plan = workoutPlan[planIdx];
      const dayOffset = dayOffsets[planIdx];
      const daysAgo = (totalWeeks - 1 - week) * 7 + (6 - dayOffset);
      const sessionDate = now - daysAgo * ONE_DAY_MS - Math.floor(Math.random() * 3600000);
      const durationSeconds = (55 + Math.floor(Math.random() * 20)) * 60;

      let sessionTotalVolume = 0;

      const sessionExercises: SessionExercise[] = plan.exercises.map((exCfg, exIndex) => {
        const currentWeight = isDeload 
          ? Math.round(exCfg.baseWeight * 0.7 * 2) / 2
          : Math.round((exCfg.baseWeight + exCfg.weightGain * progressFactor) * 2) / 2;

        const sets: WorkoutSet[] = [];
        for (let s = 1; s <= exCfg.sets; s++) {
          const reps = isDeload ? Math.max(6, exCfg.reps - 2) : exCfg.reps;
          const weight = currentWeight;
          sessionTotalVolume += weight * reps;

          const rpe = isDeload ? 6 : Math.min(10, Math.round((exCfg.rpeBase + (s - 1) * 0.5) * 10) / 10);
          const rir = Math.max(0, 10 - rpe);

          sets.push({
            id: `set-${sessionDate}-${exIndex}-${s}`,
            setNumber: s,
            type: 'normal',
            weightKg: weight,
            reps: reps,
            completed: true,
            rpe,
            rir,
            restTimeSeconds: 90
          });
        }

        return {
          id: `ex-${sessionDate}-${exIndex}`,
          exerciseId: exCfg.id,
          order: exIndex + 1,
          sets: sets,
          notes: ''
        };
      });

      const session: WorkoutSession = {
        id: `demo-session-w${week + 1}-d${planIdx + 1}`,
        routineId: 'hypertrophy-4day-upper-lower',
        routineDayId: `day-${planIdx + 1}`,
        name: plan.dayName,
        startedAt: sessionDate,
        endedAt: sessionDate + durationSeconds * 1000,
        status: 'completed',
        totalVolumeKg: Math.round(sessionTotalVolume),
        durationSeconds: durationSeconds,
        exercises: sessionExercises,
        notes: isDeload ? 'Sesión de descarga técnica' : `Sobrecarga completada con RPE objetivo en Semana ${week + 1}`
      };

      sessions.push(session);
    }
  }

  // Guardar en IndexedDB
  await db.sessions.bulkPut(sessions);
  await db.measurements.bulkPut(measurements);

  return {
    sessionsCount: sessions.length,
    measurementsCount: measurements.length
  };
}
