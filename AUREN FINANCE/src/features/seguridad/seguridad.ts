// =============================================================================
// SEGURIDAD · ESTADO DEL BLOQUEO Y ACCIONES
// -----------------------------------------------------------------------------
// Decide si la app está abierta o bloqueada y hace todo lo relacionado con el
// código, Face ID y las llaves:
//
//   - Sin código: los datos se cifran igualmente con una llave del dispositivo
//     que no se puede exportar. La app abre directamente.
//   - Con código (PIN de 6 cifras o contraseña): la llave de datos se guarda
//     envuelta con tu código. Al abrir la app hay que escribirlo (o usar Face
//     ID). Sin él, los datos guardados son ilegibles.
//   - Tras 5 códigos incorrectos seguidos hay que esperar (30 s, 1 min, 5 min
//     y luego 15 min por intento) para que probar códigos sea inútil.
//
// Las pantallas leen este estado con useSeguridad(...) igual que el almacén de
// datos. Nada de aquí guarda el código: solo las llaves envueltas.
// =============================================================================

// create crea el almacén del estado.
import { create } from 'zustand';

// Base de datos local (IndexedDB en la web).
import { baseDatos } from './baseDatosLocal';
// Face ID / huella.
import { biometriaDisponible, obtenerSecreto, registrarBiometria } from './biometria';
// Bóveda: llave en memoria, cola de escrituras y datos cifrados.
import {
  CLAVES,
  cifrarDatos,
  descartarPendientes,
  enCola,
  fijarLlave,
  leerConfig,
  leerDatos,
  llaveActual,
  olvidarLlave,
  secretosConLlaveNueva,
  vaciarPendientes,
  type ConfigSeguridad,
} from './boveda';
// Datos antiguos sin cifrar (versión 1.5) y copia de las preferencias.
import { datosAntiguos } from './plataforma';
import { borrarPreferencias } from './preferencias';
// Piezas criptográficas.
import {
  derivarLlaveDeSecreto,
  desenvolverConCodigo,
  desenvolverLlave,
  envolverConCodigo,
  envolverLlave,
  generarLlaveDatos,
  generarLlaveDispositivo,
  type BloqueCifrado,
} from './cifrado';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Fotos de los tickets: se vuelven a cifrar al cambiar la llave de datos.
import { recifrarTickets } from '@/features/tickets/almacenTickets';

// Estados posibles de la app.
export type EstadoBloqueo = 'iniciando' | 'bloqueada' | 'abierta' | 'error';
// Tipo de código.
export type TipoCodigo = 'pin' | 'contrasena';
// Resultado de intentar activar Face ID.
export type ResultadoBiometria = 'activada' | 'cancelada' | 'no-disponible';

// Intentos fallidos permitidos antes de tener que esperar.
export const INTENTOS_SIN_ESPERA = 5;
// Opciones de bloqueo automático (segundos fuera de la app).
export const TIEMPOS_BLOQUEO = [0, 60, 300, 900] as const;

// Lo que ven las pantallas.
interface EstadoSeguridad {
  estado: EstadoBloqueo; // Abierta, bloqueada, cargando o con error.
  codigoActivo: boolean; // ¿Hay código?
  tipoCodigo: TipoCodigo | null; // PIN o contraseña.
  biometriaActiva: boolean; // ¿Se puede desbloquear con Face ID?
  tiempoBloqueo: number; // Segundos fuera de la app antes de bloquearse.
  intentosFallidos: number; // Códigos incorrectos seguidos.
  esperaHasta: number; // Hasta cuándo hay que esperar (milisegundos desde 1970).
  error: string | null; // Mensaje si algo ha fallado.
}

// Acciones.
interface AccionesSeguridad {
  iniciar: () => Promise<void>; // Lee la configuración al abrir la app.
  desbloquearConCodigo: (codigo: string) => Promise<boolean>; // Prueba un código.
  desbloquearConBiometria: () => Promise<boolean>; // Desbloquea con Face ID.
  bloquear: () => Promise<void>; // Bloquea ya (si hay código).
  comprobarCodigo: (codigo: string) => Promise<boolean>; // ¿Es el código correcto? (sin cambiar nada).
  activarCodigo: (codigo: string, tipo: TipoCodigo) => Promise<void>; // Pone un código.
  cambiarCodigo: (actual: string, nuevo: string, tipo: TipoCodigo) => Promise<boolean>; // Cambia el código.
  quitarCodigo: (actual: string) => Promise<boolean>; // Quita el código.
  activarBiometria: () => Promise<ResultadoBiometria>; // Activa Face ID.
  desactivarBiometria: () => Promise<void>; // Desactiva Face ID.
  cambiarTiempoBloqueo: (segundos: number) => Promise<void>; // Cambia el bloqueo automático.
  avisarError: (mensaje: string) => void; // Muestra la pantalla de error.
  borrarTodoYEmpezar: () => Promise<void>; // Borra datos y llaves (código olvidado).
}

