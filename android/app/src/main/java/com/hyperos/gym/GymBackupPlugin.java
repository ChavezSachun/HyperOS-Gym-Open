package com.hyperos.gym;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PersistableBundle;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "GymBackup")
public class GymBackupPlugin extends Plugin {
    private byte[] pendingExport;

    @PluginMethod
    public void save(PluginCall call) {
        String text = call.getString("text");
        if (text == null || pendingExport != null) {
            call.reject("Exportación no disponible.");
            return;
        }
        pendingExport = text.getBytes(StandardCharsets.UTF_8);
        // Capacitor persists activity options in a Bundle. Keep the backup out of it.
        call.getData().remove("text");
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("filename", "HyperOS_Respaldo.json"));
        try {
            startActivityForResult(call, intent, "documentChosen");
        } catch (RuntimeException error) {
            pendingExport = null;
            call.reject("No se pudo abrir el selector de archivos.", error);
        }
    }

    @ActivityCallback
    private void documentChosen(PluginCall call, ActivityResult result) {
        bridge.execute(() -> {
            byte[] bytes = pendingExport;
            pendingExport = null;
            if (call == null) return;
            JSObject response = new JSObject();
            if (result.getResultCode() == Activity.RESULT_CANCELED) {
                response.put("saved", false);
                call.resolve(response);
                return;
            }
            Intent data = result.getData();
            Uri uri = data == null ? null : data.getData();
            if (result.getResultCode() != Activity.RESULT_OK || bytes == null || uri == null || !"content".equals(uri.getScheme())) {
                call.reject("Vuelve a exportar el respaldo.");
                return;
            }
            try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException("Archivo no disponible");
                out.write(bytes);
            } catch (IOException | RuntimeException error) {
                call.reject("No se pudo guardar el archivo completo.", error);
                return;
            }
            response.put("saved", true);
            call.resolve(response);
        });
    }

    private ClipboardManager clipboard() {
        return (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
    }

    @PluginMethod
    public void copy(PluginCall call) {
        String text = call.getString("text");
        if (text == null) { call.reject("Respaldo vacío."); return; }
        File file = null;
        try {
            ClipData clip;
            // Large text can exceed Android's Binder transaction limit. A text/plain
            // content URI lets the receiver read the complete clip as a stream.
            if (text.length() > 100000) {
                file = File.createTempFile("hyperos-clip-", ".txt", getContext().getCacheDir());
                try (OutputStream out = new FileOutputStream(file)) {
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
                clip = ClipData.newUri(getContext().getContentResolver(), "HyperOS JSON", uri);
            } else {
                clip = ClipData.newPlainText("HyperOS JSON", text);
            }
            if (Build.VERSION.SDK_INT >= 24) {
                PersistableBundle extras = new PersistableBundle();
                extras.putBoolean("android.content.extra.IS_SENSITIVE", true);
                clip.getDescription().setExtras(extras);
            }
            clipboard().setPrimaryClip(clip);
        } catch (IOException | RuntimeException error) {
            if (file != null) file.delete();
            call.reject("No se pudo copiar el respaldo.", error);
            return;
        }
        File[] older = getContext().getCacheDir().listFiles((dir, name) ->
            name.startsWith("hyperos-clip-") && name.endsWith(".txt"));
        if (older != null) for (File entry : older) if (!entry.equals(file)) entry.delete();
        call.resolve();
    }

    @PluginMethod
    public void paste(PluginCall call) {
        try {
            ClipData clip = clipboard().getPrimaryClip();
            CharSequence text = null;
            if (clip != null && clip.getItemCount() > 0) {
                ClipData.Item item = clip.getItemAt(0);
                text = item.getText();
                Uri uri = item.getUri();
                if (text == null && uri != null && "content".equals(uri.getScheme()) &&
                    (getContext().getPackageName() + ".fileprovider").equals(uri.getAuthority()) &&
                    uri.getPath() != null && uri.getPath().matches("/my_cache_images/hyperos-clip-[0-9]+\\.txt")) {
                    text = item.coerceToText(getContext());
                }
            }
            JSObject response = new JSObject();
            response.put("text", text == null ? "" : text.toString());
            call.resolve(response);
        } catch (RuntimeException error) {
            call.reject("No se pudo leer el portapapeles.", error);
        }
    }
}
