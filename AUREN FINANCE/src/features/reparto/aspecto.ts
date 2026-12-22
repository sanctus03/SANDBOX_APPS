// =============================================================================
// REPARTO · ASPECTO EN PANTALLA
// -----------------------------------------------------------------------------
// Decide con qué color se dibuja cada sección del reparto. Las tres secciones
// básicas usan los colores del tema (se aclaran en modo oscuro); las secciones
// personalizadas usan el color que se les asignó al crearlas.
// =============================================================================

// Tipo de la paleta de colores.
import type { Colores } from '@/compartido/tema';
// Tipos del reparto.
import type { GrupoReparto, SeccionReparto } from './tipos';

// Color de cada grupo según la paleta del modo actual.
export function colorGrupo(grupo: GrupoReparto, colores: Colores): string {
  // Gasto en ámbar, ahorro en azul e inversión en morado.
  return grupo === 'gasto' ? colores.presupuestoGasto : grupo === 'ahorro' ? colores.ahorro : colores.inversion;
}

// Color de una sección: el del tema si es básica y el suyo propio si es personalizada.
export function colorSeccion(seccion: SeccionReparto, colores: Colores): string {
  // Las personalizadas tienen su propio color.
  return seccion.personalizada ? seccion.color : colorGrupo(seccion.grupo, colores);
}
