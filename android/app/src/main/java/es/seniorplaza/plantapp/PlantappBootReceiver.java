package es.seniorplaza.plantapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Tras reiniciar el móvil o actualizar la app, reprograma el resumen de riego. */
public class PlantappBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        PlantappNotificationReceiver.rescheduleStored(context);
    }
}
