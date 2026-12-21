# Plantapp

App independiente de cuidado de plantas (Capacitor, datos solo en el móvil).
Versión 1.1.0: las 32 ideas que David marcó «me gusta» en Sugerencias para Plantapp.

- 7 especies × 3 fases (sana / decaída / muerta), tiestos azul esmerilado,
  plantas enteras sobre blanco, animación de riego sin salto de posición.
- **Hoy** (ronda diaria): cuidados de hoy, ronda guiada por estancias, sed
  progresiva, regar manteniendo pulsado, abono y otras tareas, alertas de
  clima para la terraza (Open-Meteo, Salamanca por defecto), la planta habla
  (con voz), modo Kira (marca especies peligrosas para su perra) y aviso del
  agua del acuario de Dyralia y Zayd.
- **Plantas** (colección): buscar/filtrar, rejilla o plano de casa por
  estancias, foto real de cada planta e identificar especie por foto
  comparando con el catálogo (sin IA inventada).
- **Semana** (calendario): riegos y tareas, ajuste estacional automático,
  cumpleaños de cada planta y cuenta atrás de floración de orquídeas.
- **Ficha de planta**: diario de fotos, línea de vida, notas y origen,
  genealogía de esquejes, diagnóstico guiado por síntomas, modo rescate,
  luz ideal y medidor de luz con la cámara, cantidad de agua recomendada
  según especie y maceta, girar maceta y etiqueta QR imprimible
  (`plantapp://planta/<id>`, QR generado en local).
- **Jardín**: racha sin culpa, medallas hoja, jardín de recuerdos y copia
  de seguridad exportar/importar JSON.
- Barra inferior con iconos (Hoy/Plantas/Semana/Jardín), gesto atrás con
  historial y deslizar izquierda/derecha entre pestañas.
- Widget Android de pantalla de inicio con los riegos de hoy: el código
  nativo vive en `native-widget/` (ver su README para regenerarlo, porque
  `android/` no va al repo) y la web le pasa el resumen con el plugin
  `PlantappWidget.saveWidgetData`.
- Las imágenes viajan como `.txt` en base64 en `www/img/` y se decodifican
  a WebP con `node scripts/decode-assets.mjs` antes de compilar.
- Compilación de la APK: workflow `compilar-apk.yml` en GitHub Actions o
  compilación local; el artefacto se re-firma fuera del repo con la clave
  estable antes de entregar.

## Versión 1.2.0

- Catálogo de **50 especies** (7 originales + 43 nuevas), cada una con nombre
  científico para mapear resultados de Pl@ntNet al catálogo.
- **Color de tiesto** por planta: 20 colores; la ilustración se tiñe en el
  móvil con canvas usando la máscara `www/img/<especie>-<fase>-mask.webp`
  (o su `.txt` base64). El azul esmerilado original no se procesa; si falta
  la máscara se muestra la imagen original.
- **Identificar con Pl@ntNet** (gratis hasta 500/día con cuenta propia):
  cámara trasera en directo tipo lector QR —sin streaming: un fotograma
  reducido y re-codificado (sin EXIF/GPS) cada ~3 s, máx. 10 por sesión,
  aceptación con ≥40 % o mejor candidata repetida— más foto/galería como
  alternativa y comparador visual solo como último recurso. La clave se
  pega en Jardín y vive **solo en el `localStorage` del móvil**: no va al
  repo, ni a la APK, ni a la copia de seguridad exportada.
- **Plantas artificiales** (`plant.artificial`): selector Real/Artificial al
  añadir/editar (las existentes se migran a reales). Sin riego, abono, clima,
  floración ni tareas vivas: su único cuidado es quitar el polvo de las
  hojas de plástico cada `dustFreq` días (14 por defecto), con botón
  «Polvo quitado» manteniendo pulsado, aviso en Hoy/Semana/notificaciones,
  registro en la línea de vida y DOS estados solo: «Limpia» y «Con
  polvo» (imagen sana/decaída de la especie que imita; por mucho retraso
  nunca hay tercer estado ni muerta). Cuenta en racha y medallas.
- **Tres especies solo artificiales** con ilustración propia de dos
  estados: **Tradescantia artificial colgante** (verde con franja blanca,
  sin morado, en cesto de fibra clara), **Monstera artificial** (cesto de
  fibra clara) y **Lavanda artificial** (tiesto gris cálido mate). Fuera
  del catálogo de 50 reales; solo aparecen en el selector al elegir
  Artificial —junto a las 50 reales que una artificial puede imitar—, en
  Real no salen y Pl@ntNet sigue mapeando a la especie real. Imágenes
  `www/img/<slug>-limpia.webp` / `<slug>-polvo.webp` (+ `.txt` base64,
  800×800 blanco; el tiesto/cesto no cambia entre estados y el polvo va
  solo en la planta; la imagen con polvo va alineada unos píxeles sobre
  la limpia para que no salte al cambiar de estado) y máscara del
  tiesto/cesto `-limpia-mask` / `-polvo-mask` segmentada por el color de
  la fibra / del gris cálido (el método azul del catálogo no aplica, ver
  `scripts/artificial-masks.py`): el color de tiesto/cesto se tiñe con
  esa máscara y el azul esmerilado es el original sin teñir, como en el
  resto del catálogo. Al pasar el selector a Real, cada una vuelve a su
  equivalente viva (tradescantia/monstera/lavanda).
- Regar manteniendo pulsado: relleno azul noche→verde bien visible,
  etiqueta «Regando…» y vibración corta al completar.
- Iconos Google Material en medallas, tareas, línea de vida y barra
  inferior (home / potted_plant / calendar_month / yard).

### Permiso de cámara Android (al regenerar `android/`)

La identificación en directo y el medidor de luz usan `getUserMedia`, que
en la WebView de Capacitor necesita el permiso de cámara en
`android/app/src/main/AndroidManifest.xml` (junto a POST_NOTIFICATIONS e
INTERNET), porque `android/` no va al repo y se regenera al compilar:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

Sin ese permiso la cámara en directo no abre en la APK (la app lo explica
y ofrece foto de galería/comparador); con él, Android pide el permiso al
abrir «Identificar».
