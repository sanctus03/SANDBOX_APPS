// =============================================================================
// PREFERENCIAS VISIBLES SIN DESBLOQUEAR (VERSIÓN iOS Y ANDROID NATIVOS)
// -----------------------------------------------------------------------------
// En la app nativa no hay pantalla de bloqueo todavía, así que no hace falta
// guardar una copia aparte. La versión web está en preferencias.web.ts.
// =============================================================================

// Preferencias que se copian.
export interface PreferenciasVisibles {
  apariencia?: string; // Modo claro, oscuro o automático.
  idioma?: string; // Idioma de la app.
}

// No hay copia: vacío.
export function leerPreferencias(): PreferenciasVisibles {
  // Nada guardado.
  return {};
}

// No se guarda nada.
export function guardarPreferencias(_preferencias: PreferenciasVisibles): void {
  // Nada que hacer.
}

// No hay nada que borrar.
export function borrarPreferencias(): void {
  // Nada que hacer.
}
