// =============================================================================
// CIFRADO · LAS PIEZAS CRIPTOGRÁFICAS DE LA APP
// -----------------------------------------------------------------------------
// Funciones "puras" que cifran y descifran con las herramientas criptográficas
// que ya trae el navegador (Web Crypto API). No usamos librerías de terceros:
// así no hay código ajeno tocando tus datos.
//
// Cómo se protegen los datos (idea general):
//   1. Los datos se cifran con una LLAVE DE DATOS aleatoria (AES-256-GCM).
//   2. Esa llave nunca se guarda tal cual: se guarda "envuelta" (cifrada) con
//      otra llave, que sale de:
//        - tu código o contraseña (PBKDF2 con 600.000 vueltas), o
//        - Face ID / huella (extensión PRF de las llaves de acceso), o
//        - una llave del propio dispositivo que no se puede exportar (si no
//          has puesto código).
//   3. Sin la llave que la envuelve, la llave de datos no sirve de nada, y sin
//      la llave de datos los datos son solo ruido.
//
// AES-GCM además detecta cualquier cambio en los datos cifrados: si alguien
// los manipula, el descifrado falla en lugar de devolver datos falsos.
// =============================================================================

// Traducción de los mensajes al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Número de vueltas de PBKDF2 para convertir un código en una llave. Cuantas más
// vueltas, más tarda cada intento (≈0,5 s en un móvil): probar códigos a ciegas
// se vuelve muy lento. 600.000 es la cifra que recomienda OWASP para PBKDF2-SHA256.
export const ITERACIONES_PBKDF2 = 600_000;
// Longitud de la "sal" (bytes aleatorios que hacen única cada derivación).
const BYTES_SAL = 16;
// Longitud del vector inicial de AES-GCM (12 bytes es el tamaño estándar).
const BYTES_IV = 12;

// Un bloque cifrado: el vector inicial (iv) y los bytes cifrados.
export interface BloqueCifrado {
  iv: Uint8Array; // Vector inicial (aleatorio en cada cifrado; no es secreto).
  datos: Uint8Array; // Datos cifrados (incluyen la etiqueta que detecta manipulaciones).
}

// Una llave envuelta con un código o contraseña: incluye cómo se derivó la llave que la envuelve.
export interface EnvolturaCodigo extends BloqueCifrado {
  sal: Uint8Array; // Sal de PBKDF2.
  iteraciones: number; // Vueltas de PBKDF2 usadas.
}

// -----------------------------------------------------------------------------
// Utilidades básicas
// -----------------------------------------------------------------------------
// Devuelve las herramientas criptográficas del navegador (o lanza un error si no existen).
function sutil(): SubtleCrypto {
  // crypto.subtle solo existe en páginas seguras (https) y navegadores modernos.
  const herramientas = globalThis.crypto?.subtle;
  // Si no está, no podemos cifrar.
  if (!herramientas) throw new Error(t('Este dispositivo no permite cifrar los datos.'));
  // Devolvemos las herramientas.
  return herramientas;
}

// ¿Se puede cifrar en este dispositivo? (navegador moderno en una página https).
export function cifradoDisponible(): boolean {
  // Comprobamos que existen crypto.subtle y crypto.getRandomValues.
  return typeof globalThis.crypto?.subtle?.encrypt === 'function' && typeof globalThis.crypto?.getRandomValues === 'function';
}

// Crea bytes aleatorios de calidad criptográfica (imposibles de predecir).
export function bytesAleatorios(cantidad: number): Uint8Array {
  // Reservamos el espacio.
  const bytes = new Uint8Array(cantidad);
  // El navegador lo rellena con azar del sistema operativo.
  globalThis.crypto.getRandomValues(bytes);
  // Devolvemos los bytes.
  return bytes;
}

// Convierte bytes en texto Base64 (para guardarlos en un archivo de texto).
export function aBase64(bytes: Uint8Array): string {
  // Juntamos los bytes en una cadena "binaria" por trozos (evita errores con datos grandes).
  let binario = '';
  // Tamaño de cada trozo.
  const TROZO = 0x8000;
  // Recorremos los bytes de trozo en trozo.
  for (let i = 0; i < bytes.length; i += TROZO) {
    // Cada byte se convierte en un carácter.
    binario += String.fromCharCode(...bytes.subarray(i, i + TROZO));
  }
  // btoa convierte esa cadena en Base64.
  return btoa(binario);
}

