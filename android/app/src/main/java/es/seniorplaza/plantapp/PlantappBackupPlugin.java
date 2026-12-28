package es.seniorplaza.plantapp;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Exportación real de la copia de seguridad en Android.
 *
 * Antes la web usaba un enlace de descarga (a.download) dentro de la APK:
 * el WebView no guardaba nada visible y aun así salía «Copia exportada.».
 * Ahora se abre el selector nativo de guardar archivo (Storage Access
 * Framework, ACTION_CREATE_DOCUMENT): David elige carpeta (Descargas,
 * Drive…) y el JSON solo se da por guardado cuando la escritura termina.
 * Si cancela el selector, se resuelve con saved=false y sin aviso.
 *
 * La web llama: Capacitor.Plugins.PlantappBackup.saveBackup({ fileName, contents })
 */
@CapacitorPlugin(name = "PlantappBackup")
public class PlantappBackupPlugin extends Plugin {

    private boolean saving = false;

    @PluginMethod
    public void saveBackup(PluginCall call) {
        String fileName = call.getString("fileName", "plantapp-copia.json");
        String contents = call.getString("contents", null);
        if (contents == null) {
            call.reject("No hay copia que guardar");
            return;
        }
        if (saving) {
            call.reject("Ya hay una copia guardándose");
            return;
        }
        saving = true;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        startActivityForResult(call, intent, "saveBackupResult");
    }

    @ActivityCallback
    private void saveBackupResult(PluginCall call, ActivityResult result) {
        saving = false;
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data != null ? data.getData() : null;
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            // Cancelado en el selector: ni éxito ni error.
            JSObject ret = new JSObject();
            ret.put("saved", false);
            ret.put("canceled", true);
            call.resolve(ret);
            return;
        }
        String contents = call.getString("contents", "");
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (out == null) throw new IllegalStateException("Sin destino de escritura");
            out.write(contents.getBytes(StandardCharsets.UTF_8));
            out.flush();
        } catch (Exception e) {
            call.reject("No se pudo guardar la copia", e);
            return;
        }
        JSObject ret = new JSObject();
        ret.put("saved", true);
        call.resolve(ret);
    }
}
