import type { Exercise } from '../types';
import { isLegacyCatalogPhoto } from './exerciseMedia';

const CACHE_NAME = 'hyperos-exercise-media-v1';
const MAX_REFERENCE_BYTES = 8 * 1024 * 1024;
const MAX_BATCH_BYTES = 128 * 1024 * 1024;

export function supportsOfflineExerciseMedia(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

export function getExerciseMediaUrls(exercise: Exercise, thumbnailOnly = false): string[] {
  const urls = [...(exercise.imageUrls ?? [])];
  if (!thumbnailOnly && exercise.gifUrl) urls.push(exercise.gifUrl);

  const validUrls = urls.flatMap(value => {
    try {
      const url = new URL(value, window.location.href);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return [];
      if (isLegacyCatalogPhoto(url)) return [];
      if (thumbnailOnly && /\.gif$/i.test(url.pathname)) return [];
      url.hash = '';
      return [url.href];
    } catch {
      return [];
    }
  });
  return thumbnailOnly ? validUrls.slice(0, 1) : [...new Set(validUrls)];
}

export async function getCachedExerciseMedia(source: string): Promise<Blob | undefined> {
  if (!supportsOfflineExerciseMedia()) return;
  const response = await window.caches.match(source, { cacheName: CACHE_NAME, ignoreVary: true });
  if (response?.ok) return response.blob();
}

export async function listCachedExerciseMedia(): Promise<Set<string>> {
  if (!supportsOfflineExerciseMedia() || !await window.caches.has(CACHE_NAME)) return new Set();
  const cache = await window.caches.open(CACHE_NAME);
  return new Set((await cache.keys()).map(request => request.url));
}

// Serialize downloads and releases, including across tabs where Web Locks is available.
let pendingChange: Promise<unknown> = Promise.resolve();

function changeCache<T>(operation: () => Promise<T>): Promise<T> {
  const result: Promise<T> = pendingChange.then(async () => {
    if (!supportsOfflineExerciseMedia()) throw new Error('Caché sin conexión no disponible');
    if (navigator.locks) return await navigator.locks.request<Promise<T>>(CACHE_NAME, operation);
    return await operation();
  });
  pendingChange = result.catch(() => undefined);
  return result;
}

export function downloadExerciseMedia(
  exercises: Exercise[],
  onProgress: (processed: number, total: number) => void
): Promise<{ cachedCount: number; totalUrls: number }> {
  const urls = [...new Set(exercises.flatMap(exercise => getExerciseMediaUrls(exercise)))];
  return changeCache(async () => {
    const cache = await window.caches.open(CACHE_NAME);
    let cachedCount = 0;
    let batchBytes = 0;
    let processed = 0;
    onProgress(0, urls.length);

    for (let start = 0; start < urls.length; start += 4) {
      await Promise.all(urls.slice(start, start + 4).map(async url => {
        try {
          const existing = await cache.match(url, { ignoreVary: true });
          if (!existing?.ok) {
            const source = new URL(url);
            if (source.protocol !== 'https:' || source.username || source.password || batchBytes >= MAX_BATCH_BYTES) {
              throw new Error('La referencia no cumple los requisitos de descarga');
            }
            const response = await fetch(source, {
              mode: 'cors',
              credentials: 'omit',
              redirect: 'error',
              referrerPolicy: 'no-referrer',
              cache: 'no-store',
              signal: AbortSignal.timeout?.(15000)
            });
            if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
              throw new Error('Referencia no disponible como imagen');
            }
            const reader = response.body?.getReader();
            if (!reader) throw new Error('La referencia está vacía');
            const chunks: Uint8Array<ArrayBuffer>[] = [];
            let size = 0;
            try {
              for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                size += value.byteLength;
                if (size > MAX_REFERENCE_BYTES || batchBytes + size > MAX_BATCH_BYTES) {
                  await reader.cancel();
                  throw new Error('La referencia supera el límite de descarga');
                }
                chunks.push(Uint8Array.from(value));
              }
            } finally {
              reader.releaseLock();
            }
            if (!size || batchBytes + size > MAX_BATCH_BYTES) throw new Error('Descarga incompleta');
            batchBytes += size;
            const image = new Blob(chunks, { type: response.headers.get('content-type') ?? '' });
            await cache.put(url, new Response(image));
          }
          cachedCount++;
        } catch {
          // Keep completed downloads and report partial results for retry.
        }
        processed++;
        onProgress(processed, urls.length);
      }));
    }

    return { cachedCount, totalUrls: urls.length };
  });
}

export function releaseExerciseMedia(exercises?: Exercise[]): Promise<void> {
  return changeCache(async () => {
    if (!exercises) {
      await window.caches.delete(CACHE_NAME);
      return;
    }
    if (!await window.caches.has(CACHE_NAME)) return;
    const cache = await window.caches.open(CACHE_NAME);
    const urls = new Set(exercises.flatMap(exercise => getExerciseMediaUrls(exercise)));
    for (const request of await cache.keys()) {
      if (urls.has(request.url)) await cache.delete(request, { ignoreVary: true });
    }
  });
}