// Convierte texto Base64 en bytes (lo contrario de aBase64).
export function deBase64(texto: string): Uint8Array {
  // atob convierte el Base64 en una cadena "binaria".
  const binario = atob(texto);
  // Reservamos un byte por carácter.
  const bytes = new Uint8Array(binario.length);
  // Copiamos el código de cada carácter.
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  // Devolvemos los bytes.
  return bytes;
}

// Convierte un texto en bytes UTF-8.
function aBytes(texto: string): Uint8Array {
  // TextEncoder hace la conversión.
  return new TextEncoder().encode(texto);
}

// Convierte bytes UTF-8 en texto.
function aTexto(bytes: Uint8Array): string {
  // TextDecoder hace la conversión.
  return new TextDecoder().decode(bytes);
}

// Copia unos bytes en un ArrayBuffer propio (Web Crypto exige ese tipo exacto).
function buffer(bytes: Uint8Array): ArrayBuffer {
  // slice crea una copia independiente con solo esos bytes.
  return bytes.slice().buffer as ArrayBuffer;
}

// -----------------------------------------------------------------------------
// Llaves
// -----------------------------------------------------------------------------
// Crea una llave de datos nueva (AES-256-GCM). Es "exportable" solo para poder envolverla.
export function generarLlaveDatos(): Promise<CryptoKey> {
  // generateKey crea una llave aleatoria del tipo indicado.
  return sutil().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']) as Promise<CryptoKey>;
}

// Crea una llave del dispositivo: NO exportable (ni la propia app puede leer sus bytes).
export function generarLlaveDispositivo(): Promise<CryptoKey> {
  // false = no exportable. Solo sirve para cifrar y descifrar dentro del navegador.
  return sutil().generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) as Promise<CryptoKey>;
}

// Convierte un código o contraseña en una llave con PBKDF2-SHA256.
export async function derivarLlaveDeCodigo(codigo: string, sal: Uint8Array, iteraciones: number): Promise<CryptoKey> {
  // Importamos el código como "material" para derivar llaves.
  const material = await sutil().importKey('raw', buffer(aBytes(codigo)), 'PBKDF2', false, ['deriveKey']);
  // Derivamos una llave AES-256-GCM (no exportable) con la sal y las vueltas indicadas.
  return sutil().deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: buffer(sal), iterations: iteraciones }, // Parámetros de PBKDF2.
    material, // Código.
    { name: 'AES-GCM', length: 256 }, // Tipo de la llave resultante.
    false, // No exportable.
    ['encrypt', 'decrypt'], // Usos.
  );
}

// Convierte el secreto que da Face ID / huella (PRF) en una llave con HKDF-SHA256.
export async function derivarLlaveDeSecreto(secreto: Uint8Array, sal: Uint8Array): Promise<CryptoKey> {
  // Importamos el secreto como material para HKDF.
  const material = await sutil().importKey('raw', buffer(secreto), 'HKDF', false, ['deriveKey']);
  // Derivamos una llave AES-256-GCM ligada a este uso concreto ("info").
  return sutil().deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: buffer(sal), info: buffer(aBytes('auric-biometria-v1')) }, // Parámetros.
    material, // Secreto.
    { name: 'AES-GCM', length: 256 }, // Tipo de la llave resultante.
    false, // No exportable.
    ['encrypt', 'decrypt'], // Usos.
  );
}

// -----------------------------------------------------------------------------
// Cifrar y descifrar
// -----------------------------------------------------------------------------
// Cifra bytes con una llave AES-GCM. "contexto" ata el cifrado a un uso (si no coincide al descifrar, falla).
export async function cifrarBytes(llave: CryptoKey, bytes: Uint8Array, contexto: string): Promise<BloqueCifrado> {
  // Vector inicial nuevo y aleatorio para cada cifrado (nunca se repite).
  const iv = bytesAleatorios(BYTES_IV);
  // Ciframos.
  const cifrado = await sutil().encrypt(
    { name: 'AES-GCM', iv: buffer(iv), additionalData: buffer(aBytes(contexto)) }, // Parámetros.
    llave, // Llave.
    buffer(bytes), // Datos.
  );
  // Devolvemos el vector y los datos cifrados.
  return { iv, datos: new Uint8Array(cifrado) };
}

