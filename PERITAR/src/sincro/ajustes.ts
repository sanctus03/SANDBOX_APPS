// =============================================================================
// AJUSTES DE LA SINCRONIZACIÓN (SANDBOX)
// -----------------------------------------------------------------------------
// Nombres con los que se guarda cada cosa (TODOS empiezan por «peritar-sandbox-»
// porque la sandbox comparte dominio con la app real y no debe tocar sus
// datos) y comprobación de la dirección y la clave del servicio (Supabase).
// =============================================================================

// Dirección y clave escritas en la app.
export const CLAVE_SERVICIO = 'peritar-sandbox-servicio';
// Sesión de Supabase (la guarda su librería).
export const CLAVE_SESION = 'peritar-sandbox-sesion';
// Última «base» sincronizada y su versión.
export const CLAVE_SINCRO = 'peritar-sandbox-sincro';

// Dirección del proyecto y clave PÚBLICA (publishable o anon).
export interface Servicio {
  url: string;
  clave: string;
}

// Valores puestos al construir la web (vacíos en el repositorio: aquí no se escribe ninguna clave).
// Expo solo sustituye las variables escritas así, con punto y por su nombre.
export const SERVICIO_DE_CONSTRUCCION: Servicio = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  clave: process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '',
};

// ¿Es una clave secreta (la que se salta toda la protección)? Nunca debe ir en una app.
function esClaveSecreta(clave: string): boolean {
  if (clave.startsWith('sb_secret_')) return true;
  // Las claves antiguas son un «JWT»: su parte central dice el papel que tienen.
  try {
    const centro = clave.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return (JSON.parse(atob(centro)) as { role?: string }).role === 'service_role';
  } catch {
    return false;
  }
}

// Limpia y comprueba lo escrito. Lanza un error con un mensaje claro.
export function comprobarServicio(url: string, clave: string): Servicio {
  // Se admite la dirección pegada con barra final o con «/rest/v1».
  const direccion = url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  // La política de seguridad de la página solo deja conectar con *.supabase.co.
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(direccion)) throw new Error('La URL debe ser como https://xxxx.supabase.co');
  const publica = clave.trim();
  if (!publica) throw new Error('Pega la clave pública (publishable key).');
  if (esClaveSecreta(publica)) throw new Error('Esa es la clave SECRETA. Usa la pública (publishable o anon).');
  return { url: direccion, clave: publica };
}
