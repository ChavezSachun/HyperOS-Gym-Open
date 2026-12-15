import type { Exercise } from '../types';
import fullExercisesJson from './fullExercises.json';

/**
 * Catálogo enriquecido de ejercicios para hipertrofia y fuerza
 * Fuentes del catálogo: hasaneyldrm/exercises-dataset y yuhonas/free-exercise-db.
 * Licencia MIT
 */
const CORE_EXERCISES: Exercise[] = [
  // ==================== PECHO ====================
  {
    id: 'bench-press-barbell',
    name: 'Press de Banca Plano con Barra',
    category: 'barbell',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    targetHeads: ['sternal_chest', 'clavicular_chest', 'triceps_lateral_head', 'anterior_delt'],
    activations: [
      { muscle: 'chest', head: 'sternal_chest', percentage: 70, isPrimary: true },
      { muscle: 'chest', head: 'clavicular_chest', percentage: 30, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 45, isPrimary: false },
      { muscle: 'shoulders', head: 'anterior_delt', percentage: 35, isPrimary: false }
    ],
    equipment: 'Barra Olímpica y Banco Plano',
    instructions: [
      'Acuéstate con los ojos directamente debajo de la barra.',
      'Retrae las escápulas y apoya los pies firmemente en el suelo.',
      'Baja la barra de forma controlada hasta la mitad inferior del esternón.',
      'Empuja explosivamente manteniendo los codos a un ángulo de 45-70 grados.'
    ],
    substitutes: ['bench-press-dumbbell', 'chest-press-machine', 'dips-chest'],
    tips: 'Mantén un ligero arco lumbar fisiológico y no permitas que los hombros se adelanten arriba.',
    defaultRestSeconds: 120
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Press Inclinado con Mancuernas (30°)',
    category: 'dumbbell',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    targetHeads: ['clavicular_chest', 'anterior_delt', 'triceps_lateral_head'],
    activations: [
      { muscle: 'chest', head: 'clavicular_chest', percentage: 80, isPrimary: true },
      { muscle: 'chest', head: 'sternal_chest', percentage: 35, isPrimary: true },
      { muscle: 'shoulders', head: 'anterior_delt', percentage: 50, isPrimary: false },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 30, isPrimary: false }
    ],
    equipment: 'Mancuernas y Banco Ajustable (15°-30°)',
    instructions: [
      'Ajusta el banco a 30 grados para maximizar el reclutamiento del haz clavicular.',
      'Sube las mancuernas con el impulso de las rodillas.',
      'Desciende estirando las fibras superiores del pectoral en la fase excéntrica.',
      'Presiona hacia arriba en una trayectoria ligeramente convergente sin chocar las mancuernas.'
    ],
    substitutes: ['chest-press-machine', 'bench-press-barbell'],
    tips: 'Evita inclinar a más de 45° para no transferir el trabajo excesivamente al deltoides anterior.',
    defaultRestSeconds: 90
  },
  {
    id: 'chest-press-machine',
    name: 'Press de Pecho en Máquina Convergente',
    category: 'machine',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    targetHeads: ['sternal_chest', 'costal_chest', 'triceps_lateral_head'],
    activations: [
      { muscle: 'chest', head: 'sternal_chest', percentage: 75, isPrimary: true },
      { muscle: 'chest', head: 'costal_chest', percentage: 40, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 35, isPrimary: false }
    ],
    equipment: 'Máquina de Palancas o Poleas Selectorizadas',
    instructions: [
      'Ajusta la altura del asiento para que los agarres queden a nivel de la línea media del pecho.',
      'Mantén las escápulas fijas contra el respaldo.',
      'Extiende los brazos manteniendo la tensión continua en los pectorales.'
    ],
    substitutes: ['bench-press-barbell', 'incline-dumbbell-press'],
    tips: 'Ideal para series al fallo seguro, Drop Sets o Myo-Reps sin necesidad de spotter.',
    defaultRestSeconds: 75
  },
  {
    id: 'dips-chest',
    name: 'Fondos en Paralelas con Enfoque Pectoral',
    category: 'bodyweight',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    targetHeads: ['costal_chest', 'sternal_chest', 'triceps_lateral_head', 'anterior_delt'],
    activations: [
      { muscle: 'chest', head: 'costal_chest', percentage: 85, isPrimary: true },
      { muscle: 'chest', head: 'sternal_chest', percentage: 55, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 50, isPrimary: false }
    ],
    equipment: 'Barras Paralelas',
    instructions: [
      'Inclina el torso hacia adelante aproximadamente 30 grados.',
      'Desciende flexionando los codos hasta alcanzar un ángulo de 90° o un estiramiento cómodo.',
      'Empuja activando la porción costal e inferior del pectoral.'
    ],
    substitutes: ['cable-flyes-mid', 'chest-press-machine'],
    tips: 'Si el peso corporal no es suficiente, utiliza un cinturón de lastre.',
    defaultRestSeconds: 90
  },
  {
    id: 'cable-flyes-mid',
    name: 'Aperturas / Cruces en Polea Media',
    category: 'cable',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders'],
    targetHeads: ['sternal_chest', 'anterior_delt'],
    activations: [
      { muscle: 'chest', head: 'sternal_chest', percentage: 90, isPrimary: true },
      { muscle: 'shoulders', head: 'anterior_delt', percentage: 25, isPrimary: false }
    ],
    equipment: 'Torre de Poleas Doble',
    instructions: [
      'Coloca las poleas a la altura del pecho.',
      'Da un paso al frente para crear tensión inicial.',
      'Junta los agarres en un movimiento de abrazo sintiendo el pico de contracción durante 1 segundo.'
    ],
    substitutes: ['chest-press-machine', 'dips-chest'],
    tips: 'Excelente ejercicio de aislamiento con perfil de resistencia uniforme a lo largo de todo el rango.',
    defaultRestSeconds: 60
  },

  // ==================== ESPALDA ====================
  {
    id: 'lat-pulldown-wide',
    name: 'Jalón al Pecho en Polea Alta',
    category: 'cable',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms'],
    targetHeads: ['lats', 'teres_major', 'biceps_short_head'],
    activations: [
      { muscle: 'back', head: 'lats', percentage: 85, isPrimary: true },
      { muscle: 'back', head: 'teres_major', percentage: 60, isPrimary: true },
      { muscle: 'biceps', head: 'biceps_short_head', percentage: 40, isPrimary: false }
    ],
    equipment: 'Torre de Jalón con Barra Larga',
    instructions: [
      'Toma la barra con un agarre ligeramente más ancho que los hombros.',
      'Inicia el movimiento deprimiendo las escápulas hacia abajo.',
      'Lleva la barra hacia la parte superior del pecho guiando con los codos.'
    ],
    substitutes: ['pullups', 'seated-cable-row'],
    tips: 'Evita balancear el torso excesivamente hacia atrás para aislar los dorsales.',
    defaultRestSeconds: 90
  },
  {
    id: 'pullups',
    name: 'Dominadas Pronas',
    category: 'bodyweight',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms', 'traps'],
    targetHeads: ['lats', 'teres_major', 'upper_back', 'biceps_long_head'],
    activations: [
      { muscle: 'back', head: 'lats', percentage: 90, isPrimary: true },
      { muscle: 'biceps', percentage: 50, isPrimary: false },
      { muscle: 'forearms', percentage: 40, isPrimary: false }
    ],
    equipment: 'Barra de Dominadas',
    instructions: [
      'Cuélgate con agarre prono algo más ancho que los hombros.',
      'Sube traccionando con la espalda hasta que la barbilla supere la barra.',
      'Baja con control total hasta el estiramiento completo de los dorsales.'
    ],
    substitutes: ['lat-pulldown-wide', 'barbell-row-bentover'],
    tips: 'Rey de los ejercicios de tracción vertical para desarrollo de amplitud y fuerza relativa.',
    defaultRestSeconds: 120
  },
  {
    id: 'barbell-row-bentover',
    name: 'Remo con Barra Inclinado (45°)',
    category: 'barbell',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'traps', 'forearms'],
    targetHeads: ['upper_back', 'lats', 'lower_traps', 'erectors'],
    activations: [
      { muscle: 'back', head: 'upper_back', percentage: 80, isPrimary: true },
      { muscle: 'back', head: 'lats', percentage: 70, isPrimary: true },
      { muscle: 'traps', percentage: 45, isPrimary: false },
      { muscle: 'biceps', percentage: 40, isPrimary: false }
    ],
    equipment: 'Barra Olímpica',
    instructions: [
      'Flexiona la cadera manteniendo la columna neutra y el torso a 45 grados.',
      'Tira de la barra hacia el ombligo retrayendo las escápulas.',
      'Baja estirando la espalda alta sin perder la posición lumbar.'
    ],
    substitutes: ['seated-cable-row', 'dumbbell-single-arm-row'],
    tips: 'Constructor masivo de densidad de espalda media y dorsal.',
    defaultRestSeconds: 100
  },
  {
    id: 'seated-cable-row',
    name: 'Remo Sentado en Polea Baja (Agarre Neutro)',
    category: 'cable',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'traps'],
    targetHeads: ['upper_back', 'lats', 'lower_traps'],
    activations: [
      { muscle: 'back', head: 'upper_back', percentage: 85, isPrimary: true },
      { muscle: 'back', head: 'lats', percentage: 65, isPrimary: true },
      { muscle: 'biceps', percentage: 35, isPrimary: false }
    ],
    equipment: 'Polea Baja con Agarre Estrecho en V',
    instructions: [
      'Siéntate con la espalda recta y las rodillas ligeramente flexionadas.',
      'Tira del agarre hacia el abdomen bajo apretando los omóplatos.',
      'Extiende los brazos permitiendo que las escápulas se abran en la fase excéntrica.'
    ],
    substitutes: ['dumbbell-single-arm-row', 'barbell-row-bentover'],
    tips: 'Excelente control neuromuscular sin carga axial severa en la columna.',
    defaultRestSeconds: 80
  },
  {
    id: 'dumbbell-single-arm-row',
    name: 'Remo Unilateral con Mancuerna en Banco',
    category: 'dumbbell',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms'],
    targetHeads: ['lats', 'upper_back'],
    activations: [
      { muscle: 'back', head: 'lats', percentage: 85, isPrimary: true },
      { muscle: 'biceps', percentage: 40, isPrimary: false }
    ],
    equipment: 'Mancuerna y Banco Plano',
    instructions: [
      'Apoya la rodilla y mano contraria en el banco.',
      'Tira de la mancuerna hacia la cadera manteniendo el codo cerca del costado.',
      'Desciende con control sintiendo el estiramiento unilateral.'
    ],
    substitutes: ['seated-cable-row', 'barbell-row-bentover'],
    tips: 'Corrige asimetrías de fuerza y masa entre el lado izquierdo y derecho.',
    defaultRestSeconds: 60
  },

  // ==================== HOMBROS ====================
  {
    id: 'overhead-press-barbell',
    name: 'Press Militar de Pie con Barra (OHP)',
    category: 'barbell',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'traps', 'abs'],
    targetHeads: ['anterior_delt', 'lateral_delt', 'triceps_lateral_head', 'upper_traps'],
    activations: [
      { muscle: 'shoulders', head: 'anterior_delt', percentage: 85, isPrimary: true },
      { muscle: 'shoulders', head: 'lateral_delt', percentage: 40, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 45, isPrimary: false },
      { muscle: 'abs', percentage: 30, isPrimary: false }
    ],
    equipment: 'Barra Olímpica',
    instructions: [
      'Sujeta la barra a la altura de las clavículas con los antebrazos verticales.',
      'Aprieta glúteos y abdomen para mantener estabilidad.',
      'Empuja verticalmente pasando la barra cerca del rostro y bloquea arriba.'
    ],
    substitutes: ['lateral-raise-dumbbell', 'lateral-raise-cable'],
    tips: 'Máxima expresión de fuerza vertical para el tren superior.',
    defaultRestSeconds: 120
  },
  {
    id: 'lateral-raise-dumbbell',
    name: 'Elevaciones Laterales con Mancuernas',
    category: 'dumbbell',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['traps'],
    targetHeads: ['lateral_delt'],
    activations: [
      { muscle: 'shoulders', head: 'lateral_delt', percentage: 95, isPrimary: true },
      { muscle: 'traps', head: 'upper_traps', percentage: 25, isPrimary: false }
    ],
    equipment: 'Mancuernas',
    instructions: [
      'Inclina el torso ligeramente hacia adelante (10°).',
      'Eleva las mancuernas en el plano escapular (30° respecto al cuerpo).',
      'Llega hasta la altura de los hombros sin elevar con los trapecios.'
    ],
    substitutes: ['lateral-raise-cable', 'face-pull-rope'],
    tips: 'Ejercicio rey para conseguir hombros anchos 3D y aspecto de V-Taper.',
    defaultRestSeconds: 60
  },
  {
    id: 'lateral-raise-cable',
    name: 'Elevaciones Laterales en Polea Cruzada',
    category: 'cable',
    primaryMuscle: 'shoulders',
    secondaryMuscles: [],
    targetHeads: ['lateral_delt'],
    activations: [
      { muscle: 'shoulders', head: 'lateral_delt', percentage: 95, isPrimary: true }
    ],
    equipment: 'Polea Baja',
    instructions: [
      'Cruza el cable por detrás o delante del cuerpo a nivel de la muñeca.',
      'Eleva manteniendo la tensión constante desde el inicio del movimiento.',
      'Controla la bajada en 2-3 segundos.'
    ],
    substitutes: ['lateral-raise-dumbbell'],
    tips: 'Mantiene una curva de resistencia superior a las mancuernas en el inicio del rango.',
    defaultRestSeconds: 60
  },
  {
    id: 'face-pull-rope',
    name: 'Face Pull con Cuerda en Polea Alta',
    category: 'cable',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['traps', 'back'],
    targetHeads: ['posterior_delt', 'upper_traps', 'upper_back'],
    activations: [
      { muscle: 'shoulders', head: 'posterior_delt', percentage: 85, isPrimary: true },
      { muscle: 'traps', head: 'upper_traps', percentage: 50, isPrimary: false },
      { muscle: 'back', percentage: 35, isPrimary: false }
    ],
    equipment: 'Polea Alta con Cuerda Doble',
    instructions: [
      'Toma la cuerda con los pulgares hacia atrás.',
      'Tira hacia la altura de los ojos rotando externamente los hombros.',
      'Separa los extremos de la cuerda al final apretando el deltoides posterior.'
    ],
    substitutes: ['reverse-pec-deck'],
    tips: 'Fundamental para la salud articular del hombro y postura escapular.',
    defaultRestSeconds: 60
  },
  {
    id: 'reverse-pec-deck',
    name: 'Pájaro en Máquina Contractora Inversa',
    category: 'machine',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['traps'],
    targetHeads: ['posterior_delt', 'upper_back'],
    activations: [
      { muscle: 'shoulders', head: 'posterior_delt', percentage: 90, isPrimary: true }
    ],
    equipment: 'Máquina Pec Deck Inversa',
    instructions: [
      'Siéntate con el pecho apoyado contra el cojín.',
      'Abre los brazos hacia atrás con una ligera flexión de codo.',
      'Siente la contracción en la parte posterior del hombro.'
    ],
    substitutes: ['face-pull-rope'],
    tips: 'Aislamiento puro del deltoides posterior sin fatiga lumbar.',
    defaultRestSeconds: 60
  },

  // ==================== PIERNAS ====================
  {
    id: 'barbell-back-squat',
    name: 'Sentadilla Trasera con Barra (Back Squat)',
    category: 'barbell',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings', 'abs'],
    targetHeads: ['quads_vastus_lateralis', 'quads_vastus_medialis', 'gluteus_maximus'],
    activations: [
      { muscle: 'quads', head: 'quads_vastus_lateralis', percentage: 85, isPrimary: true },
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 65, isPrimary: true },
      { muscle: 'hamstrings', percentage: 35, isPrimary: false },
      { muscle: 'abs', percentage: 40, isPrimary: false }
    ],
    equipment: 'Rack de Sentadillas y Barra Olímpica',
    instructions: [
      'Coloca la barra sobre el trapecio medio o superior con agarre firme.',
      'Inicia el descenso flexionando caderas y rodillas simultáneamente.',
      'Desciende hasta romper el paralelo (90°) manteniendo la columna neutra.',
      'Empuja el suelo con toda la planta del pie para subir.'
    ],
    substitutes: ['leg-press-45'],
    tips: 'El constructor de piernas y masa sistémica por excelencia.',
    defaultRestSeconds: 150
  },
  {
    id: 'leg-press-45',
    name: 'Prensa Inclinada de Piernas a 45°',
    category: 'machine',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings'],
    targetHeads: ['quads_vastus_lateralis', 'quads_vastus_medialis', 'gluteus_maximus'],
    activations: [
      { muscle: 'quads', percentage: 80, isPrimary: true },
      { muscle: 'glutes', percentage: 50, isPrimary: false }
    ],
    equipment: 'Prensa de Discos a 45 Grados',
    instructions: [
      'Coloca los pies a la anchura de los hombros en la plataforma.',
      'Desciende el trineo flexionando las rodillas de forma profunda y controlada.',
      'Empuja sin llegar a bloquear las rodillas en la parte superior.'
    ],
    substitutes: ['barbell-back-squat', 'leg-extension-machine'],
    tips: 'Permite acumular gran volumen en los cuádriceps sin fatigar la espalda baja.',
    defaultRestSeconds: 120
  },
  {
    id: 'leg-extension-machine',
    name: 'Extensiones de Cuádriceps en Máquina',
    category: 'machine',
    primaryMuscle: 'quads',
    secondaryMuscles: [],
    targetHeads: ['quads_rectus_femoris', 'quads_vastus_lateralis', 'quads_vastus_medialis'],
    activations: [
      { muscle: 'quads', head: 'quads_rectus_femoris', percentage: 95, isPrimary: true }
    ],
    equipment: 'Máquina de Extensiones',
    instructions: [
      'Ajusta el respaldo para que la articulación de la rodilla quede alineada con el eje de la máquina.',
      'Extiende las piernas apretando los cuádriceps arriba durante 1 segundo.',
      'Baja controlando la fase excéntrica en 2-3 segundos.'
    ],
    substitutes: ['leg-press-45', 'barbell-back-squat'],
    tips: 'Aislamiento directo para el recto femoral, difícil de activar al 100% en sentadillas.',
    defaultRestSeconds: 60
  },
  {
    id: 'romanian-deadlift-barbell',
    name: 'Peso Muerto Rumano con Barra (RDL)',
    category: 'barbell',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'back', 'forearms'],
    targetHeads: ['hamstrings_biceps_femoris', 'hamstrings_semitendinosus', 'gluteus_maximus', 'erectors'],
    activations: [
      { muscle: 'hamstrings', head: 'hamstrings_biceps_femoris', percentage: 85, isPrimary: true },
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 70, isPrimary: true },
      { muscle: 'back', head: 'erectors', percentage: 50, isPrimary: false }
    ],
    equipment: 'Barra Olímpica',
    instructions: [
      'Ponte de pie con la barra pegada a los muslos.',
      'Lleva las caderas hacia atrás manteniendo las rodillas semirrígidas.',
      'Baja la barra rozando las espinillas hasta sentir el estiramiento máximo en los isquiotibiales.',
      'Extiende las caderas hacia adelante apretando los glúteos.'
    ],
    substitutes: ['seated-leg-curl', 'lying-leg-curl'],
    tips: 'Enfócate en empujar la pared imaginaria con los glúteos hacia atrás, no en bajar la barra.',
    defaultRestSeconds: 120
  },
  {
    id: 'seated-leg-curl',
    name: 'Curl Femoral Sentado en Máquina',
    category: 'machine',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['calves'],
    targetHeads: ['hamstrings_semitendinosus', 'hamstrings_biceps_femoris'],
    activations: [
      { muscle: 'hamstrings', percentage: 95, isPrimary: true }
    ],
    equipment: 'Máquina de Curl Femoral Sentado',
    instructions: [
      'Ajusta la almohadilla superior apretada contra los muslos.',
      'Flexiona las rodillas tirando de los talones hacia atrás y abajo.',
      'Regresa lentamente estirando los isquiosurales bajo tensión.'
    ],
    substitutes: ['lying-leg-curl', 'romanian-deadlift-barbell'],
    tips: 'La posición sentada coloca los isquiosurales en longitud óptima para mayor hipertrofia.',
    defaultRestSeconds: 75
  },
  {
    id: 'lying-leg-curl',
    name: 'Curl Femoral Tumbado en Máquina',
    category: 'machine',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['calves'],
    targetHeads: ['hamstrings_biceps_femoris', 'hamstrings_semitendinosus'],
    activations: [
      { muscle: 'hamstrings', percentage: 90, isPrimary: true }
    ],
    equipment: 'Máquina de Curl Femoral Tumbado',
    instructions: [
      'Acuéstate boca abajo con los tobillos bajo el rodillo acolchado.',
      'Flexiona las rodillas subiendo el peso hacia los glúteos.',
      'Controla el descenso completo.'
    ],
    substitutes: ['seated-leg-curl', 'romanian-deadlift-barbell'],
    tips: 'Mantén las caderas pegadas al banco durante todo el recorrido.',
    defaultRestSeconds: 75
  },
  {
    id: 'hip-thrust-barbell',
    name: 'Hip Thrust con Barra en Banco',
    category: 'barbell',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['hamstrings', 'quads'],
    targetHeads: ['gluteus_maximus', 'gluteus_medius'],
    activations: [
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 95, isPrimary: true },
      { muscle: 'hamstrings', percentage: 35, isPrimary: false }
    ],
    equipment: 'Barra Olímpica, Almohadilla y Banco Plano',
    instructions: [
      'Apoya la espalda media/inferior en el borde del banco.',
      'Coloca la barra sobre la pelvis con protector.',
      'Extiende las caderas empujando con los talones hasta alinear torso y muslos.',
      'Aprieta los glúteos arriba durante 1 segundo.'
    ],
    substitutes: ['romanian-deadlift-barbell', 'barbell-back-squat'],
    tips: 'El mayor pico de tensión mecánica para el glúteo mayor en acortamiento.',
    defaultRestSeconds: 90
  },
  {
    id: 'standing-calf-raise',
    name: 'Elevaciones de Gemelos de Pie',
    category: 'machine',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    targetHeads: ['calves_gastrocnemius', 'calves_soleus'],
    activations: [
      { muscle: 'calves', head: 'calves_gastrocnemius', percentage: 90, isPrimary: true },
      { muscle: 'calves', head: 'calves_soleus', percentage: 70, isPrimary: true }
    ],
    equipment: 'Máquina de Gemelos de Pie o Escalón',
    instructions: [
      'Coloca las puntas de los pies en el borde de la plataforma con las rodillas extendidas.',
      'Baja los talones profundamente sintiendo el estiramiento durante 2 segundos.',
      'Sube explosivamente poniéndote de puntillas y aprieta 1 segundo arriba.'
    ],
    substitutes: ['seated-calf-raise', 'leg-press-45'],
    tips: 'Pausa abajo para disipar la energía elástica del tendón de Aquiles.',
    defaultRestSeconds: 60
  },
  {
    id: 'seated-calf-raise',
    name: 'Elevaciones de Gemelos Sentado',
    category: 'machine',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    targetHeads: ['calves_soleus'],
    activations: [
      { muscle: 'calves', head: 'calves_soleus', percentage: 95, isPrimary: true }
    ],
    equipment: 'Máquina de Gemelos Sentado',
    instructions: [
      'Siéntate con las rodillas flexionadas a 90 grados bajo las almohadillas.',
      'Baja los talones al máximo estirando el sóleo.',
      'Sube contrayendo el músculo sóleo.'
    ],
    substitutes: ['standing-calf-raise'],
    tips: 'Al estar sentado con rodillas flexionadas, el sóleo asume casi todo el trabajo.',
    defaultRestSeconds: 60
  },

  // ==================== BRAZOS ====================
  {
    id: 'biceps-curl-barbell',
    name: 'Curl de Bíceps con Barra EZ',
    category: 'barbell',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    targetHeads: ['biceps_short_head', 'biceps_long_head', 'brachialis'],
    activations: [
      { muscle: 'biceps', head: 'biceps_short_head', percentage: 80, isPrimary: true },
      { muscle: 'biceps', head: 'biceps_long_head', percentage: 75, isPrimary: true },
      { muscle: 'forearms', percentage: 35, isPrimary: false }
    ],
    equipment: 'Barra EZ con Discos',
    instructions: [
      'Toma la barra EZ a la anchura de los hombros.',
      'Flexiona los codos manteniendo los brazos pegados a los costados.',
      'Sube hasta la contracción máxima y desciende con control en 3 segundos.'
    ],
    substitutes: ['incline-dumbbell-curl', 'hammer-curl-dumbbell'],
    tips: 'La barra EZ reduce el estrés en la articulación de las muñecas.',
    defaultRestSeconds: 75
  },
  {
    id: 'incline-dumbbell-curl',
    name: 'Curl de Bíceps Inclinado con Mancuernas (45°)',
    category: 'dumbbell',
    primaryMuscle: 'biceps',
    secondaryMuscles: [],
    targetHeads: ['biceps_long_head'],
    activations: [
      { muscle: 'biceps', head: 'biceps_long_head', percentage: 90, isPrimary: true }
    ],
    equipment: 'Banco Inclinado (45°-60°) y Mancuernas',
    instructions: [
      'Acuéstate en el banco inclinado dejando caer los brazos verticalmente hacia atrás.',
      'Flexiona los codos supinando las muñecas.',
      'Desciende sintiendo el estiramiento profundo de la cabeza larga del bíceps.'
    ],
    substitutes: ['biceps-curl-barbell', 'hammer-curl-dumbbell'],
    tips: 'Excelente ejercicio para construir el "pico" del bíceps gracias a la posición en estiramiento.',
    defaultRestSeconds: 60
  },
  {
    id: 'hammer-curl-dumbbell',
    name: 'Curl Martillo con Mancuernas',
    category: 'dumbbell',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    targetHeads: ['brachialis', 'forearm_flexors', 'biceps_long_head'],
    activations: [
      { muscle: 'biceps', head: 'brachialis', percentage: 85, isPrimary: true },
      { muscle: 'forearms', head: 'forearm_flexors', percentage: 70, isPrimary: true }
    ],
    equipment: 'Mancuernas',
    instructions: [
      'Toma las mancuernas con agarre neutro (palmas enfrentadas).',
      'Flexiona los codos sin rotar las muñecas.',
      'Baja con control manteniendo la tensión en el braquial y braquiorradial.'
    ],
    substitutes: ['biceps-curl-barbell'],
    tips: 'Desarrolla el grosor del brazo empujando el bíceps hacia afuera.',
    defaultRestSeconds: 60
  },
  {
    id: 'triceps-pushdown-rope',
    name: 'Extensiones de Tríceps en Polea con Cuerda',
    category: 'cable',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    targetHeads: ['triceps_lateral_head', 'triceps_medial_head'],
    activations: [
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 85, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_medial_head', percentage: 75, isPrimary: true }
    ],
    equipment: 'Polea Alta con Cuerda',
    instructions: [
      'Mantén los codos pegados a los costados del torso.',
      'Extiende los brazos hacia abajo separando los extremos de la cuerda al final.',
      'Aprieta los tríceps durante 1 segundo antes de regresar controladamente.'
    ],
    substitutes: ['skull-crushers-ez-bar', 'overhead-cable-triceps-extension'],
    tips: 'Permite un rango de movimiento natural y excelente contracción lateral.',
    defaultRestSeconds: 60
  },
  {
    id: 'skull-crushers-ez-bar',
    name: 'Press Francés con Barra EZ (Skull Crushers)',
    category: 'barbell',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    targetHeads: ['triceps_long_head', 'triceps_medial_head'],
    activations: [
      { muscle: 'triceps', head: 'triceps_long_head', percentage: 90, isPrimary: true }
    ],
    equipment: 'Barra EZ y Banco Plano',
    instructions: [
      'Acuéstate en el banco sosteniendo la barra con los brazos ligeramente inclinados hacia atrás.',
      'Flexiona los codos bajando la barra hacia la coronilla o detrás de la cabeza.',
      'Extiende los codos volviendo a la posición inicial sin mover los hombros.'
    ],
    substitutes: ['triceps-pushdown-rope', 'overhead-cable-triceps-extension'],
    tips: 'Coloca la cabeza larga del tríceps en estiramiento óptimo para mayor hipertrofia.',
    defaultRestSeconds: 75
  },
  {
    id: 'overhead-cable-triceps-extension',
    name: 'Extensión de Tríceps Sobre la Cabeza en Polea',
    category: 'cable',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    targetHeads: ['triceps_long_head'],
    activations: [
      { muscle: 'triceps', head: 'triceps_long_head', percentage: 95, isPrimary: true }
    ],
    equipment: 'Polea Media / Alta con Cuerda',
    instructions: [
      'De espaldas a la polea, sujeta la cuerda detrás de la nuca con el torso inclinado.',
      'Extiende los brazos hacia adelante y arriba sintiendo la extensión completa.',
      'Regresa lentamente estirando la cabeza larga del tríceps.'
    ],
    substitutes: ['skull-crushers-ez-bar', 'triceps-pushdown-rope'],
    tips: 'Excelente ejercicio para evitar molestias en el codo con tensión constante.',
    defaultRestSeconds: 60
  },

  // ==================== ABDOMEN & TRAPECIO ====================
  {
    id: 'cable-crunch',
    name: 'Crunch Abdominal en Polea Alta',
    category: 'cable',
    primaryMuscle: 'abs',
    secondaryMuscles: [],
    targetHeads: ['rectus_abdominis'],
    activations: [
      { muscle: 'abs', head: 'rectus_abdominis', percentage: 95, isPrimary: true }
    ],
    equipment: 'Polea Alta con Cuerda',
    instructions: [
      'De rodillas bajo la polea, sujeta la cuerda a ambos lados de la cabeza.',
      'Flexiona la columna vertebral llevando las costillas hacia la pelvis.',
      'Exhala en la contracción y regresa estirando el abdomen.'
    ],
    substitutes: ['hanging-leg-raise'],
    tips: 'Permite sobrecarga progresiva real con peso añadido para hipertrofia del six-pack.',
    defaultRestSeconds: 60
  },
  {
    id: 'hanging-leg-raise',
    name: 'Elevaciones de Piernas Colgado en Barra',
    category: 'bodyweight',
    primaryMuscle: 'abs',
    secondaryMuscles: ['forearms'],
    targetHeads: ['rectus_abdominis', 'obliques'],
    activations: [
      { muscle: 'abs', head: 'rectus_abdominis', percentage: 90, isPrimary: true },
      { muscle: 'abs', head: 'obliques', percentage: 50, isPrimary: false }
    ],
    equipment: 'Barra de Dominadas',
    instructions: [
      'Cuélgate con agarre firme.',
      'Eleva las piernas o rodillas hacia el pecho flexionando la pelvis hacia arriba.',
      'Baja sin balancearte.'
    ],
    substitutes: ['cable-crunch'],
    tips: 'Asegúrate de retrovertir la pelvis al final para activar el recto abdominal y no solo los flexores de cadera.',
    defaultRestSeconds: 60
  },
  {
    id: 'barbell-shrugs',
    name: 'Encogimientos de Hombros con Barra',
    category: 'barbell',
    primaryMuscle: 'traps',
    secondaryMuscles: ['forearms'],
    targetHeads: ['upper_traps'],
    activations: [
      { muscle: 'traps', head: 'upper_traps', percentage: 95, isPrimary: true },
      { muscle: 'forearms', percentage: 40, isPrimary: false }
    ],
    equipment: 'Barra Olímpica',
    instructions: [
      'Ponte de pie sosteniendo la barra a la anchura de los hombros.',
      'Eleva los hombros directamente hacia las orejas sin rotarlos.',
      'Mantén la contracción durante 2 segundos antes de descender lentamente.'
    ],
    substitutes: ['face-pull-rope'],
    tips: 'Evita rotar los hombros hacia adelante o atrás para proteger el manguito rotador.',
    defaultRestSeconds: 75
  },

  // ==================== ESPECIALIZACIÓN BIOMECÁNICA & ANTEBRAZOS / CARDIO ====================
  {
    id: 'seated-dumbbell-shoulder-press',
    name: 'Press Militar Sentado con Mancuernas',
    category: 'dumbbell',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps'],
    targetHeads: ['anterior_delt', 'lateral_delt', 'triceps_lateral_head'],
    activations: [
      { muscle: 'shoulders', head: 'anterior_delt', percentage: 90, isPrimary: true },
      { muscle: 'shoulders', head: 'lateral_delt', percentage: 55, isPrimary: true },
      { muscle: 'triceps', head: 'triceps_lateral_head', percentage: 45, isPrimary: false }
    ],
    equipment: 'Mancuernas y Banco a 75°-80°',
    instructions: [
      'Ajusta el respaldo entre 75° y 80° para proteger la articulación glenohumeral.',
      'Baja las mancuernas en el plano escapular (codos ligeramente adelantados) hasta el nivel del mentón.',
      'Presiona verticalmente sin chocar las mancuernas arriba para mantener tensión continua.'
    ],
    substitutes: ['overhead-press-barbell'],
    tips: 'Mayor estabilidad axial que de pie, permitiendo reclutar al máximo el deltoides anterior y lateral.',
    defaultRestSeconds: 150
  },
  {
    id: 'incline-side-lateral-raise',
    name: 'Elevación Lateral Apoyado en Banco Inclinado (70°)',
    category: 'dumbbell',
    primaryMuscle: 'shoulders',
    secondaryMuscles: [],
    targetHeads: ['lateral_delt'],
    activations: [
      { muscle: 'shoulders', head: 'lateral_delt', percentage: 98, isPrimary: true }
    ],
    equipment: 'Mancuerna y Banco Inclinado (60°-75°)',
    instructions: [
      'Apoya el costado del torso contra el banco inclinado dejando colgar el brazo libre.',
      'Eleva la mancuerna en el plano escapular hasta la horizontal.',
      'Baja en 3 segundos deteniéndote antes de perder tensión abajo.'
    ],
    substitutes: ['lateral-raise-cable', 'lateral-raise-dumbbell'],
    tips: 'Modifica la curva de torque para sobrecargar el deltoides lateral en los primeros grados de estiramiento.',
    defaultRestSeconds: 90
  },
  {
    id: 'lat-pulldown-neutral',
    name: 'Jalón al Pecho Agarre Neutro Estrecho (Amplitud Dorsal)',
    category: 'cable',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms'],
    targetHeads: ['lats', 'teres_major', 'biceps_long_head'],
    activations: [
      { muscle: 'back', head: 'lats', percentage: 95, isPrimary: true },
      { muscle: 'back', head: 'teres_major', percentage: 65, isPrimary: true },
      { muscle: 'biceps', head: 'biceps_long_head', percentage: 35, isPrimary: false }
    ],
    equipment: 'Torre de Jalón con Agarre Neutro / Paralelo (Usar Straps)',
    instructions: [
      'Coloca las correas (Straps) en el agarre neutro al ancho biacromial.',
      'Deprime las escápulas y lleva los codos pegados al torso en el plano sagital hacia la cadera.',
      'Controla la fase excéntrica en 3 segundos estirando por completo el dorsal ancho.'
    ],
    substitutes: ['lat-pulldown-wide', 'pullups'],
    tips: 'Al mantener los codos pegados al torso en el plano sagital, maximizas la extensión humeral pura del dorsal ancho.',
    defaultRestSeconds: 150
  },
  {
    id: 'chest-supported-row-wide',
    name: 'Remo con Pecho Apoyado Agarre Prono Ancho (Densidad)',
    category: 'machine',
    primaryMuscle: 'back',
    secondaryMuscles: ['traps', 'shoulders', 'biceps'],
    targetHeads: ['upper_back', 'lower_traps', 'posterior_delt'],
    activations: [
      { muscle: 'back', head: 'upper_back', percentage: 95, isPrimary: true },
      { muscle: 'traps', head: 'lower_traps', percentage: 80, isPrimary: true },
      { muscle: 'shoulders', head: 'posterior_delt', percentage: 65, isPrimary: false }
    ],
    equipment: 'Máquina de Remo con Apoyo Pectoral o Banco Inclinado (Usar Straps)',
    instructions: [
      'Apoya el esternón contra el cojín y sujeta los agarres pronos anchos con Straps.',
      'Tracciona abriendo los codos a 60°-75° juntando activamente las escápulas al final.',
      'Permite la protracción escapular controlada en la fase excéntrica para estirar romboides y trapecio.'
    ],
    substitutes: ['t-bar-row-supported', 'seated-cable-row'],
    tips: 'Elimina toda fatiga lumbar del SNC y aísla la densidad de espalda alta, romboides y trapecio medio-inferior.',
    defaultRestSeconds: 120
  },
  {
    id: 't-bar-row-supported',
    name: 'Remo T-Bar con Apoyo de Pecho (Densidad Espalda Alta)',
    category: 'machine',
    primaryMuscle: 'back',
    secondaryMuscles: ['traps', 'biceps', 'forearms'],
    targetHeads: ['upper_back', 'lower_traps', 'lats'],
    activations: [
      { muscle: 'back', head: 'upper_back', percentage: 95, isPrimary: true },
      { muscle: 'traps', head: 'lower_traps', percentage: 85, isPrimary: true },
      { muscle: 'back', head: 'lats', percentage: 60, isPrimary: false }
    ],
    equipment: 'Máquina Remo en Punta T-Bar con Apoyo (Usar Straps)',
    instructions: [
      'Asegura tus manos con Straps en los agarres pronos abiertos.',
      'Inicia cada repetición desde una protracción escapular completa.',
      'Tracciona explosivamente hacia el pecho superior retrayendo los omóplatos.'
    ],
    substitutes: ['chest-supported-row-wide', 'barbell-row-bentover'],
    tips: 'El constructor definitivo de grosor y relieve tridimensional en la espalda alta sin sobrecarga axial.',
    defaultRestSeconds: 150
  },
  {
    id: 'straight-arm-cable-pulldown',
    name: 'Pull-Over en Polea Alta con Cuerda (Amplitud Dorsal)',
    category: 'cable',
    primaryMuscle: 'back',
    secondaryMuscles: ['triceps', 'abs'],
    targetHeads: ['lats', 'teres_major'],
    activations: [
      { muscle: 'back', head: 'lats', percentage: 95, isPrimary: true },
      { muscle: 'back', head: 'teres_major', percentage: 75, isPrimary: true }
    ],
    equipment: 'Polea Alta con Cuerda Larga o Barra',
    instructions: [
      'Inclina el torso a 30°-45° manteniendo los codos bloqueados en ligera semiflexión.',
      'Describe un arco llevando las manos hacia los muslos/cadera mediante extensión humeral pura.',
      'Siente la contracción máxima del dorsal ancho abajo durante 1 segundo.'
    ],
    substitutes: ['lat-pulldown-neutral', 'dumbbell-single-arm-row'],
    tips: 'Aísla el dorsal ancho sin intervención del bíceps ni fatiga de agarre.',
    defaultRestSeconds: 90
  },
  {
    id: 'pec-deck-flyes',
    name: 'Aperturas en Máquina Contractora (Pec-Deck)',
    category: 'machine',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders'],
    targetHeads: ['sternal_chest', 'clavicular_chest'],
    activations: [
      { muscle: 'chest', head: 'sternal_chest', percentage: 95, isPrimary: true },
      { muscle: 'chest', head: 'clavicular_chest', percentage: 60, isPrimary: true }
    ],
    equipment: 'Máquina Contractora Pec-Deck',
    instructions: [
      'Ajusta el asiento para que las manos queden ligeramente por debajo de la línea de los hombros.',
      'Mantén las escápulas retraídas contra el respaldo durante todo el recorrido.',
      'Junta los brazos al frente apretando el pectoral en máximo acortamiento durante 1 segundo.'
    ],
    substitutes: ['cable-flyes-mid', 'chest-press-machine'],
    tips: 'Proporciona tensión máxima tanto en estiramiento como en el acortamiento completo de la aducción.',
    defaultRestSeconds: 90
  },
  {
    id: 'hack-squat-machine',
    name: 'Sentadilla Hack en Máquina (Énfasis Cuádriceps)',
    category: 'machine',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings'],
    targetHeads: ['quads_vastus_lateralis', 'quads_vastus_medialis', 'quads_rectus_femoris', 'gluteus_maximus'],
    activations: [
      { muscle: 'quads', head: 'quads_vastus_lateralis', percentage: 95, isPrimary: true },
      { muscle: 'quads', head: 'quads_vastus_medialis', percentage: 90, isPrimary: true },
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 60, isPrimary: false }
    ],
    equipment: 'Máquina Hack Squat',
    instructions: [
      'Apoya toda la espalda y el sacro firmemente contra el respaldo; coloca los pies en la zona media-baja.',
      'Desciende en 3 segundos buscando la máxima flexión de rodilla sin que los talones ni la pelvis se levanten.',
      'Empuja con control constante sin bloquear las rodillas en el tope.'
    ],
    substitutes: ['leg-press-45', 'barbell-back-squat'],
    tips: 'Estabilidad externa total que permite llevar los cuádriceps cerca del fallo real sin limitación lumbar.',
    defaultRestSeconds: 180
  },
  {
    id: 'thigh-adductor-machine',
    name: 'Aductores Sentado en Máquina',
    category: 'machine',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['quads', 'hamstrings'],
    targetHeads: ['gluteus_medius', 'gluteus_maximus'],
    activations: [
      { muscle: 'glutes', head: 'gluteus_medius', percentage: 90, isPrimary: true },
      { muscle: 'quads', head: 'quads_vastus_medialis', percentage: 50, isPrimary: false }
    ],
    equipment: 'Máquina de Aductores de Cadera',
    instructions: [
      'Ajusta la apertura inicial en un rango amplio pero seguro para la articulación coxofemoral.',
      'Cierra las piernas de forma fluida y realiza una pausa de 1 segundo en máxima apertura (estiramiento).',
      'Evita rebotar en el cambio de dirección excéntrico-concéntrico.'
    ],
    substitutes: ['leg-press-45', 'bulgarian-split-squat'],
    tips: 'Los aductores aportan gran volumen visual a la cara interna y frontal del muslo y estabilizan la sentadilla.',
    defaultRestSeconds: 90
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Sentadilla Búlgara con Mancuernas o Multipower',
    category: 'dumbbell',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['quads', 'hamstrings'],
    targetHeads: ['gluteus_maximus', 'gluteus_medius', 'quads_vastus_lateralis'],
    activations: [
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 90, isPrimary: true },
      { muscle: 'quads', head: 'quads_vastus_lateralis', percentage: 85, isPrimary: true }
    ],
    equipment: 'Mancuernas (con Straps) o Multipower y Soporte Trasero',
    instructions: [
      'Apoya el empeine del pie trasero en un banco o rodillo a la altura de la tibia.',
      'Desciende verticalmente con ligera inclinación del torso para enfatizar glúteo y cuádriceps.',
      'Empuja el suelo con el pie delantero manteniendo la rodilla alineada con la punta del pie.'
    ],
    substitutes: ['leg-press-45', 'hip-thrust-barbell'],
    tips: 'Usa Straps si sostienes mancuernas pesadas para que el agarre no limite el estímulo de la pierna.',
    defaultRestSeconds: 150
  },
  {
    id: 'preacher-curl-ez-bar',
    name: 'Curl de Bíceps en Banco Scott (Predicador) con Barra EZ',
    category: 'barbell',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    targetHeads: ['biceps_short_head', 'brachialis'],
    activations: [
      { muscle: 'biceps', head: 'biceps_short_head', percentage: 95, isPrimary: true },
      { muscle: 'biceps', head: 'brachialis', percentage: 80, isPrimary: true }
    ],
    equipment: 'Banco Predicador Scott y Barra EZ o Máquina',
    instructions: [
      'Apoya toda la cara posterior de los brazos sobre el cojín sin dejar hueco en las axilas.',
      'Baja con control total en 3 segundos hasta casi extender el codo.',
      'Flexiona sin despegar los tríceps del acolchado.'
    ],
    substitutes: ['biceps-curl-barbell', 'incline-dumbbell-curl'],
    tips: 'Anula cualquier balanceo del hombro y aplica máxima tensión en los primeros grados de flexión.',
    defaultRestSeconds: 90
  },
  {
    id: 'bayesian-cable-curl',
    name: 'Curl Bayesian en Polea Baja (Bíceps en Estiramiento)',
    category: 'cable',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    targetHeads: ['biceps_long_head', 'biceps_short_head'],
    activations: [
      { muscle: 'biceps', head: 'biceps_long_head', percentage: 95, isPrimary: true }
    ],
    equipment: 'Polea Baja con Maneral Individual',
    instructions: [
      'Colócate de espaldas a la polea baja dando un paso adelante para que el hombro quede en extensión.',
      'Mantén el codo detrás del torso y flexiona hacia adelante supinando la muñeca.',
      'Regresa lentamente sintiendo el estiramiento profundo de la cabeza larga con tensión continua del cable.'
    ],
    substitutes: ['incline-dumbbell-curl', 'biceps-curl-barbell'],
    tips: 'A diferencia de las mancuernas en banco inclinado, el cable mantiene tensión máxima en el estiramiento completo.',
    defaultRestSeconds: 90
  },
  {
    id: 'hammer-curl-rope-forearm',
    name: 'Curl Martillo en Polea Baja con Cuerda (Braquiorradial)',
    category: 'cable',
    primaryMuscle: 'forearms',
    secondaryMuscles: ['biceps'],
    targetHeads: ['forearm_flexors', 'brachialis', 'biceps_long_head'],
    activations: [
      { muscle: 'forearms', head: 'forearm_flexors', percentage: 90, isPrimary: true },
      { muscle: 'biceps', head: 'brachialis', percentage: 85, isPrimary: true }
    ],
    equipment: 'Polea Baja con Cuerda Doble',
    instructions: [
      'Sujeta la cuerda con agarre neutro (pulgares hacia arriba) y codos pegados al torso.',
      'Flexiona el codo manteniendo las muñecas rígidas en posición neutra.',
      'Aprieta el braquiorradial arriba durante 1 segundo y baja en 3 segundos.'
    ],
    substitutes: ['hammer-curl-dumbbell', 'reverse-barbell-curl'],
    tips: 'Desarrolla el vientre muscular del braquiorradial en la cara anterolateral del antebrazo con tensión constante.',
    defaultRestSeconds: 75
  },
  {
    id: 'palms-up-wrist-curl-bench',
    name: 'Curl de Muñeca en Banco Palmas Arriba (Flexores del Carpo)',
    category: 'barbell',
    primaryMuscle: 'forearms',
    secondaryMuscles: [],
    targetHeads: ['forearm_flexors'],
    activations: [
      { muscle: 'forearms', head: 'forearm_flexors', percentage: 98, isPrimary: true }
    ],
    equipment: 'Barra o Mancuernas y Banco Plano',
    instructions: [
      'Apoya la cara posterior de los antebrazos sobre el banco dejando las muñecas sobresalir del borde.',
      'Deja rodar la barra hasta la punta de los dedos en la fase excéntrica.',
      'Flexiona los dedos y luego la muñeca al máximo hacia arriba, aguantando 1 segundo en contracción.'
    ],
    substitutes: ['behind-back-wrist-curl'],
    tips: 'Aislamiento directo para hipertrofiar la masa ventral del antebrazo (flexor radial y cubital del carpo).',
    defaultRestSeconds: 75
  },
  {
    id: 'palms-down-wrist-curl-bench',
    name: 'Extensión de Muñeca en Banco Palmas Abajo (Extensores)',
    category: 'dumbbell',
    primaryMuscle: 'forearms',
    secondaryMuscles: [],
    targetHeads: ['forearm_extensors'],
    activations: [
      { muscle: 'forearms', head: 'forearm_extensors', percentage: 98, isPrimary: true }
    ],
    equipment: 'Mancuernas, Barra o Polea Baja y Banco',
    instructions: [
      'Apoya los antebrazos sobre el banco con las palmas mirando hacia el suelo.',
      'Baja las muñecas de forma controlada estirando la cara dorsal del antebrazo.',
      'Extiende las muñecas hacia arriba en todo su rango articular.'
    ],
    substitutes: ['reverse-barbell-curl'],
    tips: 'Crucial para equilibrar las fuerzas sobre el codo (prevención de epicondilitis) y dar grosor dorsal al antebrazo.',
    defaultRestSeconds: 75
  },
  {
    id: 'reverse-barbell-curl',
    name: 'Curl Inverso Agarre Prono con Barra EZ o Polea',
    category: 'barbell',
    primaryMuscle: 'forearms',
    secondaryMuscles: ['biceps'],
    targetHeads: ['forearm_extensors', 'brachialis'],
    activations: [
      { muscle: 'forearms', head: 'forearm_extensors', percentage: 95, isPrimary: true },
      { muscle: 'biceps', head: 'brachialis', percentage: 80, isPrimary: true }
    ],
    equipment: 'Barra EZ o Polea Baja',
    instructions: [
      'Sujeta la barra con agarre prono (palmas hacia abajo) a la anchura de los hombros.',
      'Mantén las muñecas firmes en ligera extensión activa y sube sin adelantar los codos.',
      'Desciende en 3 segundos resistiendo la gravedad.'
    ],
    substitutes: ['hammer-curl-rope-forearm', 'palms-down-wrist-curl-bench'],
    tips: 'Trabaja en sinergia el braquiorradial, el braquial anterior y los extensores radiales del carpo.',
    defaultRestSeconds: 90
  },
  {
    id: 'behind-back-wrist-curl',
    name: 'Curl de Muñeca de Pie Tras la Espalda (Flexores)',
    category: 'barbell',
    primaryMuscle: 'forearms',
    secondaryMuscles: [],
    targetHeads: ['forearm_flexors'],
    activations: [
      { muscle: 'forearms', head: 'forearm_flexors', percentage: 98, isPrimary: true }
    ],
    equipment: 'Barra Olímpica / Recta o Polea Baja',
    instructions: [
      'De pie, sujeta la barra por detrás de los glúteos con las palmas mirando hacia atrás.',
      'Deja deslizar la barra hasta las falanges de los dedos y enrolla flexionando las muñecas con fuerza.',
      'Mantén 1 segundo la contracción isométrica máxima arriba.'
    ],
    substitutes: ['palms-up-wrist-curl-bench'],
    tips: 'Permite manejar cargas elevadas sin estrés en la muñeca gracias a la alineación vertical del radio y cúbito.',
    defaultRestSeconds: 75
  },
  {
    id: 'ab-roller-wheel',
    name: 'Rueda Abdominal (Ab-Wheel) con Control Pélvico',
    category: 'bodyweight',
    primaryMuscle: 'abs',
    secondaryMuscles: ['shoulders', 'back'],
    targetHeads: ['rectus_abdominis', 'obliques'],
    activations: [
      { muscle: 'abs', head: 'rectus_abdominis', percentage: 95, isPrimary: true },
      { muscle: 'abs', head: 'obliques', percentage: 75, isPrimary: true }
    ],
    equipment: 'Rueda Abdominal (Ab-Wheel) y Esterilla',
    instructions: [
      'De rodillas, inicia en retroversión pélvica ("metiendo el ombligo" y apretando glúteos).',
      'Rueda hacia adelante manteniendo la columna en ligera flexión sin dejar caer la zona lumbar.',
      'Regresa traccionando con el recto abdominal.'
    ],
    substitutes: ['cable-crunch', 'hanging-leg-raise'],
    tips: 'Genera la mayor tensión excéntrica e isométrica sobre toda la pared abdominal y transverso.',
    defaultRestSeconds: 75
  },
  {
    id: 'cardio-incline-treadmill-walk',
    name: 'Cardio LISS Post-Pesas: Caminata en Cinta Inclinada (Zona 2)',
    category: 'machine',
    primaryMuscle: 'calves',
    secondaryMuscles: ['quads', 'hamstrings', 'glutes'],
    targetHeads: ['calves_gastrocnemius', 'calves_soleus'],
    activations: [
      { muscle: 'calves', head: 'calves_soleus', percentage: 50, isPrimary: true },
      { muscle: 'glutes', head: 'gluteus_maximus', percentage: 40, isPrimary: false }
    ],
    equipment: 'Cinta de Correr (Inclinación 10%-12% • 4.8-5.2 km/h)',
    instructions: [
      'Realizar SIEMPRE al finalizar la sesión de pesas (nunca antes) para evitar el efecto de interferencia AMPK vs mTOR.',
      'Ajusta la inclinación entre 10% y 12% y camina a paso constante (4.5 a 5.2 km/h) sin sujetarte de los pasamanos.',
      'Mantén las pulsaciones en Zona 2 (120 a 135 lpm) durante 15 a 20 minutos.'
    ],
    substitutes: ['cardio-stationary-bike-liss'],
    tips: 'Maximiza la oxidación de ácidos grasos sin generar daño muscular excéntrico ni fatiga del SNC.',
    defaultRestSeconds: 60
  },
  {
    id: 'cardio-stationary-bike-liss',
    name: 'Cardio LISS Post-Pesas: Bicicleta Estática / Elíptica (Zona 2)',
    category: 'machine',
    primaryMuscle: 'quads',
    secondaryMuscles: ['hamstrings', 'calves'],
    targetHeads: ['quads_vastus_medialis', 'calves_soleus'],
    activations: [
      { muscle: 'quads', head: 'quads_vastus_medialis', percentage: 45, isPrimary: true }
    ],
    equipment: 'Bicicleta Estática o Elíptica (Resistencia Moderada • Zona 2)',
    instructions: [
      'Ejecutar inmediatamente después del entrenamiento de pierna durante 15 minutos.',
      'Mantén una cadencia fluida (75-85 RPM) y frecuencia cardíaca entre 120 y 135 lpm.',
      'Ideal en los días de pierna por su impacto articular cero y bombeo circulatorio de recuperación.'
    ],
    substitutes: ['cardio-incline-treadmill-walk'],
    tips: 'Acelera el aclaramiento de lactato en el tren inferior y eleva el gasto calórico diario sin interferir en la hipertrofia.',
    defaultRestSeconds: 60
  }
];

// Unir los 34 ejercicios traducidos y detallados con los 840+ restantes del repositorio
const existingIds = new Set(CORE_EXERCISES.map(e => e.id.toLowerCase()));
const remainingExercises: Exercise[] = (fullExercisesJson as unknown as Exercise[]).filter(
  e => !existingIds.has(e.id.toLowerCase())
);

export const INITIAL_EXERCISES: Exercise[] = [
  ...CORE_EXERCISES,
  ...remainingExercises
];

