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
 * La web llama: Capacitor.Plugins.PlantappIcon.setIcon({ icon: 'blanco' | 'oliva' })
 */
@CapacitorPlugin(name = "PlantappIcon")
public class PlantappIconPlugin extends Plugin {

    private static final String ALIAS_BLANCO = "es.seniorplaza.plantapp.IconBlanco";
    private static final String ALIAS_OLIVA = "es.seniorplaza.plantapp.IconOliva";

    @PluginMethod
    public void setIcon(PluginCall call) {
        String icon = call.getString("icon", "oliva");
        boolean oliva = "oliva".equals(icon);
        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        try {
            pm.setComponentEnabledSetting(
                    new ComponentName(context, ALIAS_OLIVA),
                    oliva ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                          : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP);
            pm.setComponentEnabledSetting(
                    new ComponentName(context, ALIAS_BLANCO),
                    oliva ? PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                          : PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                    PackageManager.DONT_KILL_APP);
            JSObject ret = new JSObject();
            ret.put("icon", oliva ? "oliva" : "blanco");
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("No se pudo cambiar el icono", e);
        }
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        int state = pm.getComponentEnabledSetting(new ComponentName(context, ALIAS_OLIVA));
        JSObject ret = new JSObject();
        ret.put("icon", state == PackageManager.COMPONENT_ENABLED_STATE_DISABLED ? "blanco" : "oliva");
        call.resolve(ret);
    }
}
