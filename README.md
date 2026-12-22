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
