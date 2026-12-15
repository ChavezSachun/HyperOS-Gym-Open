import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Exercise } from '../../types';
import { db, getActiveRoutineMediaExercises } from '../../db';
import {
  downloadExerciseMedia,
  getExerciseMediaUrls,
  listCachedExerciseMedia,
  releaseExerciseMedia,
  supportsOfflineExerciseMedia
} from '../../utils/offlineExerciseMedia';

const buttonClass = 'rounded-xl border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50';

export function OfflineMediaSettings({ onStorageChanged }: { onStorageChanged: () => Promise<void> }) {
  const exercises = useLiveQuery(() => db.exercises.orderBy('name').toArray(), []);
  const [cachedUrls, setCachedUrls] = useState<Set<string>>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selecting, setSelecting] = useState(false);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; total: number }>();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    void listCachedExerciseMedia().then(urls => {
      if (active) setCachedUrls(urls);
    }).catch(() => {
      if (active) setNotice('No se pudo consultar la caché de referencias.');
    });
    return () => { active = false; };
  }, []);

  const inventory = useMemo(() => {
    const knownUrls = new Set<string>();
    const rows = (exercises ?? []).flatMap(exercise => {
      const urls = getExerciseMediaUrls(exercise);
      if (!urls.length) return [];
      urls.forEach(url => knownUrls.add(url));
      return [{ exercise, urls, saved: urls.filter(url => cachedUrls?.has(url)).length }];
    });
    const unassignedCount = [...(cachedUrls ?? [])].filter(url => !knownUrls.has(url)).length;
    return { rows, unassignedCount };
  }, [exercises, cachedUrls]);

  const searchTerm = search.trim().toLocaleLowerCase();
  const matches = inventory.rows.filter(({ exercise }) => exercise.name.toLocaleLowerCase().includes(searchTerm));
  const selectedRows = inventory.rows.filter(({ exercise }) => selectedIds.has(exercise.id));

  async function changeReferences(action: () => Promise<string>) {
    setBusy(true);
    setNotice('');
    try {
      setNotice(await action());
    } catch {
      setNotice('No se pudo completar la operación. Puedes volver a intentarlo.');
    } finally {
      try {
        setCachedUrls(await listCachedExerciseMedia());
        await onStorageChanged();
      } catch {
        setNotice(message => `${message} No se pudo actualizar el diagnóstico.`.trim());
      }
      setProgress(undefined);
      setBusy(false);
    }
  }

  async function download(items: Exercise[]) {
    if (!items.length) return 'La rutina activa no tiene ejercicios para descargar.';
    const { cachedCount, totalUrls } = await downloadExerciseMedia(items, (processed, total) => {
      setProgress({ processed, total });
    });
    if (!totalUrls) return 'No hay referencias descargables para esta selección.';
    const result = `${cachedCount} de ${totalUrls} referencias disponibles sin conexión.`;
    return cachedCount === totalUrls ? result : `${result} Reintenta con conexión para recuperar las pendientes.`;
  }

  function downloadBatch(rows: typeof inventory.rows) {
    void changeReferences(async () => {
      const savedUrls = await listCachedExerciseMedia();
      const pending = new Set(rows.flatMap(({ urls }) => urls.filter(url => !savedUrls.has(url))));
      if (!pending.size) return 'Estas referencias ya están disponibles sin conexión.';
      if (!window.confirm(`¿Descargar ${pending.size} archivos de referencia pendientes? Usarán datos y espacio en este dispositivo.`)) return '';
      return download(rows.map(({ exercise }) => exercise));
    });
  }

  function release(items?: Exercise[]) {
    if (!items && !window.confirm('¿Quitar todas las referencias descargadas de HyperOS? Puedes volver a descargarlas con conexión.')) return;
    void changeReferences(async () => {
      await releaseExerciseMedia(items);
      setSelectedIds(new Set());
      return items ? 'Referencias seleccionadas liberadas.' : 'Todas las referencias descargadas fueron liberadas.';
    });
  }

  if (!supportsOfflineExerciseMedia()) {
    return <p className="text-xs text-zinc-400">Este navegador no permite guardar referencias sin conexión.</p>;
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4" aria-labelledby="offline-media-heading">
      <div>
        <h3 id="offline-media-heading" className="text-sm font-bold text-zinc-200">Referencias sin conexión</h3>
        <p className="mt-1 text-xs text-zinc-400">
          {cachedUrls ? `${cachedUrls.size} archivos en la caché de referencias.` : notice || 'Consultando descargas…'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonClass} disabled={busy || !inventory.rows.length} onClick={() => downloadBatch(inventory.rows)}>
          Descargar todo el catálogo
        </button>
        <button type="button" className={buttonClass} disabled={busy} onClick={() => {
          void changeReferences(async () => download(await getActiveRoutineMediaExercises()));
        }}>
          Descargar rutina activa
        </button>
        <button type="button" className={buttonClass} disabled={busy || !inventory.rows.length} aria-expanded={selecting} aria-controls="offline-media-selection" onClick={() => {
          setSelecting(!selecting);
          setSelectedIds(new Set());
        }}>
          {selecting ? 'Cerrar selección' : 'Seleccionar ejercicios'}
        </button>
        <button type="button" className={buttonClass} disabled={busy || !cachedUrls?.size} onClick={() => release()}>
          Liberar todas las referencias
        </button>
      </div>

      <div className="space-y-2">
        <label htmlFor="offline-media-search" className="text-xs font-semibold text-zinc-300">{selecting ? 'Filtrar ejercicios con referencias' : 'Descargar un ejercicio'}</label>
        <input
          id="offline-media-search"
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Buscar por nombre"
          className="block w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
        />
        {!selecting && searchTerm && exercises && (matches.length ? (
          <ul className="max-h-56 space-y-1 overflow-y-auto">
            {matches.map(({ exercise }) => (
              <li key={exercise.id}>
                <button type="button" className={`${buttonClass} w-full text-left`} disabled={busy} onClick={() => {
                  void changeReferences(() => download([exercise]));
                }}>
                  Descargar: {exercise.name}
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="text-xs text-zinc-400">No se encontraron ejercicios con referencias.</p>)}
      </div>

      <div id="offline-media-selection" hidden={!selecting}>
        {selecting && <fieldset className="min-w-0 space-y-2" disabled={busy}>
          <legend className="text-xs font-semibold text-zinc-300">Ejercicios seleccionados ({selectedRows.length})</legend>
          <div className="max-h-52 space-y-1 overflow-y-auto">
            {matches.map(({ exercise, saved, urls }) => (
              <label key={exercise.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-zinc-300 hover:bg-zinc-900">
                <input type="checkbox" checked={selectedIds.has(exercise.id)} onChange={event => {
                  const checked = event.target.checked;
                  setSelectedIds(previous => {
                    const next = new Set(previous);
                    if (checked) next.add(exercise.id);
                    else next.delete(exercise.id);
                    return next;
                  });
                }} />
                <span className="min-w-0 flex-1 break-words">{exercise.name}</span>
                <span className="shrink-0 text-zinc-400">{saved}/{urls.length}</span>
              </label>
            ))}
          </div>
          {!matches.length && <p className="text-xs text-zinc-400">No se encontraron ejercicios con referencias.</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} disabled={!selectedRows.length} onClick={() => downloadBatch(selectedRows)}>
              Descargar selección
            </button>
            <button type="button" className={buttonClass} disabled={!selectedRows.some(({ saved }) => saved > 0)} onClick={() => release(selectedRows.map(({ exercise }) => exercise))}>
              Liberar selección
            </button>
          </div>
          <p className="text-xs text-zinc-400">Si dos ejercicios comparten un archivo, se libera para ambos.</p>
        </fieldset>}
      </div>

      {inventory.unassignedCount > 0 && exercises && (
        <p className="text-xs text-zinc-400">{inventory.unassignedCount} archivos de la caché ya no coinciden con el catálogo. Puedes quitarlos al liberar todas las referencias.</p>
      )}
      <p role="status" className="text-xs text-zinc-300">
        {progress ? `Revisando referencias: ${progress.processed} de ${progress.total}.` : busy ? 'Actualizando referencias…' : notice}
      </p>
    </section>
  );
}
