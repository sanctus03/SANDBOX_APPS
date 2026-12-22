// =============================================================================
// IDIOMAS DISPONIBLES
// -----------------------------------------------------------------------------
// Lista de idiomas de la app y cómo se elige el idioma la primera vez (el del
// móvil, si es uno de los disponibles; si no, español). El idioma se cambia en
// Ajustes → Apariencia.
// =============================================================================

// Platform dice si estamos en la web (donde se puede preguntar el idioma al navegador).
import { Platform } from 'react-native';

// Códigos de los idiomas disponibles: español e inglés.
export type Idioma = 'es' | 'en';

// Idiomas con su nombre escrito en su propio idioma (así cada persona reconoce el suyo).
export const IDIOMAS: { codigo: Idioma; nombre: string }[] = [
  { codigo: 'es', nombre: 'Español' }, // Español.
  { codigo: 'en', nombre: 'English' }, // Inglés.
];

// Idioma del móvil o del navegador (español si no es uno de los disponibles).
export function idiomaDelDispositivo(): Idioma {
  // Solo en la web preguntamos al navegador (en la app nativa y en las pruebas, español).
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return 'es';
  // Idioma del navegador, por ejemplo "en-GB" o "es-ES".
  const codigo = String(navigator.language ?? '').toLowerCase();
  // Si empieza por "en", inglés; si no, español.
  return codigo.startsWith('en') ? 'en' : 'es';
}

// Comprueba que un idioma guardado es válido (si no, el del dispositivo).
export function leerIdioma(valor: unknown): Idioma {
  // Solo aceptamos los códigos conocidos.
  return valor === 'es' || valor === 'en' ? valor : idiomaDelDispositivo();
}
