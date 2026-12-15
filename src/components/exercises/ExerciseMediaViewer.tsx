import { useEffect, useMemo, useState } from 'react';
import { Activity, Dumbbell, Pause, Play } from 'lucide-react';
import type { Exercise } from '../../types';
import { useExerciseMediaSource } from '../../hooks/useExerciseMediaSource';
import { getExerciseMediaUrls } from '../../utils/offlineExerciseMedia';

interface ExerciseMediaViewerProps {
  exercise: Exercise;
  size?: 'sm' | 'md' | 'lg';
  autoAnimate?: boolean;
  animateOnHover?: boolean;
  className?: string;
}

interface ReferenceFrameProps {
  url: string;
  label: string;
  visible: boolean;
  thumbnail: boolean;
  onLoad: () => void;
  onError: () => void;
}

function ReferenceFrame({ url, label, visible, thumbnail, onLoad, onError }: ReferenceFrameProps) {
  const source = useExerciseMediaSource(url);
  if (!source) return null;

  return (
    <img
      src={source}
      alt={visible ? label : ''}
      aria-hidden={!visible}
      loading={thumbnail ? 'lazy' : 'eager'}
      onLoad={onLoad}
      onError={onError}
      className={'pointer-events-none absolute inset-0 h-full w-full ' +
        (thumbnail ? 'object-cover' : 'rounded-2xl object-contain p-2 sm:p-3') +
        (visible ? '' : ' invisible')}
    />
  );
}

/** Visor de referencias visuales del ejercicio. */
export function ExerciseMediaViewer({
  exercise,
  size = 'md',
  autoAnimate = false,
  animateOnHover = true,
  className = ''
}: ExerciseMediaViewerProps) {
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(autoAnimate);
  const [frameStatus, setFrameStatus] = useState<Record<string, 'loaded' | 'failed'>>({});
  const thumbnail = size === 'sm';
  const frames = useMemo(() => getExerciseMediaUrls(exercise, thumbnail), [exercise, thumbnail]);
  const loadedFrames = frames.filter(url => frameStatus[url] === 'loaded');
  const frameCount = loadedFrames.length;
  const activeFrame = loadedFrames[activeFrameIndex % Math.max(1, frameCount)];
  const allFailed = frames.length > 0 && frames.every(url => frameStatus[url] === 'failed');
  const shouldAnimate = !thumbnail && (isPlaying || (animateOnHover && isHovered));

  useEffect(() => {
    if (!shouldAnimate || frameCount < 2) {
      setActiveFrameIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveFrameIndex(previous => (previous + 1) % frameCount);
    }, isHovered ? 650 : 1100);
    return () => window.clearInterval(timer);
  }, [shouldAnimate, frameCount, isHovered]);

  const sizeClass = size === 'lg' ? 'h-72 w-full sm:h-80' : 'h-52 w-full max-w-sm sm:h-60';

  return (
    <div
      onMouseEnter={thumbnail ? undefined : () => setIsHovered(true)}
      onMouseLeave={thumbnail ? undefined : () => setIsHovered(false)}
      className={'relative flex select-none items-center justify-center overflow-hidden bg-zinc-950 ' +
        (thumbnail ? 'h-full w-full rounded-xl' : 'rounded-3xl border border-zinc-800 shadow-2xl ' + sizeClass) + ' ' + className}
    >
      {frames.map(url => (
        <ReferenceFrame
          key={url}
          url={url}
          label={exercise.name}
          visible={activeFrame === url}
          thumbnail={thumbnail}
          onLoad={() => setFrameStatus(previous => previous[url] === 'loaded' ? previous : { ...previous, [url]: 'loaded' })}
          onError={() => setFrameStatus(previous => previous[url] === 'failed' ? previous : { ...previous, [url]: 'failed' })}
        />
      ))}

      {!activeFrame && (thumbnail ? (
        <Dumbbell className="h-4 w-4 text-zinc-400" aria-hidden="true" />
      ) : (
        <div className="flex flex-col items-center gap-2 px-4 text-center text-xs text-zinc-400">
          <Activity className="h-6 w-6" aria-hidden="true" />
          <span>{!frames.length ? 'Este ejercicio aún no tiene referencia' : allFailed ? 'Referencia no disponible. Revisa tu conexión.' : 'Cargando referencia…'}</span>
        </div>
      ))}

      {!thumbnail && frameCount > 1 && (
        <button
          type="button"
          onClick={event => {
            event.stopPropagation();
            setIsPlaying(previous => !previous);
          }}
          className="absolute right-3 bottom-3 rounded-xl border border-zinc-700 bg-zinc-900/90 p-2 text-zinc-200 hover:bg-zinc-800"
          aria-label={isPlaying ? 'Pausar animación' : 'Reproducir animación'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}
