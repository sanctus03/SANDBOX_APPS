// Pruebas automáticas de la copia en la nube (con un Dropbox falso: no se conecta a internet).

// Funciones de copias diarias.
import { copiaMasReciente, copiasQueSobran, fechaDeCopia, rutaCopiaDelDia } from './copiasDiarias';
// Conexión con Dropbox.
import { cabeceraArgumento, canjearCodigo, ClienteDropbox, direccionAutorizacion, ErrorDropbox, type OpcionesPeticion, type Pedir, type Respuesta } from './dropbox';
// Inicio de sesión PKCE.
import { aBase64Url, crearSolicitudPkce, retoDeVerificador } from './pkce';
// Programador de subidas.
import { crearProgramador, type Temporizador } from './programador';
// Motor de la copia automática.
import { crearMotor, datosVacios, type DestinoNube, type EstadoMotor } from './motor';
// Datos iniciales de la app (todo vacío) y su forma.
import { DATOS_INICIALES, type DatosGuardados } from '@/datos/almacen';
// Lectura de copias cifradas (para comprobar lo que se sube).
import { leerCopia } from '@/features/copia-seguridad/copia';

// Una petición anotada por el Dropbox falso.
interface PeticionAnotada {
  direccion: string; // Adónde se pidió.
  opciones: OpcionesPeticion; // Con qué cabeceras y cuerpo.
}

// Crea una respuesta falsa con un código y un cuerpo.
function respuesta(status: number, cuerpo: unknown = {}): Respuesta {
  // El cuerpo se devuelve como texto (JSON si no lo es ya).
  const texto = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
  // Respuesta mínima.
  return { ok: status >= 200 && status < 300, status, text: async () => texto };
}

// Crea un Dropbox falso que responde con la lista dada (en orden) y anota cada petición.
function dropboxFalso(respuestas: (Respuesta | Error)[]): { pedir: Pedir; peticiones: PeticionAnotada[] } {
  // Peticiones recibidas.
  const peticiones: PeticionAnotada[] = [];
  // Función "pedir" falsa.
  const pedir: Pedir = async (direccion, opciones) => {
    // Anotamos la petición.
    peticiones.push({ direccion, opciones });
    // Siguiente respuesta preparada.
    const siguiente = respuestas.shift();
    // Si no hay más, es un fallo de la prueba.
    if (!siguiente) throw new Error(`Petición inesperada a ${direccion}`);
    // Un Error simula "sin conexión".
    if (siguiente instanceof Error) throw siguiente;
    // Devolvemos la respuesta.
    return siguiente;
  };
  // Devolvemos ambas cosas.
  return { pedir, peticiones };
}

// Reloj falso controlado por la prueba.
function relojFalso(): Temporizador & { avanzar(): Promise<void>; pendientes(): number } {
  // Funciones programadas.
  let programadas: { id: number; funcion: () => void }[] = [];
  // Siguiente identificador.
  let siguiente = 1;
  // Reloj.
  return {
    // Programar.
    poner(funcion) {
      // Nuevo identificador.
      const id = siguiente++;
      // La guardamos.
      programadas.push({ id, funcion });
      // Devolvemos el identificador.
      return id;
    },
    // Cancelar.
    quitar(id) {
      // La quitamos de la lista.
      programadas = programadas.filter((p) => p.id !== id);
    },
    // Ejecuta lo programado y deja que terminen las promesas.
    async avanzar() {
      // Copia de la lista actual.
      const ahora = programadas;
      // Vaciamos la lista.
      programadas = [];
      // Ejecutamos cada función.
      ahora.forEach((p) => p.funcion());
      // Dejamos que terminen las promesas pendientes.
      for (let i = 0; i < 10; i++) await Promise.resolve();
    },
    // Cuántas hay programadas.
    pendientes: () => programadas.length,
  };
}

// Respuesta típica de la dirección del token al renovar.
const TOKEN_RENOVADO = respuesta(200, { access_token: 'acceso-1', expires_in: 14400, token_type: 'bearer' });

