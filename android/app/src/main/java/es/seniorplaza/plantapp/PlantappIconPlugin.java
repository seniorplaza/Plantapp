package es.seniorplaza.plantapp;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Iconos alternativos reales de Android mediante activity-alias.
 * La web llama: Capacitor.Plugins.PlantappIcon.setIcon({ icon: 'oliva' | 'blanco' |
 * 'risograph-verde' | 'risograph-blanco' })
 * 'oliva' (verde original) es el icono principal de la app.
 */
@CapacitorPlugin(name = "PlantappIcon")
public class PlantappIconPlugin extends Plugin {

    private static final String[] IDS = {"oliva", "blanco", "risograph-verde", "risograph-blanco"};
    private static final String[] ALIASES = {
            "es.seniorplaza.plantapp.IconOliva",
            "es.seniorplaza.plantapp.IconBlanco",
            "es.seniorplaza.plantapp.IconRisographVerde",
            "es.seniorplaza.plantapp.IconRisographBlanco"
    };

    private static int indexOf(String icon) {
        for (int i = 0; i < IDS.length; i++) {
            if (IDS[i].equals(icon)) return i;
        }
        return 0;
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        int selected = indexOf(call.getString("icon", "oliva"));
        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        try {
            for (int i = 0; i < ALIASES.length; i++) {
                pm.setComponentEnabledSetting(
                        new ComponentName(context, ALIASES[i]),
                        i == selected ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                                      : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                        PackageManager.DONT_KILL_APP);
            }
            JSObject ret = new JSObject();
            ret.put("icon", IDS[selected]);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("No se pudo cambiar el icono", e);
        }
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        String current = "oliva";
        for (int i = 0; i < ALIASES.length; i++) {
            int state = pm.getComponentEnabledSetting(new ComponentName(context, ALIASES[i]));
            if (state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                current = IDS[i];
                break;
            }
        }
        JSObject ret = new JSObject();
        ret.put("icon", current);
        call.resolve(ret);
    }
}
