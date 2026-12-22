#!/usr/bin/env bash
# =============================================================================
# CONSTRUIR LA WEB DE PERITAR SANDBOX PARA PUBLICARLA
# -----------------------------------------------------------------------------
# Lo llama el flujo .github/workflows/publicar-web.yml (en la raíz del
# repositorio), desde dentro de esta carpeta:
#
#     bash publicar-web.sh "<carpeta-salida>" "/<repositorio>/<carpeta-url>"
#
#   1.er dato: carpeta donde dejar la web terminada.
#   2.º dato:  carpeta de la web donde se publicará (/SANDBOX_APPS/PERITAR).
#
# Instala, comprueba, exporta y copia. Si algo falla, para y devuelve error.
# =============================================================================

# Parar al primer error, al usar una variable sin definir o si falla parte de una tubería.
set -euo pipefail

# Los dos datos son obligatorios.
SALIDA="${1:?Falta la carpeta de salida}"
CARPETA="${2:?Falta la carpeta de la web (por ejemplo /SANDBOX_APPS/PERITAR)}"

# No enviar estadísticas de uso de Expo.
export EXPO_NO_TELEMETRY=1

# Versiones exactas de package-lock.json SIN ejecutar los programas de instalación de las librerías:
# si alguien colara código malicioso en una, no se ejecutaría en el ordenador que publica la web.
npm ci --ignore-scripts
# Vulnerabilidades graves conocidas en lo que llega a la app publicada (solo avisa).
npm audit --omit=dev --audit-level=high || echo "::warning::PERITAR: npm audit ha encontrado vulnerabilidades en las librerías"
# Tipos y pruebas: no se publica nada que no las pase.
npm run typecheck
npm test -- --ci
# Web app (expo export + iconos, manifiesto y service worker) para su carpeta.
CARPETA_WEB="$CARPETA" npm run web:exportar
# Copia a la carpeta de salida (con "/." van también los archivos ocultos, como .nojekyll).
mkdir -p "$SALIDA"
cp -r dist/. "$SALIDA"/
