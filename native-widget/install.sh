#!/usr/bin/env bash
# Reinstala el widget nativo de Plantapp en android/ (tras un `cap add android`
# nuevo, por ejemplo). Idempotente: se puede ejecutar varias veces sin duplicar
# el receiver del manifest ni el string.
#
# Uso:  bash native-widget/install.sh    (desde la raíz del proyecto)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/native-widget"
MAIN="$ROOT/android/app/src/main"

if [ ! -d "$MAIN" ]; then
  echo "No existe $MAIN — genera primero el proyecto Android: npx cap add android" >&2
  exit 1
fi

# 1) Código Java (provider + plugin + MainActivity con el registro del plugin)
mkdir -p "$MAIN/java/es/seniorplaza/plantapp"
cp "$SRC/java/es/seniorplaza/plantapp/"*.java "$MAIN/java/es/seniorplaza/plantapp/"

# 2) Recursos del widget
mkdir -p "$MAIN/res/layout" "$MAIN/res/drawable" "$MAIN/res/xml"
cp "$SRC/res/layout/widget_plantapp.xml"       "$MAIN/res/layout/"
cp "$SRC/res/drawable/widget_plantapp_bg.xml"  "$MAIN/res/drawable/"
cp "$SRC/res/xml/widget_plantapp_info.xml"     "$MAIN/res/xml/"

# 3) Receiver en AndroidManifest.xml + descripción en strings.xml (si faltan)
python3 - "$MAIN" <<'PYEOF'
import sys, os
main = sys.argv[1]

manifest_path = os.path.join(main, "AndroidManifest.xml")
manifest = open(manifest_path, encoding="utf-8").read()
if "PlantappWidgetProvider" not in manifest:
    receiver = """
        <!-- Widget de pantalla de inicio: riegos de hoy (ver native-widget/README.md) -->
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
"""
    # Insertar justo antes del FileProvider que genera Capacitor (o antes de </application>)
    anchor = '        <provider\n            android:name="androidx.core.content.FileProvider"'
    if anchor in manifest:
        manifest = manifest.replace(anchor, receiver + "\n" + anchor, 1)
    else:
        manifest = manifest.replace("    </application>", receiver + "    </application>", 1)
    open(manifest_path, "w", encoding="utf-8").write(manifest)
    print("AndroidManifest.xml: receiver del widget añadido")
else:
    print("AndroidManifest.xml: receiver ya presente, sin cambios")

strings_path = os.path.join(main, "res/values/strings.xml")
strings = open(strings_path, encoding="utf-8").read()
if "widget_plantapp_description" not in strings:
    strings = strings.replace(
        "</resources>",
        '    <string name="widget_plantapp_description">Plantas por cuidar hoy en Plantapp</string>\n</resources>',
        1,
    )
    open(strings_path, "w", encoding="utf-8").write(strings)
    print("strings.xml: widget_plantapp_description añadido")
else:
    print("strings.xml: descripción ya presente, sin cambios")
PYEOF

echo "Widget de Plantapp instalado en android/."
