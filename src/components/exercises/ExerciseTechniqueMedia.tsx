import { useEffect, useState, type ChangeEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Ellipsis } from 'lucide-react';
import { techniquePhotos, techniqueVideos } from '../../db';
import type { Exercise } from '../../types';
import { downloadExerciseMedia, getExerciseMediaUrls, releaseExerciseMedia, supportsOfflineExerciseMedia } from '../../utils/offlineExerciseMedia';
import { ExerciseMediaViewer } from './ExerciseMediaViewer';

const buttonClass = 'inline-flex min-h-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50';

function verifyVideo(file: Blob): Promise<void> {
  return new Promise((resolve, reject) => {
    const source = URL.createObjectURL(file);
    const video = document.createElement('video');
    const finish = (valid: boolean) => {
      window.clearTimeout(timeout);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(source);
      if (valid) resolve();
      else reject(new Error('El dispositivo no pudo leer el video.'));
    };
    const timeout = window.setTimeout(() => finish(false), 12000);
    video.preload = 'metadata';
    video.onloadedmetadata = () => finish(video.videoWidth > 0 && video.videoHeight > 0);
    video.onerror = () => finish(false);
    video.src = source;
  });
}

async function verifyPhoto(file: Blob) {
  if (file.type === 'image/svg+xml') throw new Error('Formato de foto no compatible.');
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
  } finally {
    URL.revokeObjectURL(source);
  }
}

function useLocalMediaSource(file?: Blob) {
  const [resolved, setResolved] = useState<{ file: Blob; source: string }>();
  useEffect(() => {
    if (!file) return;
    const source = URL.createObjectURL(file);
    setResolved({ file, source });
    return () => URL.revokeObjectURL(source);
  }, [file]);
  return resolved?.file === file ? resolved?.source : undefined;
}

