package es.seniorplaza.plantapp;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Widget de pantalla de inicio de Plantapp.
 *
 * Lee el resumen que la parte web guarda a través de PlantappWidgetPlugin
 * (SharedPreferences "plantapp-widget", clave "widget-data", un JSON con
 * dueCount / dueNames / total / updatedAt) y muestra cuántas plantas toca
 * cuidar hoy (riego o polvo). No puede leer el localStorage de la WebView, de ahí el puente.
 */
public class PlantappWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "plantapp-widget";
    public static final String KEY_DATA = "widget-data";
    private static final int MAX_NAMES = 4;

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    /** Refresca todas las instancias del widget (lo llama el plugin al guardar). */
    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, PlantappWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, manager, id);
        }
    }

    private static void updateWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_plantapp);

        String status;
        String names;

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String json = prefs.getString(KEY_DATA, null);

        if (json == null || json.isEmpty()) {
            status = "Abre Plantapp para empezar";
            names = "Aquí verás los riegos de hoy";
        } else {
            try {
                JSONObject data = new JSONObject(json);
                int dueCount = data.optInt("dueCount", 0);
                int total = data.optInt("total", 0);
                JSONArray dueNames = data.optJSONArray("dueNames");

                if (dueCount <= 0) {
                    status = "Todo regado hoy \u2713";
                    names = total == 1 ? "1 planta al día" : total + " plantas al día";
                    if (total <= 0) {
                        names = "Sin plantas todavía";
                    }
                } else {
                    status = dueCount == 1
                            ? "1 planta por cuidar hoy"
                            : dueCount + " plantas por cuidar hoy";
                    StringBuilder sb = new StringBuilder();
                    int shown = 0;
                    if (dueNames != null) {
                        for (int i = 0; i < dueNames.length() && shown < MAX_NAMES; i++) {
                            String name = dueNames.optString(i, "").trim();
                            if (name.isEmpty()) {
                                continue;
                            }
                            if (shown > 0) {
                                sb.append(" \u00B7 ");
                            }
                            sb.append(name);
                            shown++;
                        }
                    }
                    int remaining = dueCount - shown;
                    if (remaining > 0 && shown > 0) {
                        sb.append(" y ").append(remaining).append(" más");
                    }
                    names = sb.toString();
                }
            } catch (Exception e) {
                status = "Abre Plantapp para actualizar";
                names = "";
            }
        }

        views.setTextViewText(R.id.widget_status, status);
        views.setTextViewText(R.id.widget_names, names);

        // Toque en el widget: abrir la app.
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, appWidgetId, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        manager.updateAppWidget(appWidgetId, views);
    }
}
