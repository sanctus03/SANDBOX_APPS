# SANDBOX_APPS

Repositorio de **pruebas** de santiago. Aquí viven, cada una en su carpeta y sin depender la una de la otra, versiones de prueba de dos aplicaciones distintas:

| Carpeta | Aplicación |
|---|---|
| [`PERITAR/`](PERITAR/) | PERITAR (coches para cerrar): versión de prueba con sincronización por internet entre la web y el programa de Windows. |
| [`AUREN FINANCE/`](AUREN%20FINANCE/) | Auren Finance. |

Reglas para que las dos convivan:

- Cada aplicación tiene **todo lo suyo dentro de su carpeta** (código, librerías, pruebas). Nada de una aplicación toca la carpeta de la otra.
- Si se publican en GitHub Pages, cada una va en su propia subcarpeta de la web (`https://sanctus03.github.io/SANDBOX_APPS/<carpeta>/`) y usa **nombres de almacenamiento propios** (localStorage, IndexedDB, cachés), porque comparten dominio.
- Nada de datos reales ni claves privadas: el repositorio es público.

## Publicar

Al llegar un cambio a `main`, el flujo [`publicar-web.yml`](.github/workflows/publicar-web.yml) publica **todo el sitio de una vez** en GitHub Pages (en las propuestas de cambio solo comprueba). En **Settings → Pages**, el origen tiene que ser **GitHub Actions**.

- Cada carpeta de primer nivel con un `publicar-web.sh` es una app publicable. El flujo ejecuta, desde dentro de ella, `bash publicar-web.sh "<carpeta-salida>" "/SANDBOX_APPS/<carpeta-url>"`: el guion instala, comprueba y deja la web (con su `index.html`) en la carpeta de salida.
- `<carpeta-url>` es el nombre de la carpeta con guiones en lugar de espacios:
  - <https://sanctus03.github.io/SANDBOX_APPS/PERITAR/>
  - <https://sanctus03.github.io/SANDBOX_APPS/AUREN-FINANCE/> (cuando `AUREN FINANCE/` tenga su `publicar-web.sh`)
- Si una app falla, las demás se publican igual y el flujo queda en rojo; la que falla desaparece de la web hasta que se arregle.
- Cada app usa **nombres de almacenamiento propios** (PERITAR: `peritar-sandbox-…`), porque todas comparten dominio.
