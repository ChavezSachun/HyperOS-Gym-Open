package com.hyperos.gym;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private float lastTopDp = 0f;
    private float lastBottomDp = 0f;
    private float lastLeftDp = 0f;
    private float lastRightDp = 0f;
    private boolean immersiveModeEnabled = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(GymBackupPlugin.class);
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        if (window != null) {
            // Activar Edge-to-Edge real de borde a borde
            WindowCompat.setDecorFitsSystemWindows(window, false);

            // Soportar cualquier tipo de muesca, gota, agujero de cámara o Dynamic Island
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                WindowManager.LayoutParams lp = window.getAttributes();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
                } else {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                }
                window.setAttributes(lp);
            }

            // Barras de sistema 100% transparentes con iconos claros sobre fondo oscuro #09090b
            window.setStatusBarColor(Color.TRANSPARENT);
            window.setNavigationBarColor(Color.TRANSPARENT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                window.setNavigationBarContrastEnforced(false);
                window.setStatusBarContrastEnforced(false);
            }

            WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
            if (controller != null) {
                controller.setAppearanceLightStatusBars(false);
                controller.setAppearanceLightNavigationBars(false);
            }

            setupWindowInsetsListener(window.getDecorView());
        }

        registerJsBridge();
    }

    private void setupWindowInsetsListener(View decorView) {
        ViewCompat.setOnApplyWindowInsetsListener(decorView, (v, insets) -> {
            // Leer barras visibles del sistema + recortes físicos de cámara (incluso si están ocultos en inmersivo)
            Insets sysBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            Insets cutout = insets.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());

            float density = getResources().getDisplayMetrics().density;
            if (density <= 0f) {
                density = 1f;
            }

            int topPx = Math.max(sysBars.top, cutout.top);
            int bottomPx = Math.max(Math.max(sysBars.bottom, cutout.bottom), ime.bottom);
            int leftPx = Math.max(sysBars.left, cutout.left);
            int rightPx = Math.max(sysBars.right, cutout.right);

            lastTopDp = topPx / density;
            lastBottomDp = bottomPx / density;
            lastLeftDp = leftPx / density;
            lastRightDp = rightPx / density;

            injectSafeAreaVars();

            return insets;
        });

        ViewCompat.requestApplyInsets(decorView);
    }

    private void registerJsBridge() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            webView.addJavascriptInterface(new HyperOSNativeBridge(), "HyperOSNative");
        }
    }

    private void injectSafeAreaVars() {
        if (getBridge() == null || getBridge().getWebView() == null) {
            return;
        }
        final WebView webView = getBridge().getWebView();
        final String js = String.format(
            Locale.US,
            "(function(){var r=document.documentElement;if(r){r.style.setProperty('--android-safe-top','%.2fpx');r.style.setProperty('--android-safe-bottom','%.2fpx');r.style.setProperty('--android-safe-left','%.2fpx');r.style.setProperty('--android-safe-right','%.2fpx');}})();",
            lastTopDp, lastBottomDp, lastLeftDp, lastRightDp
        );
        runOnUiThread(() -> webView.evaluateJavascript(js, null));
    }

    private void applyImmersiveMode(boolean enabled) {
        immersiveModeEnabled = enabled;
        runOnUiThread(() -> {
            Window window = getWindow();
            if (window == null) return;
            WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
            if (controller == null) return;

            if (enabled) {
                controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsetsCompat.Type.systemBars());
            } else {
                controller.show(WindowInsetsCompat.Type.systemBars());
            }
            ViewCompat.requestApplyInsets(window.getDecorView());
        });
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveModeEnabled) {
            applyImmersiveMode(true);
        }
    }

    private class HyperOSNativeBridge {
        @JavascriptInterface
        public boolean isNativeAndroid() {
            return true;
        }

        @JavascriptInterface
        public void setImmersiveMode(boolean enabled) {
            applyImmersiveMode(enabled);
        }

        @JavascriptInterface
        public void requestSafeInsets() {
            runOnUiThread(() -> {
                Window window = getWindow();
                if (window != null) {
                    ViewCompat.requestApplyInsets(window.getDecorView());
                }
                injectSafeAreaVars();
            });
        }
    }
}
