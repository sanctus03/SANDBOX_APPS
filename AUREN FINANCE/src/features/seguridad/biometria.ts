// =============================================================================
// FACE ID / HUELLA (VERSIÓN iOS Y ANDROID NATIVOS)
// -----------------------------------------------------------------------------
// En la app nativa aún no está disponible (necesita expo-local-authentication
// y el llavero del sistema). La versión web está en biometria.web.ts.
// =============================================================================

// Resultado de activar Face ID (misma forma que en la web).
export interface RegistroBiometria {
  idCredencial: Uint8Array; // Identificador de la llave de acceso.
  sal: Uint8Array; // Sal del secreto.
  secreto: Uint8Array; // Secreto.
}

// En la app nativa no hay Face ID para la app (todavía).
export async function biometriaDisponible(): Promise<boolean> {
  // No disponible.
  return false;
}

// No se puede obtener el secreto.
export async function obtenerSecreto(_idCredencial: Uint8Array, _sal: Uint8Array): Promise<Uint8Array> {
  // Siempre falla.
  throw new Error('sin-prf');
}

// No se puede registrar.
export async function registrarBiometria(): Promise<RegistroBiometria> {
  // Siempre falla.
  throw new Error('sin-prf');
}