// Estado inicial: cargando, sin código.
const INICIAL: EstadoSeguridad = {
  estado: 'iniciando', // Cargando.
  codigoActivo: false, // Sin código.
  tipoCodigo: null, // Sin tipo.
  biometriaActiva: false, // Sin Face ID.
  tiempoBloqueo: 0, // Bloqueo al salir.
  intentosFallidos: 0, // Sin fallos.
  esperaHasta: 0, // Sin espera.
  error: null, // Sin error.
};

// Configuración de partida (sin código) para crear la primera vez.
function configInicial(): ConfigSeguridad {
  // Todo vacío salvo el modo.
  return {
    version: 1, // Versión del formato.
    modo: 'dispositivo', // Sin código.
    tipoCodigo: null, // Sin tipo.
    envolturaDispositivo: null, // Se rellena al crear la llave.
    envolturaCodigo: null, // Sin código.
    biometria: null, // Sin Face ID.
    tiempoBloqueo: 0, // Bloqueo al salir.
    intentosFallidos: 0, // Sin fallos.
    esperaHasta: 0, // Sin espera.
  };
}

// Segundos de espera tras N intentos fallidos (0 si aún no toca esperar).
export function segundosDeEspera(intentos: number): number {
  // Los primeros intentos no tienen espera.
  if (intentos < INTENTOS_SIN_ESPERA) return 0;
  // Al 5.º fallo, 30 segundos.
  if (intentos === INTENTOS_SIN_ESPERA) return 30;
  // Al 6.º, 1 minuto.
  if (intentos === INTENTOS_SIN_ESPERA + 1) return 60;
  // Al 7.º, 5 minutos.
  if (intentos === INTENTOS_SIN_ESPERA + 2) return 300;
  // A partir del 8.º, 15 minutos por intento.
  return 900;
}

// Copia los datos visibles de la configuración al estado de las pantallas.
function resumen(config: ConfigSeguridad): Omit<EstadoSeguridad, 'estado' | 'error'> {
  // Solo lo que las pantallas necesitan (nunca las llaves).
  return {
    codigoActivo: config.modo === 'codigo', // ¿Hay código?
    tipoCodigo: config.tipoCodigo, // PIN o contraseña.
    biometriaActiva: config.biometria !== null, // ¿Face ID?
    tiempoBloqueo: config.tiempoBloqueo, // Bloqueo automático.
    intentosFallidos: config.intentosFallidos, // Fallos.
    esperaHasta: config.esperaHasta, // Espera.
  };
}

// Vuelve a cifrar los datos guardados con una llave nueva y guarda a la vez la configuración nueva.
// Se usa al poner o quitar el código (así una copia antigua de las llaves ya no sirve).
async function rotarLlave(anterior: CryptoKey, nueva: CryptoKey, config: ConfigSeguridad, extra: Record<string, unknown>, borrar: string[]) {
  // Leemos los datos con la llave anterior (null si aún no hay datos).
  const texto = await leerDatos(anterior);
  // Preparamos lo que se guarda: la configuración y lo extra (por ejemplo, la llave del dispositivo).
  const entradas: Record<string, unknown> = { [CLAVES.config]: config, ...extra };
  // Si había datos, los volvemos a cifrar con la llave nueva.
  if (texto !== null) entradas[CLAVES.datos] = await cifrarDatos(nueva, texto);
  // Los secretos guardados (contraseña de la última copia, sesión de Dropbox) también pasan a la llave nueva.
  Object.assign(entradas, await secretosConLlaveNueva(anterior, nueva));
  // Y las fotos de los tickets (1.7): si no, dejarían de abrirse con la llave nueva.
  Object.assign(entradas, await recifrarTickets(anterior, nueva));
  // Guardamos todo de una vez (todo o nada).
  await baseDatos.guardar(entradas, borrar);
}