// Descifra bytes. Si la llave no es la correcta o los datos se han tocado, lanza un error.
export async function descifrarBytes(llave: CryptoKey, bloque: BloqueCifrado, contexto: string): Promise<Uint8Array> {
  // Desciframos (AES-GCM comprueba a la vez que nada ha cambiado).
  const claro = await sutil().decrypt(
    { name: 'AES-GCM', iv: buffer(bloque.iv), additionalData: buffer(aBytes(contexto)) }, // Parámetros.
    llave, // Llave.
    buffer(bloque.datos), // Datos cifrados.
  );
  // Devolvemos los bytes descifrados.
  return new Uint8Array(claro);
}

// Cifra un texto.
export function cifrarTexto(llave: CryptoKey, texto: string, contexto: string): Promise<BloqueCifrado> {
  // Pasamos el texto a bytes y lo ciframos.
  return cifrarBytes(llave, aBytes(texto), contexto);
}

// Descifra un texto.
export async function descifrarTexto(llave: CryptoKey, bloque: BloqueCifrado, contexto: string): Promise<string> {
  // Desciframos y pasamos los bytes a texto.
  return aTexto(await descifrarBytes(llave, bloque, contexto));
}

// -----------------------------------------------------------------------------
// Envolver la llave de datos
// -----------------------------------------------------------------------------
// Contexto con el que se envuelven las llaves (distinto del de los datos).
const CONTEXTO_LLAVE = 'auric-llave-datos-v1';

// Envuelve (cifra) la llave de datos con otra llave.
export async function envolverLlave(llaveQueEnvuelve: CryptoKey, llaveDatos: CryptoKey): Promise<BloqueCifrado> {
  // Sacamos los 32 bytes de la llave de datos (solo existen un instante en memoria).
  const bytes = new Uint8Array(await sutil().exportKey('raw', llaveDatos));
  // Los ciframos con la llave que envuelve.
  const bloque = await cifrarBytes(llaveQueEnvuelve, bytes, CONTEXTO_LLAVE);
  // Borramos la copia en claro de los bytes.
  bytes.fill(0);
  // Devolvemos la llave envuelta.
  return bloque;
}

