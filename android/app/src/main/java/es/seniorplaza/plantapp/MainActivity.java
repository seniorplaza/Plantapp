package es.seniorplaza.plantapp;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugin propio del widget: hay que registrarlo antes de super.onCreate(),
        // que es cuando BridgeActivity construye el puente.
        registerPlugin(PlantappWidgetPlugin.class);
        registerPlugin(PlantappIconPlugin.class);
        registerPlugin(PlantappBackupPlugin.class);
        registerPlugin(PlantappNotificationsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
