import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Sparkles, 
  Activity, 
  Play, 
  Plus, 
  ChevronUp, 
  Maximize2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
    Dumbbell
} from 'lucide-react';
import type { Exercise, MajorMuscle, UserGender } from '../../types';
import { MuscleMap } from './MuscleMap';
import { ExerciseMediaViewer } from '../exercises/ExerciseMediaViewer';
import { ExerciseDetailModal } from '../exercises/ExerciseDetailModal';
import { CustomExerciseModal } from '../exercises/CustomExerciseModal';
import { useTouchScrollGuard } from '../../hooks/useTouchScrollGuard';
import { getArchivedExerciseIds, setExercisesArchived } from '../../db';
import { ExerciseArchiveMenu } from './ExerciseArchiveMenu';

interface AnatomyExplorerViewProps {
  exercises: Exercise[];
  gender?: UserGender;
}

const CATALOG_TABS = [
  { id: 'active', label: 'Activos' },
  { id: 'archived', label: 'Archivados' }
] as const;
type CatalogTab = typeof CATALOG_TABS[number]['id'];

export const AnatomyExplorerView: React.FC<AnatomyExplorerViewProps> = ({ exercises, gender = 'male' }) => {
  const [selectedMuscle, setSelectedMuscle] = useState<MajorMuscle>('chest');
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(null);
  const [detailedExercise, setDetailedExercise] = useState<Exercise | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [catalogTab, setCatalogTab] = useState<CatalogTab>('active');
  const [savingArchive, setSavingArchive] = useState(false);
  const [archiveNotice, setArchiveNotice] = useState<{ message: string; undoIds?: string[] }>();
  const archiveIds = useLiveQuery(getArchivedExerciseIds, []);
  const archivedSet = useMemo(() => new Set(archiveIds), [archiveIds]);
  const isArchivedTab = catalogTab === 'archived';

  useEffect(() => {
    if (!archiveNotice) return;
    const timeout = window.setTimeout(() => setArchiveNotice(undefined), 9000);
    return () => window.clearTimeout(timeout);
  }, [archiveNotice]);

  const {
    handleTouchStart: guardTouchStart,
    handleTouchMove: guardTouchMove,
    handleTouchEnd: guardTouchEnd,
    handleTouchCancel: guardTouchCancel,
    shouldCancelClick
  } = useTouchScrollGuard(10);

  // Estados para búsqueda y filtrado
  const [searchTerm, setSearchTerm] = useState('');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'primary' | 'secondary'>('all');

  // Estado para paginación (evita scroll vertical infinito)
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const muscleLabels: Record<MajorMuscle, { name: string; desc: string }> = {
    chest: { name: 'Pectoral (Mayor & Menor)', desc: 'Haz clavicular, esternal y costal. Función principal: aducción horizontal y flexión del húmero.' },
    back: { name: 'Espalda & Dorsal Ancho', desc: 'Dorsal ancho, redondo mayor, romboides y trapecio medio/inferior. Extensión y tracción escapular.' },
    shoulders: { name: 'Deltoides (Hombros)', desc: 'Cabezas anterior, lateral y posterior. Abducción, flexión y abducción horizontal del brazo.' },
    biceps: { name: 'Bíceps & Braquial', desc: 'Cabeza corta, cabeza larga y braquial anterior. Flexión y supinación del codo.' },
    triceps: { name: 'Tríceps Braquial', desc: 'Cabezas lateral, medial y larga. Extensión completa del codo y retropulsión del hombro.' },
    forearms: { name: 'Antebrazos', desc: 'Flexores y extensores de muñeca, braquiorradial y agarre.' },
    quads: { name: 'Cuádriceps Femoral', desc: 'Recto femoral, vasto lateral, vasto medial y vasto intermedio. Extensión de rodilla.' },
    hamstrings: { name: 'Isquiosurales', desc: 'Bíceps femoral, semitendinoso y semimembranoso. Flexión de rodilla y extensión de cadera.' },
    glutes: { name: 'Glúteos', desc: 'Glúteo mayor, medio y menor. Extensión, abducción y rotación externa de cadera.' },
    calves: { name: 'Gemelos & Sóleo', desc: 'Gastrocnemio y sóleo. Flexión plantar y estabilidad del tobillo.' },
    abs: { name: 'Abdomen & Core', desc: 'Recto abdominal, oblicuos interno/externo y transverso abdominal. Flexión y estabilidad espinal.' },
    traps: { name: 'Trapecios', desc: 'Porción superior, media e inferior. Elevación y retracción escapular.' }
  };

  const EQUIPMENT_OPTIONS = [
    { id: 'all', label: 'Todo Equipamiento' },
    { id: 'dumbbell', label: 'Mancuerna' },
    { id: 'barbell', label: 'Barra' },
    { id: 'machine', label: 'Máquina' },
    { id: 'cable', label: 'Polea' },
    { id: 'bodyweight', label: 'Peso Corporal' },
    { id: 'kettlebell', label: 'Kettlebell' },
    { id: 'custom', label: '★ Mis Creados' }
  ];

  const archivedCatalog = useMemo(() => exercises.filter(exercise => archivedSet.has(exercise.id)), [exercises, archivedSet]);
  const catalogExercises = useMemo(() => {
    if (!archiveIds) return [];
    if (isArchivedTab) return archivedCatalog;
    return exercises.filter(exercise => !archivedSet.has(exercise.id) && (
      exercise.primaryMuscle === selectedMuscle || exercise.secondaryMuscles.includes(selectedMuscle)
    ));
  }, [archiveIds, archivedCatalog, archivedSet, exercises, isArchivedTab, selectedMuscle]);

  // Los archivados se pueden buscar en todo el catálogo, independientemente del mapa muscular.
  const filteredExercises = useMemo(() => {
    let list = catalogExercises;

    // Filtro de rol
    if (!isArchivedTab && roleFilter === 'primary') {
      list = list.filter(e => e.primaryMuscle === selectedMuscle);
    } else if (!isArchivedTab && roleFilter === 'secondary') {
      list = list.filter(e => e.primaryMuscle !== selectedMuscle && e.secondaryMuscles.includes(selectedMuscle));
    }

    // Filtro de equipamiento
    if (equipmentFilter === 'custom') {
      list = list.filter(e => e.isCustom);
    } else if (equipmentFilter !== 'all') {
      list = list.filter(e => {
        const eq = (e.equipment || '').toLowerCase();
        return eq.includes(equipmentFilter);
      });
    }

    // Búsqueda por texto libre
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter(e => 
        e.name.toLowerCase().includes(term) ||
        (e.equipment && e.equipment.toLowerCase().includes(term)) ||
        (e.category && e.category.toLowerCase().includes(term))
      );
    }

    return list;
  }, [catalogExercises, isArchivedTab, selectedMuscle, roleFilter, equipmentFilter, searchTerm]);

  // Cálculos de Paginación
  const totalPages = Math.max(1, Math.ceil(filteredExercises.length / PAGE_SIZE));
  const currentSafePage = Math.min(currentPage, totalPages);

  const paginatedExercises = useMemo(() => {
    const start = (currentSafePage - 1) * PAGE_SIZE;
    return filteredExercises.slice(start, start + PAGE_SIZE);
  }, [filteredExercises, currentSafePage]);

  // Manejador al cambiar de músculo: reiniciar página y búsqueda
  const handleSelectMuscle = (m: MajorMuscle) => {
    setSelectedMuscle(m);
    setExpandedExerciseId(null);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setEquipmentFilter('all');
    setRoleFilter('all');
    setCurrentPage(1);
  };

  const toggleExpand = (id: string) => {
    setExpandedExerciseId(prev => (prev === id ? null : id));
  };

  const chooseCatalogTab = (tab: CatalogTab) => {
    if (tab === catalogTab) return;
    setCatalogTab(tab);
    setExpandedExerciseId(null);
    handleResetFilters();
  };

  async function changeArchive(ids: string[], archived: boolean) {
    if (savingArchive || !ids.length) return;
    setSavingArchive(true);
    try {
      await setExercisesArchived(ids, archived);
      setArchiveNotice({
        message: archived ? 'Ejercicio archivado.' : ids.length === 1 ? 'Ejercicio restaurado.' : 'Ejercicios restaurados.',
        undoIds: archived ? ids : undefined
      });
      if (expandedExerciseId && ids.includes(expandedExerciseId)) setExpandedExerciseId(null);
      setCurrentPage(currentSafePage);
    } catch {
      setArchiveNotice({ message: 'No se pudo guardar el cambio. Inténtalo de nuevo.' });
    } finally {
      setSavingArchive(false);
    }
  }

  const hasActiveFilters = searchTerm !== '' || equipmentFilter !== 'all' || roleFilter !== 'all';

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 animate-fadeIn pb-28 space-y-6">
      
      {/* Modal de Detalle de Ejercicio con Demostración GIF */}
      <ExerciseDetailModal
        exercise={detailedExercise}
        isOpen={detailedExercise !== null}
        onClose={() => setDetailedExercise(null)}
      />

      {/* Modal para Crear Ejercicio Propio */}
      <CustomExerciseModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onExerciseCreated={(newEx) => {
          chooseCatalogTab('active');
          setSelectedMuscle(newEx.primaryMuscle);
          setExpandedExerciseId(newEx.id);
        }}
      />

      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800/80 p-4 sm:p-5 rounded-3xl backdrop-blur-sm shadow-xl">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Activity className="w-5 h-5" />
            </div>
            <span>Anatomía Funcional & Catálogo Biomecánico</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Explora los grupos musculares y despliega la técnica de <span className="text-emerald-400 font-semibold">+870 ejercicios</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCustomModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-2xl shadow-lg shadow-emerald-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Ejercicio Propio</span>
        </button>
      </div>

      <div role="tablist" aria-label="Estado del catálogo" className="inline-flex max-w-full gap-1 rounded-2xl border border-zinc-800 bg-zinc-900 p-1">
        {CATALOG_TABS.map(({ id, label }) => (
          <button
            key={id}
            id={`exercise-catalog-${id}`}
            type="button"
            role="tab"
            aria-selected={catalogTab === id}
            aria-controls="exercise-catalog-panel"
            tabIndex={catalogTab === id ? 0 : -1}
            onClick={() => chooseCatalogTab(id)}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === 'Home' ? 'active' : event.key === 'End' ? 'archived' : id === 'active' ? 'archived' : 'active';
              chooseCatalogTab(next);
              document.getElementById(`exercise-catalog-${next}`)?.focus();
            }}
            className={`rounded-xl px-3 py-2 text-xs font-bold ${catalogTab === id ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-300 hover:bg-zinc-800'}`}
          >
            {label}{id === 'archived' && ` (${archivedCatalog.length})`}
          </button>
        ))}
      </div>

      <div
        id="exercise-catalog-panel"
        role="tabpanel"
        aria-labelledby={`exercise-catalog-${catalogTab}`}
        className={`grid grid-cols-1 gap-6 items-start ${isArchivedTab ? '' : 'lg:grid-cols-12'}`}
      >
        
        {/* Columna Izquierda: Mapa SVG Interactivo (Sticky en pantallas grandes) */}
        {!isArchivedTab && <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-24">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 shadow-xl">
            <MuscleMap
              selectedMuscle={selectedMuscle}
              onSelectMuscle={handleSelectMuscle}
              interactive={true}
              size="lg"
              showLegend={false}
              gender={gender}
            />
            <p className="text-center text-[11px] text-zinc-400 mt-3 bg-zinc-950/80 py-2 px-3 rounded-xl border border-zinc-800/60">
              💡 Haz clic en cualquier músculo de la silueta SVG para filtrar sus ejercicios al instante.
            </p>
          </div>
        </div>}

        {/* Columna Derecha: Panel de Búsqueda, Filtros y Lista Paginada */}
        <div className={`space-y-4 ${isArchivedTab ? '' : 'lg:col-span-7'}`}>
          
          {/* Tarjeta de Información del Grupo Muscular Activo */}
          {isArchivedTab ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-zinc-800 bg-zinc-900 p-4">
              <p className="text-xs text-zinc-400">Los ejercicios archivados siguen en las rutinas y entrenamientos donde ya los usaste.</p>
              {archivedCatalog.length > 0 && (
                <button
                  type="button"
                  disabled={savingArchive}
                  onClick={() => void changeArchive(archivedCatalog.map(exercise => exercise.id), false)}
                  className="rounded-xl border border-emerald-500/40 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-50"
                >
                  Restaurar todos ({archivedCatalog.length})
                </button>
              )}
            </div>
          ) : <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                Grupo Seleccionado
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {filteredExercises.length} de {catalogExercises.length} ejercicios
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
              {muscleLabels[selectedMuscle].name}
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              {muscleLabels[selectedMuscle].desc}
            </p>
          </div>}

          {/* BARRA DE BÚSQUEDA Y FILTROS HORIZONTALES */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 space-y-3 shadow-lg">
            
            {/* Input de Búsqueda */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={isArchivedTab ? 'Buscar ejercicios archivados…' : `Buscar en ${muscleLabels[selectedMuscle].name} por nombre o máquina...`}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filtros de Equipamiento en Carrusel Horizontal */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-1">
                <span className="flex items-center gap-1">
                  <Dumbbell className="w-3 h-3 text-emerald-400" /> Equipamiento
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-emerald-400 hover:text-emerald-300 normal-case font-semibold text-xs transition-colors"
                  >
                    Restablecer Filtros
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none touch-pan-x">
                {EQUIPMENT_OPTIONS.map(opt => {
                  const isActive = equipmentFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setEquipmentFilter(opt.id);
                        setCurrentPage(1);
                      }}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                        isActive
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm shadow-emerald-500/20 scale-[1.02]'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtro Rápido de Rol Muscular (Motor Primario vs Sinergista) */}
            {!isArchivedTab && <div className="flex items-center gap-1.5 pt-1 border-t border-zinc-800/60">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider pl-1 mr-1">
                Activación:
              </span>
              {[
                { id: 'all', label: 'Todos' },
                { id: 'primary', label: '🎯 Motor Primario' },
                { id: 'secondary', label: '⚡ Sinergista' }
              ].map(role => {
                const isActive = roleFilter === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setRoleFilter(role.id as any);
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      isActive
                        ? 'bg-zinc-800 text-emerald-400 border-emerald-500/50 font-bold'
                        : 'bg-transparent text-zinc-500 border-transparent hover:text-zinc-300'
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>}

          </div>

          {/* CONTENEDOR DE EJERCICIOS (CON SCROLL INTERNO ELEGANTE Y PAGINACIÓN) */}
          <div className="space-y-3">
            
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Catálogo de Ejercicios ({filteredExercises.length})
              </h3>
              
              {/* Indicador de Paginación Superior */}
              {totalPages > 1 && (
                <span className="text-[11px] font-mono text-zinc-500">
                  Mostrando {(currentSafePage - 1) * PAGE_SIZE + 1} - {Math.min(currentSafePage * PAGE_SIZE, filteredExercises.length)} de {filteredExercises.length}
                </span>
              )}
            </div>

            {/* Lista de Tarjetas */}
            {!archiveIds ? (
              <p role="status" className="px-3 py-5 text-sm text-zinc-400">Cargando catálogo…</p>
            ) : isArchivedTab && archivedCatalog.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-zinc-800 p-6 text-sm text-zinc-400">Aún no hay ejercicios archivados.</p>
            ) : paginatedExercises.length === 0 ? (
              <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-3xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-zinc-300">
                  No se encontraron ejercicios con los filtros seleccionados.
                </p>
                <p className="text-xs text-zinc-500">
                  Prueba a limpiar el término de búsqueda o cambiar el equipamiento.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-zinc-950 font-bold text-xs rounded-xl border border-emerald-500/40 transition-all inline-flex items-center gap-1.5"
                >
                  Restablecer Todos los Filtros
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[640px] overflow-y-auto custom-scrollbar pr-1 touch-pan-y overscroll-contain">
                {paginatedExercises.map(ex => {
                  const primary = ex.primaryMuscle === selectedMuscle;
                  const activation = ex.activations?.find(a => a.muscle === selectedMuscle);
                  const isExpanded = expandedExerciseId === ex.id;

                  const activations = ex.activations && ex.activations.length > 0
                    ? ex.activations
                    : [
                        { muscle: ex.primaryMuscle, percentage: 85, isPrimary: true },
                        ...(ex.secondaryMuscles || []).map(m => ({ muscle: m, percentage: 40, isPrimary: false }))
                      ];

                  return (
                    <div
                      key={ex.id}
                      className={`bg-zinc-900/90 border rounded-3xl transition-all shadow-lg overflow-hidden ${
                        isExpanded 
                          ? 'border-emerald-500/60 ring-1 ring-emerald-500/30' 
                          : 'border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {/* Fila Principal de la Tarjeta */}
                      <div 
                        onTouchStart={(e) => guardTouchStart(e)}
                        onTouchMove={guardTouchMove}
                        onTouchEnd={guardTouchEnd}
                        onTouchCancel={guardTouchCancel}
                        onClick={(e) => {
                          if (shouldCancelClick(e)) return;
                          toggleExpand(ex.id);
                        }}
                        className="p-3.5 sm:p-4 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 select-none"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Miniatura Animada */}
                          <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 transition-colors">
                            <ExerciseMediaViewer
                              exercise={ex}
                              size="sm"
                              className="w-full h-full"
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-zinc-100 hover:text-emerald-400 transition-colors truncate">
                                {ex.name}
                              </h4>
                              {ex.isCustom && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                  Propio
                                </span>
                              )}
                              {isArchivedTab ? (
                                <span className="rounded-md border border-zinc-700 px-2 py-0.5 text-[10px] font-bold text-zinc-400">
                                  Archivado
                                </span>
                              ) : primary ? (
                                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 border border-red-500/30">
                                  Motor ({activation?.percentage || 85}%)
                                </span>
                              ) : (
                                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                  Sinergia ({activation?.percentage || 40}%)
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400 mt-0.5 capitalize">
                              {ex.equipment || 'Equipamiento libre'} • <span className="text-zinc-500">{ex.category}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(ex.id);
                            }}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 border ${
                              isExpanded
                                ? 'bg-emerald-500 text-zinc-950 border-emerald-500 shadow-md shadow-emerald-500/20'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                            }`}
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                <span>Ocultar Técnica</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Ver Técnica</span>
                              </>
                            )}
                          </button>
                          <ExerciseArchiveMenu
                            exerciseName={ex.name}
                            archived={isArchivedTab}
                            disabled={savingArchive}
                            onAction={() => void changeArchive([ex.id], !isArchivedTab)}
                          />
                        </div>
                      </div>

                      {/* Panel Desplegable de Técnica (Acordeón) */}
                      {isExpanded && (
                        <div className="p-4 sm:p-5 bg-zinc-950/90 border-t border-zinc-800/80 space-y-4 animate-fadeIn">
                          
                          {/* Cabecera del Panel Desplegable */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                              <h5 className="text-xs font-extrabold text-zinc-200 uppercase tracking-wider">
                                Demostración Biomecánica & Ejecución
                              </h5>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailedExercise(ex);
                              }}
                              className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:underline bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-colors cursor-pointer"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                              <span>Referencias y mi video</span>
                            </button>
                          </div>

                          {/* Visor Grande de la Animación */}
                          <div className="flex flex-col items-center bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/80">
                            <ExerciseMediaViewer
                              exercise={ex}
                              size="lg"
                              autoAnimate={true}
                              className="max-h-72 sm:max-h-80"
                            />
                            <p className="text-[11px] text-zinc-400 mt-2 text-center">
                              Animación cíclica: Fase 1 (Posición Inicial / Excéntrica) ↔ Fase 2 (Pico de Contracción Concéntrico).
                            </p>
                          </div>

                          {/* Activación Muscular & Cabezas */}
                          <div className="space-y-2">
                            <h6 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                              <Activity className="w-3.5 h-3.5 text-emerald-400" />
                              Activación Muscular & Sinergias
                            </h6>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {activations.map((act, idx) => (
                                <div key={idx} className="bg-zinc-900 border border-zinc-800/90 rounded-xl p-2.5 flex items-center justify-between text-xs">
                                  <div>
                                    <span className="font-bold text-zinc-200 capitalize">{act.muscle}</span>
                                    {act.head && (
                                      <span className="text-[10px] text-zinc-400 block font-mono">
                                        {act.head.replace(/_/g, ' ')}
                                      </span>
                                    )}
                                  </div>
                                  <span className={`font-mono font-extrabold px-2 py-0.5 rounded-md text-[11px] ${
                                    act.isPrimary
                                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                  }`}>
                                    {act.percentage}% {act.isPrimary ? 'Motor' : 'Sinergia'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Instrucciones Técnicas Paso a Paso */}
                          {ex.instructions && ex.instructions.length > 0 && (
                            <div className="space-y-2">
                              <h6 className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">
                                Instrucciones de Ejecución
                              </h6>
                              <div className="space-y-2">
                                {ex.instructions.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-2.5 p-2.5 bg-zinc-900 rounded-xl border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                      {idx + 1}
                                    </span>
                                    <span>{step}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Consejo de Hipertrofia */}
                          {ex.tips && (
                            <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-200 leading-relaxed">
                              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-emerald-300">Pista de Hipertrofia: </span>
                                {ex.tips}
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

            {/* CONTROLES DE PAGINACIÓN INFERIOR ESTILO HYPEROS */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3 shadow-lg">
                <button
                  type="button"
                  disabled={currentSafePage === 1}
                  onClick={() => {
                    setCurrentPage(prev => Math.max(1, prev - 1));
                  }}
                  className="px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/50 disabled:opacity-25 disabled:cursor-not-allowed text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono font-bold text-zinc-300">
                    Página {currentSafePage} de {totalPages}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={currentSafePage === totalPages}
                  onClick={() => {
                    setCurrentPage(prev => Math.min(totalPages, prev + 1));
                  }}
                  className="px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/50 disabled:opacity-25 disabled:cursor-not-allowed text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>

        </div>

      </div>

      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+var(--safe-bottom))] z-[60] flex justify-center pl-[calc(0.75rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))]">
          <div className={archiveNotice ? 'pointer-events-auto flex w-full max-w-sm flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 shadow-xl' : 'sr-only'}>
            <span role="status" className="min-w-0 break-words">{archiveNotice?.message}</span>
            {archiveNotice?.undoIds && (
              <button
                type="button"
                disabled={savingArchive}
                onClick={() => void changeArchive(archiveNotice.undoIds ?? [], false)}
                className="rounded-xl px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-50"
              >
                Deshacer
              </button>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
