// =============================================================================
// COPIA EN LA NUBE · CONEXIÓN CON DROPBOX
// -----------------------------------------------------------------------------
// Todo lo que la app necesita de Dropbox, sin librerías de terceros:
//   - Iniciar sesión con PKCE (sin ningún secreto guardado en el código).
//   - Renovar el acceso cuando caduca (cada ~4 horas) sin volver a pedirte nada.
//   - Subir, bajar, listar y borrar las copias de su carpeta.
//   - Desconectar (cancela el permiso en Dropbox).
//
// La app pide el permiso "App folder": solo puede ver su propia carpeta
// (Aplicaciones/Auren Finance), nunca el resto de tu Dropbox. Y lo que sube ya
// va CIFRADO con la contraseña de la copia: Dropbox no puede leerlo.
//
// Las llamadas a internet se hacen con una función "pedir" que se puede
// sustituir en las pruebas automáticas por una falsa (así no hace falta
// conectarse a Dropbox para probar).
// =============================================================================

// Tamaño máximo de una copia (no se baja nada más grande: no llenar la memoria).
import { TAMANO_MAXIMO_COPIA } from '@/features/copia-seguridad/copia';

// Página de Dropbox donde inicias sesión y das permiso a la app.
export const DIRECCION_AUTORIZAR = 'https://www.dropbox.com/oauth2/authorize';
// Dirección donde se canjea el código de vuelta por el acceso (y donde se renueva).
export const DIRECCION_TOKEN = 'https://api.dropboxapi.com/oauth2/token';
// Dirección de las operaciones con datos pequeños (listar, borrar, desconectar).
const API = 'https://api.dropboxapi.com/2';
// Dirección de las operaciones con archivos (subir y bajar).
const CONTENIDO = 'https://content.dropboxapi.com/2';
// Permisos mínimos que pide la app: ver la lista de archivos, leerlos y escribirlos (solo en su carpeta).
export const PERMISOS_DROPBOX = ['files.metadata.read', 'files.content.read', 'files.content.write'];
// Margen de seguridad: el acceso se renueva un minuto antes de que caduque.
const MARGEN_CADUCIDAD_MS = 60_000;

// Lo mínimo que la app usa de una respuesta de internet.
export interface Respuesta {
  ok: boolean; // true si la petición salió bien (códigos 200 a 299).
  status: number; // Código de la respuesta (200, 401, 409...).
  text(): Promise<string>; // Cuerpo de la respuesta como texto.
  headers?: { get(nombre: string): string | null }; // Cabeceras (para saber el tamaño antes de leerla).
}

// Opciones de una petición a internet.
export interface OpcionesPeticion {
  method: 'POST'; // Dropbox usa siempre POST en estas operaciones.
  headers?: Record<string, string>; // Cabeceras (autorización, tipo de contenido...).
  body?: string; // Cuerpo de la petición.
}

// Función que hace una petición a internet (fetch en la app, una falsa en las pruebas).
export type Pedir = (direccion: string, opciones: OpcionesPeticion) => Promise<Respuesta>;

// La función real: usa fetch, que ya trae el navegador.
export const pedirConFetch: Pedir = (direccion, opciones) => fetch(direccion, opciones);

// Acceso temporal a Dropbox (dura unas horas).
export interface AccesoDropbox {
  token: string; // Token de acceso.
  caduca: number; // Momento en que caduca (milisegundos desde 1970).
}

// Lo que la app guarda (cifrado, dentro de su bóveda) para seguir conectada.
export interface SesionDropbox {
  tokenRenovacion: string; // Token que no caduca y sirve para pedir nuevos accesos.
  cuenta: string; // Identificador de la cuenta de Dropbox (para saber si cambias de cuenta).
}

// Un archivo de la carpeta de la app en Dropbox.
export interface ArchivoNube {
  nombre: string; // Nombre del archivo (por ejemplo, auren-finance-copia-2026-12-03.json).
  ruta: string; // Ruta dentro de la carpeta de la app (por ejemplo, /auren-finance-copia-2026-12-03.json).
  fecha: string; // Fecha de la última modificación en Dropbox (formato ISO).
  tamano: number; // Tamaño en bytes.
}