// Pruebas de PKCE.
describe('PKCE', () => {
  // Ejemplo oficial del estándar (RFC 7636, apéndice B).
  it('calcula el reto del ejemplo oficial', async () => {
    // Verificador del ejemplo.
    const reto = await retoDeVerificador('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
    // Reto que da el estándar.
    expect(reto).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });

  // Base64 para direcciones web: sin '+', '/' ni '='.
  it('escribe Base64 apto para direcciones web', () => {
    // Bytes que en Base64 normal dan '+', '/' y '='.
    expect(aBase64Url(new Uint8Array([251, 255]))).toBe('-_8');
    // Relleno quitado.
    expect(aBase64Url(new Uint8Array([1]))).toBe('AQ');
  });

  // Cada solicitud es distinta y tiene el largo correcto.
  it('crea verificadores al azar de 43 caracteres', async () => {
    // Dos solicitudes.
    const [a, b] = await Promise.all([crearSolicitudPkce(), crearSolicitudPkce()]);
    // Largo mínimo del estándar.
    expect(a.verificador).toMatch(/^[A-Za-z0-9_-]{43}$/);
    // Distintas entre sí.
    expect(a.verificador).not.toBe(b.verificador);
    // Estados distintos.
    expect(a.estado).not.toBe(b.estado);
    // El reto corresponde a su verificador.
    expect(a.reto).toBe(await retoDeVerificador(a.verificador));
  });
});

// Pruebas del inicio de sesión.
describe('inicio de sesión con Dropbox', () => {
  // La dirección lleva todo lo necesario.
  it('construye la dirección de autorización con PKCE y acceso permanente', () => {
    // Dirección.
    const direccion = new URL(direccionAutorizacion({ claveApp: 'clave', redireccion: 'https://sanctus03.github.io/Auren_Finance/', reto: 'RETO', estado: 'ESTADO' }));
    // Parámetros.
    const p = direccion.searchParams;
    // Página de Dropbox.
    expect(direccion.origin + direccion.pathname).toBe('https://www.dropbox.com/oauth2/authorize');
    // Datos de PKCE y de la app.
    expect([p.get('client_id'), p.get('response_type'), p.get('code_challenge'), p.get('code_challenge_method')]).toEqual(['clave', 'code', 'RETO', 'S256']);
    // Acceso permanente, vuelta y estado.
    expect([p.get('token_access_type'), p.get('redirect_uri'), p.get('state')]).toEqual(['offline', 'https://sanctus03.github.io/Auren_Finance/', 'ESTADO']);
    // Solo los permisos mínimos.
    expect(p.get('scope')).toBe('files.metadata.read files.content.read files.content.write');
  });

  // El canje no envía ningún secreto.
  it('canjea el código con el verificador y sin secreto', async () => {
    // Dropbox falso con la respuesta del canje.
    const { pedir, peticiones } = dropboxFalso([
      respuesta(200, { access_token: 'acceso', expires_in: 100, refresh_token: 'renovacion', account_id: 'dbid:1' }),
    ]);
    // Canjeamos.
    const { sesion, acceso } = await canjearCodigo({ claveApp: 'clave', codigo: 'COD', verificador: 'VER', redireccion: 'https://x/' }, pedir, 1000);
    // Sesión permanente.
    expect(sesion).toEqual({ tokenRenovacion: 'renovacion', cuenta: 'dbid:1' });
    // Acceso con su caducidad.
    expect(acceso).toEqual({ token: 'acceso', caduca: 1000 + 100_000 });
    // Cuerpo enviado.
    const cuerpo = new URLSearchParams(peticiones[0].opciones.body);
    // Lleva el código, el verificador y la app...
    expect([cuerpo.get('grant_type'), cuerpo.get('code'), cuerpo.get('code_verifier'), cuerpo.get('client_id')]).toEqual(['authorization_code', 'COD', 'VER', 'clave']);
    // ...y ningún secreto.
    expect(cuerpo.has('client_secret')).toBe(false);
  });

  // Sin token de renovación la copia no sería automática.
  it('rechaza una respuesta sin token de renovación', async () => {
    // Dropbox falso que no da token de renovación.
    const { pedir } = dropboxFalso([respuesta(200, { access_token: 'acceso', expires_in: 100 })]);
    // El canje falla.
    await expect(canjearCodigo({ claveApp: 'c', codigo: 'x', verificador: 'v', redireccion: 'r' }, pedir)).rejects.toBeInstanceOf(ErrorDropbox);
  });
});

// Pruebas del cliente.
describe('ClienteDropbox', () => {
  // Primera operación: renueva el acceso (sin secreto) y sube.
  it('renueva el acceso sin secreto y sube la copia', async () => {
    // Dropbox falso: renovación y subida.
    const { pedir, peticiones } = dropboxFalso([TOKEN_RENOVADO, respuesta(200, { name: 'x.json' })]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Subimos.
    await cliente.subir('/auren-finance-copia-2026-12-03.json', '{"cifrado":true}');
    // Renovación sin secreto.
    const cuerpo = new URLSearchParams(peticiones[0].opciones.body);
    // Datos de la renovación.
    expect([cuerpo.get('grant_type'), cuerpo.get('refresh_token'), cuerpo.get('client_id'), cuerpo.has('client_secret')]).toEqual(['refresh_token', 'renovacion', 'clave', false]);
    // Subida con el token nuevo y la ruta en la cabecera.
    expect(peticiones[1].direccion).toBe('https://content.dropboxapi.com/2/files/upload');
    // Autorización.
    expect(peticiones[1].opciones.headers?.Authorization).toBe('Bearer acceso-1');
    // Argumento.
    expect(JSON.parse(peticiones[1].opciones.headers?.['Dropbox-API-Arg'] ?? '')).toEqual({ path: '/auren-finance-copia-2026-12-03.json', mode: 'overwrite', autorename: false, mute: true });
    // Contenido.
    expect(peticiones[1].opciones.body).toBe('{"cifrado":true}');
  });

  // El acceso se reutiliza mientras no caduque.
  it('no renueva el acceso mientras siga vigente', async () => {
    // Dropbox falso: una renovación y dos subidas.
    const { pedir, peticiones } = dropboxFalso([TOKEN_RENOVADO, respuesta(200), respuesta(200)]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Dos subidas.
    await cliente.subir('/a.json', 'a');
    // Segunda subida.
    await cliente.subir('/b.json', 'b');
    // Solo tres peticiones: una renovación y dos subidas.
    expect(peticiones.map((p) => p.direccion.split('/').pop())).toEqual(['token', 'upload', 'upload']);
  });

  // Un 401 hace renovar y repetir una vez.
  it('renueva y repite cuando Dropbox dice que el acceso no vale', async () => {
    // Dropbox falso: renovación, 401, renovación, subida correcta.
    const { pedir, peticiones } = dropboxFalso([TOKEN_RENOVADO, respuesta(401), respuesta(200, { access_token: 'acceso-2', expires_in: 14400 }), respuesta(200)]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // La subida acaba bien.
    await cliente.subir('/a.json', 'a');
    // La repetición usa el acceso nuevo.
    expect(peticiones[3].opciones.headers?.Authorization).toBe('Bearer acceso-2');
  });

  // Permiso quitado en Dropbox: error de sesión (hay que volver a conectar).
  it('da error de sesión si el token de renovación ya no vale', async () => {
    // Dropbox falso: la renovación se rechaza.
    const { pedir } = dropboxFalso([respuesta(400, { error: 'invalid_grant' })]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Error de tipo "sesión".
    await expect(cliente.subir('/a.json', 'a')).rejects.toMatchObject({ tipo: 'sesion' });
  });

  // Sin conexión: error de red.
  it('da error de red sin conexión', async () => {
    // Dropbox falso: fetch falla.
    const { pedir } = dropboxFalso([new TypeError('Failed to fetch')]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Error de tipo "red".
    await expect(cliente.subir('/a.json', 'a')).rejects.toMatchObject({ tipo: 'red' });
  });

  // Dropbox lleno: error de espacio.
  it('da error de espacio si el Dropbox está lleno', async () => {
    // Dropbox falso: renovación y subida rechazada por espacio.
    const { pedir } = dropboxFalso([TOKEN_RENOVADO, respuesta(409, { error_summary: 'path/insufficient_space/..' })]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Error de tipo "espacio".
    await expect(cliente.subir('/a.json', 'a')).rejects.toMatchObject({ tipo: 'espacio' });
  });

  // Bajar un archivo que no existe devuelve null.
  it('baja una copia y devuelve null si no existe', async () => {
    // Dropbox falso: renovación, bajada correcta y bajada de un archivo que no existe.
    const { pedir } = dropboxFalso([TOKEN_RENOVADO, respuesta(200, 'contenido'), respuesta(409, { error_summary: 'path/not_found/..' })]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Existe.
    expect(await cliente.bajar('/a.json')).toBe('contenido');
    // No existe.
    expect(await cliente.bajar('/b.json')).toBeNull();
  });

  // Un archivo enorme en la carpeta no se baja (pentest 1.7).
  it('no baja un archivo más grande que una copia', async () => {
    // Respuesta que anuncia 90 millones de bytes.
    const enorme: Respuesta = { ...respuesta(200, 'x'), headers: { get: (n) => (n.toLowerCase() === 'content-length' ? '90000000' : null) } };
    // Dropbox falso: renovación y la bajada enorme.
    const { pedir } = dropboxFalso([TOKEN_RENOVADO, enorme]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Error sin leer el contenido.
    await expect(cliente.bajar('/a.json')).rejects.toMatchObject({ tipo: 'otro' });
  });

  // Listar recorre todas las páginas y se queda solo con archivos.
  it('lista los archivos de todas las páginas', async () => {
    // Dropbox falso: renovación y dos páginas.
    const { pedir, peticiones } = dropboxFalso([
      TOKEN_RENOVADO,
      respuesta(200, { entries: [{ '.tag': 'file', name: 'a.json', path_lower: '/a.json', server_modified: '2026-12-01T10:00:00Z', size: 10 }, { '.tag': 'folder', name: 'carpeta' }], has_more: true, cursor: 'C1' }),
      respuesta(200, { entries: [{ '.tag': 'file', name: 'b.json', path_lower: '/b.json', server_modified: '2026-12-02T10:00:00Z', size: 20 }], has_more: false }),
    ]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // Lista.
    const archivos = await cliente.listar();
    // Dos archivos (la carpeta se ignora).
    expect(archivos.map((a) => a.nombre)).toEqual(['a.json', 'b.json']);
    // La segunda página se pidió con el cursor.
    expect(JSON.parse(peticiones[2].opciones.body ?? '')).toEqual({ cursor: 'C1' });
  });

  // Desconectar no falla aunque no haya conexión.
  it('desconecta sin fallar aunque no haya conexión', async () => {
    // Dropbox falso: sin conexión.
    const { pedir } = dropboxFalso([new TypeError('Failed to fetch')]);
    // Cliente.
    const cliente = new ClienteDropbox('clave', 'renovacion', pedir, () => 0);
    // No lanza error.
    await expect(cliente.desconectar()).resolves.toBeUndefined();
  });

  // Las cabeceras solo admiten caracteres básicos.
  it('escapa las letras con tilde en la cabecera', () => {
    // Ruta con tilde.
    const cabecera = cabeceraArgumento({ path: '/copia-días.json' });
    // Solo caracteres ASCII.
    expect(/^[\x20-\x7e]*$/.test(cabecera)).toBe(true);
    // Y sigue siendo el mismo dato.
    expect(JSON.parse(cabecera)).toEqual({ path: '/copia-días.json' });
  });
});

// Pruebas de las copias diarias.
describe('copias diarias', () => {
  // Nombres de prueba, desordenados, con un archivo que no es copia.
  const NOMBRES = ['auren-finance-copia-2026-12-01.json', 'notas.txt', 'auren-finance-copia-2026-12-03.json', 'auren-finance-copia-2026-11-20.json'];

  // La ruta del día usa la fecha local.
  it('usa un archivo por día', () => {
    // Ruta del 3 de diciembre.
    expect(rutaCopiaDelDia(new Date(2026, 11, 3, 12, 0))).toBe('/auren-finance-copia-2026-12-03.json');
    // Fecha de un nombre.
    expect(fechaDeCopia('auren-finance-copia-2026-12-03.json')).toBe('2026-12-03');
    // Un archivo que no es copia.
    expect(fechaDeCopia('notas.txt')).toBeNull();
  });

  // La más reciente.
  it('encuentra la copia más reciente', () => {
    // La del 3 de diciembre.
    expect(copiaMasReciente(NOMBRES)).toBe('auren-finance-copia-2026-12-03.json');
    // Sin copias, null.
    expect(copiaMasReciente(['notas.txt'])).toBeNull();
  });

  // Solo sobran las más antiguas.
  it('borra solo las copias más antiguas', () => {
    // Guardando 2, sobra la del 20 de noviembre.
    expect(copiasQueSobran(NOMBRES, 2)).toEqual(['auren-finance-copia-2026-11-20.json']);
    // Nunca se borra la última, aunque se pida guardar 0.
    expect(copiasQueSobran(NOMBRES, 0)).toHaveLength(2);
  });
});

// Pruebas del programador de subidas.
describe('programador de subidas', () => {
  // Varios cambios seguidos: una sola subida.
  it('agrupa varios cambios seguidos en una sola subida', async () => {
    // Reloj falso.
    const reloj = relojFalso();
    // Subida falsa.
    const subir = jest.fn(async () => {});
    // Programador.
    const programador = crearProgramador({ espera: 5000, subir, temporizador: reloj });
    // Tres cambios.
    programador.avisarCambio();
    // Segundo.
    programador.avisarCambio();
    // Tercero.
    programador.avisarCambio();
    // Solo queda una subida programada.
    expect(reloj.pendientes()).toBe(1);
    // Pasa el tiempo.
    await reloj.avanzar();
    // Una sola subida.
    expect(subir).toHaveBeenCalledTimes(1);
  });

  // Tras un fallo no reintenta solo (sin conexión sería un bucle), pero sí con el siguiente cambio.
  it('avisa del fallo y no entra en bucle', async () => {
    // Reloj falso.
    const reloj = relojFalso();
    // Subida que falla.
    const subir = jest.fn(async () => {
      // Sin conexión.
      throw new Error('sin conexión');
    });
    // Aviso de fallo.
    const alFallar = jest.fn();
    // Programador.
    const programador = crearProgramador({ espera: 5000, subir, alFallar, temporizador: reloj });
    // Un cambio.
    programador.avisarCambio();
    // Pasa el tiempo.
    await reloj.avanzar();
    // Se avisó del fallo.
    expect(alFallar).toHaveBeenCalledTimes(1);
    // No queda nada programado.
    expect(reloj.pendientes()).toBe(0);
    // Pero "yaMismo" (al volver a abrir la app) lo reintenta porque sigue pendiente.
    await programador.yaMismo();
    // Segundo intento.
    expect(subir).toHaveBeenCalledTimes(2);
  });

  // Sin cambios, "yaMismo" no sube nada.
  it('no sube nada si no hay cambios', async () => {
    // Subida falsa.
    const subir = jest.fn(async () => {});
    // Programador.
    const programador = crearProgramador({ espera: 5000, subir, temporizador: relojFalso() });
    // Subir ya.
    await programador.yaMismo();
    // Nada.
    expect(subir).not.toHaveBeenCalled();
  });

  // Cambios durante una subida: otra subida al terminar.
  it('programa otra subida si hubo cambios mientras subía', async () => {
    // Reloj falso.
    const reloj = relojFalso();
    // Para controlar cuándo termina la primera subida.
    let terminar: () => void = () => {};
    // Subida falsa: la primera espera a "terminar".
    const subir = jest.fn(() => new Promise<void>((resolver) => (terminar = resolver)));
    // Programador.
    const programador = crearProgramador({ espera: 5000, subir, temporizador: reloj });
    // Un cambio y subida inmediata.
    programador.avisarCambio();
    // Arranca la subida sin esperarla.
    const primera = programador.yaMismo();
    // Llega otro cambio mientras sube.
    programador.avisarCambio();
    // Termina la primera subida.
    terminar();
    // Esperamos.
    await primera;
    // Pasa el tiempo.
    await reloj.avanzar();
    // Hubo dos subidas.
    expect(subir).toHaveBeenCalledTimes(2);
  });
});

// Pruebas del motor de la copia automática (con un Dropbox, un reloj y unos datos falsos).
describe('motor de la copia automática', () => {
  // Datos de prueba con una cuenta.
  const DATOS: DatosGuardados = { ...DATOS_INICIALES, cuentas: [{ id: 'c1', nombre: 'Nómina', banco: 'Banco', tipo: 'corriente', saldo: 1500, color: '#000000' }] };

  // Dropbox falso en memoria: guarda lo que se sube y deja listar y borrar.
  function destinoFalso(iniciales: string[] = []): DestinoNube & { archivos: Map<string, string>; borrados: string[] } {
    // Archivos por ruta.
    const archivos = new Map<string, string>(iniciales.map((nombre) => [`/${nombre}`, '{}']));
    // Rutas borradas.
    const borrados: string[] = [];
    // Destino.
    return {
      archivos, // Archivos.
      borrados, // Borrados.
      // Subir: guardamos el texto.
      subir: async (ruta, texto) => void archivos.set(ruta, texto),
      // Listar: nombres y rutas.
      listar: async () => [...archivos.keys()].map((ruta) => ({ nombre: ruta.slice(1), ruta, fecha: '', tamano: 0 })),
      // Borrar: quitamos y apuntamos.
      borrar: async (ruta) => {
        // Lo quitamos.
        archivos.delete(ruta);
        // Lo apuntamos.
        borrados.push(ruta);
      },
    };
  }

  // Sube una copia cifrada con la contraseña que se abre con los mismos datos.
  it('sube la copia del día cifrada con la contraseña', async () => {
    // Dropbox falso.
    const destino = destinoFalso();
    // Estados avisados.
    const estados: EstadoMotor[] = [];
    // Motor.
    const motor = crearMotor({
      destino, // Dropbox falso.
      leerContrasena: async () => 'contraseña-segura', // Contraseña.
      leerDatos: () => DATOS, // Datos.
      ahora: () => new Date(2026, 11, 3, 12, 40), // 3 de diciembre a las 12:40.
      temporizador: relojFalso(), // Reloj falso.
      alCambiarEstado: (estado) => estados.push(estado), // Avisos.
    });
    // Un cambio y subida inmediata.
    motor.avisarCambio();
    // Subimos.
    await motor.subirYa();
    // Archivo del día.
    const texto = destino.archivos.get('/auren-finance-copia-2026-12-03.json');
    // Existe.
    expect(texto).toBeDefined();
    // No lleva los datos a la vista.
    expect(texto).not.toContain('Nómina');
    // Se abre con la contraseña y trae los mismos datos.
    expect((await leerCopia(texto as string, 'contraseña-segura')).datos.cuentas).toEqual(DATOS.cuentas);
    // Estado final: copia hecha, sin pendientes ni problemas.
    expect(motor.estado()).toMatchObject({ subiendo: false, pendiente: false, problema: null, ultimaCopia: new Date(2026, 11, 3, 12, 40).toISOString() });
    // Pasó por "subiendo".
    expect(estados.some((estado) => estado.subiendo)).toBe(true);
  });

  // Una app vacía nunca se sube.
  it('no sube nada si la app está vacía', async () => {
    // Dropbox falso con una copia buena.
    const destino = destinoFalso(['auren-finance-copia-2026-12-03.json']);
    // Motor con datos vacíos.
    const motor = crearMotor({ destino, leerContrasena: async () => 'contraseña-segura', leerDatos: () => DATOS_INICIALES, ahora: () => new Date(2026, 11, 3), temporizador: relojFalso() });
    // Subida forzada.
    await motor.forzarSubida();
    // La copia buena sigue intacta.
    expect(destino.archivos.get('/auren-finance-copia-2026-12-03.json')).toBe('{}');
    // Comprobación directa.
    expect(datosVacios(DATOS_INICIALES)).toBe(true);
  });

  // Sin contraseña: problema y sigue pendiente.
  it('avisa si falta la contraseña y lo deja pendiente', async () => {
    // Motor sin contraseña.
    const motor = crearMotor({ destino: destinoFalso(), leerContrasena: async () => null, leerDatos: () => DATOS, temporizador: relojFalso() });
    // Subida forzada.
    await motor.forzarSubida();
    // Problema de contraseña y cambios pendientes.
    expect(motor.estado()).toMatchObject({ problema: 'contrasena', pendiente: true });
  });

  // Borra las copias que sobran (solo 7) una vez al día.
  it('deja solo las 7 copias más recientes', async () => {
    // Nueve copias antiguas (del 20 al 28 de noviembre).
    const antiguas = Array.from({ length: 9 }, (_, i) => `auren-finance-copia-2026-11-${20 + i}.json`);
    // Dropbox falso con ellas.
    const destino = destinoFalso(antiguas);
    // Motor.
    const motor = crearMotor({ destino, leerContrasena: async () => 'contraseña-segura', leerDatos: () => DATOS, ahora: () => new Date(2026, 11, 3), temporizador: relojFalso() });
    // Subida.
    await motor.forzarSubida();
    // Quedan 7 (la de hoy y las 6 más recientes).
    expect(destino.archivos.size).toBe(7);
    // Se borraron las 3 más antiguas.
    expect(destino.borrados).toEqual(['/auren-finance-copia-2026-11-22.json', '/auren-finance-copia-2026-11-21.json', '/auren-finance-copia-2026-11-20.json']);
    // Otra subida el mismo día no vuelve a listar ni borrar.
    await motor.forzarSubida();
    // Siguen siendo 3 borrados.
    expect(destino.borrados).toHaveLength(3);
  });

  // Lo pendiente de la vez anterior se sube al arrancar.
  it('sube lo que quedó pendiente de la sesión anterior', async () => {
    // Dropbox falso.
    const destino = destinoFalso();
    // Motor que arranca con algo pendiente.
    const motor = crearMotor({ destino, leerContrasena: async () => 'contraseña-segura', leerDatos: () => DATOS, ahora: () => new Date(2026, 11, 3), temporizador: relojFalso(), estadoInicial: { pendiente: true } });
    // Al abrir la app.
    await motor.subirYa();
    // Se subió.
    expect(destino.archivos.size).toBe(1);
  });

  // Detenido: no sube nada más.
  it('no sube nada tras desconectar', async () => {
    // Dropbox falso.
    const destino = destinoFalso();
    // Motor.
    const motor = crearMotor({ destino, leerContrasena: async () => 'contraseña-segura', leerDatos: () => DATOS, temporizador: relojFalso() });
    // Desconectamos.
    motor.detener();
    // Intentamos subir.
    await motor.forzarSubida();
    // Nada.
    expect(destino.archivos.size).toBe(0);
  });
});
