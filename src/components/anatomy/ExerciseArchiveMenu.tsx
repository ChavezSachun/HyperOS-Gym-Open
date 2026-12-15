import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ellipsis } from 'lucide-react';

interface ExerciseArchiveMenuProps {
  exerciseName: string;
  archived: boolean;
  disabled: boolean;
  onAction: () => void;
}

export function ExerciseArchiveMenu({ exerciseName, archived, disabled, onAction }: ExerciseArchiveMenuProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const popupId = useId();
  const [position, setPosition] = useState<{ right: number; top?: number; bottom?: number }>();

  useEffect(() => {
    if (!position) return;
    action.current?.focus({ preventScroll: true });

    const close = () => {
      setPosition(undefined);
      trigger.current?.focus({ preventScroll: true });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [position]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`Opciones de ${exerciseName}`}
        aria-expanded={Boolean(position)}
        aria-controls={position ? popupId : undefined}
        disabled={disabled}
        onClick={event => {
          event.stopPropagation();
          const anchor = event.currentTarget.getBoundingClientRect();
          const height = window.innerHeight;
          setPosition({
            right: Math.max(8, window.innerWidth - anchor.right),
            ...(anchor.bottom + 64 > height ? { bottom: height - anchor.top + 4 } : { top: anchor.bottom + 4 })
          });
        }}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-700 text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
      >
        <Ellipsis className="h-5 w-5" aria-hidden="true" />
      </button>

      {position && createPortal(
        <div
          className="fixed inset-0 z-[70] touch-none"
          onClick={event => {
            event.stopPropagation();
            setPosition(undefined);
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <div id={popupId} className="absolute w-40 rounded-xl border border-zinc-700 bg-zinc-900 p-1 shadow-xl" style={position}>
            <button
              ref={action}
              type="button"
              disabled={disabled}
              onClick={event => {
                event.stopPropagation();
                setPosition(undefined);
                onAction();
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-100 hover:bg-zinc-800 focus-visible:outline focus-visible:outline-emerald-400"
            >
              {archived ? 'Restaurar' : 'Archivar'}
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
