# Widget Android de Plantapp (código nativo)

Widget de pantalla de inicio que muestra cuántas plantas toca regar hoy y sus
nombres (máx. 4, «y N más» si hay más), o «Todo regado hoy ✓». Al tocarlo se
abre la app. Se refresca al guardar datos desde la web y, además, cada
30 minutos (`updatePeriodMillis="1800000"`).

Esta carpeta existe porque **`android/` no va al repositorio de GitHub**: si se
borra y se regenera, el widget desaparecería. Aquí está la copia completa del
código nativo para reinstalarlo en segundos.

## Cómo funciona el puente (sin dependencias nuevas)

El widget nativo no puede leer el `localStorage` de la WebView
(`plantapp-v1`) de forma fiable, así que la web **empuja** un resumen ya
calculado a través de un plugin Capacitor propio mínimo:

- `PlantappWidgetPlugin.java` — plugin Capacitor registrado en `MainActivity`.
  Recibe el JSON, lo guarda en `SharedPreferences`
  (`plantapp-widget` / clave `widget-data`) y refresca el widget al momento.
- `PlantappWidgetProvider.java` — `AppWidgetProvider` que lee ese JSON de
  `SharedPreferences` y pinta el widget. Toque → abre `MainActivity`.

### Llamada desde la web

```js
const plugin = window.Capacitor?.Plugins?.PlantappWidget;
if (plugin) {
  plugin.saveWidgetData({
    json: JSON.stringify({
      dueCount: 2,                          // nº de plantas por regar hoy
      dueNames: ['Monstera', 'Alocasia'],   // nombres (el widget muestra máx. 4)
      total: 7,                             // nº total de plantas
      updatedAt: new Date().toISOString(),  // informativo
    }),
  }).catch(() => {});
}
```

- Nombre exacto del plugin: **`PlantappWidget`**
  (`window.Capacitor.Plugins.PlantappWidget`).
- Método: **`saveWidgetData({ json: '...' })`**, donde `json` es el resumen
  serializado con `JSON.stringify`. (Si se pasa el objeto directamente, sin
  envolver en `json`, también se acepta.)
- Conviene llamarlo cada vez que cambien los datos (regar, añadir/editar/
  borrar planta) y al arrancar la app, para que el widget nunca quede viejo.
  En web (sin Capacitor) el plugin no existe: la guarda `?.` lo hace inocuo.
- Sin datos guardados todavía, el widget muestra «Abre Plantapp para empezar».

## Archivos

| Archivo en esta carpeta | Destino en `android/` |
|---|---|
| `java/es/seniorplaza/plantapp/PlantappWidgetProvider.java` | `app/src/main/java/es/seniorplaza/plantapp/` |
| `java/es/seniorplaza/plantapp/PlantappWidgetPlugin.java` | `app/src/main/java/es/seniorplaza/plantapp/` |
| `java/es/seniorplaza/plantapp/MainActivity.java` | `app/src/main/java/es/seniorplaza/plantapp/` (sustituye al generado: registra el plugin antes de `super.onCreate()`) |
| `res/layout/widget_plantapp.xml` | `app/src/main/res/layout/` |
| `res/drawable/widget_plantapp_bg.xml` | `app/src/main/res/drawable/` |
| `res/xml/widget_plantapp_info.xml` | `app/src/main/res/xml/` |
| `install.sh` | Script que hace todo lo de abajo de una vez |

Además hay dos registros que no son archivos sueltos y que `install.sh`
inserta si faltan (sin duplicar si ya están):

1. En `app/src/main/AndroidManifest.xml`, dentro de `<application>`:

   ```xml
   <receiver
       android:name=".PlantappWidgetProvider"
       android:exported="true"
       android:label="Plantapp">
       <intent-filter>
           <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
       </intent-filter>
       <meta-data
           android:name="android.appwidget.provider"
           android:resource="@xml/widget_plantapp_info" />
   </receiver>
   ```

2. En `app/src/main/res/values/strings.xml`:

   ```xml
   <string name="widget_plantapp_description">Plantas por cuidar hoy en Plantapp</string>
   ```

## Regenerar si se borra `android/`

```bash
npx cap add android          # regenera android/ (package es.seniorplaza.plantapp)
bash native-widget/install.sh
npx cap sync android
```

Y luego compilar la APK como siempre. El script es idempotente: copiar los
archivos y añadir el receiver/string solo si faltan.

> Ojo: `MainActivity.java` de esta carpeta sustituye al que genera Capacitor.
> Si algún día se añade otro plugin propio o se toca `MainActivity`, hay que
> actualizar también la copia de aquí (y viceversa: cualquier cambio en el
> widget dentro de `android/` debe copiarse a esta carpeta).
