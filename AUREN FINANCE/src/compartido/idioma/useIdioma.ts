// =============================================================================
// HOOK useIdioma
// -----------------------------------------------------------------------------
// Devuelve el idioma elegido y hace que el componente que lo usa se vuelva a
// dibujar cuando cambia. Casi todas las pantallas ya lo consiguen a través de
// useTema; este hook es para las pocas que no usan el tema pero sí textos t().
// =============================================================================

// Tipo con los idiomas disponibles.
import type { Idioma } from './idiomas';
// Datos de la app (donde se guarda el idioma).
import { useAlmacen } from '@/datos/almacen';

// Idioma actual ('es' o 'en'), atento a los cambios.
export function useIdioma(): Idioma {
  // Suscripción al idioma del almacén.
  return useAlmacen((estado) => estado.idioma);
}
