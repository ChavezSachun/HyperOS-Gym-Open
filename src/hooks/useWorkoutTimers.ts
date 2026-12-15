import { useState, useEffect, useRef, useCallback } from 'react';
import { soundFx } from '../utils/audio';
import type { ActiveRestTimer } from '../types';

const REST_TIMER_STORAGE_KEY = 'hyperos_active_rest_timer';

export function useWorkoutTimers(sessionStartedAt: number | null) {
  // ==================== CRONÓMETRO GLOBAL RESILIENTE ====================
  const [elapsedSessionSeconds, setElapsedSessionSeconds] = useState<number>(0);
  const [isExcessiveDuration, setIsExcessiveDuration] = useState<boolean>(false);

  useEffect(() => {
    if (!sessionStartedAt) {
      setElapsedSessionSeconds(0);
      setIsExcessiveDuration(false);
      return;
    }

    const updateGlobalTimer = () => {
      const now = Date.now();
      const deltaSeconds = Math.max(0, Math.floor((now - sessionStartedAt) / 1000));
      setElapsedSessionSeconds(deltaSeconds);

      // Si supera las 3.5 horas (12600 segundos), activar detección de sesión olvidada
      if (deltaSeconds > 12600) {
        setIsExcessiveDuration(true);
      }
    };

    updateGlobalTimer();
    const interval = setInterval(updateGlobalTimer, 1000);
    return () => clearInterval(interval);
  }, [sessionStartedAt]);

  // ==================== TEMPORIZADOR DE DESCANSO RESILIENTE ====================
  const [restTimer, setRestTimer] = useState<ActiveRestTimer | null>(() => {
    try {
      const saved = localStorage.getItem(REST_TIMER_STORAGE_KEY);
      if (saved) {
        const parsed: ActiveRestTimer = JSON.parse(saved);
        const elapsed = Math.floor((Date.now() - parsed.startedAt) / 1000);
        if (elapsed < parsed.targetSeconds && parsed.active) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error al restaurar temporizador de descanso:', e);
    }
    return null;
  });

  const [remainingRestSeconds, setRemainingRestSeconds] = useState<number>(0);
  const lastPlayedTickRef = useRef<number>(-1);

  // Iniciar temporizador de descanso
  const startRestTimer = useCallback((seconds: number, exerciseName?: string, setNumber?: number) => {
    const newTimer: ActiveRestTimer = {
      startedAt: Date.now(),
      targetSeconds: seconds,
      exerciseName,
      setNumber,
      active: true
    };
    try {
      localStorage.setItem(REST_TIMER_STORAGE_KEY, JSON.stringify(newTimer));
    } catch (e) {}
    setRestTimer(newTimer);
    setRemainingRestSeconds(seconds);
    lastPlayedTickRef.current = -1;
  }, []);

  // Ajustes rápidos (+15s / -15s)
  const adjustRestTimer = useCallback((adjustmentSeconds: number) => {
    setRestTimer(prev => {
      if (!prev || !prev.active) return null;
      const newTarget = Math.max(5, prev.targetSeconds + adjustmentSeconds);
      const updated: ActiveRestTimer = {
        ...prev,
        targetSeconds: newTarget
      };
      try {
        localStorage.setItem(REST_TIMER_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  // Detener / Cancelar descanso
  const stopRestTimer = useCallback(() => {
    try {
      localStorage.removeItem(REST_TIMER_STORAGE_KEY);
    } catch (e) {}
    setRestTimer(null);
    setRemainingRestSeconds(0);
    lastPlayedTickRef.current = -1;
  }, []);

  // Loop de actualización y efectos sonoros del temporizador de descanso
  useEffect(() => {
    if (!restTimer || !restTimer.active) {
      setRemainingRestSeconds(0);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - restTimer.startedAt) / 1000);
      const remaining = Math.max(0, restTimer.targetSeconds - elapsed);

      setRemainingRestSeconds(remaining);

      // Efectos de sonido en los últimos 3 segundos (3, 2, 1)
      if (remaining <= 3 && remaining > 0 && lastPlayedTickRef.current !== remaining) {
        lastPlayedTickRef.current = remaining;
        soundFx.playCountdownTick();
      }

      // Finalización del descanso
      if (remaining === 0) {
        if (lastPlayedTickRef.current !== 0) {
          lastPlayedTickRef.current = 0;
          soundFx.playTimerComplete();
          // Vibración háptica intensa para uso en celular dentro del gimnasio
          try {
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate([250, 100, 250, 100, 400]);
            }
          } catch {}
          // Notificación local en segundo plano si el atleta está en otra app (ej. Spotify)
          try {
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              new Notification('⚡ ¡Descanso Completado! — HyperOS', {
                body: restTimer.exerciseName
                  ? `Listo para tu siguiente serie en ${restTimer.exerciseName}`
                  : 'Es momento de iniciar tu siguiente serie efectiva.',
                silent: false
              });
            }
          } catch {}
        }
        stopRestTimer();
      }
    }, 500);

    return () => clearInterval(interval);
  }, [restTimer, stopRestTimer]);

  return {
    elapsedSessionSeconds,
    isExcessiveDuration,
    setIsExcessiveDuration,
    restTimer,
    remainingRestSeconds,
    startRestTimer,
    adjustRestTimer,
    stopRestTimer
  };
}
