import { useEffect, useState } from 'react';
import { getCachedExerciseMedia } from '../utils/offlineExerciseMedia';

export function useExerciseMediaSource(url?: string): string | undefined {
  const [resolved, setResolved] = useState<{ url: string; source: string }>();

  useEffect(() => {
    if (!url) return;
    let active = true;
    let objectUrl: string | undefined;

    void getCachedExerciseMedia(url).catch(() => undefined).then(blob => {
      if (!active) return;
      if (blob?.size) objectUrl = URL.createObjectURL(blob);
      setResolved({ url, source: objectUrl ?? url });
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  return resolved?.url === url ? resolved?.source : undefined;
}