// Tipos de problema con Dropbox, para mostrar un aviso claro al usuario.
//   - 'sesion': has quitado el permiso a la app o la sesión ya no vale: hay que volver a conectar.
//   - 'red': no hay conexión o Dropbox está saturado: se reintenta más tarde.
//   - 'espacio': tu Dropbox está lleno.
//   - 'otro': cualquier otro fallo.
export type TipoErrorDropbox = 'sesion' | 'red' | 'espacio' | 'otro';

// Error de Dropbox con su tipo.
export class ErrorDropbox extends Error {
  // tipo: qué clase de problema es; mensaje: detalle técnico (para el registro, no para el usuario).
  constructor(
    public tipo: TipoErrorDropbox,
    mensaje: string,
  ) {
    // Mensaje del error.
    super(mensaje);
    // Nombre del error.
    this.name = 'ErrorDropbox';
  }
}

// -----------------------------------------------------------------------------
// Inicio de sesión
// -----------------------------------------------------------------------------
// Datos para construir la dirección de la página de inicio de sesión de Dropbox.
export interface DatosAutorizacion {
  claveApp: string; // "App key" de la app en Dropbox (es pública por diseño).
  redireccion: string; // Dirección de la app a la que Dropbox te devuelve.
  reto: string; // Reto PKCE (huella del verificador).
  estado: string; // Texto al azar que debe volver igual.
}

// Construye la dirección de la página de Dropbox donde inicias sesión.
export function direccionAutorizacion(datos: DatosAutorizacion): string {
  // Parámetros de la dirección.
  const parametros = new URLSearchParams({
    client_id: datos.claveApp, // Qué app pide permiso.
    response_type: 'code', // Queremos un código de un solo uso (flujo seguro con PKCE).
    code_challenge: datos.reto, // Reto PKCE.
    code_challenge_method: 'S256', // El reto es una huella SHA-256.
    token_access_type: 'offline', // Pedimos también un token de renovación (para no volver a pedirte la sesión).
    redirect_uri: datos.redireccion, // Adónde volver.
    state: datos.estado, // Estado al azar.
    scope: PERMISOS_DROPBOX.join(' '), // Solo los permisos mínimos.
  });
  // Dirección completa.
  return `${DIRECCION_AUTORIZAR}?${parametros.toString()}`;
}

// Convierte un objeto en un formulario de dirección web (a=1&b=2), que es lo que pide la dirección del token.
function formulario(campos: Record<string, string>): string {
  // URLSearchParams se encarga de escapar los caracteres especiales.
  return new URLSearchParams(campos).toString();
}

// Lee el cuerpo de una respuesta como JSON (o null si no es JSON).
async function leerJson(respuesta: Respuesta): Promise<Record<string, unknown> | null> {
  // Leemos el texto.
  const texto = await respuesta.text();
  // Intentamos interpretarlo.
  try {
    // JSON válido: lo devolvemos si es un objeto.
    const valor: unknown = JSON.parse(texto);
    // Solo nos sirven objetos normales.
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor) ? (valor as Record<string, unknown>) : null;
  } catch {
    // No era JSON.
    return null;
  }
}

// Lee el cuerpo de una bajada sin pasar del tamaño máximo de una copia (pentest 1.7):
// un archivo enorme en la carpeta de la app no puede dejar la app sin memoria.
async function leerSinPasarse(respuesta: Respuesta): Promise<string> {
  // Tamaño que anuncia Dropbox (0 si no lo dice).
  const anunciado = Number(respuesta.headers?.get('content-length') ?? 0);
  // Si ya anuncia más de la cuenta, ni lo leemos.
  if (anunciado > TAMANO_MAXIMO_COPIA) throw new ErrorDropbox('otro', `bajar: archivo demasiado grande (${anunciado})`);
  // Leemos el texto.
  const texto = await respuesta.text();
  // Si al final es más grande de la cuenta, lo descartamos.
  if (texto.length > TAMANO_MAXIMO_COPIA) throw new ErrorDropbox('otro', 'bajar: archivo demasiado grande');
  // Texto de la copia.
  return texto;
}

// Hace una petición y convierte los fallos de conexión en un ErrorDropbox de tipo 'red'.
async function pedirSeguro(pedir: Pedir, direccion: string, opciones: OpcionesPeticion): Promise<Respuesta> {
  // Intentamos la petición.
  try {
    // Devolvemos la respuesta tal cual.
    return await pedir(direccion, opciones);
  } catch (error) {
    // fetch solo falla así cuando no hay conexión (o la bloquea el navegador).
    throw new ErrorDropbox('red', error instanceof Error ? error.message : String(error));
  }
}

