import Dexie, { type Table } from 'dexie';
import type { 
  Exercise, 
  Routine, 
  WorkoutSession, 
  AnthropometricRecord,
  UserProfile,
  ReadinessRecord 
} from '../types';
import { INITIAL_EXERCISES } from '../data/exercises';
import { INITIAL_ROUTINES } from '../data/routines';

export interface AppSetting {
  key: string;
  value: any;
}

export interface TechniqueFile {
  exerciseId: string;
  file: Blob;
}

export class HyperOSDatabase extends Dexie {
  exercises!: Table<Exercise, string>;
  routines!: Table<Routine, string>;
  sessions!: Table<WorkoutSession, string>;
  measurements!: Table<AnthropometricRecord, string>;
  settings!: Table<AppSetting, string>;
  profile!: Table<UserProfile, string>;
  readiness!: Table<ReadinessRecord, string>;

  constructor() {
    super('HyperOS_Workout_DB');
    
    // Esquema de base de datos Dexie con índices optimizados
    this.version(1).stores({
      exercises: 'id, name, category, primaryMuscle, *secondaryMuscles, *targetHeads',
      routines: 'id, name, category, daysPerWeek, createdAt, isTemplate',
      sessions: 'id, routineId, status, startedAt, endedAt, totalVolumeKg',
      measurements: 'id, date, weightKg',
      settings: 'key',
      profile: 'id, gender, name',
      readiness: 'id, date, readinessPercentage'
    });

    this.on('populate', async () => {
      // Inserción inicial de dataset científico de ejercicios y plantillas
      await this.exercises.bulkAdd(INITIAL_EXERCISES);
      await this.routines.bulkAdd(INITIAL_ROUTINES);
      await this.settings.bulkAdd([
        { key: 'unit_system', value: 'kg' },
        { key: 'sound_enabled', value: true },
        { key: 'vibration_enabled', value: true },
        { key: 'default_rest_seconds', value: 90 },
        { key: 'excessive_duration_threshold_hours', value: 3.5 }
      ]);
    });
  }
}

export const db = new HyperOSDatabase();

const techniqueMediaDatabase = new Dexie('HyperOS_TechniqueMedia_DB');
techniqueMediaDatabase.version(1).stores({ videos: 'exerciseId' });
techniqueMediaDatabase.version(2).stores({ videos: 'exerciseId', photos: 'exerciseId' });
export const techniqueVideos = techniqueMediaDatabase.table<TechniqueFile, string>('videos');
export const techniquePhotos = techniqueMediaDatabase.table<TechniqueFile, string>('photos');

const ARCHIVED_EXERCISES_KEY = 'archived_exercise_ids';

export async function getArchivedExerciseIds(): Promise<string[]> {
  const setting = await db.settings.get(ARCHIVED_EXERCISES_KEY);
  const value: unknown = setting?.value;
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}

export async function setExercisesArchived(ids: readonly string[], archived: boolean): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const updated = new Set(await getArchivedExerciseIds());
    for (const id of ids) {
      if (archived) updated.add(id);
      else updated.delete(id);
    }
    await db.settings.put({ key: ARCHIVED_EXERCISES_KEY, value: [...updated] });
  });
}

/**
 * Inicializador de base de datos con verificación de catálogo y rutinas base.
 */
export async function initializeDatabase() {
  try {
    await db.open();
    // Solicitar blindaje de almacenamiento persistente en dispositivos móviles (Android APK / PWA)
    await ensurePersistentStorage();

    // Actualizar catálogo de ejercicios con los recursos visuales y anatómicos
    await db.exercises.bulkPut(INITIAL_EXERCISES);
    
    // Sincronizar plantillas oficiales para asegurar que la periodización élite y todas las plantillas estén disponibles
    await db.routines.bulkPut(INITIAL_ROUTINES);

    // Seleccionar la Periodización Élite Natural por defecto en el primer arranque de esta versión
    if (!localStorage.getItem('hyperos_elite_routine_v1_synced')) {
      localStorage.setItem('hyperos_active_routine_id', 'routine-elite-natural-hypertrophy');
      localStorage.setItem('hyperos_elite_routine_v1_synced', 'true');
    }
  } catch (error) {
    console.error('Error al inicializar IndexedDB Dexie:', error);
  }
}

/**
 * Solicita al sistema operativo móvil (Android WebView / Navegador) blindar IndexedDB
 * contra limpiezas automáticas de caché o falta de almacenamiento.
 */
export async function ensurePersistentStorage(): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) return true;
      return await navigator.storage.persist();
    }
  } catch (err) {
    console.warn('No se pudo verificar almacenamiento persistente:', err);
  }
  return false;
}

export interface StorageQuotaDiagnostics {
  usageBytes?: number;
  quotaBytes?: number;
  cacheStorageBytes?: number;
  isPersisted: boolean;
  counts: {
    sessions: number;
    routines: number;
    exercises: number;
    measurements: number;
    readiness: number;
  };
}

/**
 * Lee la estimación de almacenamiento del navegador y los conteos de IndexedDB.
 */
export async function getStorageQuotaInfo(): Promise<StorageQuotaDiagnostics> {
  let usageBytes: number | undefined;
  let quotaBytes: number | undefined;
  let cacheStorageBytes: number | undefined;
  let isPersisted = false;

  try {
    if (typeof navigator !== 'undefined' && navigator.storage) {
      if (navigator.storage.estimate) {
        const estimate: StorageEstimate & { usageDetails?: { caches?: number } } = await navigator.storage.estimate();
        usageBytes = estimate.usage;
        quotaBytes = estimate.quota;
        cacheStorageBytes = estimate.usageDetails?.caches;
      }
      if (navigator.storage.persisted) {
        isPersisted = await navigator.storage.persisted();
      }
    }
  } catch (e) {
    console.warn('Error estimando cuota de almacenamiento:', e);
  }

  const [sessionsCount, routinesCount, exercisesCount, measurementsCount, readinessCount] = await Promise.all([
    db.sessions.count(),
    db.routines.count(),
    db.exercises.count(),
    db.measurements.count(),
    db.readiness.count()
  ]);

  return {
    usageBytes,
    quotaBytes,
    cacheStorageBytes,
    isPersisted,
    counts: {
      sessions: sessionsCount,
      routines: routinesCount,
      exercises: exercisesCount,
      measurements: measurementsCount,
      readiness: readinessCount
    }
  };
}

