/**
 * Tipos de dominio para HyperOS PWA
 * Licencia MIT - Cero Telemetría
 */

export type SetType = 
  | 'normal'       // Serie estándar
  | 'warmup'       // Calentamiento / Aproximación
  | 'failure'      // Serie al fallo muscular concéntrico
  | 'drop_set'     // Serie descendente con subseries anidadas
  | 'rest_pause'   // Serie Rest-Pause con micro-descansos de 15-20s
  | 'myo_rep';     // Serie de activación + mini-bloques Myo-reps

export interface DropSubSet {
  id: string;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  type: SetType;
  weightKg: number;
  loadUnit?: LoadUnit;
  reps: number;
  targetReps?: number;
  rpe?: number;          // 6.0 a 10.0
  rir?: number;          // Reps in reserve (0 a 4+)
  completed: boolean;
  restTimeSeconds?: number;
  subSets?: DropSubSet[]; // Subseries para Drop Sets
  restPauseCount?: number; // Para Myo-reps / Rest-Pause
  notes?: string;
  previousWeightKg?: number; // Carga de la sesión anterior
  previousReps?: number;     // Reps de la sesión anterior
  // Métricas Especializadas de Cardio (Zona 2 / LISS / HIIT):
  durationMinutes?: number;    // Duración en minutos (ej: 15, 20)
  distanceKm?: number;         // Distancia recorrida en km (ej: 1.8)
  inclineOrLevel?: number;     // Inclinación % en cinta o resistencia en bici (ej: 10)
  heartRateBpm?: number;       // Frecuencia cardíaca promedio en Zona 2 (ej: 128 lpm)
  caloriesKcal?: number;       // Calorías estimadas quemadas
}

export type MajorMuscle = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'traps';

export type MuscleHead = 
  // Pecho
  | 'clavicular_chest' // Superior
  | 'sternal_chest'    // Medio / Principal
  | 'costal_chest'     // Inferior
  // Hombros
  | 'anterior_delt'
  | 'lateral_delt'
  | 'posterior_delt'
  // Espalda
  | 'lats'             // Dorsal ancho
  | 'upper_back'       // Romboides y trapecio medio
  | 'lower_traps'
  | 'upper_traps'
  | 'erectors'         // Espinales / Lumbar
  | 'teres_major'
  // Brazos
  | 'biceps_long_head'
  | 'biceps_short_head'
  | 'brachialis'
  | 'triceps_lateral_head'
  | 'triceps_medial_head'
  | 'triceps_long_head'
  | 'forearm_flexors'
  | 'forearm_extensors'
  // Piernas
  | 'quads_rectus_femoris'
  | 'quads_vastus_lateralis'
  | 'quads_vastus_medialis'
  | 'hamstrings_biceps_femoris'
  | 'hamstrings_semitendinosus'
  | 'gluteus_maximus'
  | 'gluteus_medius'
  | 'calves_gastrocnemius'
  | 'calves_soleus'
  // Core
  | 'rectus_abdominis'
  | 'obliques';

export interface MuscleActivation {
  muscle: MajorMuscle;
  head?: MuscleHead;
  percentage: number; // 0 a 100% de contribución/activación
  isPrimary: boolean;
}

export type ExerciseCategory = 
  | 'barbell' 
  | 'dumbbell' 
  | 'machine' 
  | 'cable' 
  | 'bodyweight' 
  | 'smith'
  | 'cardio';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscle: MajorMuscle;
  secondaryMuscles: MajorMuscle[];
  targetHeads: MuscleHead[];
  activations: MuscleActivation[];
  equipment: string;
  instructions: string[];
  substitutes: string[]; // IDs de ejercicios alternativos recomendados
  tips?: string;
  defaultRestSeconds: number;
  gifUrl?: string;       // URL de animación GIF de ejecución técnica
  imageUrls?: string[];  // Fotogramas de fase excéntrica y concéntrica
  isCustom?: boolean;    // Creado manualmente por el usuario
  createdAt?: number;
}

export type LoadUnit = 'kg' | 'lbs' | 'plates';

export interface SessionExercise {
  id: string;
  exerciseId: string;
  order: number;
  sets: WorkoutSet[];
  notes?: string;
  replacedFromExerciseId?: string;
  isAdHoc?: boolean; // Añadido sobre la marcha
  loadUnit?: LoadUnit; // Modalidad de carga: kg, lbs o placas
}

