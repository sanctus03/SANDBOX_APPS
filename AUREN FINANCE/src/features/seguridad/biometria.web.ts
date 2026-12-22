// =============================================================================
// FACE ID / HUELLA (VERSIÓN WEB: LLAVES DE ACCESO CON LA EXTENSIÓN PRF)
// -----------------------------------------------------------------------------
// Para desbloquear con Face ID sin guardar el código en ningún sitio usamos una
// "llave de acceso" (passkey) del propio móvil y su extensión PRF:
//   - Al activarlo, el móvil crea una llave de acceso que vive en su chip
//     seguro (o en el llavero de iCloud) y que solo se usa tras Face ID.
//   - Cada vez que pasas Face ID, la llave de acceso devuelve siempre el mismo
//     secreto de 32 bytes para la "sal" que le damos (eso es PRF).
//   - Con ese secreto se envuelve la llave de datos. Sin tu cara o tu huella no
//     hay secreto, y sin secreto no hay llave de datos.
// Requiere iOS 18 o superior (o un Android/ordenador con llaves de acceso y
// PRF). Si el móvil no lo permite, se usa solo el código.
// La versión para la app nativa está en biometria.ts.
// =============================================================================

// Bytes aleatorios.
import { bytesAleatorios } from './cifrado';

// Resultado de activar Face ID.
export interface RegistroBiometria {
  idCredencial: Uint8Array; // Identificador de la llave de acceso creada.
  sal: Uint8Array; // Sal usada para el secreto.
  secreto: Uint8Array; // Secreto de 32 bytes (solo vive un instante en memoria).
}

// Tiempo máximo que se espera a que el usuario pase Face ID (milisegundos).
const ESPERA = 60_000;

// Copia unos bytes en un ArrayBuffer propio (WebAuthn exige ese tipo).
function buffer(bytes: Uint8Array): ArrayBuffer {
  // Copia independiente.
  return bytes.slice().buffer as ArrayBuffer;
}

// Resultados de la extensión PRF (el tipo aún no viene en TypeScript).
interface ResultadosPrf {
  prf?: { enabled?: boolean; results?: { first?: ArrayBuffer } };
}

// ¿Tiene el dispositivo un lector biométrico (Face ID, Touch ID, huella...) usable desde la web?
export async function biometriaDisponible(): Promise<boolean> {
  // Intentamos preguntarlo; cualquier error = no disponible.
  try {
    // La web debe admitir llaves de acceso.
    if (typeof PublicKeyCredential === 'undefined' || !navigator.credentials) return false;
    // ¿Hay un lector que verifique al usuario (cara, huella o código del móvil)?
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    // No disponible.
    return false;
  }
}

// Pide a la llave de acceso el secreto PRF (muestra Face ID). Lanza un error si se cancela o falla.
export async function obtenerSecreto(idCredencial: Uint8Array, sal: Uint8Array): Promise<Uint8Array> {
  // Pedimos al navegador que use la llave de acceso (aparece Face ID).
  const credencial = (await navigator.credentials.get({
    publicKey: {
      challenge: buffer(bytesAleatorios(32)), // Reto aleatorio (obligatorio, aquí no se comprueba en un servidor).
      allowCredentials: [{ type: 'public-key', id: buffer(idCredencial) }], // Solo nuestra llave de acceso.
      userVerification: 'required', // Obligatorio verificar a la persona (cara, huella o código del móvil).
      timeout: ESPERA, // Tiempo máximo.
      extensions: { prf: { eval: { first: buffer(sal) } } } as AuthenticationExtensionsClientInputs, // Pedimos el secreto PRF.
    },
  })) as PublicKeyCredential | null;
  // Si no hay credencial, se canceló.
  if (!credencial) throw new Error('cancelado');
  // Resultados de la extensión.
  const resultados = credencial.getClientExtensionResults() as ResultadosPrf;
  // Secreto devuelto.
  const secreto = resultados.prf?.results?.first;
  // Si no vino, el móvil no admite PRF.
  if (!secreto) throw new Error('sin-prf');
  // Devolvemos los bytes del secreto.
  return new Uint8Array(secreto);
}

// Crea la llave de acceso para desbloquear la app y devuelve su secreto. Lanza un error si no es posible.
export async function registrarBiometria(): Promise<RegistroBiometria> {
  // Sal nueva para el secreto.
  const sal = bytesAleatorios(32);
  // Pedimos crear la llave de acceso (aparece Face ID).
  const credencial = (await navigator.credentials.create({
    publicKey: {
      rp: { name: 'Auren Finance' }, // Nombre de la app (el dominio es el de la web).
      user: {
        id: buffer(bytesAleatorios(16)), // Identificador aleatorio (no contiene datos personales).
        name: 'Auren Finance', // Nombre que verás en el llavero.
        displayName: 'Desbloqueo de Auren Finance', // Descripción.
      },
      challenge: buffer(bytesAleatorios(32)), // Reto aleatorio (obligatorio).
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // Firma ES256 (la más habitual).
        { type: 'public-key', alg: -257 }, // Firma RS256 (por compatibilidad).
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform', // El lector del propio móvil (no una llave USB).
        userVerification: 'required', // Obligatorio verificar a la persona.
        residentKey: 'preferred', // Llave de acceso guardada en el móvil.
      },
      attestation: 'none', // No pedimos datos del fabricante.
      timeout: ESPERA, // Tiempo máximo.
      extensions: { prf: { eval: { first: buffer(sal) } } } as AuthenticationExtensionsClientInputs, // Pedimos PRF.
    },
  })) as PublicKeyCredential | null;
  // Si no hay credencial, se canceló.
  if (!credencial) throw new Error('cancelado');
  // Identificador de la llave de acceso.
  const idCredencial = new Uint8Array(credencial.rawId);
  // Resultados de la extensión PRF.
  const resultados = credencial.getClientExtensionResults() as ResultadosPrf;
  // Si el móvil no admite PRF, no podemos usar Face ID de forma segura.
  if (!resultados.prf?.enabled) throw new Error('sin-prf');
  // Algunos móviles ya devuelven el secreto al crearla; si no, lo pedimos (segunda vez Face ID).
  const primero = resultados.prf.results?.first;
  // Secreto.
  const secreto = primero ? new Uint8Array(primero) : await obtenerSecreto(idCredencial, sal);
  // Devolvemos todo lo necesario.
  return { idCredencial, sal, secreto };
}
