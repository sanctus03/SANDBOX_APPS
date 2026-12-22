// =============================================================================
// TICKETS ADJUNTOS · ELEGIR Y REDUCIR LA FOTO (VERSIÓN NATIVA)
// -----------------------------------------------------------------------------
// En iOS y Android nativos los datos aún no se guardan cifrados (ver
// src/features/seguridad/plataforma.ts), así que no se pueden adjuntar fotos:
// la sección de tickets no aparece (TICKETS_DISPONIBLES es false). Estas
// funciones existen solo para que el código sea el mismo en todas partes.
// La versión que sí funciona está en imagen.web.ts.
// =============================================================================

// Traducción de los mensajes.
import { t } from '@/compartido/idioma/traducir';

// No hay selector de fotos: siempre "cancelado".
export async function elegirFoto(): Promise<null> {
  // Nada elegido.
  return null;
}

// No se puede reducir ninguna foto.
export async function reducirFoto(_archivo: unknown): Promise<Uint8Array> {
  // Error para el usuario.
  throw new Error(t('Los tickets solo se pueden adjuntar en la web app.'));
}

// No hay direcciones temporales.
export function crearVista(_bytes: Uint8Array): string {
  // Dirección vacía.
  return '';
}

// Nada que liberar.
export function liberarVista(_direccion: string): void {
  // Sin nada que hacer.
}