// Convierte la respuesta de la dirección del token en un acceso (y, si viene, en una sesión).
async function leerRespuestaToken(respuesta: Respuesta, ahora: number): Promise<{ acceso: AccesoDropbox; json: Record<string, unknown> }> {
  // Leemos el cuerpo.
  const json = await leerJson(respuesta);
  // Si Dropbox dice que la sesión no vale (permiso quitado, token caducado o código usado)...
  if (!respuesta.ok) {
    // ...distinguimos "hay que volver a conectar" de "fallo pasajero".
    const sesionInvalida = respuesta.status === 400 || respuesta.status === 401;
    // Error con su tipo.
    throw new ErrorDropbox(sesionInvalida ? 'sesion' : tipoPorCodigo(respuesta.status), `token ${respuesta.status} ${json?.error ?? ''}`);
  }
  // El token de acceso tiene que ser texto.
  if (!json || typeof json.access_token !== 'string') throw new ErrorDropbox('otro', 'respuesta del token sin access_token');
  // Segundos que dura el acceso (si no viene, suponemos 4 horas, lo habitual en Dropbox).
  const segundos = typeof json.expires_in === 'number' ? json.expires_in : 14_400;
  // Devolvemos el acceso y el cuerpo completo (por si hace falta algún otro dato).
  return { acceso: { token: json.access_token, caduca: ahora + segundos * 1000 }, json };
}

// Tipo de error según el código de respuesta.
function tipoPorCodigo(codigo: number): TipoErrorDropbox {
  // 401: el acceso no vale.
  if (codigo === 401) return 'sesion';
  // 429 (demasiadas peticiones) y 5xx (Dropbox con problemas): se reintentará más tarde.
  if (codigo === 429 || codigo >= 500) return 'red';
  // Cualquier otro.
  return 'otro';
}

// Datos para canjear el código de vuelta por la sesión.
export interface DatosCanje {
  claveApp: string; // "App key" de la app.
  codigo: string; // Código que trae la dirección al volver de Dropbox.
  verificador: string; // Verificador PKCE guardado antes de ir a Dropbox.
  redireccion: string; // La misma dirección de vuelta que se usó al ir.
}

// Canjea el código de vuelta por el acceso y la sesión permanente. No envía ningún secreto:
// el verificador PKCE demuestra que somos la misma app que empezó el inicio de sesión.
export async function canjearCodigo(datos: DatosCanje, pedir: Pedir = pedirConFetch, ahora = Date.now()): Promise<{ sesion: SesionDropbox; acceso: AccesoDropbox }> {
  // Petición a la dirección del token.
  const respuesta = await pedirSeguro(pedir, DIRECCION_TOKEN, {
    method: 'POST', // Siempre POST.
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Formulario.
    body: formulario({
      grant_type: 'authorization_code', // Canje de un código.
      code: datos.codigo, // El código.
      code_verifier: datos.verificador, // El verificador PKCE.
      client_id: datos.claveApp, // Qué app.
      redirect_uri: datos.redireccion, // La misma dirección de vuelta.
    }),
  });
  // Interpretamos la respuesta.
  const { acceso, json } = await leerRespuestaToken(respuesta, ahora);
  // Sin token de renovación la copia no podría ser automática.
  if (typeof json.refresh_token !== 'string') throw new ErrorDropbox('otro', 'Dropbox no ha dado token de renovación');
  // Identificador de la cuenta (puede faltar; entonces queda vacío).
  const cuenta = typeof json.account_id === 'string' ? json.account_id : '';
  // Devolvemos la sesión y el primer acceso.
  return { sesion: { tokenRenovacion: json.refresh_token, cuenta }, acceso };
}

// Pide un acceso nuevo con el token de renovación (sin secreto: así lo permite Dropbox con PKCE).
export async function renovarAcceso(claveApp: string, tokenRenovacion: string, pedir: Pedir = pedirConFetch, ahora = Date.now()): Promise<AccesoDropbox> {
  // Petición a la dirección del token.
  const respuesta = await pedirSeguro(pedir, DIRECCION_TOKEN, {
    method: 'POST', // Siempre POST.
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Formulario.
    body: formulario({
      grant_type: 'refresh_token', // Renovación.
      refresh_token: tokenRenovacion, // El token de renovación.
      client_id: claveObligatoria(claveApp), // Qué app (sin secreto).
    }),
  });
  // Devolvemos solo el acceso.
  return (await leerRespuestaToken(respuesta, ahora)).acceso;
}