export function ExerciseTechniqueMedia({ exercise }: { exercise: Exercise }) {
  const clip = useLiveQuery(async () => (await techniqueVideos.get(exercise.id)) ?? null, [exercise.id]);
  const photo = useLiveQuery(async () => (await techniquePhotos.get(exercise.id)) ?? null, [exercise.id]);
  const clipSource = useLocalMediaSource(clip?.file);
  const photoSource = useLocalMediaSource(photo?.file);
  const [personalBusy, setPersonalBusy] = useState(false);
  const [personalStatus, setPersonalStatus] = useState('');
  const [downloadStatus, setDownloadStatus] = useState('');
  const [referenceBusy, setReferenceBusy] = useState(false);
  const [referenceRevision, setReferenceRevision] = useState(0);
  const hasReferences = getExerciseMediaUrls(exercise).length > 0;

  async function handleDownload() {
    setReferenceBusy(true);
    try {
      const result = await downloadExerciseMedia([exercise], (processed, total) => {
        setDownloadStatus(`Descargando referencia (${processed}/${total})…`);
      });
      if (result.cachedCount > 0) setReferenceRevision(previous => previous + 1);
      setDownloadStatus(result.cachedCount === result.totalUrls
        ? 'Referencia guardada sin conexión.'
        : `Se guardaron ${result.cachedCount} de ${result.totalUrls} imágenes. Reintenta con conexión.`);
    } catch {
      setDownloadStatus('No se pudo guardar la referencia. Reintenta con conexión.');
    } finally {
      setReferenceBusy(false);
    }
  }

  async function removeReference() {
    setReferenceBusy(true);
    try {
      await releaseExerciseMedia([exercise]);
      setReferenceRevision(previous => previous + 1);
      setDownloadStatus('Descarga quitada. Puedes volver a descargar la referencia cuando quieras.');
    } catch {
      setDownloadStatus('No se pudo quitar la descarga.');
    } finally {
      setReferenceBusy(false);
    }
  }

  async function handlePickFile(event: ChangeEvent<HTMLInputElement>, kind: 'photo' | 'video') {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    const isPhoto = kind === 'photo';
    const table = isPhoto ? techniquePhotos : techniqueVideos;
    setPersonalBusy(true);
    setPersonalStatus(isPhoto ? 'Comprobando imagen…' : 'Comprobando video…');
    try {
      await (isPhoto ? verifyPhoto(file) : verifyVideo(file));
      await table.put({ exerciseId: exercise.id, file });
      setPersonalStatus(isPhoto ? 'Imagen guardada en este dispositivo.' : 'Video guardado en este dispositivo.');
    } catch (error) {
      setPersonalStatus(error instanceof Error && error.name === 'QuotaExceededError'
        ? 'No hay espacio suficiente para guardar el archivo.'
        : isPhoto ? 'No se pudo guardar la imagen. Prueba con otra, como JPG o PNG.'
          : 'No se pudo guardar el video. Prueba con otro, como MP4.');
    } finally {
      setPersonalBusy(false);
    }
  }

  async function removePersonalFile(kind: 'photo' | 'video') {
    const isPhoto = kind === 'photo';
    const table = isPhoto ? techniquePhotos : techniqueVideos;
    if (!window.confirm(isPhoto ? '¿Quitar de HyperOS la imagen de este ejercicio?' : '¿Quitar de HyperOS el video de este ejercicio?')) return;
    setPersonalBusy(true);
    try {
      await table.delete(exercise.id);
      setPersonalStatus(isPhoto ? 'Imagen eliminada de HyperOS.' : 'Video eliminado de HyperOS.');
    } catch {
      setPersonalStatus('No se pudo eliminar el archivo. Inténtalo de nuevo.');
    } finally {
      setPersonalBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {hasReferences ? (
        <div className="space-y-2">
          <ExerciseMediaViewer key={referenceRevision} exercise={exercise} size="lg" autoAnimate />
          {supportsOfflineExerciseMedia() ? (
            <button type="button" className={buttonClass} disabled={referenceBusy} onClick={() => void handleDownload()}>
              Descargar referencia
            </button>
          ) : <p className="text-xs text-zinc-400">La descarga sin conexión está disponible en la app Android y en la versión web compatible.</p>}
          <p role="status" className="text-xs text-zinc-300">{downloadStatus}</p>
        </div>
      ) : <p className="rounded-xl border border-zinc-800 p-3 text-sm text-zinc-400">Este ejercicio aún no tiene referencia del catálogo.</p>}

      <section className="min-w-0 space-y-2 rounded-2xl border border-zinc-800 p-3">
        <details>
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2 text-sm font-bold text-zinc-100 hover:bg-zinc-800 [&::-webkit-details-marker]:hidden">
            Opciones de referencia
            <Ellipsis className="h-5 w-5 shrink-0" aria-hidden="true" />
          </summary>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className={`${buttonClass} focus-within:outline focus-within:outline-emerald-400 has-[:disabled]:opacity-50`}>
              {photo ? 'Reemplazar imagen' : 'Añadir imagen'}
              <input type="file" accept="image/*" disabled={personalBusy || photo === undefined} onChange={event => void handlePickFile(event, 'photo')} className="sr-only" />
            </label>
            <label className={`${buttonClass} focus-within:outline focus-within:outline-emerald-400 has-[:disabled]:opacity-50`}>
              {clip ? 'Grabar otro video' : 'Grabar video'}
              <input type="file" accept="video/*" capture="environment" disabled={personalBusy || clip === undefined} onChange={event => void handlePickFile(event, 'video')} className="sr-only" />
            </label>
            <label className={`${buttonClass} focus-within:outline focus-within:outline-emerald-400 has-[:disabled]:opacity-50`}>
              {clip ? 'Reemplazar video de la galería' : 'Elegir video de la galería'}
              <input type="file" accept="video/*" disabled={personalBusy || clip === undefined} onChange={event => void handlePickFile(event, 'video')} className="sr-only" />
            </label>
            {photo && <button type="button" className={buttonClass} disabled={personalBusy} onClick={() => void removePersonalFile('photo')}>Quitar mi imagen</button>}
            {clip && <button type="button" className={buttonClass} disabled={personalBusy} onClick={() => void removePersonalFile('video')}>Quitar mi video</button>}
            {hasReferences && supportsOfflineExerciseMedia() && (
              <button type="button" className={buttonClass} disabled={referenceBusy} onClick={() => void removeReference()}>
                Quitar descarga del catálogo
              </button>
            )}
          </div>
        </details>
        <p className="text-xs text-zinc-400">Tu imagen y tu video se guardan en este dispositivo.</p>
        {photoSource && (
          <img
            src={photoSource}
            alt={`Mi imagen de ${exercise.name}`}
            onError={() => setPersonalStatus('Este dispositivo no pudo mostrar la imagen guardada.')}
            className="max-h-72 w-full rounded-xl bg-black object-contain"
          />
        )}
        {clipSource && (
          <video
            src={clipSource}
            controls
            playsInline
            preload="metadata"
            onError={() => setPersonalStatus('Este dispositivo no pudo reproducir el video guardado.')}
            aria-label={`Mi video de ${exercise.name}`}
            className="max-h-72 w-full rounded-xl bg-black"
          />
        )}
        <p role="status" className="text-xs text-zinc-300">{personalStatus}</p>
      </section>
    </div>
  );
}
