import { useRef, useCallback } from 'react';
import type React from 'react';

interface TouchPoint {
  x: number;
  y: number;
}

/**
 * Hook de grado industrial para diferenciar un toque limpio (Tap/Click)
 * de un desplazamiento táctil (Scroll/Drag) en listas, galerías y carruseles móviles.
 * Previene selecciones accidentales al deslizar el dedo sobre tarjetas interactivas.
 */
export function useTouchScrollGuard(moveThresholdPx: number = 10) {
  const startPointRef = useRef<TouchPoint | null>(null);
  const didScrollRef = useRef<boolean>(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handleTouchStart = useCallback((
    e: React.TouchEvent,
    onLongPress?: () => void,
    longPressDelayMs: number = 480
  ) => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    clearLongPress();

    didScrollRef.current = false;
    if (e.touches && e.touches.length > 0) {
      startPointRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }

    if (onLongPress) {
      longPressTimerRef.current = setTimeout(() => {
        if (!didScrollRef.current) {
          didScrollRef.current = true;
          onLongPress();
        }
      }, longPressDelayMs);
    }
  }, [clearLongPress]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!startPointRef.current || !e.touches || e.touches.length === 0) return;

    const dx = e.touches[0].clientX - startPointRef.current.x;
    const dy = e.touches[0].clientY - startPointRef.current.y;
    const distance = Math.hypot(dx, dy);

    if (distance > moveThresholdPx) {
      didScrollRef.current = true;
      clearLongPress();
    }
  }, [moveThresholdPx, clearLongPress]);

  const handleTouchEnd = useCallback(() => {
    clearLongPress();
    startPointRef.current = null;

    if (didScrollRef.current) {
      resetTimerRef.current = setTimeout(() => {
        didScrollRef.current = false;
      }, 220);
    }
  }, [clearLongPress]);

  const handleTouchCancel = useCallback(() => {
    clearLongPress();
    startPointRef.current = null;
    didScrollRef.current = true;
    resetTimerRef.current = setTimeout(() => {
      didScrollRef.current = false;
    }, 220);
  }, [clearLongPress]);

  const shouldCancelClick = useCallback((e?: React.MouseEvent): boolean => {
    if (didScrollRef.current) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      didScrollRef.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    shouldCancelClick,
  };
}