/** Devuelve los ejercicios de la rutina activa para descargar sus referencias. */
export async function getActiveRoutineMediaExercises(): Promise<Exercise[]> {
  const routineId = localStorage.getItem('hyperos_active_routine_id') || 'routine-elite-natural-hypertrophy';
  const routine = await db.routines.get(routineId);
  if (!routine) return [];

  const ids = [...new Set(routine.days.flatMap(day => day.exercises.map(exercise => exercise.exerciseId)))];
  return (await db.exercises.bulkGet(ids)).filter((exercise): exercise is Exercise => Boolean(exercise));
}

/**
 * Limpia todos los datos de usuario (perfil, sesiones, medidas, readiness)
 * para reiniciar la aplicación al estado inicial de bienvenida / creación de cuenta.
 */
export async function clearAllUserData(): Promise<void> {
  try {
    await db.transaction('rw', [db.profile, db.sessions, db.measurements, db.readiness], async () => {
      await db.profile.clear();
      await db.sessions.clear();
      await db.measurements.clear();
      await db.readiness.clear();
    });
    // Limpiar también posibles llaves de personalización en LocalStorage
    localStorage.removeItem('hyperos_theme');
    localStorage.removeItem('hyperos_layout');
    localStorage.removeItem('gym_pwa_active_session_v1');
    localStorage.removeItem('gym_pwa_rest_timer_v1');
  } catch (error) {
    console.error('Error al limpiar datos de usuario:', error);
    throw error;
  }
}

/**
 * Exporta toda la base de datos a un objeto JSON serializable
 */
export async function exportDatabaseToJSON(): Promise<string> {
  const [exercises, routines, sessions, measurements, settings, profile, readiness] = await Promise.all([
    db.exercises.toArray(),
    db.routines.toArray(),
    db.sessions.toArray(),
    db.measurements.toArray(),
    db.settings.toArray(),
    db.profile.toArray(),
    db.readiness.toArray()
  ]);

  const backupData = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appName: 'HyperOS PWA',
    data: {
      exercises,
      routines,
      sessions,
      measurements,
      settings,
      profile,
      readiness
    }
  };

  return JSON.stringify(backupData, null, 2);
}

/**
 * Importa datos desde un JSON restaurando las colecciones
 */
export async function importDatabaseFromJSON(jsonString: string, confirmRestore?: () => boolean): Promise<boolean> {
  try {
    const parsed = JSON.parse(jsonString.trim());
    const data = parsed?.data;
    const tables = ['exercises', 'routines', 'sessions', 'measurements', 'settings', 'profile', 'readiness'];
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        (parsed.schemaVersion !== undefined && parsed.schemaVersion !== 1) ||
        (parsed.appName !== undefined && parsed.appName !== 'HyperOS PWA')) {
      throw new TypeError('Formato de respaldo incompatible.');
    }
    const present = tables.filter(table => Object.hasOwn(data, table));
    if (!present.length) throw new TypeError('El respaldo no contiene colecciones conocidas.');
    for (const table of present) {
      const rows = data[table];
      const key = table === 'settings' ? 'key' : 'id';
      if (!Array.isArray(rows) || rows.some(row => typeof row?.[key] !== 'string' || !row[key]) ||
          new Set(rows.map(row => row[key])).size !== rows.length) {
        throw new TypeError('Colección de respaldo inválida.');
      }
    }
    if (confirmRestore && !confirmRestore()) return false;

    const { exercises, routines, sessions, measurements, settings, profile, readiness } = parsed.data;

    await db.transaction('rw', [db.exercises, db.routines, db.sessions, db.measurements, db.settings, db.profile, db.readiness], async () => {
      if (exercises && Array.isArray(exercises)) {
        await db.exercises.clear();
        await db.exercises.bulkAdd(exercises);
      }
      if (routines && Array.isArray(routines)) {
        await db.routines.clear();
        await db.routines.bulkAdd(routines);
      }
      if (sessions && Array.isArray(sessions)) {
        await db.sessions.clear();
        await db.sessions.bulkAdd(sessions);
      }
      if (measurements && Array.isArray(measurements)) {
        await db.measurements.clear();
        await db.measurements.bulkAdd(measurements);
      }
      if (settings && Array.isArray(settings)) {
        await db.settings.clear();
        await db.settings.bulkAdd(settings);
      }
      if (profile && Array.isArray(profile)) {
        await db.profile.clear();
        await db.profile.bulkAdd(profile);
      }
      if (readiness && Array.isArray(readiness)) {
        await db.readiness.clear();
        await db.readiness.bulkAdd(readiness);
      }
    });

    return true;
  } catch (error) {
    console.error('Error durante la importación JSON:', error);
    throw error;
  }
}

/**
 * Borrado seguro y restauración de fábrica de la base de datos local
 */
export async function resetDatabaseToDefaults(): Promise<void> {
  await techniqueMediaDatabase.transaction('rw', [techniqueVideos, techniquePhotos], async () => {
    await techniqueVideos.clear();
    await techniquePhotos.clear();
  });
  await db.delete();
  await initializeDatabase();
}