export interface WorkoutSession {
  id: string;
  routineId?: string;
  routineDayId?: string;
  name: string;
  startedAt: number;     // Unix timestamp ms
  endedAt?: number;       // Unix timestamp ms
  status: 'active' | 'completed' | 'discarded';
  exercises: SessionExercise[];
  notes?: string;
  totalVolumeKg: number;
  durationSeconds: number;
  recoveryPromptDismissed?: boolean;
}

export interface RoutineExerciseConfig {
  exerciseId: string;
  defaultSets: number;
  targetRepsRange: string; // ej: "8-12", "6-8", "12-15"
  defaultSetType: SetType;
  restSeconds: number;
  notes?: string;
}

export interface RoutineDay {
  id: string;
  name: string;
  description?: string;
  dayOfWeek?: number; // 0 = Domingo, 1 = Lunes, etc.
  exercises: RoutineExerciseConfig[];
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  category: 'ppl' | 'upper_lower' | 'fullbody' | 'custom';
  daysPerWeek: number;
  days: RoutineDay[];
  createdAt: number;
  updatedAt: number;
  isTemplate?: boolean;
}

export interface AnthropometricRecord {
  id: string;
  date: number; // Unix timestamp ms
  weightKg?: number;
  heightCm?: number;
  bodyFatPercentage?: number;
  shouldersCm?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  neckCm?: number;
  armsCm?: number;
  leftBicepCm?: number;
  rightBicepCm?: number;
  forearmsCm?: number;
  thighsCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  calvesCm?: number;
  notes?: string;
}

export interface ProgressiveOverloadAnalysis {
  exerciseId: string;
  exerciseName: string;
  status: 'increase_weight' | 'increase_reps' | 'maintain' | 'stagnant' | 'deload_suggested';
  recommendation: string;
  reason: string;
  sessionsCount: number;
  currentEstimated1RM: number;
  previousEstimated1RM?: number;
  delta1RMPercentage?: number;
}

export interface ActiveRestTimer {
  startedAt: number;     // Unix ms
  targetSeconds: number;
  exerciseName?: string;
  setNumber?: number;
  active: boolean;
}

export type UnitSystem = 'kg' | 'lbs';

export type UserGender = 'male' | 'female';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type ThemeId = 
  | 'emerald'     // Hyper Emerald (Verde Neón)
  | 'violet'      // Cyber Violet (Púrpura / Magenta)
  | 'crimson'     // Crimson Titan (Rojo Carmesí)
  | 'ocean'       // Ocean Steel (Azul Eléctrico)
  | 'monochrome'  // Monochrome Stealth (Blanco / Gris Puro)
  | 'gold';       // Golden Era (Oro / Champán)

export type ComplexityMode = 
  | 'easy'        // Fácil: Solo Peso, Reps y Completar
  | 'normal'      // Normal: RIR/RPE, Temporizador y 1RM Estimado
  | 'advanced';   // Avanzado: Drop Sets, Rest-Pause, MEV/MRV, Sobrecarga Progresiva

export type LayoutMode = 
  | 'ergonomic_deck'  // Estándar Móvil: Navegación inferior flotante + tarjetas amplias
  | 'compact_grid'    // Tablero Táctico: Alta densidad, rejilla compacta e inputs en línea
  | 'minimal_focus'   // Enfoque Puro: Vista minimalista zen centrada en un ejercicio
  | 'pro_sidebar';    // Consola Pro: Navegación lateral izquierda tipo software de escritorio

export interface UserProfile {
  id: string;
  name: string;
  gender: UserGender;
  experienceLevel: ExperienceLevel;
  unit: UnitSystem;
  theme?: ThemeId;
  complexityMode?: ComplexityMode;
  layoutMode?: LayoutMode;
  immersiveMode?: boolean;
  createdAt: number;
}

export interface ReadinessRecord {
  id: string;
  date: number; // Unix timestamp ms
  sleepScore: number; // 1 a 5 (1: Muy malo, 5: Reparador)
  sleepHours: number; // ej: 7.5
  sorenessScore: number; // 1 a 5 (1: Sin dolor, 5: DOMS extremo)
  stressScore: number; // 1 a 5 (1: Relajado, 5: Estrés máximo)
  energyScore: number; // 1 a 5 (1: Agotado, 5: Lleno de energía)
  readinessPercentage: number; // 0 a 100%
  recommendation?: string;
  notes?: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoPlayHover: boolean;
  animationSpeedMs: number;
  defaultRestCompoundSec: number;
  defaultRestAccessorySec: number;
  oneRmFormula: 'brzycki' | 'epley' | 'lombardi';
  weightIncrement: number;
  theme: ThemeId;
  complexityMode: ComplexityMode;
  layoutMode: LayoutMode;
}

