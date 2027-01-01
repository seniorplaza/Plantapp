package es.seniorplaza.plantapp;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Resumen de riego con acciones «Regar» y «Posponer» sin abrir la app.
 * Las acciones de Capacitor abren la actividad, por eso este resumen lo
 * programa y lo pinta código nativo: la acción llega a este receptor en
 * segundo plano, se encola para volcarla a los datos al abrir la app,
 * el aviso se cancela y el siguiente se reprograma al momento
 * (Posponer: mañana a la misma hora; Regar: cada planta a su ciclo).
 */
public class PlantappNotificationReceiver extends BroadcastReceiver {
    static final String PREFS = "plantapp_notifications";
    static final String KEY_SUMMARIES = "care_summaries";
    static final String KEY_QUEUE = "pending_actions";
    static final String ACTION_ALARM = "es.seniorplaza.plantapp.CARE_ALARM";
    static final String ACTION_DO = "es.seniorplaza.plantapp.CARE_ACTION";
    private static final String CHANNEL = "plantapp";

    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            String summaryJson = intent.getStringExtra("summary");
            if (summaryJson == null) return;
            JSONObject summary = new JSONObject(summaryJson);
            if (ACTION_DO.equals(intent.getAction())) {
                handleAction(context, summary, intent.getStringExtra("do"));
            } else {
                showNotification(context, summary);
            }
        } catch (Exception ignored) {
            // Una notificación nunca debe tumbar la app.
        }
    }

    /* ---------- Programación ---------- */

    static void syncCare(Context context, JSONArray summaries) throws Exception {
        SharedPreferences prefs = prefs(context);
        JSONArray old = new JSONArray(prefs.getString(KEY_SUMMARIES, "[]"));
        for (int i = 0; i < old.length(); i++) {
            cancelAlarm(context, old.getJSONObject(i).optInt("id"));
        }
        prefs.edit().putString(KEY_SUMMARIES, summaries.toString()).apply();
        for (int i = 0; i < summaries.length(); i++) {
            schedule(context, summaries.getJSONObject(i), -1);
        }
    }

    static void scheduleTest(Context context, JSONObject summary, long delayMs) throws Exception {
        schedule(context, summary, System.currentTimeMillis() + Math.max(0, delayMs));
    }

    static void rescheduleStored(Context context) {
        try {
            JSONArray summaries = stored(context);
            long now = System.currentTimeMillis();
            for (int i = 0; i < summaries.length(); i++) {
                JSONObject s = summaries.getJSONObject(i);
                if (triggerAt(s) > now) schedule(context, s, -1);
            }
        } catch (Exception ignored) {
        }
    }

    private static void schedule(Context context, JSONObject summary, long atOverride) throws Exception {
        long at = atOverride >= 0 ? atOverride : triggerAt(summary);
        if (at <= System.currentTimeMillis()) return;
        Intent intent = new Intent(context, PlantappNotificationReceiver.class);
        intent.setAction(ACTION_ALARM);
        intent.putExtra("summary", summary.toString());
        PendingIntent pi = PendingIntent.getBroadcast(context, summary.optInt("id"), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        boolean exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        if (exact) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    private static void cancelAlarm(Context context, int id) {
        Intent intent = new Intent(context, PlantappNotificationReceiver.class);
        intent.setAction(ACTION_ALARM);
        PendingIntent pi = PendingIntent.getBroadcast(context, id, intent,
                PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (pi != null && am != null) am.cancel(pi);
    }

    private static long triggerAt(JSONObject s) throws Exception {
        String[] d = s.optString("date").split("-");
        Calendar cal = Calendar.getInstance();
        cal.set(Integer.parseInt(d[0]), Integer.parseInt(d[1]) - 1, Integer.parseInt(d[2]),
                s.optInt("hour", 9), s.optInt("minute", 0), 0);
        cal.set(Calendar.MILLISECOND, 0);
        return cal.getTimeInMillis();
    }

    /* ---------- Aviso con acciones ---------- */

    private void showNotification(Context context, JSONObject summary) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL, "Plantapp", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Avisos de cuidados de Plantapp");
            nm.createNotificationChannel(channel);
        }
        int small = context.getResources().getIdentifier(
                "ic_stat_plantapp", "drawable", context.getPackageName());
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(small != 0 ? small : android.R.drawable.ic_dialog_info)
                .setColor(0xFFFFFFFF)
                .setContentTitle(summary.optString("title"))
                .setContentText(summary.optString("body"))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(summary.optString("body")))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(true);
        String large = summary.optString("largeIcon", "");
        if (!large.isEmpty()) {
            int res = context.getResources().getIdentifier(large, "drawable", context.getPackageName());
            if (res != 0) {
                Bitmap bmp = BitmapFactory.decodeResource(context.getResources(), res);
                if (bmp != null) builder.setLargeIcon(bmp);
            }
        }
        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        builder.setContentIntent(PendingIntent.getActivity(context, summary.optInt("id"), open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        builder.addAction(0, "Regar", actionIntent(context, summary, "regar"));
        builder.addAction(0, "Posponer", actionIntent(context, summary, "posponer"));
        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        NotificationManagerCompat.from(context).notify(summary.optInt("id"), builder.build());
    }

    private PendingIntent actionIntent(Context context, JSONObject summary, String action) {
        Intent intent = new Intent(context, PlantappNotificationReceiver.class);
        intent.setAction(ACTION_DO);
        intent.putExtra("summary", summary.toString());
        intent.putExtra("do", action);
        int request = summary.optInt("id") * 2 + ("regar".equals(action) ? 0 : 1);
        return PendingIntent.getBroadcast(context, request, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /* ---------- Acción sin abrir la app ---------- */

    private void handleAction(Context context, JSONObject summary, String action) throws Exception {
        if (!"regar".equals(action) && !"posponer".equals(action)) return;
        JSONArray items = summary.optJSONArray("items");
        if (items == null || items.length() == 0) return;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        SharedPreferences prefs = prefs(context);

        // 1) Encolar para volcar a los datos (localStorage) al abrir la app.
        JSONArray queue = new JSONArray(prefs.getString(KEY_QUEUE, "[]"));
        JSONArray ids = new JSONArray();
        Set<String> idSet = new HashSet<>();
        for (int i = 0; i < items.length(); i++) {
            String id = items.getJSONObject(i).optString("id");
            if (!id.isEmpty()) { ids.put(id); idSet.add(id); }
        }
        JSONObject entry = new JSONObject();
        entry.put("action", action);
        entry.put("plantIds", ids);
        entry.put("date", today);
        queue.put(entry);

        // 2) Quitar el aviso y sacar esas plantas de los resúmenes futuros.
        NotificationManagerCompat.from(context).cancel(summary.optInt("id"));
        List<JSONObject> summaries = new ArrayList<>();
        JSONArray storedArr = stored(context);
        for (int i = 0; i < storedArr.length(); i++) {
            JSONObject s = storedArr.getJSONObject(i);
            JSONArray kept = new JSONArray();
            JSONArray its = s.optJSONArray("items");
            if (its != null) {
                for (int j = 0; j < its.length(); j++) {
                    JSONObject item = its.getJSONObject(j);
                    if (!idSet.contains(item.optString("id"))) kept.put(item);
                }
            }
            if (kept.length() == 0) {
                cancelAlarm(context, s.optInt("id"));
            } else {
                s.put("items", kept);
                retitle(s);
                summaries.add(s);
            }
        }

        // 3) Nuevo aviso: Posponer mañana; Regar, cada planta a su ciclo.
        Map<String, List<JSONObject>> byDate = new LinkedHashMap<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.getJSONObject(i);
            int days = "posponer".equals(action) ? 1 : Math.max(1, item.optInt("freqDays", 7));
            String date = addDays(today, days);
            byDate.computeIfAbsent(date, k -> new ArrayList<>()).add(item);
        }
        int hour = summary.optInt("hour", 9), minute = summary.optInt("minute", 0);
        for (Map.Entry<String, List<JSONObject>> e : byDate.entrySet()) {
            JSONObject target = null;
            for (JSONObject s : summaries) {
                if (e.getKey().equals(s.optString("date"))
                        && s.optInt("hour", 9) == hour && s.optInt("minute", 0) == minute) {
                    target = s;
                    break;
                }
            }
            if (target == null) {
                target = new JSONObject();
                target.put("id", stableId("resumen-care-" + e.getKey()));
                target.put("date", e.getKey());
                target.put("hour", hour);
                target.put("minute", minute);
                target.put("items", new JSONArray());
                summaries.add(target);
            }
            JSONArray targetItems = target.getJSONArray("items");
            Set<String> present = new HashSet<>();
            for (int i = 0; i < targetItems.length(); i++) {
                present.add(targetItems.getJSONObject(i).optString("id"));
            }
            for (JSONObject item : e.getValue()) {
                if (!present.contains(item.optString("id"))) targetItems.put(item);
            }
            // Foto de la primera: pospuesta o ya decaída en su próximo ciclo.
            JSONObject first = targetItems.getJSONObject(0);
            String icon = first.optString("posponer".equals(action)
                    && e.getValue().contains(first) ? "postponedLargeIcon" : "nextLargeIcon", "");
            if (!icon.isEmpty()) target.put("largeIcon", icon);
            retitle(target);
        }

        JSONArray out = new JSONArray();
        for (JSONObject s : summaries) out.put(s);
        prefs.edit()
                .putString(KEY_QUEUE, queue.toString())
                .putString(KEY_SUMMARIES, out.toString())
                .apply();
        for (JSONObject s : summaries) schedule(context, s, -1);
    }

    /* Título y cuerpo como los de logic.js para el resumen de riego. */
    private static void retitle(JSONObject s) throws Exception {
        JSONArray items = s.getJSONArray("items");
        List<JSONObject> water = new ArrayList<>(), dust = new ArrayList<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.getJSONObject(i);
            (item.optBoolean("artificial") ? dust : water).add(item);
        }
        String title, body;
        if (items.length() == 1) {
            JSONObject only = items.getJSONObject(0);
            title = (!dust.isEmpty() ? "Toca quitar el polvo: " : "Toca regar: ") + only.optString("name");
            body = label(only) + (!dust.isEmpty()
                    ? " tiene polvo en las hojas de plástico. Un paño suave y listo."
                    : " te espera con sed.");
        } else if (dust.isEmpty()) {
            title = "Toca regar " + water.size() + " plantas";
            body = joinLabels(water) + " te esperan con sed.";
        } else if (water.isEmpty()) {
            title = "Toca quitar el polvo a " + dust.size() + " plantas";
            body = joinLabels(dust) + ". Un paño suave y listo.";
        } else {
            title = items.length() + " cuidados de plantas hoy";
            body = "Regar: " + joinLabels(water) + ". Quitar polvo: " + joinLabels(dust) + ".";
        }
        s.put("title", title);
        s.put("body", body);
    }

    private static String label(JSONObject item) {
        String loc = item.optString("location", "");
        return item.optString("name") + (loc.isEmpty() ? "" : " (" + loc + ")");
    }

    private static String joinLabels(List<JSONObject> items) {
        List<String> names = new ArrayList<>();
        for (JSONObject item : items) names.add(label(item));
        return String.join(", ", names);
    }

    private static String addDays(String iso, int days) throws Exception {
        SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        Calendar cal = Calendar.getInstance();
        cal.setTime(fmt.parse(iso));
        cal.add(Calendar.DAY_OF_YEAR, days);
        return fmt.format(cal.getTime());
    }

    /* Mismo hash que notifId() en app.js. */
    private static int stableId(String id) {
        long h = 0;
        for (int i = 0; i < id.length(); i++) h = (h * 31 + id.charAt(i)) % 100000;
        return (int) h + 1;
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONArray stored(Context context) throws Exception {
        return new JSONArray(prefs(context).getString(KEY_SUMMARIES, "[]"));
    }

    static String consumeQueue(Context context) {
        SharedPreferences prefs = prefs(context);
        String json = prefs.getString(KEY_QUEUE, "[]");
        prefs.edit().putString(KEY_QUEUE, "[]").apply();
        return json;
    }
}
