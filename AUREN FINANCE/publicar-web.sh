#!/usr/bin/env bash
# =============================================================================
# CONSTRUIR AUREN FINANCE (PRUEBA) PARA PUBLICARLA EN GITHUB PAGES
# -----------------------------------------------------------------------------
# Lo ejecuta el flujo .github/workflows/publicar-web.yml desde esta carpeta:
#
#     bash publicar-web.sh "<carpeta-salida-absoluta>" "/SANDBOX_APPS/AUREN-FINANCE"
#
# Instala las librerías, comprueba tipos y pruebas, exporta la web para esa ruta
# y deja el resultado (index.html, sw.js, 404.html, .nojekyll...) en la salida.
# Si algo falla, se para y no publica nada.
# =============================================================================

# Parar al primer error, al usar una variable sin definir o si falla parte de una tubería.
set -euo pipefail

# Primer dato: carpeta donde dejar la web (obligatorio).
SALIDA="${1:?Falta la carpeta de salida (ruta absoluta)}"
# Segundo dato: ruta de la web donde se publicará (obligatorio).
RUTA_WEB="${2:?Falta la ruta web, por ejemplo /SANDBOX_APPS/AUREN-FINANCE}"

# La salida tiene que ser absoluta: así no depende de desde dónde se llame.
case "$SALIDA" in
  /*) ;; # Empieza por «/»: vale.
  *) echo "La carpeta de salida tiene que ser una ruta absoluta: $SALIDA" >&2; exit 1 ;; # Si no, se para.
esac

# Nos situamos en la carpeta de este guion (la de la app).
cd "$(dirname "$0")"

# Sin estadísticas de uso de Expo.
export EXPO_NO_TELEMETRY=1

# Instala exactamente las versiones de package-lock.json.
npm ci

# Comprueba los tipos de TypeScript.
npm run typecheck

# Pasa las pruebas automáticas.
npm test

# Carpeta temporal dentro de la app (preparar-web-app.mjs admite rutas relativas a ella o completas).
CONSTRUIDA="dist"
# Se empieza de cero.
rm -rf "$CONSTRUIDA"

# Es la copia de prueba: mismo código que la app real, con su propio nombre, almacenamiento y cuentas.
# Se define aquí, después de las pruebas: varias pruebas comprueban los nombres de la app real.
export EXPO_PUBLIC_ENTORNO=prueba

# La ruta web la leen app.config.js (al exportar) y preparar-web-app.mjs (al preparar).
export CARPETA_WEB="$RUTA_WEB"

# Exporta la web (--clear: sin restos de la caché de otra ruta u otro servidor).
npx expo export -p web --clear --output-dir "$CONSTRUIDA"

# Añade iconos, manifiesto, política de seguridad, service worker, 404.html y .nojekyll.
node web-app/preparar-web-app.mjs "$CONSTRUIDA"

# Copia todo (incluidos los archivos ocultos) a la carpeta de salida.
mkdir -p "$SALIDA"
# El «/.» copia el contenido, no la carpeta.
cp -R "$CONSTRUIDA/." "$SALIDA/"

# Aviso final.
echo "Web lista en $SALIDA (ruta $RUTA_WEB)."
