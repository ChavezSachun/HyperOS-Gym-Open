import type { Routine } from '../types';

export const INITIAL_ROUTINES: Routine[] = [
  {
    id: 'routine-elite-natural-hypertrophy',
    name: 'Periodización Élite Natural — Hipertrofia, Estética & Definición (F2/F3 + Cardio)',
    description: 'Periodización biomecánica completa: Pecho, Espalda (Amplitud + Densidad con Straps) y Piernas completas en Frecuencia 2 (72h de recuperación); Hombro Lateral, Antebrazos y Abdomen en Frecuencia 3; Brazos completos en Frecuencia 2; 2 días de Descanso Total de Cargas (Miércoles y Domingo) y Cardio LISS diario de 15-20 min (Zona 2).',
    category: 'upper_lower',
    daysPerWeek: 5,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isTemplate: true,
    days: [
      {
        id: 'elite-day-1-torso-a',
        name: 'Día 1 (Lunes): Torso A — Hombro Lateral/Anterior + Espalda (Énfasis Amplitud) + Pecho + Tríceps + Cardio',
        description: 'SNC 100% fresco. Deltoides lateral al inicio. En Espalda: usar Straps en todas las series efectivas (2 de Amplitud + 1 de Densidad). RIR 1-2 y última serie al fallo (RIR 0). Cierre con 15-20 min Cardio LISS.',
        dayOfWeek: 1,
        exercises: [
          {
            exerciseId: 'lateral-raise-cable',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 1 (Fresco) • Polea a altura de muñeca • RIR 1-2 y última serie al fallo concéntrico (RIR 0) • Excéntrica 2-3s'
          },
          {
            exerciseId: 'lateral-raise-dumbbell',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 2 • Sentado en el plano escapular (30° hacia adelante) • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'seated-dumbbell-shoulder-press',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: 'Hombro Anterior/Lateral • Banco a 75°-80°, bajada controlada hasta el mentón • RIR 1-2 (última al fallo RIR 0)'
          },
          {
            exerciseId: 'lat-pulldown-neutral',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: '🧤 USAR STRAPS en las 3 series efectivas • Amplitud Dorsal #1: codos pegados al costal y depresión escapular • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'dumbbell-single-arm-row',
            defaultSets: 3,
            targetRepsRange: '8-10',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: '🧤 USAR STRAPS • Amplitud Dorsal #2: tracción sagital llevando el codo hacia la cadera • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'incline-dumbbell-press',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: 'Pecho #1 (Haz Clavicular • Banco 30°) • Máximo estiramiento pectoral con escápulas deprimidas • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'chest-supported-row-wide',
            defaultSets: 2,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: '🧤 USAR STRAPS • Densidad Espalda Alta #3: codos abiertos a 60°-75° y retracción escapular activa • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'cable-flyes-mid',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Pecho #2 (Esternocostal) • Aducción horizontal con pausa isométrica de 1s en acortamiento • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'triceps-pushdown-rope',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Tríceps #1 (Cabeza Lateral y Medial) • Codos fijos al costado abriendo la cuerda abajo • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'skull-crushers-ez-bar',
            defaultSets: 2,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Tríceps #2 (Cabeza Larga) • Brazos en ligera flexión bajando tras la frente • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'cardio-incline-treadmill-walk',
            defaultSets: 1,
            targetRepsRange: '15-20 min',
            defaultSetType: 'normal',
            restSeconds: 60,
            notes: '🔥 Cardio Post-Pesas (Oxidación de Grasa): Caminata en cinta inclinación 10%-12% a 4.8-5.2 km/h • Zona 2 (120-135 lpm)'
          }
        ]
      },
      {
        id: 'elite-day-2-pierna-a',
        name: 'Día 2 (Martes): Pierna A (Énfasis Cuádriceps + Isquios + Gemelos) + Antebrazos A + Abdomen + Cardio',
        description: 'Dominante de rodilla + isquios en elongación + aductores y gemelos. Antebrazos al cierre con 48h de recuperación (miércoles descanso total) antes de la espalda del jueves.',
        dayOfWeek: 2,
        exercises: [
          {
            exerciseId: 'hack-squat-machine',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 180,
            notes: 'Cuádriceps #1 • Pies en zona media-baja, máxima flexión de rodilla sin despegar el sacro • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'seated-leg-curl',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Isquiosurales #1 (En elongación por flexión de cadera) • Excéntrica controlada de 3s • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'leg-extension-machine',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Cuádriceps #2 (Recto Femoral) • Respaldo reclinado y pausa de 1s arriba en contracción • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'lying-leg-curl',
            defaultSets: 2,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Isquiosurales #2 (En acortamiento) • Cadera pegada al acolchado sin arquear lumbar • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'thigh-adductor-machine',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Aductores / Muslo Medial • Pausa de 1s en máximo estiramiento sin rebote • RIR 1-2 (última al fallo RIR 0)'
          },
          {
            exerciseId: 'standing-calf-raise',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Gemelos #1 (Gastrocnemio) • Rodilla extendida y pausa de 2s abajo para eliminar reflejo miotático • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'seated-calf-raise',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Gemelos #2 (Sóleo) • Rodilla flexionada a 90°, rango completo • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'hammer-curl-rope-forearm',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Antebrazo A #1 (Braquiorradial) • Agarre neutro estricto (48h de margen antes del jueves) • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'palms-up-wrist-curl-bench',
            defaultSets: 3,
            targetRepsRange: '12-20',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Antebrazo A #2 (Flexores del Carpo) • Dejar rodar la barra hasta las falanges y flexionar al máximo • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'cable-crunch',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #1 (Recto Abdominal) • Flexión espinal llevando las costillas a la pelvis con carga • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'hanging-leg-raise',
            defaultSets: 2,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #2 (Recto Inferior y Oblicuos) • Retroversión pélvica controlada • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'cardio-stationary-bike-liss',
            defaultSets: 1,
            targetRepsRange: '15 min',
            defaultSetType: 'normal',
            restSeconds: 60,
            notes: '🔥 Cardio Post-Pesas (Impacto Cero tras Pierna): Bicicleta estática o Elíptica 15 min • Zona 2 (120-135 lpm)'
          }
        ]
      },
      {
        id: 'elite-day-3-torso-b',
        name: 'Día 3 (Jueves): Torso B — Hombro Lateral/Posterior + Espalda (Énfasis Densidad) + Pecho + Bíceps + Antebrazos B + Cardio',
        description: '72h exactas desde Torso A. Deltoides lateral al inicio. Espalda enfocada en grosor escapular (Straps obligatorios). Antebrazos al cierre después de terminar espalda.',
        dayOfWeek: 4,
        exercises: [
          {
            exerciseId: 'incline-side-lateral-raise',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 1 (Fresco, 72h tras Lunes) • Sobrecarga en estiramiento sobre banco inclinado 70° • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'lateral-raise-cable',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 2 • Polea baja cruzada con pausa isométrica de 1s a 90° • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'reverse-pec-deck',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Hombro Posterior • Abducción horizontal pura sin juntar escápulas para aislar deltoides posterior • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 't-bar-row-supported',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: '🧤 USAR STRAPS en las 3 series • Densidad #1: agarre prono ancho (codos a 70°), protracción y retracción máxima • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'chest-press-machine',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: 'Pecho #1 (Esternocostal, 72h tras Lunes) • Escápulas fijas contra el respaldo • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'seated-cable-row',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: '🧤 USAR STRAPS • Densidad #2: tracción hacia el esternón apretando romboides y trapecio medio-inferior • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'pec-deck-flyes',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Pecho #2 (Aducción Completa) • Pausa de 1s en máximo acortamiento • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'straight-arm-cable-pulldown',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Amplitud Dorsal #3 • Pull-over en polea alta con cuerda llevando manos a la cadera • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'preacher-curl-ez-bar',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Bíceps #1 (Cabeza Corta / Braquial) • Codos fijos en el banco Scott, bajada de 3s • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'biceps-curl-barbell',
            defaultSets: 2,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Bíceps #2 • Curl con barra EZ de pie estricto sin balanceo • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'palms-down-wrist-curl-bench',
            defaultSets: 3,
            targetRepsRange: '15-20',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Antebrazo B #1 (Extensores del Carpo - Post-Espalda) • Palmas abajo apoyado en banco • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'reverse-barbell-curl',
            defaultSets: 2,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Antebrazo B #2 (Braquiorradial y Extensores) • Agarre prono con muñeca firme • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'cardio-incline-treadmill-walk',
            defaultSets: 1,
            targetRepsRange: '15-20 min',
            defaultSetType: 'normal',
            restSeconds: 60,
            notes: '🔥 Cardio Post-Pesas: Caminata en cinta inclinación 10%-12% • 15 a 20 min en Zona 2 (120-135 lpm)'
          }
        ]
      },
      {
        id: 'elite-day-4-pierna-b',
        name: 'Día 4 (Viernes): Pierna B (Énfasis Cadena Posterior / Glúteo / Isquios + Cuádriceps + Gemelos) + Abdomen + Cardio',
        description: '72h exactas desde Pierna A. Dominante de cadera con Straps en RDL para proteger el agarre antes del sábado.',
        dayOfWeek: 5,
        exercises: [
          {
            exerciseId: 'romanian-deadlift-barbell',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'failure',
            restSeconds: 180,
            notes: '🧤 USAR STRAPS obligatoriamente • Isquios y Glúteo #1: bisagra de cadera pura con tibias verticales • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'leg-press-45',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 150,
            notes: 'Cuádriceps #1 (72h tras Martes) • Rango profundo sin fatiga axial sobre la columna lumbar • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'hip-thrust-barbell',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Glúteo Mayor #1 • Pausa isométrica de 1s arriba en retroversión pélvica completa • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'bulgarian-split-squat',
            defaultSets: 2,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: '🧤 USAR STRAPS si usas mancuernas • Glúteo y Cuádriceps Unilateral profundo • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'seated-leg-curl',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 120,
            notes: 'Isquiosurales #2 • Máximo estiramiento isquiático con excéntrica de 3s • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'leg-extension-machine',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Cuádriceps #2 • Aislamiento del recto femoral con pausa de 1s arriba • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'seated-calf-raise',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Gemelos #1 (Sóleo) • Rodilla flexionada a 90° con pausa de 2s abajo • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'standing-calf-raise',
            defaultSets: 2,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Gemelos #2 (Gastrocnemio) • Rodilla extendida y pausa de 2s en estiramiento • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'hanging-leg-raise',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #1 • Elevación de pelvis hacia las costillas sin balanceo • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'cable-crunch',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #2 • Flexión vertebral dinámica en polea alta • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'cardio-stationary-bike-liss',
            defaultSets: 1,
            targetRepsRange: '15 min',
            defaultSetType: 'normal',
            restSeconds: 60,
            notes: '🔥 Cardio Post-Pesas: Bicicleta estática o Elíptica 15 min • Zona 2 (120-135 lpm) para recuperación activa'
          }
        ]
      },
      {
        id: 'elite-day-5-arms-shoulders-abs',
        name: 'Día 5 (Sábado): Especialización Estética — Hombro Lateral/Posterior + Bíceps + Tríceps + Antebrazos C + Abdomen + Cardio',
        description: 'Frecuencia 3 de Deltoides Lateral, Antebrazos y Abdomen + Frecuencia 2 de Bíceps y Tríceps frescos. Cero carga axial en columna y 48h libres (domingo descanso) antes del lunes.',
        dayOfWeek: 6,
        exercises: [
          {
            exerciseId: 'lateral-raise-dumbbell',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 1 (Frecuencia 3 de Deltoides Lateral, 48h tras Jueves) • Plano escapular • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'lateral-raise-cable',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Prioridad 2 • Polea baja cruzada con tensión constante y pausa de 1s arriba • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'face-pull-rope',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Hombro Posterior y Rotadores • Tracción hacia la frente con rotación externa • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'incline-dumbbell-curl',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Bíceps #1 (Cabeza Larga en estiramiento) • Banco a 45°-60°, codos fijos atrás • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'overhead-cable-triceps-extension',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Tríceps #1 (Cabeza Larga en estiramiento) • Extensión sobre la cabeza en polea • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'bayesian-cable-curl',
            defaultSets: 2,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Bíceps #2 • De espaldas a la polea baja manteniendo tensión en estiramiento • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'skull-crushers-ez-bar',
            defaultSets: 2,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90,
            notes: 'Tríceps #2 • Press francés controlado con barra EZ • RIR 1-2 y última serie al fallo (RIR 0)'
          },
          {
            exerciseId: 'hammer-curl-dumbbell',
            defaultSets: 2,
            targetRepsRange: '10-12',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Bíceps #3 (Braquial Anterior y Braquiorradial) • Agarre neutro estricto • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'triceps-pushdown-rope',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Tríceps #3 (Cabeza Lateral y Medial) • Acortamiento máximo abriendo la cuerda • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'behind-back-wrist-curl',
            defaultSets: 3,
            targetRepsRange: '12-20',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Antebrazo C #1 (Flexores del Carpo, 48h libres antes del Lunes) • De pie tras la espalda • RIR 1-2 (últ. RIR 0)'
          },
          {
            exerciseId: 'palms-down-wrist-curl-bench',
            defaultSets: 3,
            targetRepsRange: '15-20',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Antebrazo C #2 (Extensores del Carpo) • Rango completo apoyado en banco • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'ab-roller-wheel',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #1 (Recto y Transverso) • Rueda abdominal con retroversión pélvica • RIR 1-2 (última RIR 0)'
          },
          {
            exerciseId: 'cable-crunch',
            defaultSets: 2,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 75,
            notes: 'Abdomen #2 • Crunch en polea alta con pausa de 1s en contracción • RIR 1-2 y última al fallo (RIR 0)'
          },
          {
            exerciseId: 'cardio-incline-treadmill-walk',
            defaultSets: 1,
            targetRepsRange: '20 min',
            defaultSetType: 'normal',
            restSeconds: 60,
            notes: '🔥 Cardio Post-Pesas: Caminata en cinta inclinación 10%-12% • 20 min en Zona 2 (120-135 lpm)'
          }
        ]
      }
    ]
  },
  {
    id: 'routine-ppl-hypertrophy',
    name: 'Push Pull Legs (PPL) — Hipertrofia Científica',
    description: 'División clásica optimizada con frecuencia 2x o 1x enfocada en tensión mecánica y sobrecarga progresiva.',
    category: 'ppl',
    daysPerWeek: 3,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isTemplate: true,
    days: [
      {
        id: 'ppl-day-push',
        name: 'Día 1: Empuje (Push) — Pecho, Hombro Anterior/Lateral y Tríceps',
        description: 'Énfasis en pectoral clavicular y deltoides lateral.',
        dayOfWeek: 1,
        exercises: [
          {
            exerciseId: 'incline-dumbbell-press',
            defaultSets: 3,
            targetRepsRange: '6-10',
            defaultSetType: 'normal',
            restSeconds: 90
          },
          {
            exerciseId: 'bench-press-barbell',
            defaultSets: 3,
            targetRepsRange: '5-8',
            defaultSetType: 'normal',
            restSeconds: 120
          },
          {
            exerciseId: 'dips-chest',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'failure',
            restSeconds: 90
          },
          {
            exerciseId: 'lateral-raise-cable',
            defaultSets: 4,
            targetRepsRange: '12-15',
            defaultSetType: 'drop_set',
            restSeconds: 60
          },
          {
            exerciseId: 'skull-crushers-ez-bar',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'normal',
            restSeconds: 75
          },
          {
            exerciseId: 'triceps-pushdown-rope',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'myo_rep',
            restSeconds: 60
          }
        ]
      },
      {
        id: 'ppl-day-pull',
        name: 'Día 2: Tracción (Pull) — Espalda Completa, Deltoides Posterior y Bíceps',
        description: 'Énfasis en amplitud dorsal y grosor escapular.',
        dayOfWeek: 3,
        exercises: [
          {
            exerciseId: 'pullups',
            defaultSets: 3,
            targetRepsRange: '6-8',
            defaultSetType: 'normal',
            restSeconds: 120
          },
          {
            exerciseId: 'barbell-row-bentover',
            defaultSets: 3,
            targetRepsRange: '8-10',
            defaultSetType: 'normal',
            restSeconds: 90
          },
          {
            exerciseId: 'seated-cable-row',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'normal',
            restSeconds: 75
          },
          {
            exerciseId: 'reverse-pec-deck',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'drop_set',
            restSeconds: 60
          },
          {
            exerciseId: 'incline-dumbbell-curl',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'normal',
            restSeconds: 75
          },
          {
            exerciseId: 'hammer-curl-dumbbell',
            defaultSets: 3,
            targetRepsRange: '10-12',
            defaultSetType: 'myo_rep',
            restSeconds: 60
          }
        ]
      },
      {
        id: 'ppl-day-legs',
        name: 'Día 3: Pierna (Legs) — Cuádriceps, Isquiosurales, Glúteos y Gemelos',
        description: 'Estímulo integral de miembro inferior y core.',
        dayOfWeek: 5,
        exercises: [
          {
            exerciseId: 'barbell-back-squat',
            defaultSets: 3,
            targetRepsRange: '6-8',
            defaultSetType: 'normal',
            restSeconds: 150
          },
          {
            exerciseId: 'romanian-deadlift-barbell',
            defaultSets: 3,
            targetRepsRange: '8-10',
            defaultSetType: 'normal',
            restSeconds: 120
          },
          {
            exerciseId: 'hack-squat-machine',
            defaultSets: 3,
            targetRepsRange: '8-12',
            defaultSetType: 'normal',
            restSeconds: 90
          },
          {
            exerciseId: 'seated-leg-curl',
            defaultSets: 3,
            targetRepsRange: '10-15',
            defaultSetType: 'drop_set',
            restSeconds: 75
          },
          {
            exerciseId: 'standing-calf-raise',
            defaultSets: 4,
            targetRepsRange: '12-15',
            defaultSetType: 'rest_pause',
            restSeconds: 60
          },
          {
            exerciseId: 'hanging-leg-raise',
            defaultSets: 3,
            targetRepsRange: '12-15',
            defaultSetType: 'failure',
            restSeconds: 60
          }
        ]
      }
    ]
  },
  {
    id: 'routine-upper-lower',
    name: 'Torso / Pierna (Upper - Lower) — 4 Días Fuerza & Hipertrofia',
    description: 'Excelente para atletas intermedios/avanzados con óptima frecuencia y descanso neuromuscular.',
    category: 'upper_lower',
    daysPerWeek: 4,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isTemplate: true,
    days: [
      {
        id: 'ul-day-upper-a',
        name: 'Torso A (Fuerza & Tensión Mecánica)',
        dayOfWeek: 1,
        exercises: [
          { exerciseId: 'bench-press-barbell', defaultSets: 4, targetRepsRange: '5-6', defaultSetType: 'normal', restSeconds: 120 },
          { exerciseId: 'pullups', defaultSets: 4, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 120 },
          { exerciseId: 'overhead-press-barbell', defaultSets: 3, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'seated-cable-row', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'biceps-curl-barbell', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 60 },
          { exerciseId: 'skull-crushers-ez-bar', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 60 }
        ]
      },
      {
        id: 'ul-day-lower-a',
        name: 'Pierna A (Enfoque Cuádriceps & Gemelos)',
        dayOfWeek: 2,
        exercises: [
          { exerciseId: 'barbell-back-squat', defaultSets: 4, targetRepsRange: '5-6', defaultSetType: 'normal', restSeconds: 150 },
          { exerciseId: 'seated-leg-curl', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'hack-squat-machine', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'standing-calf-raise', defaultSets: 4, targetRepsRange: '10-15', defaultSetType: 'rest_pause', restSeconds: 60 },
          { exerciseId: 'cable-crunch', defaultSets: 3, targetRepsRange: '10-12', defaultSetType: 'normal', restSeconds: 60 }
        ]
      },
      {
        id: 'ul-day-upper-b',
        name: 'Torso B (Enfoque Hipertrofia Metabólica)',
        dayOfWeek: 4,
        exercises: [
          { exerciseId: 'incline-dumbbell-press', defaultSets: 4, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'lat-pulldown-wide', defaultSets: 4, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'lateral-raise-cable', defaultSets: 4, targetRepsRange: '12-15', defaultSetType: 'drop_set', restSeconds: 60 },
          { exerciseId: 'reverse-pec-deck', defaultSets: 3, targetRepsRange: '12-15', defaultSetType: 'normal', restSeconds: 60 },
          { exerciseId: 'incline-dumbbell-curl', defaultSets: 3, targetRepsRange: '10-12', defaultSetType: 'normal', restSeconds: 60 },
          { exerciseId: 'triceps-pushdown-rope', defaultSets: 3, targetRepsRange: '12-15', defaultSetType: 'myo_rep', restSeconds: 60 }
        ]
      },
      {
        id: 'ul-day-lower-b',
        name: 'Pierna B (Enfoque Cadena Posterior & Isquios)',
        dayOfWeek: 5,
        exercises: [
          { exerciseId: 'romanian-deadlift-barbell', defaultSets: 4, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 120 },
          { exerciseId: 'leg-extension-machine', defaultSets: 3, targetRepsRange: '12-15', defaultSetType: 'drop_set', restSeconds: 60 },
          { exerciseId: 'seated-leg-curl', defaultSets: 4, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'standing-calf-raise', defaultSets: 4, targetRepsRange: '12-15', defaultSetType: 'normal', restSeconds: 60 },
          { exerciseId: 'hanging-leg-raise', defaultSets: 3, targetRepsRange: '12-15', defaultSetType: 'failure', restSeconds: 60 }
        ]
      }
    ]
  },
  {
    id: 'routine-fullbody-3days',
    name: 'Full Body Científico — 3 Días por Semana',
    description: 'Máxima eficiencia temporal con estímulo de cuerpo completo por sesión.',
    category: 'fullbody',
    daysPerWeek: 3,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isTemplate: true,
    days: [
      {
        id: 'fb-day-1',
        name: 'Full Body A',
        dayOfWeek: 1,
        exercises: [
          { exerciseId: 'barbell-back-squat', defaultSets: 3, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 120 },
          { exerciseId: 'bench-press-barbell', defaultSets: 3, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'pullups', defaultSets: 3, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'seated-leg-curl', defaultSets: 3, targetRepsRange: '10-12', defaultSetType: 'normal', restSeconds: 60 },
          { exerciseId: 'lateral-raise-dumbbell', defaultSets: 3, targetRepsRange: '12-15', defaultSetType: 'drop_set', restSeconds: 60 }
        ]
      },
      {
        id: 'fb-day-2',
        name: 'Full Body B',
        dayOfWeek: 3,
        exercises: [
          { exerciseId: 'romanian-deadlift-barbell', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 120 },
          { exerciseId: 'incline-dumbbell-press', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'seated-cable-row', defaultSets: 3, targetRepsRange: '8-10', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'leg-extension-machine', defaultSets: 3, targetRepsRange: '10-15', defaultSetType: 'drop_set', restSeconds: 60 },
          { exerciseId: 'skull-crushers-ez-bar', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 60 }
        ]
      },
      {
        id: 'fb-day-3',
        name: 'Full Body C',
        dayOfWeek: 5,
        exercises: [
          { exerciseId: 'hack-squat-machine', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'overhead-press-barbell', defaultSets: 3, targetRepsRange: '6-8', defaultSetType: 'normal', restSeconds: 90 },
          { exerciseId: 'lat-pulldown-wide', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'normal', restSeconds: 75 },
          { exerciseId: 'dips-chest', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'failure', restSeconds: 75 },
          { exerciseId: 'biceps-curl-barbell', defaultSets: 3, targetRepsRange: '8-12', defaultSetType: 'myo_rep', restSeconds: 60 }
        ]
      }
    ]
  }
];
