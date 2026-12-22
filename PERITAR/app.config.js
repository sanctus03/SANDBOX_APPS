// =============================================================================
// CONFIGURACIÓN DINÁMICA DE EXPO
// -----------------------------------------------------------------------------
// Toda la configuración está en app.json. Este archivo solo cambia una cosa al
// publicar en GitHub: la carpeta de la web (experiments.baseUrl). GitHub Pages
// publica la sandbox en https://sanctus03.github.io/SANDBOX_APPS/PERITAR/ y el
// flujo de publicación pasa esa carpeta en CARPETA_WEB (ver publicar-web.sh). Si
// el repositorio cambia de nombre, la web se adapta sola sin tocar nada aquí
// (el programa de Windows no: ver escritorio/main.js).
// En el ordenador (sin CARPETA_WEB) se usa la carpeta de app.json.
// =============================================================================

// Expo llama a esta función con la configuración de app.json y usa la que devolvemos.
module.exports = ({ config }) => ({
  ...config, // Todo lo de app.json, igual.
  experiments: {
    ...config.experiments, // El resto de opciones experimentales, igual.
    baseUrl: process.env.CARPETA_WEB || config.experiments?.baseUrl, // Carpeta de la web: la del flujo de GitHub o la de app.json.
  },
});