// Devuelve la clave de la app comprobando que no está vacía (un fallo de configuración se ve enseguida).
function claveObligatoria(claveApp: string): string {
  // Sin clave no se puede hablar con Dropbox.
  if (!claveApp) throw new ErrorDropbox('otro', 'falta la App key de Dropbox');
  // La devolvemos tal cual.
  return claveApp;
}

// Convierte un objeto en el texto de la cabecera Dropbox-API-Arg. Las cabeceras solo admiten
// caracteres básicos (ASCII), así que las letras con tilde se escriben como á, etc.
export function cabeceraArgumento(argumento: Record<string, unknown>): string {
  // JSON normal y luego escapamos todo lo que no sea ASCII.
  return JSON.stringify(argumento).replace(/[\u007f-￿]/g, (letra) => `\\u${letra.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

// -----------------------------------------------------------------------------
// Cliente: las operaciones con archivos, renovando el acceso cuando haga falta
// -----------------------------------------------------------------------------
export class ClienteDropbox {
  // Acceso actual (null hasta la primera operación).
  private acceso: AccesoDropbox | null = null;

  // claveApp: "App key"; tokenRenovacion: de la sesión guardada; pedir y reloj: sustituibles en las pruebas.
  constructor(
    private claveApp: string,
    private tokenRenovacion: string,
    private pedir: Pedir = pedirConFetch,
    private reloj: () => number = Date.now,
  ) {}

  // Devuelve un token de acceso válido (lo renueva si no hay o está a punto de caducar).
  private async token(forzarRenovacion = false): Promise<string> {
    // ¿Hace falta uno nuevo?
    if (forzarRenovacion || !this.acceso || this.acceso.caduca - MARGEN_CADUCIDAD_MS <= this.reloj()) {
      // Lo pedimos con el token de renovación.
      this.acceso = await renovarAcceso(this.claveApp, this.tokenRenovacion, this.pedir, this.reloj());
    }
    // Devolvemos el token.
    return this.acceso.token;
  }

  // Hace una llamada con el token; si Dropbox dice que el acceso ya no vale (401), lo renueva y repite una vez.
  private async llamar(direccion: string, cabeceras: Record<string, string>, cuerpo?: string): Promise<Respuesta> {
    // Primer intento con el token actual.
    let respuesta = await pedirSeguro(this.pedir, direccion, { method: 'POST', headers: { ...cabeceras, Authorization: `Bearer ${await this.token()}` }, body: cuerpo });
    // Si el acceso ha caducado antes de tiempo (o lo ha anulado Dropbox)...
    if (respuesta.status === 401) {
      // ...pedimos uno nuevo y repetimos la llamada.
      respuesta = await pedirSeguro(this.pedir, direccion, { method: 'POST', headers: { ...cabeceras, Authorization: `Bearer ${await this.token(true)}` }, body: cuerpo });
    }
    // Devolvemos la respuesta.
    return respuesta;
  }

  // Convierte una respuesta fallida en un ErrorDropbox con su tipo.
  private async fallo(respuesta: Respuesta, operacion: string): Promise<ErrorDropbox> {
    // Leemos el resumen del error que manda Dropbox (por ejemplo, "path/insufficient_space/...").
    const json = await leerJson(respuesta);
    // Resumen como texto.
    const resumen = typeof json?.error_summary === 'string' ? json.error_summary : '';
    // Dropbox lleno.
    if (resumen.includes('insufficient_space')) return new ErrorDropbox('espacio', `${operacion}: ${resumen}`);
    // Resto, según el código.
    return new ErrorDropbox(tipoPorCodigo(respuesta.status), `${operacion} ${respuesta.status}: ${resumen}`);
  }

  // Sube un archivo de texto (lo sustituye si ya existe).
  async subir(ruta: string, texto: string): Promise<void> {
    // Llamada de subida.
    const respuesta = await this.llamar(`${CONTENIDO}/files/upload`, {
      'Content-Type': 'application/octet-stream', // Contenido "en bruto".
      // Ruta, sustituir si existe y sin avisar al usuario en Dropbox de cada cambio.
      'Dropbox-API-Arg': cabeceraArgumento({ path: ruta, mode: 'overwrite', autorename: false, mute: true }),
    }, texto);
    // Si falla, lanzamos el error.
    if (!respuesta.ok) throw await this.fallo(respuesta, 'subir');
  }

  // Baja un archivo de texto (o null si no existe).
  async bajar(ruta: string): Promise<string | null> {
    // Llamada de bajada.
    const respuesta = await this.llamar(`${CONTENIDO}/files/download`, { 'Dropbox-API-Arg': cabeceraArgumento({ path: ruta }) });
    // Si salió bien, devolvemos el texto (si no es enorme).
    if (respuesta.ok) return leerSinPasarse(respuesta);
    // Error 409 = problema con la ruta; lo leemos para ver si es "no existe".
    const error = await this.fallo(respuesta, 'bajar');
    // Si el archivo no existe, devolvemos null.
    if (respuesta.status === 409 && error.message.includes('not_found')) return null;
    // Cualquier otro problema es un error.
    throw error;
  }

  // Lista los archivos de la carpeta de la app.
  async listar(): Promise<ArchivoNube[]> {
    // Archivos encontrados.
    const archivos: ArchivoNube[] = [];
    // Primera página: la carpeta raíz de la app se escribe como ''.
    let respuesta = await this.llamar(`${API}/files/list_folder`, { 'Content-Type': 'application/json' }, JSON.stringify({ path: '' }));
    // Recorremos todas las páginas (Dropbox las parte si hay muchos archivos).
    for (let pagina = 0; pagina < 50; pagina++) {
      // Si falla, lanzamos el error.
      if (!respuesta.ok) throw await this.fallo(respuesta, 'listar');
      // Leemos la página.
      const json = await leerJson(respuesta);
      // Elementos de la página (o lista vacía si no vienen).
      const entradas = Array.isArray(json?.entries) ? json.entries : [];
      // Nos quedamos solo con los archivos (no carpetas) y con los datos que usamos.
      for (const entrada of entradas) {
        // Debe ser un objeto de tipo archivo.
        if (typeof entrada !== 'object' || entrada === null || entrada['.tag'] !== 'file') continue;
        // Lo añadimos con valores seguros.
        archivos.push({
          nombre: String(entrada.name ?? ''), // Nombre.
          ruta: String(entrada.path_lower ?? ''), // Ruta.
          fecha: String(entrada.server_modified ?? ''), // Fecha.
          tamano: typeof entrada.size === 'number' ? entrada.size : 0, // Tamaño.
        });
      }
      // Si no hay más páginas, terminamos.
      if (json?.has_more !== true || typeof json.cursor !== 'string') break;
      // Siguiente página.
      respuesta = await this.llamar(`${API}/files/list_folder/continue`, { 'Content-Type': 'application/json' }, JSON.stringify({ cursor: json.cursor }));
    }
    // Devolvemos los archivos.
    return archivos;
  }

  // Borra un archivo (si ya no existe, no pasa nada).
  async borrar(ruta: string): Promise<void> {
    // Llamada de borrado.
    const respuesta = await this.llamar(`${API}/files/delete_v2`, { 'Content-Type': 'application/json' }, JSON.stringify({ path: ruta }));
    // Si salió bien, terminamos.
    if (respuesta.ok) return;
    // Leemos el error.
    const error = await this.fallo(respuesta, 'borrar');
    // Si el archivo ya no existía, lo damos por bueno.
    if (respuesta.status === 409 && error.message.includes('not_found')) return;
    // Cualquier otro problema es un error.
    throw error;
  }

  // Desconecta: cancela en Dropbox el permiso de esta sesión. Si falla (sin conexión), no pasa nada:
  // la app borra igualmente su sesión, y el permiso se puede quitar también desde la web de Dropbox.
  async desconectar(): Promise<void> {
    // Intentamos cancelar el permiso.
    try {
      // Esta operación no lleva datos.
      await this.llamar(`${API}/auth/token/revoke`, {});
    } catch {
      // Sin conexión o sesión ya inválida: no hay nada más que hacer.
    }
    // Olvidamos el acceso en memoria.
    this.acceso = null;
  }
}
