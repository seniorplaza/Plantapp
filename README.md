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