// Almacén del estado de la seguridad.
export const useSeguridad = create<EstadoSeguridad & AccionesSeguridad>()((set, get) => {
  // Guarda la configuración y actualiza las pantallas.
  async function guardarConfig(config: ConfigSeguridad, extra: Record<string, unknown> = {}, borrar: string[] = []) {
    // Guardamos (por la cola, para no pisar otras escrituras).
    await enCola(() => baseDatos.guardar({ [CLAVES.config]: config, ...extra }, borrar));
    // Actualizamos lo que ven las pantallas.
    set(resumen(config));
  }

  // Lee la configuración (o lanza un error si no existe).
  async function config(): Promise<ConfigSeguridad> {
    // La leemos.
    const actual = await leerConfig();
    // Si no existe, algo va mal.
    if (!actual) throw new Error(t('Falta la configuración de seguridad.'));
    // La devolvemos.
    return actual;
  }

  // Deja la app abierta con la llave de datos indicada.
  function abrir(llave: CryptoKey) {
    // Guardamos la llave en memoria (los datos ya se pueden leer).
    fijarLlave(llave);
    // Pantallas: abierta y sin error.
    set({ estado: 'abierta', error: null });
  }

  // Comprueba un código contra la configuración y devuelve la llave de datos (o null si no es el correcto).
  async function probarCodigo(actual: ConfigSeguridad, codigo: string): Promise<CryptoKey | null> {
    // Sin código guardado no hay nada que probar.
    if (!actual.envolturaCodigo) return null;
    // Intentamos desenvolver la llave con el código.
    try {
      // Si el código es el correcto, sale la llave.
      return await desenvolverConCodigo(codigo, actual.envolturaCodigo);
    } catch {
      // Código incorrecto.
      return null;
    }
  }

  // Devolvemos el estado inicial y las acciones.
  return {
    ...INICIAL,

    // Al abrir la app: lee la configuración y decide si se abre directamente o se pide el código.
    iniciar: async () => {
      // Cualquier error deja la app en la pantalla de error (con opción de reintentar).
      try {
        // Configuración guardada.
        const guardada = await leerConfig();
        // Primera vez (o venimos de la versión 1.5): creamos las llaves del dispositivo.
        if (!guardada) {
          // Llave del dispositivo (no exportable) y llave de datos.
          const [llaveDispositivo, llaveDatos] = await Promise.all([generarLlaveDispositivo(), generarLlaveDatos()]);
          // Configuración con la llave de datos envuelta por la del dispositivo.
          const nueva: ConfigSeguridad = { ...configInicial(), envolturaDispositivo: await envolverLlave(llaveDispositivo, llaveDatos) };
          // Guardamos la configuración y la llave del dispositivo a la vez.
          await guardarConfig(nueva, { [CLAVES.llaveDispositivo]: llaveDispositivo });
          // Abrimos.
          return abrir(llaveDatos);
        }
        // Copiamos a las pantallas lo que hay configurado.
        set(resumen(guardada));
        // Con código: la app empieza bloqueada.
        if (guardada.modo === 'codigo') return set({ estado: 'bloqueada' });
        // Sin código: desenvolvemos con la llave del dispositivo.
        const llaveDispositivo = await baseDatos.leer<CryptoKey>(CLAVES.llaveDispositivo);
        // Si falta la llave o la envoltura, no podemos leer los datos.
        if (!llaveDispositivo || !guardada.envolturaDispositivo) throw new Error(t('Falta la llave del dispositivo.'));
        // Abrimos con la llave de datos.
        abrir(await desenvolverLlave(llaveDispositivo, guardada.envolturaDispositivo));
      } catch (error) {
        // Mostramos la pantalla de error.
        set({ estado: 'error', error: error instanceof Error ? error.message : t('Error desconocido.') });
      }
    },

    // Prueba un código. Devuelve true si es el correcto (y abre la app).
    desbloquearConCodigo: async (codigo) => {
      // Configuración actual.
      const actual = await config();
      // Si hay que esperar, no se prueba.
      if (Date.now() < actual.esperaHasta) return false;
      // Probamos el código.
      const llave = await probarCodigo(actual, codigo);
      // Si es correcto: ponemos los fallos a cero y abrimos.
      if (llave) {
        // Solo guardamos si había fallos que borrar.
        if (actual.intentosFallidos > 0 || actual.esperaHasta > 0) await guardarConfig({ ...actual, intentosFallidos: 0, esperaHasta: 0 });
        // Abrimos.
        abrir(llave);
        // Correcto.
        return true;
      }
      // Incorrecto: un fallo más.
      const intentos = actual.intentosFallidos + 1;
      // Espera que toca tras este fallo.
      const espera = segundosDeEspera(intentos);
      // Guardamos los fallos y la espera.
      await guardarConfig({ ...actual, intentosFallidos: intentos, esperaHasta: espera ? Date.now() + espera * 1000 : 0 });
      // Incorrecto.
      return false;
    },

    // Desbloquea con Face ID / huella. Devuelve true si se abre.
    desbloquearConBiometria: async () => {
      // Configuración actual.
      const actual = await config();
      // Si no hay Face ID configurado o hay que esperar, no se puede.
      if (!actual.biometria || Date.now() < actual.esperaHasta) return false;
      // Intentamos obtener el secreto (aparece Face ID).
      try {
        // Secreto de la llave de acceso.
        const secreto = await obtenerSecreto(actual.biometria.idCredencial, actual.biometria.sal);
        // Llave derivada del secreto.
        const llaveBio = await derivarLlaveDeSecreto(secreto, actual.biometria.sal);
        // Borramos el secreto de la memoria.
        secreto.fill(0);
        // Desenvolvemos la llave de datos.
        const llave = await desenvolverLlave(llaveBio, actual.biometria.envuelta);
        // Ponemos los fallos a cero si los había.
        if (actual.intentosFallidos > 0) await guardarConfig({ ...actual, intentosFallidos: 0, esperaHasta: 0 });
        // Abrimos.
        abrir(llave);
        // Correcto.
        return true;
      } catch {
        // Cancelado o fallido: se puede usar el código.
        return false;
      }
    },

    // Bloquea la app ya (solo si hay código; sin código no tiene sentido bloquear).
    bloquear: async () => {
      // Si no hay código o ya está bloqueada, no hacemos nada.
      if (!get().codigoActivo || get().estado !== 'abierta') return;
      // Antes de olvidar la llave, guardamos los cambios pendientes.
      await vaciarPendientes().catch(() => undefined);
      // Olvidamos la llave: los datos guardados vuelven a ser ilegibles.
      olvidarLlave();
      // Pantallas: bloqueada.
      set({ estado: 'bloqueada' });
    },

    // Comprueba si un código es el correcto, sin abrir ni cambiar nada.
    comprobarCodigo: async (codigo) => (await probarCodigo(await config(), codigo)) !== null,

    // Pone un código (PIN o contraseña). La app debe estar abierta.
    activarCodigo: async (codigo, tipo) => {
      // Llave de datos actual.
      const anterior = llaveActual();
      // Sin llave no se puede (la app no está abierta).
      if (!anterior) throw new Error(t('La app está bloqueada.'));
      // Guardamos antes los cambios pendientes.
      await vaciarPendientes();
      // Todo dentro de la cola para que nadie guarde a la vez.
      await enCola(async () => {
        // Configuración actual.
        const actual = await config();
        // Llave de datos nueva (las copias antiguas de las llaves dejan de servir).
        const nueva = await generarLlaveDatos();
        // Configuración con código y sin llave del dispositivo ni Face ID.
        const conCodigo: ConfigSeguridad = {
          ...actual, // Resto igual.
          modo: 'codigo', // Con código.
          tipoCodigo: tipo, // PIN o contraseña.
          envolturaCodigo: await envolverConCodigo(codigo, nueva), // Llave envuelta con el código.
          envolturaDispositivo: null, // Ya no se usa la llave del dispositivo.
          biometria: null, // Face ID se activa aparte.
          intentosFallidos: 0, // Sin fallos.
          esperaHasta: 0, // Sin espera.
        };
        // Reciframos los datos y guardamos todo a la vez, borrando la llave del dispositivo.
        await rotarLlave(anterior, nueva, conCodigo, {}, [CLAVES.llaveDispositivo]);
        // A partir de ahora se usa la llave nueva.
        fijarLlave(nueva);
        // Actualizamos las pantallas.
        set(resumen(conCodigo));
      });
    },

    // Cambia el código (hay que dar el actual). Mantiene Face ID.
    cambiarCodigo: async (actualCodigo, nuevo, tipo) => {
      // Configuración actual.
      const actual = await config();
      // Comprobamos el código actual.
      const llave = await probarCodigo(actual, actualCodigo);
      // Si no es el correcto, no cambiamos nada.
      if (!llave) return false;
      // Envolvemos la misma llave de datos con el código nuevo.
      await guardarConfig({ ...actual, tipoCodigo: tipo, envolturaCodigo: await envolverConCodigo(nuevo, llave) });
      // Cambiado.
      return true;
    },

    // Quita el código (hay que dar el actual). Los datos siguen cifrados con la llave del dispositivo.
    quitarCodigo: async (actualCodigo) => {
      // Configuración actual.
      const actual = await config();
      // Comprobamos el código.
      const anterior = await probarCodigo(actual, actualCodigo);
      // Si no es el correcto, no quitamos nada.
      if (!anterior) return false;
      // Guardamos antes los cambios pendientes.
      await vaciarPendientes();
      // Todo dentro de la cola.
      await enCola(async () => {
        // Llave del dispositivo nueva y llave de datos nueva.
        const [llaveDispositivo, nueva] = await Promise.all([generarLlaveDispositivo(), generarLlaveDatos()]);
        // Configuración sin código.
        const sinCodigo: ConfigSeguridad = {
          ...actual, // Resto igual.
          modo: 'dispositivo', // Sin código.
          tipoCodigo: null, // Sin tipo.
          envolturaCodigo: null, // Sin envoltura del código.
          biometria: null, // Sin Face ID.
          envolturaDispositivo: await envolverLlave(llaveDispositivo, nueva), // Llave envuelta con la del dispositivo.
          intentosFallidos: 0, // Sin fallos.
          esperaHasta: 0, // Sin espera.
        };
        // Reciframos los datos y guardamos todo a la vez (con la llave del dispositivo).
        await rotarLlave(anterior, nueva, sinCodigo, { [CLAVES.llaveDispositivo]: llaveDispositivo }, []);
        // Usamos la llave nueva.
        fijarLlave(nueva);
        // Actualizamos las pantallas.
        set({ ...resumen(sinCodigo), estado: 'abierta' });
      });
      // Quitado.
      return true;
    },

    // Activa Face ID / huella (hace falta tener código y la app abierta).
    activarBiometria: async () => {
      // Llave de datos actual.
      const llave = llaveActual();
      // Configuración actual.
      const actual = await config();
      // Hace falta código y la app abierta.
      if (!llave || actual.modo !== 'codigo') return 'no-disponible';
      // ¿Tiene el móvil Face ID / huella usable desde la web?
      if (!(await biometriaDisponible())) return 'no-disponible';
      // Intentamos crear la llave de acceso.
      try {
        // Creamos la llave de acceso y obtenemos su secreto (aparece Face ID).
        const registro = await registrarBiometria();
        // Llave derivada del secreto.
        const llaveBio = await derivarLlaveDeSecreto(registro.secreto, registro.sal);
        // Borramos el secreto de la memoria.
        registro.secreto.fill(0);
        // Llave de datos envuelta con Face ID.
        const envuelta: BloqueCifrado = await envolverLlave(llaveBio, llave);
        // Guardamos la configuración con Face ID.
        await guardarConfig({ ...actual, biometria: { idCredencial: registro.idCredencial, sal: registro.sal, envuelta } });
        // Activado.
        return 'activada';
      } catch (error) {
        // Si el móvil no admite PRF, no está disponible; si no, se canceló.
        return error instanceof Error && error.message === 'sin-prf' ? 'no-disponible' : 'cancelada';
      }
    },

    // Desactiva Face ID (se olvida la llave envuelta con su secreto).
    desactivarBiometria: async () => {
      // Configuración actual.
      const actual = await config();
      // La guardamos sin Face ID.
      await guardarConfig({ ...actual, biometria: null });
    },

    // Cambia cuánto tiempo fuera de la app hace falta para que se bloquee.
    cambiarTiempoBloqueo: async (segundos) => {
      // Configuración actual.
      const actual = await config();
      // La guardamos con el tiempo nuevo.
      await guardarConfig({ ...actual, tiempoBloqueo: segundos });
    },

    // Muestra la pantalla de error con un mensaje.
    avisarError: (mensaje) => set({ estado: 'error', error: mensaje }),

    // Código olvidado: borra TODO (datos y llaves) y vuelve a empezar. No se puede deshacer.
    borrarTodoYEmpezar: async () => {
      // Olvidamos la llave.
      olvidarLlave();
      // Tiramos los cambios que estaban pendientes de guardar (eran de los datos que se borran).
      descartarPendientes();
      // Borramos la base de datos local (datos cifrados y llaves).
      await enCola(() => baseDatos.borrarTodo());
      // Borramos también cualquier copia antigua sin cifrar y la copia de las preferencias.
      datosAntiguos.borrar();
      // Preferencias (idioma y modo claro u oscuro).
      borrarPreferencias();
      // Volvemos al estado inicial.
      set({ ...INICIAL });
      // En la web recargamos la página: así no queda en memoria nada de los datos anteriores.
      if (typeof location !== 'undefined' && typeof location.reload === 'function') return location.reload();
      // En otros casos (pruebas), empezamos de nuevo con llaves nuevas sin código.
      await get().iniciar();
    },
  };
});
