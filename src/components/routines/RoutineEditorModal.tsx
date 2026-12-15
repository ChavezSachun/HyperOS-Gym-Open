import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Plus, 
  Trash2,
  Copy,
ChevronLeft, 
  ChevronRight, 
  ArrowLeft, 
  ArrowRight, 
  Layers, 
  Clock,
  Dumbbell,
  Zap,
  Sparkles,
  ArrowLeftRight,
  Save,
  Check
} from 'lucide-react';
import type { 
  Routine, 
  RoutineDay, 
  RoutineExerciseConfig, 
  Exercise, 
  SetType, 
  UserGender 
} from '../../types';
import { db } from '../../db';
import { ExerciseSelectorModal } from '../workout/ExerciseSelectorModal';
import { ExerciseMediaViewer } from '../exercises/ExerciseMediaViewer';

interface RoutineEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoutine?: Routine | null;
  exercises: Exercise[];
  gender?: UserGender;
  onSaved: (savedRoutine: Routine) => void;
}

export const RoutineEditorModal: React.FC<RoutineEditorModalProps> = ({
  isOpen,
  onClose,
  initialRoutine,
  exercises,
  gender = 'male',
  onSaved
}) => {
  const [name, setName] = useState(initialRoutine?.name || '');
  const [description, setDescription] = useState(initialRoutine?.description || '');
  const [category, setCategory] = useState<'custom' | 'ppl' | 'upper_lower' | 'fullbody'>(
    initialRoutine?.category || 'custom'
  );
  const [days, setDays] = useState<RoutineDay[]>(
    initialRoutine?.days || [
      {
        id: `day-${Date.now()}-1`,
        name: 'Día 1: Entrenamiento',
        description: 'Sesión principal',
        dayOfWeek: 1, // Lunes
        exercises: []
      }
    ]
  );

  // Índice del día activo que se está visualizando / editando
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);

  // Estado para sustitución rápida de ejercicio específico (Opción B: Preservación de Series/Reps)
  const [swappingExerciseIndex, setSwappingExerciseIndex] = useState<number | null>(null);

  // Instantánea de respaldo para cancelar o restaurar tras un guardado intermedio ("Aceptar")
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<{
    name: string;
    description: string;
    category: 'custom' | 'ppl' | 'upper_lower' | 'fullbody';
    days: RoutineDay[];
  } | null>(null);

  // Mensaje de feedback temporal para el guardado rápido
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sincronizar el estado del editor cada vez que se abre el modal o cambia la rutina a editar
  useEffect(() => {
    if (isOpen) {
      if (initialRoutine) {
        const clonedDays = JSON.parse(JSON.stringify(initialRoutine.days || []));
        setName(initialRoutine.name || '');
        setDescription(initialRoutine.description || '');
        setCategory(initialRoutine.category || 'custom');
        setDays(clonedDays);
        setActiveDayIndex(0);
        setLastSavedSnapshot({
          name: initialRoutine.name || '',
          description: initialRoutine.description || '',
          category: initialRoutine.category || 'custom',
          days: JSON.parse(JSON.stringify(clonedDays))
        });
      } else {
        // Modo creación desde cero
        const initialDays = [
          {
            id: `day-${Date.now()}-1`,
            name: 'Día 1: Entrenamiento',
            description: 'Sesión principal',
            dayOfWeek: 1,
            exercises: []
          }
        ];
        setName('');
        setDescription('');
        setCategory('custom');
        setDays(initialDays);
        setActiveDayIndex(0);
        setLastSavedSnapshot({
          name: '',
          description: '',
          category: 'custom',
          days: JSON.parse(JSON.stringify(initialDays))
        });
      }
      setSwappingExerciseIndex(null);
      setToastMessage(null);
    }
  }, [isOpen, initialRoutine]);

  // Referencia para scroll horizontal suave de los ejercicios
  const exerciseScrollRef = useRef<HTMLDivElement>(null);

  // Estado para el modal de selección de ejercicio
  const [selectingExerciseForDayIndex, setSelectingExerciseForDayIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const daysOfWeekLabels = [
    { value: -1, label: '⚡ Sin día fijo (Ciclo Rotativo / Continuo)' },
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' },
    { value: 0, label: 'Domingo' }
  ];

  // Añadir un nuevo día a la rutina y seleccionarlo inmediatamente
  const handleAddDay = () => {
    const nextDayNum = days.length + 1;
    const shouldBeRotational = nextDayNum > 7 || days.some(d => d.dayOfWeek === -1);
    const newDay: RoutineDay = {
      id: `day-${Date.now()}-${nextDayNum}`,
      name: `Día ${nextDayNum}: Sesión`,
      description: '',
      dayOfWeek: shouldBeRotational ? -1 : (nextDayNum % 7),
      exercises: []
    };
    const updated = [...days, newDay];
    setDays(updated);
    setActiveDayIndex(updated.length - 1);
  };

  // Eliminar un día y ajustar el índice activo de forma segura
  const handleDeleteDay = (dayIndex: number) => {
    if (days.length <= 1) {
      alert('La rutina debe tener al menos 1 día de entrenamiento.');
      return;
    }
    const filtered = days.filter((_, idx) => idx !== dayIndex);
    setDays(filtered);
    if (activeDayIndex >= filtered.length) {
      setActiveDayIndex(Math.max(0, filtered.length - 1));
    }
  };

  // Duplicar un día existente con todos sus ejercicios, series y repeticiones
  const handleDuplicateDay = (dayIndex: number) => {
    const sourceDay = days[dayIndex];
    if (!sourceDay) return;

    const nextDayNum = days.length + 1;
    const shouldBeRotational = nextDayNum > 7 || days.some(d => d.dayOfWeek === -1);
    const duplicatedDay: RoutineDay = {
      id: `day-${Date.now()}-${nextDayNum}`,
      name: `${sourceDay.name} (Copia)`,
      description: sourceDay.description || '',
      dayOfWeek: shouldBeRotational ? -1 : (nextDayNum % 7),
      exercises: JSON.parse(JSON.stringify(sourceDay.exercises))
    };

    const updated = [...days, duplicatedDay];
    setDays(updated);
    setActiveDayIndex(updated.length - 1);
  };

  // Copiar todos los ejercicios de un día a otro
  const handleCopyExercisesFromDay = (targetDayIndex: number, sourceDayIndex: number) => {
    const sourceDay = days[sourceDayIndex];
    if (!sourceDay || sourceDay.exercises.length === 0) return;

    const updated = [...days];
    updated[targetDayIndex] = {
      ...updated[targetDayIndex],
      exercises: [
        ...updated[targetDayIndex].exercises,
        ...JSON.parse(JSON.stringify(sourceDay.exercises))
      ]
    };
    setDays(updated);
  };

  // Navegar al día anterior
  const handlePrevDay = () => {
    if (activeDayIndex > 0) {
      setActiveDayIndex(activeDayIndex - 1);
    }
  };

  // Navegar al día siguiente
  const handleNextDay = () => {
    if (activeDayIndex < days.length - 1) {
      setActiveDayIndex(activeDayIndex + 1);
    }
  };

  // Actualizar nombre o descripción de un día
  const handleUpdateDayField = (dayIndex: number, field: keyof RoutineDay, value: any) => {
    const updated = [...days];
    updated[dayIndex] = {
      ...updated[dayIndex],
      [field]: value
    };
    setDays(updated);
  };

  // Añadir o Sustituir ejercicio seleccionado en el día
  const handleExerciseSelected = (exercise: Exercise) => {
    if (selectingExerciseForDayIndex === null) return;
    const targetDay = days[selectingExerciseForDayIndex];
    if (!targetDay) return;

    const updated = [...days];

    // Modo Sustitución Rápida (Opción B: Preservación Inteligente de Series/Reps)
    if (swappingExerciseIndex !== null && targetDay.exercises[swappingExerciseIndex]) {
      const existingConfig = targetDay.exercises[swappingExerciseIndex];
      const updatedExercises = [...targetDay.exercises];
      updatedExercises[swappingExerciseIndex] = {
        ...existingConfig,
        exerciseId: exercise.id,
        restSeconds: existingConfig.restSeconds || exercise.defaultRestSeconds || 90
      };
      updated[selectingExerciseForDayIndex] = {
        ...targetDay,
        exercises: updatedExercises
      };
      setDays(updated);
      setSelectingExerciseForDayIndex(null);
      setSwappingExerciseIndex(null);
      return;
    }

    // Modo Añadir Nuevo Ejercicio
    const newConfig: RoutineExerciseConfig = {
      exerciseId: exercise.id,
      defaultSets: 3,
      targetRepsRange: '8-12',
      defaultSetType: 'normal',
      restSeconds: exercise.defaultRestSeconds || 90
    };

    updated[selectingExerciseForDayIndex] = {
      ...targetDay,
      exercises: [...targetDay.exercises, newConfig]
    };

    setDays(updated);
    setSelectingExerciseForDayIndex(null);
    setSwappingExerciseIndex(null);

    // Desplazar el carrusel de ejercicios al final tras agregar
    setTimeout(() => {
      if (exerciseScrollRef.current) {
        exerciseScrollRef.current.scrollTo({
          left: exerciseScrollRef.current.scrollWidth,
          behavior: 'smooth'
        });
      }
    }, 100);
  };

  // Actualizar configuración de un ejercicio dentro de un día
  const handleUpdateExerciseConfig = (
    dayIndex: number,
    exIndex: number,
    field: keyof RoutineExerciseConfig,
    value: any
  ) => {
    const updated = [...days];
    const day = updated[dayIndex];
    const exercisesList = [...day.exercises];
    exercisesList[exIndex] = {
      ...exercisesList[exIndex],
      [field]: value
    };
    updated[dayIndex] = {
      ...day,
      exercises: exercisesList
    };
    setDays(updated);
  };

  // Eliminar ejercicio de un día
  const handleDeleteExercise = (dayIndex: number, exIndex: number) => {
    const updated = [...days];
    const day = updated[dayIndex];
    updated[dayIndex] = {
      ...day,
      exercises: day.exercises.filter((_, idx) => idx !== exIndex)
    };
    setDays(updated);
  };

  // Reordenar ejercicio horizontalmente (hacia la izquierda o derecha)
  const handleMoveExercise = (dayIndex: number, exIndex: number, direction: 'left' | 'right') => {
    const updated = [...days];
    const day = updated[dayIndex];
    const targetIndex = direction === 'left' ? exIndex - 1 : exIndex + 1;

    if (targetIndex < 0 || targetIndex >= day.exercises.length) return;

    const exercisesList = [...day.exercises];
    const [moved] = exercisesList.splice(exIndex, 1);
    exercisesList.splice(targetIndex, 0, moved);

    updated[dayIndex] = {
      ...day,
      exercises: exercisesList
    };
    setDays(updated);
  };

  // Desplazar horizontalmente el carrusel de ejercicios
  const scrollExercises = (direction: 'left' | 'right') => {
    if (exerciseScrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      exerciseScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Cancelar: restaura el estado al último guardado seguro y cierra
  const handleCancel = () => {
    if (lastSavedSnapshot) {
      setName(lastSavedSnapshot.name);
      setDescription(lastSavedSnapshot.description);
      setCategory(lastSavedSnapshot.category);
      setDays(JSON.parse(JSON.stringify(lastSavedSnapshot.days)));
    }
    setSwappingExerciseIndex(null);
    setToastMessage(null);
    onClose();
  };

  // Guardado rápido ("Aceptar"): guarda en DB sin cerrar y actualiza snapshot
  const handleQuickSave = async () => {
    if (!name.trim()) {
      alert('Por favor introduce un nombre para la rutina.');
      return;
    }

    const routineToSave: Routine = {
      id: initialRoutine?.id || `routine-custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Rutina personalizada de hipertrofia y fuerza.',
      category,
      daysPerWeek: days.length,
      days,
      createdAt: initialRoutine?.createdAt || Date.now(),
      updatedAt: Date.now(),
      isTemplate: false
    };

    try {
      await db.routines.put(routineToSave);
      onSaved(routineToSave);
      setLastSavedSnapshot({
        name: routineToSave.name,
        description: routineToSave.description,
        category: routineToSave.category,
        days: JSON.parse(JSON.stringify(routineToSave.days))
      });
      setToastMessage('✓ Guardado en memoria local');
      setTimeout(() => setToastMessage(null), 2500);
    } catch (err) {
      console.error('Error al guardar rápido:', err);
      alert('Hubo un error al guardar la rutina.');
    }
  };

  // Guardar la rutina en IndexedDB y cerrar
  const handleSaveRoutine = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!name.trim()) {
      alert('Por favor introduce un nombre para la rutina.');
      return;
    }

    const hasEmptyDay = days.some(d => d.exercises.length === 0);
    if (hasEmptyDay) {
      const confirmSave = window.confirm('Hay días sin ejercicios asignados. ¿Deseas guardar la rutina de todos modos?');
      if (!confirmSave) return;
    }

    const routineToSave: Routine = {
      id: initialRoutine?.id || `routine-custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Rutina personalizada de hipertrofia y fuerza.',
      category,
      daysPerWeek: days.length,
      days,
      createdAt: initialRoutine?.createdAt || Date.now(),
      updatedAt: Date.now(),
      isTemplate: false
    };

    try {
      await db.routines.put(routineToSave);
      onSaved(routineToSave);
      onClose();
    } catch (err) {
      console.error('Error al guardar la rutina personalizada:', err);
      alert('Hubo un error al guardar la rutina en la base de datos local.');
    }
  };

  const currentDay = days[activeDayIndex] || days[0];

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col w-full h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Toast Feedback de Guardado Rápido */}
      {toastMessage && (
        <div className="fixed top-[calc(1.25rem+var(--safe-top))] left-1/2 -translate-x-1/2 z-[80] bg-emerald-500 text-zinc-950 font-black text-xs px-4 py-2.5 rounded-2xl shadow-xl shadow-emerald-500/30 flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Cabecera Superior Fija a Pantalla Completa */}
      <div className="shrink-0 pt-[calc(0.875rem+var(--safe-top))] pb-3.5 pl-[calc(1rem+var(--safe-left))] sm:pl-[calc(1.5rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] sm:pr-[calc(1.5rem+var(--safe-right))] border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/95 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-zinc-100">
              {initialRoutine ? 'Editar Rutina Personalizada' : 'Crear Nueva Rutina'}
            </h2>
            <p className="text-[11px] text-zinc-400 hidden sm:block">
              Diseña tu plan de hipertrofia y organiza los días y ejercicios
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCancel}
          className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
          title="Cerrar editor"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Formulario de Configuración a Pantalla Completa */}
      <form onSubmit={handleSaveRoutine} className="flex-1 flex flex-col overflow-hidden">
        
        <div className="flex-1 overflow-y-auto py-3 sm:py-6 pl-[calc(0.75rem+var(--safe-left))] sm:pl-[calc(1.5rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))] sm:pr-[calc(1.5rem+var(--safe-right))] space-y-5 max-w-6xl w-full mx-auto">
            
            {/* Metadatos Principales de la Rutina */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-zinc-950/60 p-3.5 sm:p-4 rounded-2xl border border-zinc-800/80">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-zinc-300">Nombre de la Rutina:</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Mi Torso / Pierna Especial"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-300">Categoría / Estilo:</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="custom">Personalizada</option>
                  <option value="ppl">Empuje / Tirón / Pierna (PPL)</option>
                  <option value="upper_lower">Torso / Pierna</option>
                  <option value="fullbody">Cuerpo Completo (Fullbody)</option>
                </select>
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="text-xs font-bold text-zinc-300">Descripción / Objetivo:</label>
                <input
                  type="text"
                  placeholder="ej. Rutina de 4 días con enfoque en progresión de sobrecarga en básicos..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* SECCIÓN HORIZONTAL: NAVEGADOR DE DÍAS (CARRUSEL STEPPER) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-zinc-100 flex items-center gap-1.5">
                    <span>Días de Entrenamiento</span>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-emerald-400">
                      Día {activeDayIndex + 1} de {days.length}
                    </span>
                  </h3>
                </div>

                {/* Botones de Navegación Rápida < y > para los Días */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevDay}
                    disabled={activeDayIndex === 0}
                    className="p-1.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/50 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
                    title="Día anterior"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextDay}
                    disabled={activeDayIndex === days.length - 1}
                    className="p-1.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/50 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
                    title="Día siguiente"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Barra de Píldoras Horizontales de Días con Scroll Suave */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 custom-scrollbar">
                {days.map((day, idx) => {
                  const isActive = idx === activeDayIndex;
                  return (
                    <button
                      key={day.id || idx}
                      type="button"
                      onClick={() => setActiveDayIndex(idx)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                        isActive
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md shadow-emerald-500/20 scale-[1.02]'
                          : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-zinc-950' : 'bg-emerald-400'}`} />
                      <span className="truncate max-w-[130px]">
                        {day.name || `Día ${idx + 1}`}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                        isActive ? 'bg-zinc-950/20 text-zinc-900 font-extrabold' : 'bg-zinc-800/80 text-zinc-400'
                      }`}>
                        {day.exercises.length}
                      </span>
                    </button>
                  );
                })}

                {/* Botón rápido para agregar nuevo día en la barra horizontal */}
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold border border-dashed border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-1.5 transition-all"
                  title="Agregar un nuevo día a la rutina"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir Día</span>
                </button>
              </div>
            </div>

            {/* Aviso Inteligente para Microciclos Extendidoss (>7 días) */}
            {days.length > 7 && (
              <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-2xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs text-emerald-300">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Microciclo Extendido ({days.length} sesiones)</strong>: La semana tiene 7 días. Puedes asignar los días como <strong>"Sin día fijo (Ciclo Rotativo)"</strong> para entrenar en secuencia progresiva sin que se solapen en el calendario.
                  </span>
                </div>
                {days.some(d => d.dayOfWeek !== -1) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDays(days.map(d => ({ ...d, dayOfWeek: -1 })));
                    }}
                    className="shrink-0 px-3 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1"
                  >
                    <Zap className="w-3 h-3 text-emerald-400" />
                    <span>Poner todos en modo Rotativo</span>
                  </button>
                )}
              </div>
            )}

            {/* TARJETA DEL DÍA ACTIVO EN FOCO */}
            {currentDay && (
              <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                
                {/* Cabecera y Parámetros del Día Activo */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-800/80">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                        Nombre del Día:
                      </label>
                      <input
                        type="text"
                        required
                        value={currentDay.name}
                        onChange={(e) => handleUpdateDayField(activeDayIndex, 'name', e.target.value)}
                        placeholder="ej. Empuje A (Pecho / Tríceps)"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-sm font-bold text-zinc-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                        Día de la Semana Asignado:
                      </label>
                      <select
                        value={currentDay.dayOfWeek !== undefined ? currentDay.dayOfWeek : (days.length > 7 ? -1 : 1)}
                        onChange={(e) => handleUpdateDayField(activeDayIndex, 'dayOfWeek', parseInt(e.target.value))}
                        className={`w-full bg-zinc-900 border rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none transition-all ${
                          (currentDay.dayOfWeek === -1 || (currentDay.dayOfWeek === undefined && days.length > 7))
                            ? 'text-emerald-300 border-emerald-500/50 bg-emerald-950/20'
                            : 'text-zinc-200 border-zinc-800 focus:border-emerald-500'
                        }`}
                      >
                        {daysOfWeekLabels.map(dow => (
                          <option key={dow.value} value={dow.value}>
                            Asignar a: {dow.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center sm:pt-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleDuplicateDay(activeDayIndex)}
                        className="px-3 py-1.5 text-zinc-300 hover:text-emerald-300 hover:bg-emerald-950/20 border border-zinc-800 hover:border-emerald-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
                        title="Duplicar este día y todos sus ejercicios en una nueva sesión"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Duplicar Día</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDay(activeDayIndex)}
                        className="px-3 py-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 border border-zinc-800 hover:border-rose-900/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="Eliminar este día de la rutina"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar Día</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* SECCIÓN DE EJERCICIOS DEL DÍA CON NAVEGACIÓN Y SLIDER HORIZONTAL */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold uppercase tracking-wider text-xs text-zinc-200 flex items-center gap-1.5">
                        <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                        Ejercicios del Día ({currentDay.exercises.length})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {days.some((d, idx) => idx !== activeDayIndex && d.exercises.length > 0) && (
                        <select
                          onChange={(e) => {
                            if (e.target.value !== "") {
                              handleCopyExercisesFromDay(activeDayIndex, parseInt(e.target.value));
                              e.target.value = "";
                            }
                          }}
                          defaultValue=""
                          className="bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer max-w-[210px] truncate"
                        >
                          <option value="" disabled>📋 Copiar desde otro día...</option>
                          {days.map((d, idx) => {
                            if (idx === activeDayIndex || d.exercises.length === 0) return null;
                            return (
                              <option key={d.id} value={idx} className="bg-zinc-900 text-zinc-200">
                                {d.name} ({d.exercises.length} ej.)
                              </option>
                            );
                          })}
                        </select>
                      )}

                      {/* Controles de deslizamiento horizontal si hay ejercicios */}
                      {currentDay.exercises.length > 2 && (
                        <div className="hidden sm:flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => scrollExercises('left')}
                            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-100 transition-colors"
                            title="Desplazar ejercicios a la izquierda"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollExercises('right')}
                            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-100 transition-colors"
                            title="Desplazar ejercicios a la derecha"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Visualización de Ejercicios: Tarjetas en Carrusel Horizontal Deslizable */}
                  {currentDay.exercises.length === 0 ? (
                    <div className="text-center py-10 px-4 border-2 border-dashed border-zinc-800/80 rounded-2xl bg-zinc-950/40 text-xs text-zinc-400 space-y-3">
                      <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto" />
                      <div>
                        <p className="font-semibold text-zinc-300">No has añadido ejercicios a esta sesión todavía.</p>
                        <p className="text-[11px] text-zinc-500">Haz clic en el botón para explorar el catálogo.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSwappingExerciseIndex(null);
                          setSelectingExerciseForDayIndex(activeDayIndex);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span>Añadir Primer Ejercicio</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      ref={exerciseScrollRef}
                      className="flex gap-3 overflow-x-auto pb-3 pt-1 custom-scrollbar scroll-smooth snap-x snap-mandatory touch-pan-x"
                    >
                      {currentDay.exercises.map((cfg, exIndex) => {
                        const exDetails = exercises.find(e => e.id === cfg.exerciseId);

                        return (
                          <div
                            key={`${cfg.exerciseId}-${exIndex}`}
                            className="w-72 sm:w-80 shrink-0 snap-start bg-zinc-900/90 border border-zinc-800/90 rounded-2xl p-3.5 flex flex-col justify-between shadow-lg hover:border-emerald-500/40 transition-all space-y-3"
                          >
                            {/* Cabecera de la Tarjeta del Ejercicio */}
                            <div className="flex items-start gap-2.5">
                              <span className="w-5 text-xs font-mono font-bold text-emerald-400 pt-1">
                                #{exIndex + 1}
                              </span>

                              {exDetails && (
                                <div className="shrink-0 w-11 h-11 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800">
                                  <ExerciseMediaViewer
                                    exercise={exDetails}
                                    size="sm"
                                    autoAnimate={false}
                                    className="w-full h-full"
                                  />
                                </div>
                              )}

                              <div className="flex-1 min-w-0">
                                <h4 className="text-xs sm:text-sm font-bold text-zinc-100 truncate" title={exDetails?.name || cfg.exerciseId}>
                                  {exDetails?.name || cfg.exerciseId}
                                </h4>
                                <p className="text-[10px] text-zinc-400 truncate">
                                  {exDetails?.primaryMuscle} • {exDetails?.equipment}
                                </p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSwappingExerciseIndex(exIndex);
                                    setSelectingExerciseForDayIndex(activeDayIndex);
                                  }}
                                  className="p-1.5 text-zinc-400 hover:text-emerald-300 hover:bg-emerald-950/30 rounded-lg border border-zinc-800 hover:border-emerald-500/40 transition-colors flex items-center gap-1"
                                  title="Cambiar este ejercicio por otro del catálogo"
                                >
                                  <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-[10px] font-bold hidden sm:inline">Cambiar</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteExercise(activeDayIndex, exIndex)}
                                  className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg border border-zinc-800 hover:border-rose-900/40 transition-colors"
                                  title="Eliminar ejercicio"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Parámetros de Entrenamiento (Series, Reps, Tipo de Serie, Descanso) */}
                            <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/80 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                {/* Series */}
                                <div className="bg-zinc-900 px-2 py-1 rounded-lg border border-zinc-800/80 flex items-center justify-between">
                                  <span className="text-[10px] text-zinc-400 font-semibold">Series:</span>
                                  <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={cfg.defaultSets}
                                    onChange={(e) => handleUpdateExerciseConfig(
                                      activeDayIndex, 
                                      exIndex, 
                                      'defaultSets', 
                                      parseInt(e.target.value) || 3
                                    )}
                                    className="w-9 bg-transparent text-xs font-mono font-bold text-emerald-400 text-right focus:outline-none"
                                  />
                                </div>

                                {/* Rango de Repeticiones */}
                                <div className="bg-zinc-900 px-2 py-1 rounded-lg border border-zinc-800/80 flex items-center justify-between">
                                  <span className="text-[10px] text-zinc-400 font-semibold">Reps:</span>
                                  <input
                                    type="text"
                                    value={cfg.targetRepsRange}
                                    onChange={(e) => handleUpdateExerciseConfig(
                                      activeDayIndex, 
                                      exIndex, 
                                      'targetRepsRange', 
                                      e.target.value
                                    )}
                                    placeholder="8-12"
                                    className="w-12 bg-transparent text-xs font-mono font-bold text-zinc-200 text-right focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                {/* Tipo de Serie */}
                                <select
                                  value={cfg.defaultSetType}
                                  onChange={(e) => handleUpdateExerciseConfig(
                                    activeDayIndex, 
                                    exIndex, 
                                    'defaultSetType', 
                                    e.target.value as SetType
                                  )}
                                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-2 py-1 text-[11px] text-zinc-300 focus:outline-none"
                                >
                                  <option value="normal">Normal</option>
                                  <option value="drop_set">Drop Set</option>
                                  <option value="rest_pause">Rest-Pause</option>
                                  <option value="myo_rep">Myo-Rep</option>
                                  <option value="failure">Al Fallo</option>
                                  <option value="warmup">Calentamiento</option>
                                </select>

                                {/* Descanso */}
                                <div className="flex items-center justify-between bg-zinc-900 px-2 py-1 rounded-lg border border-zinc-800/80">
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-zinc-500" />
                                    <span className="text-[10px] text-zinc-400">Pausa:</span>
                                  </div>
                                  <div className="flex items-center">
                                    <input
                                      type="number"
                                      step="15"
                                      min="30"
                                      max="300"
                                      value={cfg.restSeconds}
                                      onChange={(e) => handleUpdateExerciseConfig(
                                        activeDayIndex, 
                                        exIndex, 
                                        'restSeconds', 
                                        parseInt(e.target.value) || 90
                                      )}
                                      className="w-9 bg-transparent text-xs font-mono text-zinc-300 text-right focus:outline-none"
                                    />
                                    <span className="text-[10px] text-zinc-500 ml-0.5">s</span>
                                  </div>
                                </div>
                              </div>

                              {/* Notas de Protocolo (RIR, Straps, Biomecánica) */}
                              <input
                                type="text"
                                value={cfg.notes || ''}
                                onChange={(e) => handleUpdateExerciseConfig(
                                  activeDayIndex,
                                  exIndex,
                                  'notes',
                                  e.target.value
                                )}
                                placeholder="Notas: RIR 1-2, Straps, tempo..."
                                className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-2 py-1 text-[10px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
                              />
                            </div>

                            {/* Botones de Reordenar Horizontal (< y >) */}
                            <div className="flex items-center justify-between pt-1 border-t border-zinc-800/60 text-xs">
                              <span className="text-[10px] text-zinc-500">Mover posición:</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={exIndex === 0}
                                  onClick={() => handleMoveExercise(activeDayIndex, exIndex, 'left')}
                                  className="p-1 text-zinc-400 hover:text-emerald-400 disabled:opacity-20 rounded-md hover:bg-zinc-800 transition-colors"
                                  title="Mover a la izquierda"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={exIndex === currentDay.exercises.length - 1}
                                  onClick={() => handleMoveExercise(activeDayIndex, exIndex, 'right')}
                                  className="p-1 text-zinc-400 hover:text-emerald-400 disabled:opacity-20 rounded-md hover:bg-zinc-800 transition-colors"
                                  title="Mover a la derecha"
                                >
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Tarjeta '+' al final para Añadir Nuevo Ejercicio */}
                      <button
                        type="button"
                        onClick={() => {
                          setSwappingExerciseIndex(null);
                          setSelectingExerciseForDayIndex(activeDayIndex);
                        }}
                        className="w-64 sm:w-72 shrink-0 snap-start bg-zinc-950/60 hover:bg-zinc-900/80 border-2 border-dashed border-zinc-800 hover:border-emerald-500/60 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 transition-all group cursor-pointer text-zinc-400 hover:text-emerald-300 min-h-[220px]"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900 group-hover:bg-emerald-500/20 border border-zinc-800 group-hover:border-emerald-500/40 flex items-center justify-center transition-all shadow-md">
                          <Plus className="w-6 h-6 text-zinc-400 group-hover:text-emerald-400 group-hover:scale-110 transition-transform stroke-[2.5]" />
                        </div>
                        <div className="text-center">
                          <p className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300 transition-colors">
                            Añadir Ejercicio
                          </p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">
                            Explorar catálogo completo
                          </p>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Barra Inferior Fija de Acciones: 3 Botones */}
          <div className="shrink-0 pt-3 sm:pt-3.5 pb-[calc(0.75rem+var(--safe-bottom))] sm:pb-[calc(0.875rem+var(--safe-bottom))] pl-[calc(0.75rem+var(--safe-left))] sm:pl-[calc(1.5rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))] sm:pr-[calc(1.5rem+var(--safe-right))] bg-zinc-950 border-t border-zinc-800/90 flex items-center justify-between gap-2 shadow-2xl">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-xl border border-zinc-800 hover:border-rose-900/40 transition-colors"
            >
              Cancelar
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleQuickSave}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 hover:text-emerald-300 border border-zinc-800 hover:border-emerald-500/40 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                title="Guarda los cambios inmediatamente sin cerrar la ventana"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Aceptar (Guardar)</span>
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all flex items-center gap-2 active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </div>
        </form>

      {/* Modal para Seleccionar Ejercicios del Catálogo */}
      {selectingExerciseForDayIndex !== null && (
        <ExerciseSelectorModal
          isOpen={true}
          onClose={() => {
            setSelectingExerciseForDayIndex(null);
            setSwappingExerciseIndex(null);
          }}
          exercises={exercises}
          onSelectExercise={handleExerciseSelected}
          gender={gender}
        />
      )}
    </div>,
    document.body
  );
};
