import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Dumbbell, Trash2, Check } from 'lucide-react';
import type { Exercise, MajorMuscle, ExerciseCategory } from '../../types';
import { db } from '../../db';

interface CustomExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExerciseCreated?: (exercise: Exercise) => void;
}

export const CustomExerciseModal: React.FC<CustomExerciseModalProps> = ({
  isOpen,
  onClose,
  onExerciseCreated
}) => {
  const [name, setName] = useState('');
  const [primaryMuscle, setPrimaryMuscle] = useState<MajorMuscle>('chest');
  const [secondaryMuscles, setSecondaryMuscles] = useState<MajorMuscle[]>([]);
  const [category, setCategory] = useState<ExerciseCategory>('barbell');
  const [equipment, setEquipment] = useState('');
  const [defaultRestSeconds, setDefaultRestSeconds] = useState(90);
  const [tips, setTips] = useState('');
  const [gifUrl, setGifUrl] = useState('');
  const [instructionInput, setInstructionInput] = useState('');
  const [instructions, setInstructions] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const muscleOptions: { id: MajorMuscle; label: string }[] = [
    { id: 'chest', label: 'Pectoral (Pecho)' },
    { id: 'back', label: 'Espalda & Dorsales' },
    { id: 'shoulders', label: 'Deltoides (Hombros)' },
    { id: 'biceps', label: 'Bíceps' },
    { id: 'triceps', label: 'Tríceps' },
    { id: 'forearms', label: 'Antebrazos' },
    { id: 'quads', label: 'Cuádriceps' },
    { id: 'hamstrings', label: 'Isquiosurales (Femoral)' },
    { id: 'glutes', label: 'Glúteos' },
    { id: 'calves', label: 'Gemelos & Sóleo' },
    { id: 'abs', label: 'Abdomen & Core' },
    { id: 'traps', label: 'Trapecios' }
  ];

  const categoryOptions: { id: ExerciseCategory; label: string }[] = [
    { id: 'barbell', label: 'Barra Olímpica / Z' },
    { id: 'dumbbell', label: 'Mancuernas' },
    { id: 'cable', label: 'Poleas / Cables' },
    { id: 'machine', label: 'Máquina Selectorizada / Palancas' },
    { id: 'bodyweight', label: 'Peso Corporal / Calistenia' },
    { id: 'smith', label: 'Máquina Multipower / Smith' }
  ];

  const toggleSecondaryMuscle = (muscle: MajorMuscle) => {
    if (muscle === primaryMuscle) return;
    if (secondaryMuscles.includes(muscle)) {
      setSecondaryMuscles(secondaryMuscles.filter(m => m !== muscle));
    } else {
      setSecondaryMuscles([...secondaryMuscles, muscle]);
    }
  };

  const handleAddInstruction = () => {
    if (!instructionInput.trim()) return;
    setInstructions([...instructions, instructionInput.trim()]);
    setInstructionInput('');
  };

  const handleRemoveInstruction = (index: number) => {
    setInstructions(instructions.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor introduce el nombre del ejercicio.');
      return;
    }

    setIsSaving(true);

    const customId = `custom-${Date.now()}-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const newExercise: Exercise = {
      id: customId,
      name: name.trim(),
      category,
      primaryMuscle,
      secondaryMuscles,
      targetHeads: [],
      activations: [
        { muscle: primaryMuscle, percentage: 85, isPrimary: true },
        ...secondaryMuscles.map(m => ({ muscle: m, percentage: 40, isPrimary: false }))
      ],
      equipment: equipment.trim() || categoryOptions.find(c => c.id === category)?.label || 'Equipamiento personalizado',
      instructions,
      substitutes: [],
      tips: tips.trim() || undefined,
      defaultRestSeconds,
      gifUrl: gifUrl.trim() || undefined,
      isCustom: true,
      createdAt: Date.now()
    };

    try {
      await db.exercises.put(newExercise);
      if (onExerciseCreated) {
        onExerciseCreated(newExercise);
      }
      onClose();
    } catch (err) {
      console.error('Error al guardar ejercicio personalizado:', err);
      alert('Hubo un error al guardar el ejercicio en la base de datos local.');
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-zinc-900 sm:border sm:border-zinc-800 rounded-none sm:rounded-3xl w-full h-full sm:h-auto sm:max-w-2xl sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Cabecera del Modal */}
        <div className="shrink-0 pt-[calc(1rem+var(--safe-top))] pb-4 pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] sm:p-5 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-zinc-100 truncate">Crear Ejercicio Personalizado</h2>
              <p className="text-xs text-zinc-400 truncate">Añade tus ejercicios, máquinas o variantes propias</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] sm:p-6 space-y-5 touch-pan-y overscroll-contain">
          
          {/* Nombre del Ejercicio */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Nombre del Ejercicio *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Press Francés Inclinado con Mancuernas"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Músculo Primario & Categoría */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                Músculo Motor Primario *
              </label>
              <select
                value={primaryMuscle}
                onChange={(e) => {
                  const m = e.target.value as MajorMuscle;
                  setPrimaryMuscle(m);
                  setSecondaryMuscles(secondaryMuscles.filter(sec => sec !== m));
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 transition-colors capitalize"
              >
                {muscleOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                Categoría / Tipo de Carga *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExerciseCategory)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {categoryOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Músculos Sinergistas / Secundarios */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Músculos Secundarios / Sinergistas (Opcional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {muscleOptions
                .filter(m => m.id !== primaryMuscle)
                .map(m => {
                  const isSelected = secondaryMuscles.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleSecondaryMuscle(m.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                        isSelected
                          ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Equipamiento y Descanso */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                Equipamiento / Máquina
              </label>
              <input
                type="text"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="Ej: Banco Regulable a 30° y Mancuernas"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                Descanso Sugerido (Segundos)
              </label>
              <input
                type="number"
                min="15"
                max="600"
                step="15"
                value={defaultRestSeconds}
                onChange={(e) => setDefaultRestSeconds(parseInt(e.target.value) || 90)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
              />
            </div>
          </div>

          {/* URL de GIF o Demostración Externa */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              URL de GIF o Imagen (Opcional)
            </label>
            <input
              type="url"
              value={gifUrl}
              onChange={(e) => setGifUrl(e.target.value)}
              placeholder="https://ejemplo.com/mi-ejercicio.gif"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
            />
          </div>

          {/* Pista Biomecánica / Consejo */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Pista o Consejo de Hipertrofia (Opcional)
            </label>
            <textarea
              rows={2}
              value={tips}
              onChange={(e) => setTips(e.target.value)}
              placeholder="Ej: Mantener los codos cerrados y focalizar el estiramiento profundo en la fase excéntrica..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
            />
          </div>

          {/* Instrucciones de Ejecución Paso a Paso */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Instrucciones de Ejecución (Opcional)
            </label>
            
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={instructionInput}
                onChange={(e) => setInstructionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInstruction();
                  }
                }}
                placeholder="Añadir paso (ej: Colocar los pies a la anchura de hombros)"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddInstruction}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-2xl transition-colors"
              >
                Añadir Paso
              </button>
            </div>

            {instructions.length > 0 && (
              <div className="space-y-1.5">
                {instructions.map((inst, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-zinc-950 rounded-xl border border-zinc-800/80 text-xs text-zinc-300">
                    <span>{idx + 1}. {inst}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInstruction(idx)}
                      className="text-zinc-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </form>

        {/* Pie del Modal */}
        <div className="shrink-0 pt-4 pb-[calc(1rem+var(--safe-bottom))] pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] sm:p-4 border-t border-zinc-800 bg-zinc-950/90 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSaving || !name.trim()}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? 'Guardando...' : 'Guardar Ejercicio'}</span>
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
