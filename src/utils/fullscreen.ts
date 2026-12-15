/**
 * Puente Universal de Pantalla Completa & Áreas Seguras (Android Nativo + Web/iOS PWA)
 * Licencia MIT
 */

interface HyperOSNativeBridge {
  isNativeAndroid?: () => boolean;
  setImmersiveMode?: (enabled: boolean) => void;
  requestSafeInsets?: () => void;
}

declare global {
  interface Window {
    HyperOSNative?: HyperOSNativeBridge;
  }
}

export const isAndroidNativeEnv = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.HyperOSNative?.isNativeAndroid?.());
};

/**
 * Solicita a Android Nativo recalcular e inyectar inmediatamente
 * las variables CSS --android-safe-top, --android-safe-bottom, etc.
 */
export const syncNativeSafeInsets = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.HyperOSNative?.requestSafeInsets?.();
  } catch (err) {
    console.warn('No se pudo sincronizar safe insets nativos:', err);
  }
};

/**
 * Activa o desactiva el modo pantalla completa inmersiva (oculta barras del sistema en Android
 * o solicita Fullscreen API en navegadores compatibles, preservando siempre la protección del notch/gota).
 */
export const applyImmersiveFullscreen = async (enabled: boolean): Promise<void> => {
  if (typeof window === 'undefined') return;

  // 1. Vía Puente Nativo Android (APK)
  if (window.HyperOSNative?.setImmersiveMode) {
    try {
      window.HyperOSNative.setImmersiveMode(enabled);
      return;
    } catch (err) {
      console.warn('Error al aplicar modo inmersivo nativo:', err);
    }
  }

  // 2. Fallback para Navegadores Web Desktop / Android Chrome (no soportado en iOS Safari sin PWA)
  try {
    const docEl = document.documentElement;
    if (enabled) {
      if (!document.fullscreenElement && docEl.requestFullscreen) {
        await docEl.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      }
    }
  } catch {
    // Silencioso en entornos que bloquean fullscreen sin gesto directo
  }
};