// Desenvuelve la llave de datos. Si la llave que envuelve no es la buena, lanza un error.
export async function desenvolverLlave(llaveQueEnvuelve: CryptoKey, envuelta: BloqueCifrado): Promise<CryptoKey> {
  // Desciframos los 32 bytes de la llave de datos.
  const bytes = await descifrarBytes(llaveQueEnvuelve, envuelta, CONTEXTO_LLAVE);
  // Los convertimos de nuevo en una llave AES-GCM (exportable, para poder volver a envolverla).
  const llave = await sutil().importKey('raw', buffer(bytes), { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']);
  // Borramos la copia en claro de los bytes.
  bytes.fill(0);
  // Devolvemos la llave.
  return llave;
}

// Envuelve la llave de datos con un código: crea la sal y deriva la llave del código.
export async function envolverConCodigo(codigo: string, llaveDatos: CryptoKey, iteraciones = ITERACIONES_PBKDF2): Promise<EnvolturaCodigo> {
  // Sal nueva y aleatoria.
  const sal = bytesAleatorios(BYTES_SAL);
  // Llave derivada del código.
  const llaveCodigo = await derivarLlaveDeCodigo(codigo, sal, iteraciones);
  // Envolvemos y añadimos los datos de la derivación.
  return { ...(await envolverLlave(llaveCodigo, llaveDatos)), sal, iteraciones };
}

// Desenvuelve la llave de datos con un código (lanza un error si el código no es el correcto).
export async function desenvolverConCodigo(codigo: string, envoltura: EnvolturaCodigo): Promise<CryptoKey> {
  // Derivamos la llave del código con la misma sal y vueltas.
  const llaveCodigo = await derivarLlaveDeCodigo(codigo, envoltura.sal, envoltura.iteraciones);
  // Intentamos desenvolver (si el código es otro, AES-GCM lo detecta y falla).
  return desenvolverLlave(llaveCodigo, envoltura);
}

// -----------------------------------------------------------------------------
// Cifrado con contraseña de textos sueltos (copias de seguridad)
// -----------------------------------------------------------------------------
// Texto cifrado con contraseña, listo para guardarse en un archivo (todo en Base64).
export interface TextoCifradoConClave {
  algoritmo: 'AES-256-GCM'; // Algoritmo de cifrado.
  derivacion: 'PBKDF2-SHA256'; // Cómo se convierte la contraseña en llave.
  iteraciones: number; // Vueltas de PBKDF2.
  sal: string; // Sal (Base64).
  iv: string; // Vector inicial (Base64).
  datos: string; // Datos cifrados (Base64).
}

// Cifra un texto con una contraseña.
export async function cifrarConClave(texto: string, clave: string, contexto: string, iteraciones = ITERACIONES_PBKDF2): Promise<TextoCifradoConClave> {
  // Sal nueva y aleatoria.
  const sal = bytesAleatorios(BYTES_SAL);
  // Llave derivada de la contraseña.
  const llave = await derivarLlaveDeCodigo(clave, sal, iteraciones);
  // Ciframos el texto.
  const bloque = await cifrarTexto(llave, texto, contexto);
  // Devolvemos todo en Base64.
  return {
    algoritmo: 'AES-256-GCM', // Algoritmo.
    derivacion: 'PBKDF2-SHA256', // Derivación.
    iteraciones, // Vueltas.
    sal: aBase64(sal), // Sal.
    iv: aBase64(bloque.iv), // Vector inicial.
    datos: aBase64(bloque.datos), // Datos cifrados.
  };
}

// Descifra un texto cifrado con contraseña (lanza un error si la contraseña no es la correcta).
export async function descifrarConClave(cifrado: TextoCifradoConClave, clave: string, contexto: string): Promise<string> {
  // Llave derivada de la contraseña con la misma sal y vueltas.
  const llave = await derivarLlaveDeCodigo(clave, deBase64(cifrado.sal), cifrado.iteraciones);
  // Desciframos el texto.
  return descifrarTexto(llave, { iv: deBase64(cifrado.iv), datos: deBase64(cifrado.datos) }, contexto);
}

// -----------------------------------------------------------------------------
// Comprobaciones de los códigos
// -----------------------------------------------------------------------------
// Longitud del código numérico (PIN).
export const LONGITUD_PIN = 6;
// Longitud mínima de la contraseña.
export const LONGITUD_MINIMA_CONTRASENA = 8;

// Devuelve un mensaje si el PIN es demasiado fácil de adivinar (o null si vale).
export function problemaPin(pin: string): string | null {
  // Debe tener exactamente 6 cifras.
  if (!new RegExp(`^\\d{${LONGITUD_PIN}}$`).test(pin)) return t('El código debe tener {0} cifras.', LONGITUD_PIN);
  // Todas las cifras iguales (111111, 000000...).
  if (/^(\d)\1+$/.test(pin)) return t('Elige un código menos fácil de adivinar.');
  // Cifras seguidas hacia arriba o hacia abajo (123456, 654321...).
  const cifras = pin.split('').map(Number);
  // Diferencias entre cada cifra y la siguiente.
  const pasos = cifras.slice(1).map((cifra, i) => cifra - cifras[i]);
  // Si todas las diferencias son +1 o todas son -1, es una escalera.
  if (pasos.every((paso) => paso === 1) || pasos.every((paso) => paso === -1)) return t('Elige un código menos fácil de adivinar.');
  // Códigos muy usados.
  if (['121212', '112233', '123123', '696969', '159753'].includes(pin)) return t('Elige un código menos fácil de adivinar.');
  // El código vale.
  return null;
}

// Devuelve un mensaje si la contraseña es demasiado débil (o null si vale).
export function problemaContrasena(contrasena: string): string | null {
  // Longitud mínima.
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) return t('La contraseña debe tener al menos {0} caracteres.', LONGITUD_MINIMA_CONTRASENA);
  // Todo el mismo carácter.
  if (/^(.)\1+$/.test(contrasena)) return t('Elige una contraseña menos fácil de adivinar.');
  // La contraseña vale.
  return null;
}
