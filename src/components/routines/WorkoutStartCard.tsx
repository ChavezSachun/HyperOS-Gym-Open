import { CalendarCheck, Play } from 'lucide-react';
import type { Routine, RoutineDay, WorkoutSession } from '../../types';

interface WorkoutStartCardProps {
  routine?: Routine;
  isRotational: boolean;
  activeSession: WorkoutSession | null;
  onStartDay: (routine: Routine, day: RoutineDay) => void;
  onResume: () => void;
}

const actionClass = 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-emerald-400 sm:w-auto';
const dayFormat = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' });

export function WorkoutStartCard({ routine, isRotational, activeSession, onStartDay, onResume }: WorkoutStartCardProps) {
  const today = new Date();
  const weekday = today.getDay();
  const trainingDays = routine?.days.filter(day => day.exercises.length > 0) ?? [];
  const scheduledDays = trainingDays.flatMap(day => {
    const scheduledWeekday = day.dayOfWeek;
    if (scheduledWeekday === undefined || scheduledWeekday < 0 || scheduledWeekday > 6) return [];
    return [{ day, offset: (scheduledWeekday - weekday + 7) % 7 }];
  });
  const needsCycleSelection = trainingDays.length > 0 && (isRotational || scheduledDays.length === 0);
  const todaySessions = scheduledDays.filter(({ offset }) => offset === 0).map(({ day }) => day);
  const todaySession = !needsCycleSelection && todaySessions.length === 1 ? todaySessions[0] : undefined;
  const sessionChoices = needsCycleSelection ? trainingDays : todaySessions.length > 1 ? todaySessions : [];
  const isRestDay = !needsCycleSelection && todaySessions.length === 0 && scheduledDays.length > 0;
  const nextOffset = isRestDay ? Math.min(...scheduledDays.map(({ offset }) => offset)) : 0;
  const nextDate = new Date(today);
  nextDate.setDate(today.getDate() + nextOffset);

  if (!activeSession && !routine) return null;

  let title = 'Entrenamiento de hoy';
  if (activeSession) title = 'Entrenamiento en curso';
  else if (isRestDay) title = 'Día de descanso';
  else if (needsCycleSelection) title = 'Sesiones de la rutina';
  else if (!trainingDays.length) title = 'Rutina activa';

  return (
    <section aria-labelledby="workout-start-title" className="space-y-3 rounded-3xl border border-emerald-500/30 bg-zinc-900 p-4 shadow-lg sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="capitalize">{dayFormat.format(today)}</span>
          </p>
          <h2 id="workout-start-title" className="break-words text-lg font-extrabold text-zinc-100">
            {title}
          </h2>
          <p className="break-words text-sm text-zinc-300">{activeSession?.name ?? routine?.name}</p>
          {!activeSession && routine && todaySession && (
            <p className="break-words text-sm font-semibold text-zinc-100">
              {!/^día\s+\d/i.test(todaySession.name) && `Día ${routine.days.indexOf(todaySession) + 1} · `}{todaySession.name}
            </p>
          )}
        </div>

        {activeSession ? (
          <button type="button" className={actionClass} onClick={onResume}>
            <Play className="h-4 w-4 shrink-0" aria-hidden="true" /> Continuar entrenamiento
          </button>
        ) : routine && todaySession ? (
          <button type="button" className={actionClass} onClick={() => onStartDay(routine, todaySession)}>
            <Play className="h-4 w-4 shrink-0" aria-hidden="true" /> Empezar entrenamiento
          </button>
        ) : null}
      </div>

      {!activeSession && isRestDay && (
        <details className="rounded-xl border border-zinc-700 bg-zinc-950/60 px-3 py-2">
          <summary className="cursor-pointer py-1 text-sm font-semibold text-emerald-300">Ver próxima sesión</summary>
          <p className="mt-2 text-xs capitalize text-zinc-400">{dayFormat.format(nextDate)}</p>
          <ul className="mt-1 space-y-1 break-words text-sm font-medium text-zinc-200">
            {scheduledDays.filter(({ offset }) => offset === nextOffset).map(({ day }) => <li key={day.id}>{day.name}</li>)}
          </ul>
        </details>
      )}

      {!activeSession && routine && sessionChoices.length > 0 && (
        <details className="rounded-xl border border-zinc-700 bg-zinc-950/60 px-3 py-2">
          <summary className="cursor-pointer py-1 text-sm font-semibold text-emerald-300">Elegir sesión</summary>
          <ul className="mt-2 space-y-1">
            {sessionChoices.map(day => (
              <li key={day.id}>
                <button
                  type="button"
                  onClick={() => onStartDay(routine, day)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm text-zinc-200 hover:bg-zinc-800"
                >
                  <span className="min-w-0 break-words">{day.name}</span>
                  <Play className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {!activeSession && trainingDays.length === 0 && (
        <p className="text-sm text-zinc-400">La rutina no tiene ejercicios programados.</p>
      )}
    </section>
  );
}
