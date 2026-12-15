import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search, X, Dumbbell, Replace, Plus, Filter, Sparkles, Eye, Activity } from 'lucide-react';
import type { Exercise, MajorMuscle, UserGender } from '../../types';
import { MuscleMap } from '../anatomy/MuscleMap';
import { ExerciseMediaViewer } from '../exercises/ExerciseMediaViewer';
import { CustomExerciseModal } from '../exercises/CustomExerciseModal';
import { useTouchScrollGuard } from '../../hooks/useTouchScrollGuard';
import { getArchivedExerciseIds } from '../../db';

interface ExerciseSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onSelectExercise: (exercise: Exercise) => void;
  title?: string;
  isReplacing?: boolean;
  replacingExerciseName?: string;
  recommendedSubstituteIds?: string[];
  gender?: UserGender;
}

export const ExerciseSelectorModal: React.FC<ExerciseSelectorModalProps> = ({
  isOpen,
  onClose,
  exercises,
  onSelectExercise,
  title = 'Biblioteca de Ejercicios',
  isReplacing = false,
  replacingExerciseName,
  recommendedSubstituteIds = [],
  gender = 'male'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MajorMuscle | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activationFilter, setActivationFilter] = useState<'all' | 'primary' | 'secondary'>('all');
  const [showAnatomyFilter, setShowAnatomyFilter] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const archivedIds = useLiveQuery(() => isOpen ? getArchivedExerciseIds() : undefined, [isOpen]);
  const availableExercises = useMemo(() => {
    if (!archivedIds) return [];
    const archived = new Set(archivedIds);
    return exercises.filter(exercise => !archived.has(exercise.id));
  }, [archivedIds, exercises]);

  // Estado para la ventana flotante de previsualización en grande (animación + sinergias)
  const [previewExercise, setPreviewExercise] = useState<Exercise | null>(null);

  // Guardián Táctil Anti-Clics durante Scroll en móviles + Long-Press
  const {
    handleTouchStart: guardTouchStart,
    handleTouchMove: guardTouchMove,
    handleTouchEnd: guardTouchEnd,
    handleTouchCancel: guardTouchCancel,
    shouldCancelClick
  } = useTouchScrollGuard(10);

  const muscleLabels: Record<MajorMuscle, string> = {
    chest: 'Pecho',
    back: 'Espalda',
    shoulders: 'Hombros',
    biceps: 'Bíceps',
    triceps: 'Tríceps',
    forearms: 'Antebrazos',
    quads: 'Cuádriceps',
    hamstrings: 'Isquiosurales',
    glutes: 'Glúteos',
    calves: 'Gemelos',
    abs: 'Abdomen',
    traps: 'Trapecios'
  };

  const filteredExercises = useMemo(() => {
    return availableExercises.filter((ex) => {
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch = !term ||
        ex.name.toLowerCase().includes(term) ||
        (ex.equipment && ex.equipment.toLowerCase().includes(term)) ||
        (ex.category && ex.category.toLowerCase().includes(term));

      let matchesMuscle = true;
      if (selectedMuscle) {
        if (activationFilter === 'primary') {
          matchesMuscle = ex.primaryMuscle === selectedMuscle;
        } else if (activationFilter === 'secondary') {
          matchesMuscle = ex.primaryMuscle !== selectedMuscle && ex.secondaryMuscles.includes(selectedMuscle);
        } else {
          matchesMuscle = ex.primaryMuscle === selectedMuscle || ex.secondaryMuscles.includes(selectedMuscle);
        }
      } else {
        if (activationFilter === 'secondary') {
          matchesMuscle = ex.secondaryMuscles && ex.secondaryMuscles.length > 0;
        }
      }

      const matchesCategory =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'custom'
          ? ex.isCustom === true
          : (ex.equipment && ex.equipment.toLowerCase().includes(selectedCategory)) || ex.category === selectedCategory;

      return matchesSearch && matchesMuscle && matchesCategory;
    });
  }, [availableExercises, searchTerm, selectedMuscle, selectedCategory, activationFilter]);

  const recommendedSubstitutes = useMemo(() => {
    if (!recommendedSubstituteIds || recommendedSubstituteIds.length === 0) return [];
    return availableExercises.filter(e => recommendedSubstituteIds.includes(e.id));
  }, [availableExercises, recommendedSubstituteIds]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md">
      
      {/* Modal para Crear Ejercicio Propio */}
      <CustomExerciseModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onExerciseCreated={(newEx) => {
          onSelectExercise(newEx);
          onClose();
        }}
      />

      {/* VENTANA FLOTANTE DE PREVISUALIZACIÓN EN GRANDE (HOVER / LONG-PRESS / OJO) */}
      {previewExercise && availableExercises.some(exercise => exercise.id === previewExercise.id) && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-lg">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Cabecera del Preview */}
            <div className="shrink-0 p-4 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/90">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-zinc-100 truncate">
                    {previewExercise.name}
                  </h3>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {muscleLabels[previewExercise.primaryMuscle]} • {previewExercise.equipment}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewExercise(null)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido: Animación en Grande y Sinergias */}
            <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar space-y-4 touch-pan-y overscroll-contain">
              
              {/* Animación en tamaño grande */}
              <div className="flex flex-col items-center bg-zinc-950/90 p-4 rounded-2xl border border-zinc-800 shadow-inner">
                <ExerciseMediaViewer
                  exercise={previewExercise}
                  size="lg"
                  autoAnimate={true}
                  className="max-h-60 sm:max-h-72 w-full"
                />
                <p className="text-[10px] text-zinc-500 mt-2 text-center">
                  Demostración biomecánica: Fase excéntrica y concéntrica
                </p>
              </div>

              {/* ACTIVACIÓN MUSCULAR & SINERGIAS */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  Activación Muscular & Sinergias
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {((previewExercise.activations && previewExercise.activations.length > 0)
                    ? previewExercise.activations
                    : [
                        { muscle: previewExercise.primaryMuscle, percentage: 80, isPrimary: true },
                        ...(previewExercise.secondaryMuscles || []).map(m => ({ muscle: m, percentage: 35, isPrimary: false }))
                      ]
                  ).map((act, idx) => {
                    const label = muscleLabels[act.muscle as MajorMuscle] || act.muscle;
                    return (
                      <div
                        key={idx}
                        className="bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 flex items-center justify-between text-xs shadow-sm"
                      >
                        <span className="font-bold text-zinc-200 capitalize">
                          {label}
                        </span>

                        <span
                          className={`font-mono font-extrabold px-2.5 py-0.5 rounded-md text-[11px] ${
                            act.isPrimary
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          }`}
                        >
                          {act.percentage}% {act.isPrimary ? 'Motor' : 'Sinergia'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Pie de la Ventana de Previsualización */}
            <div className="shrink-0 p-3 sm:p-4 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPreviewExercise(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Cerrar
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = previewExercise;
                  setPreviewExercise(null);
                  onSelectExercise(target);
                  onClose();
                }}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{isReplacing ? 'Sustituir por Este' : 'Añadir a la Rutina'}</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL PRINCIPAL DE SELECCIÓN (Pantalla Completa en Móvil, Modal Centrado en PC) */}
      <div className="bg-zinc-900 sm:border sm:border-zinc-800 rounded-none sm:rounded-3xl w-full h-full sm:h-auto sm:max-w-3xl sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Cabecera del Modal */}
        <div className="shrink-0 pt-[calc(0.75rem+var(--safe-top))] pb-3 pl-[calc(0.875rem+var(--safe-left))] pr-[calc(0.875rem+var(--safe-right))] sm:p-5 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/90">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
              isReplacing 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
            }`}>
              {isReplacing ? <Replace className="w-5 h-5" /> : <Dumbbell className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-lg font-bold text-zinc-100 truncate">{title}</h2>
                <span className="text-[11px] font-mono text-zinc-500 shrink-0">({filteredExercises.length})</span>
              </div>
              {isReplacing && replacingExerciseName && (
                <p className="text-[11px] sm:text-xs text-amber-300 mt-0.5 truncate">
                  Sustituyendo <span className="font-semibold underline">{replacingExerciseName}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-xl shadow-md transition-all"
              title="Crear un ejercicio nuevo"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Crear Propio</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Buscador y Controles de Filtro */}
        <div className="shrink-0 py-3 pl-[calc(0.75rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))] sm:p-4 border-b border-zinc-800 space-y-2.5 sm:space-y-3 bg-zinc-900/50">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar entre +870 ejercicios por nombre, máquina..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none touch-pan-x">
            <button
              type="button"
              onClick={() => setShowAnatomyFilter(!showAnatomyFilter)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                showAnatomyFilter || selectedMuscle
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {selectedMuscle ? `Músculo: ${muscleLabels[selectedMuscle]}` : 'Mapa Muscular'}
            </button>

            {selectedMuscle && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMuscle(null);
                  setActivationFilter('all');
                }}
                className="shrink-0 text-xs text-zinc-400 hover:text-red-400 bg-zinc-800 px-2.5 py-1.5 rounded-xl transition-colors whitespace-nowrap"
              >
                Limpiar ✕
              </button>
            )}

            {/* Categorías de Equipamiento */}
            {[
              { id: 'all', label: 'Todo Equipamiento' },
              { id: 'custom', label: '★ Mis Creados' },
              { id: 'barbell', label: 'Barra' },
              { id: 'dumbbell', label: 'Mancuerna' },
              { id: 'machine', label: 'Máquina' },
              { id: 'cable', label: 'Polea' },
              { id: 'bodyweight', label: 'Peso Corporal' }
            ].map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* FILTRO DE ACTIVACIÓN MUSCULAR */}
          <div className="flex items-center gap-1.5 pt-2 border-t border-zinc-800/70 overflow-x-auto scrollbar-none touch-pan-x">
            <span className="shrink-0 text-[10px] font-bold text-zinc-400 uppercase tracking-wider pl-1 mr-1">
              ACTIVACIÓN:
            </span>
            {[
              { id: 'all', label: 'Todos' },
              { id: 'primary', label: '🎯 Motor Primario' },
              { id: 'secondary', label: '⚡ Sinergista' }
            ].map(role => {
              const isActive = activationFilter === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActivationFilter(role.id as any)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-zinc-800 text-emerald-400 border-emerald-500/50 font-bold shadow-sm'
                      : 'bg-transparent text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}

            {selectedMuscle && (
              <span className="text-[10px] text-zinc-500 font-mono ml-auto hidden sm:inline shrink-0">
                Filtrando para {muscleLabels[selectedMuscle]}
              </span>
            )}
          </div>

          {/* Selector Anatómico Expandible */}
          {showAnatomyFilter && (
            <div className="pt-2 border-t border-zinc-800/80 max-h-[45vh] overflow-y-auto custom-scrollbar">
              <MuscleMap
                size="sm"
                selectedMuscle={selectedMuscle || 'chest'}
                onSelectMuscle={(m) => {
                  setSelectedMuscle(m);
                  setShowAnatomyFilter(false);
                }}
                interactive={true}
                showLegend={false}
                gender={gender}
              />
            </div>
          )}
        </div>

        {/* Lista de Resultados */}
        <div className="flex-1 overflow-y-auto pt-3 sm:pt-4 pl-[calc(0.75rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))] sm:px-4 pb-[calc(2.5rem+var(--safe-bottom))] sm:pb-6 space-y-4 custom-scrollbar touch-pan-y overscroll-contain">
          
          {/* Recomendaciones directas de sustitución */}
          {isReplacing && recommendedSubstitutes.length > 0 && (
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Variantes Recomendadas para Gimnasio Lleno
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {recommendedSubstitutes.map(sub => (
                  <div
                    key={sub.id}
                    onTouchStart={(e) => guardTouchStart(e)}
                    onTouchMove={guardTouchMove}
                    onTouchEnd={guardTouchEnd}
                    onTouchCancel={guardTouchCancel}
                    onClick={(e) => {
                      if (shouldCancelClick(e)) return;
                      onSelectExercise(sub);
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 bg-zinc-950/80 border border-amber-500/30 rounded-xl hover:border-amber-400 cursor-pointer transition-colors select-none"
                  >
                    <div className="min-w-0 pr-2">
                      <h4 className="text-xs font-bold text-zinc-100 truncate">{sub.name}</h4>
                      <p className="text-[10px] text-zinc-400 truncate">{sub.equipment} • {sub.category}</p>
                    </div>
                    <button
                      type="button"
                      className="shrink-0 px-3 py-1 bg-amber-500 text-zinc-950 text-xs font-bold rounded-lg hover:bg-amber-400"
                    >
                      Sustituir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Listado general */}
          {!archivedIds ? (
            <p role="status" className="px-3 py-5 text-sm text-zinc-400">Cargando catálogo…</p>
          ) : filteredExercises.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 space-y-2">
              <Dumbbell className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-sm">No se encontraron ejercicios con los filtros actuales.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setActivationFilter('all');
                  setSelectedMuscle(null);
                }}
                className="mt-2 px-4 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-zinc-950 transition-all inline-block"
              >
                Limpiar Todos los Filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredExercises.map(ex => {
                return (
                  <div
                    key={ex.id}
                    onTouchStart={(e) => guardTouchStart(e, () => {
                      setPreviewExercise(ex);
                      if (typeof navigator !== 'undefined' && navigator.vibrate) {
                        navigator.vibrate(30);
                      }
                    })}
                    onTouchMove={guardTouchMove}
                    onTouchEnd={guardTouchEnd}
                    onTouchCancel={guardTouchCancel}
                    onClick={(e) => {
                      if (shouldCancelClick(e)) return;
                      onSelectExercise(ex);
                      onClose();
                    }}
                    className="group relative flex flex-col justify-between p-3 bg-zinc-950/80 border border-zinc-800 rounded-2xl hover:border-emerald-500/60 cursor-pointer transition-colors sm:hover:scale-[1.01] shadow-md select-none"
                  >
                    <div className="flex items-center gap-3">
                      
                      {/* Miniatura Animada */}
                      <div 
                        onClick={(e) => {
                          if (shouldCancelClick(e)) return;
                          e.stopPropagation();
                          setPreviewExercise(ex);
                        }}
                        className="shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 group-hover:border-emerald-500/50 transition-colors relative"
                        title="Ver ejecución en grande y sinergias"
                      >
                        <ExerciseMediaViewer
                          exercise={ex}
                          size="sm"
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs sm:text-sm font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                            {ex.name}
                          </h4>
                          {ex.isCustom && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold shrink-0">
                              Propio
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                          {muscleLabels[ex.primaryMuscle]} • {ex.equipment}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (shouldCancelClick(e)) return;
                            e.stopPropagation();
                            setPreviewExercise(ex);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-emerald-500/40 text-zinc-400 hover:text-emerald-400 transition-colors"
                          title="Ver en grande y sinergias"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <span className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:bg-emerald-500 group-hover:text-zinc-950 text-zinc-400 transition-all">
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-500 pt-1.5 border-t border-zinc-800/60 font-mono">
                      <span className="capitalize">{ex.category}</span>
                      <span>Descanso: {ex.defaultRestSeconds}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>,
    document.body
  );
};
