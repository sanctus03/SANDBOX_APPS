// =============================================================================
// COPIA EN LA NUBE · INICIO DE SESIÓN SEGURO SIN SERVIDOR (PKCE)
// -----------------------------------------------------------------------------
// Para iniciar sesión en Dropbox desde una web app sin servidor no podemos
// guardar ninguna "contraseña de la app" (cualquiera podría leerla en el
// código). En su lugar usamos PKCE ("Proof Key for Code Exchange"):
//   1. La app inventa un texto secreto al azar (el VERIFICADOR) y lo guarda
//      solo en este dispositivo.
//   2. A Dropbox solo le manda el RETO: la huella SHA-256 de ese texto.
//   3. Cuando vuelves de Dropbox con un código, la app enseña el verificador.
//      Dropbox comprueba que su huella coincide con el reto.
// Así, aunque alguien robara el código de vuelta, sin el verificador (que
// nunca salió del móvil) no le serviría de nada.
// =============================================================================

// Bytes aleatorios de calidad criptográfica y conversión a Base64.
import { aBase64, bytesAleatorios } from '@/features/seguridad/cifrado';

// Datos que la app guarda mientras estás en la página de Dropbox.
export interface SolicitudPkce {
  verificador: string; // Texto secreto al azar (no sale del dispositivo hasta el canje del código).
  reto: string; // Huella SHA-256 del verificador (es lo que se envía a Dropbox).
  estado: string; // Texto al azar que vuelve igual desde Dropbox (evita que otra web nos cuele un código).
}

// Convierte bytes en Base64 "para direcciones web": sin '+', '/' ni '=' al final.
export function aBase64Url(bytes: Uint8Array): string {
  // Partimos del Base64 normal.
  return aBase64(bytes)
    .replace(/\+/g, '-') // '+' se escribe como '-'.
    .replace(/\//g, '_') // '/' se escribe como '_'.
    .replace(/=+$/, ''); // Se quitan los '=' de relleno del final.
}

// Calcula el reto a partir del verificador: Base64Url(SHA-256(verificador)).
export async function retoDeVerificador(verificador: string): Promise<string> {
  // Pasamos el verificador a bytes (solo tiene letras, números, '-' y '_').
  const bytes = new TextEncoder().encode(verificador);
  // Calculamos su huella SHA-256 con las herramientas del navegador.
  const huella = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  // La devolvemos en Base64 para direcciones web.
  return aBase64Url(new Uint8Array(huella));
}

// Crea una solicitud nueva: verificador, reto y estado, todos al azar.
export async function crearSolicitudPkce(): Promise<SolicitudPkce> {
  // 32 bytes al azar dan un verificador de 43 caracteres (el mínimo que pide el estándar).
  const verificador = aBase64Url(bytesAleatorios(32));
  // El reto es la huella del verificador.
  const reto = await retoDeVerificador(verificador);
  // 16 bytes al azar para el estado.
  const estado = aBase64Url(bytesAleatorios(16));
  // Devolvemos los tres valores.
  return { verificador, reto, estado };
}
