package es.seniorplaza.plantapp;

import android.content.Context;
import android.content.SharedPreferences;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

/**
 * Puente mínimo web -> widget, sin dependencias nuevas.
 *
 * La web llama:
 *   window.Capacitor.Plugins.PlantappWidget.saveWidgetData({ json: JSON.stringify({...}) })
 *
 * Guarda el JSON en SharedPreferences y refresca el widget al momento.
 * El AppWidgetProvider no puede leer el localStorage de la WebView, por eso
 * la web empuja aquí el resumen ya calculado.
 */
@CapacitorPlugin(name = "PlantappWidget")
public class PlantappWidgetPlugin extends Plugin {

    @PluginMethod
    public void saveWidgetData(PluginCall call) {
        String json = call.getString("json");

        // Tolerante: si llega el objeto directamente (sin envolver en "json"),
        // se guarda tal cual.
        if ((json == null || json.isEmpty()) && call.getData() != null
                && call.getData().has("dueCount")) {
            json = call.getData().toString();
        }

        if (json == null || json.isEmpty()) {
            call.reject("Falta el parámetro json");
            return;
        }

        try {
            // Validar que es JSON antes de guardarlo.
            new JSONObject(json);
        } catch (Exception e) {
            call.reject("json no es un JSON válido", e);
            return;
        }

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
                PlantappWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(PlantappWidgetProvider.KEY_DATA, json).apply();

        PlantappWidgetProvider.updateAll(context);

        call.resolve();
    }
}
