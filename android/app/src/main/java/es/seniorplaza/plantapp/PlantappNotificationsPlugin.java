package es.seniorplaza.plantapp;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

/** Puente web -> resumen de riego nativo con acciones Regar / Posponer. */
@CapacitorPlugin(name = "PlantappNotifications")
public class PlantappNotificationsPlugin extends Plugin {

    @PluginMethod
    public void syncCare(PluginCall call) {
        try {
            PlantappNotificationReceiver.syncCare(getContext(),
                    new JSONArray(call.getString("json", "[]")));
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudieron programar los avisos de riego", e);
        }
    }

    @PluginMethod
    public void scheduleTest(PluginCall call) {
        try {
            Integer delay = call.getInt("delayMs", 3000);
            PlantappNotificationReceiver.scheduleTest(getContext(),
                    new JSONObject(call.getString("json", "{}")), delay == null ? 3000 : delay);
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo lanzar la notificación de prueba", e);
        }
    }

    @PluginMethod
    public void consumeActions(PluginCall call) {
        JSObject result = new JSObject();
        result.put("json", PlantappNotificationReceiver.consumeQueue(getContext()));
        call.resolve(result);
    }
}
