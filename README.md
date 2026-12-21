# Plantapp

App independiente de cuidado de plantas (Capacitor, datos solo en el móvil).

- 7 especies × 3 fases (sana / decaída / muerta): Monstera, Poto, Sansevieria,
  Alocasia, Orquídea blanca, Orquídea mini morada y Bonsái ficus.
- Vistas Hoy / Plantas / Semana, detalle con historial de riegos,
  animación de riego y notificaciones locales en la APK.
- Las imágenes viajan como `.txt` en base64 en `www/img/` y se decodifican
  a WebP con `node scripts/decode-assets.mjs` antes de compilar
  (la app también sabe leer los `.txt` directamente).
- Compilación de la APK: workflow `compilar-apk.yml` en GitHub Actions.
  El artefacto se re-firma fuera del repo con la clave estable antes de entregar.
