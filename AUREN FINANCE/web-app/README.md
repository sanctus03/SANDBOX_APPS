# Web app de la prueba

Esta carpeta convierte la app en una **web app**: una página que se puede añadir a la pantalla de inicio del móvil, se abre a pantalla completa y funciona sin conexión.

Es la **versión de prueba** (`Auren Prueba`): no es la app real ni comparte datos con ella, y su icono lleva la banda «PRUEBA». Usa solo datos inventados. Desde este repositorio no se publica sola en ningún sitio.

La política de seguridad (CSP) solo deja enviar datos al proyecto de Supabase de la prueba. La copia automática en Dropbox está apagada.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `preparar-web-app.mjs` | Se ejecuta después de `expo export -p web`. Añade los iconos, el manifiesto, las etiquetas para el iPhone, el service worker, `404.html` y `.nojekyll` a la carpeta `dist/`. |
| `sw-plantilla.js` | Plantilla del **service worker**: el programa que guarda una copia de la app en el móvil para que abra al instante y funcione sin conexión. |
| `iniciar-web-app.js` | Programa de arranque de la web. Al publicar se guarda como `iniciar-web-app-<huella>.js` (la huella cambia con su contenido), para que ningún service worker antiguo lo encuentre en su copia vieja. |
| `iconos/` | Iconos de la app para la pantalla de inicio (iPhone y Android). |
| `logo-fuente.png` | Logo original (la "A" verde con un gráfico de barras sobre fondo oscuro). De él salen todos los iconos. |
| `marcar-iconos-prueba.py` | Pone la banda «PRUEBA» en los iconos de la web y el favicon, partiendo de los originales de `iconos-originales/`. |
| `generar-iconos.py` | Script que crea, a partir del logo, los iconos de la web app, el favicon, el logo de la cabecera de Inicio (`assets/logo.png`) y los iconos de la app nativa. Solo hace falta si cambia el logo. |

## Nombre al guardarla en la pantalla de inicio

El icono se llama **Auren Prueba**. Ese nombre sale de `app.json` (`expo.web.name` y `expo.web.shortName`).

## Cómo se genera la web app

```bash
npm run web:exportar
```

Exporta la web a `dist/` (`expo export -p web`) y añade lo de web app (`preparar-web-app.mjs`). La carpeta de publicación sale de `app.json` (`experiments.baseUrl`) o de la variable `CARPETA_WEB`.

Si cambias los iconos con `generar-iconos.py`, copia los nuevos a `iconos-originales/` y vuelve a ejecutar `marcar-iconos-prueba.py`.

## Pantallas con esquinas redondeadas y barra de inicio (iPhone)

Los iPhone modernos tienen las esquinas redondeadas, una muesca arriba y una rayita abajo (la **barra de inicio**). La web app usa toda la pantalla (`viewport-fit=cover`), así que la app tiene que dejar libres esas **zonas seguras**:

- El navegador dice cuánto mide cada zona con `env(safe-area-inset-top/bottom/left/right)`.
- En la web, Expo Router da siempre 0 en esas medidas. Por eso `src/app/_layout.tsx` envuelve la app en un `SafeAreaProvider` (solo en la web) que lee las medidas reales.
- Con eso, la barra de pestañas se separa del borde de abajo lo que mide la barra de inicio y ya no queda cortada por las esquinas.

## Cómo funciona sin conexión

La primera vez que se abre la app, el **service worker** descarga y guarda todos sus archivos (unos 2 MB). A partir de ahí:

- **Al abrir la app** intenta traer la última versión de internet. Si no hay conexión, o tarda más de 3 segundos, abre la copia guardada.
- **El resto de archivos** (código, iconos, fuentes) salen siempre de la copia guardada, así la app abre al instante. Se busca primero en la copia de la versión actual y solo después en la anterior, para no mezclar archivos de dos versiones.
- **Cuando se publica una versión nueva**, el service worker la descarga solo y la usa la siguiente vez que se abre la app. Si no ves un cambio, cierra la app del todo y vuelve a abrirla.

Tus datos (cuentas, movimientos...) no forman parte de esta copia: se guardan aparte, en el almacenamiento del navegador, y nunca salen del dispositivo.
