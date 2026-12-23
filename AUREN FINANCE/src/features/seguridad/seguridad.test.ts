// =============================================================================
// PRUEBAS AUTOMÁTICAS · CIFRADO, BÓVEDA Y BLOQUEO
// -----------------------------------------------------------------------------
// Comprueban que:
//   - Lo cifrado se descifra igual y que una llave o un código equivocados
//     NO sirven (y que los datos manipulados se detectan).
//   - El almacenamiento cifrado pasa los datos antiguos sin cifrar al cifrado,
//     no guarda nada antes de leer y agrupa los guardados seguidos.
//   - El bloqueo con código funciona: código correcto, incorrecto, esperas
//     tras 5 fallos, cambiar y quitar el código (los datos se conservan).
//   - La contraseña de la última copia se guarda cifrada, sobrevive a los
//     cambios de código, no se lee con la app bloqueada y se puede olvidar.
// Usan la base de datos en memoria (baseDatosLocal.ts) y el Web Crypto de Node.
// =============================================================================

// Base de datos en memoria.
import { baseDatos } from './baseDatosLocal';
// Bóveda.
import { CLAVES, leerContrasenaCopia, leerDatos, leerSecreto, llaveActual, olvidarContrasenaCopia, olvidarLlave, olvidarSecreto, recordarContrasenaCopia, recordarSecreto } from './boveda';
// Almacenamiento cifrado.
import { crearAlmacenamientoCifrado } from './almacenamientoCifrado';
// Piezas criptográficas.
import {
  aBase64,
  cifrarConClave,
  cifrarTexto,
  deBase64,
  descifrarConClave,
  descifrarTexto,
  envolverConCodigo,
  desenvolverConCodigo,
  generarLlaveDatos,
  problemaContrasena,
  problemaPin,
  type BloqueCifrado,
} from './cifrado';
// Estado del bloqueo.
import { segundosDeEspera, useSeguridad } from './seguridad';

// Convierte bytes en texto carácter a carácter (para buscar datos en claro dentro de lo cifrado).
function comoTexto(bytes: Uint8Array): string {
  // Cada byte, un carácter.
  return Array.from(bytes, (b) => String.fromCharCode(b)).join('');
}

// PBKDF2 con 600.000 vueltas tarda un poco: damos más tiempo a cada prueba.
jest.setTimeout(60_000);

// Antes de cada prueba: base de datos vacía, sin llave y estado inicial.
beforeEach(async () => {
  // Vaciamos la base de datos en memoria.
  await baseDatos.borrarTodo();
  // Sin llave.
  olvidarLlave();
  // Estado inicial del bloqueo.
  useSeguridad.setState({ estado: 'iniciando', codigoActivo: false, tipoCodigo: null, biometriaActiva: false, intentosFallidos: 0, esperaHasta: 0, error: null });
});

describe('cifrado', () => {
  test('Base64 ida y vuelta', () => {
    // Bytes de 0 a 255.
    const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    // Ida y vuelta.
    expect(deBase64(aBase64(bytes))).toEqual(bytes);
  });

  test('cifra y descifra un texto; con otra llave o datos tocados falla', async () => {
    // Dos llaves distintas.
    const [llave, otra] = await Promise.all([generarLlaveDatos(), generarLlaveDatos()]);
    // Texto con acentos y un IBAN de ejemplo.
    const texto = 'IBAN ES91 2100 0418 4502 0005 1332 · saldo 1.234,56 €';
    // Ciframos.
    const bloque = await cifrarTexto(llave, texto, 'prueba');
    // El cifrado no contiene el texto en claro.
    expect(comoTexto(bloque.datos)).not.toContain('2100');
    // Se descifra igual.
    await expect(descifrarTexto(llave, bloque, 'prueba')).resolves.toBe(texto);
    // Con otra llave falla.
    await expect(descifrarTexto(otra, bloque, 'prueba')).rejects.toBeDefined();
    // Con otro contexto falla.
    await expect(descifrarTexto(llave, bloque, 'otro')).rejects.toBeDefined();
    // Si se cambia un solo byte, falla (manipulación detectada).
    const tocado: BloqueCifrado = { iv: bloque.iv, datos: bloque.datos.slice() };
    // Cambiamos el primer byte.
    tocado.datos[0] ^= 1;
    // Falla.
    await expect(descifrarTexto(llave, tocado, 'prueba')).rejects.toBeDefined();
  });

  test('cada cifrado del mismo texto es distinto (vector inicial aleatorio)', async () => {
    // Llave.
    const llave = await generarLlaveDatos();
    // Dos cifrados del mismo texto.
    const [a, b] = await Promise.all([cifrarTexto(llave, 'hola', 'x'), cifrarTexto(llave, 'hola', 'x')]);
    // Son distintos.
    expect(aBase64(a.datos)).not.toBe(aBase64(b.datos));
  });

  test('envolver la llave con un código: solo el código correcto la recupera', async () => {
    // Llave de datos.
    const llave = await generarLlaveDatos();
    // La envolvemos con un código (pocas vueltas para que la prueba sea rápida).
    const envoltura = await envolverConCodigo('482915', llave, 1000);
    // Con el código correcto sale una llave que descifra lo mismo.
    const recuperada = await desenvolverConCodigo('482915', envoltura);
    // Ciframos con la original...
    const bloque = await cifrarTexto(llave, 'dato', 'x');
    // ...y desciframos con la recuperada.
    await expect(descifrarTexto(recuperada, bloque, 'x')).resolves.toBe('dato');
    // Con otro código falla.
    await expect(desenvolverConCodigo('482916', envoltura)).rejects.toBeDefined();
  });

  test('cifrado con contraseña (copias de seguridad)', async () => {
    // Ciframos.
    const cifrado = await cifrarConClave('{"a":1}', 'una clave larga', 'copia', 1000);
    // El archivo indica el algoritmo y no contiene el texto.
    expect(cifrado.algoritmo).toBe('AES-256-GCM');
    // Sin el texto en claro.
    expect(JSON.stringify(cifrado)).not.toContain('"a"');
    // Con la contraseña correcta se recupera.
    await expect(descifrarConClave(cifrado, 'una clave larga', 'copia')).resolves.toBe('{"a":1}');
    // Con otra, falla.
    await expect(descifrarConClave(cifrado, 'otra clave larga', 'copia')).rejects.toBeDefined();
  });

  test('códigos demasiado fáciles', () => {
    // Longitud incorrecta.
    expect(problemaPin('1234')).not.toBeNull();
    // Todas iguales.
    expect(problemaPin('000000')).not.toBeNull();
    // Escaleras.
    expect(problemaPin('123456')).not.toBeNull();
    // Escalera hacia abajo.
    expect(problemaPin('987654')).not.toBeNull();
    // Uno normal vale.
    expect(problemaPin('482915')).toBeNull();
    // Contraseña corta.
    expect(problemaContrasena('corta')).not.toBeNull();
    // Contraseña válida.
    expect(problemaContrasena('caballo-grapa-pila')).toBeNull();
  });
});

describe('almacenamiento cifrado', () => {
  test('pasa los datos antiguos sin cifrar al cifrado y borra la copia en claro', async () => {
    // Datos antiguos sin cifrar (como los guardaba la versión 1.5).
    let antiguo: string | null = '{"state":{"cuentas":[{"iban":"ES9121000418450200051332"}]},"version":3}';
    // Almacenamiento con esos datos antiguos.
    const almacenamiento = crearAlmacenamientoCifrado({ antiguos: { leer: () => antiguo, borrar: () => (antiguo = null) }, esperaMs: 10 });
    // Abrimos la app (sin código: crea la llave del dispositivo).
    await useSeguridad.getState().iniciar();
    // Leemos.
    const leido = await almacenamiento.getItem('cuentas-claras-datos');
    // Son los datos antiguos.
    expect(leido).toContain('ES9121000418450200051332');
    // La copia sin cifrar se ha borrado.
    expect(antiguo).toBeNull();
    // Lo guardado en la base de datos está cifrado (no contiene el IBAN).
    const bloque = await baseDatos.leer<BloqueCifrado>(CLAVES.datos);
    // Existe.
    expect(bloque).toBeDefined();
    // Y no contiene el IBAN en claro.
    expect(comoTexto(bloque!.datos)).not.toContain('ES9121');
  });

  test('no guarda nada antes de leer y agrupa los guardados seguidos', async () => {
    // Almacenamiento sin datos antiguos.
    const almacenamiento = crearAlmacenamientoCifrado({ antiguos: { leer: () => null, borrar: () => undefined }, esperaMs: 10 });
    // Abrimos la app.
    await useSeguridad.getState().iniciar();
    // Un guardado ANTES de leer se ignora.
    await almacenamiento.setItem('x', 'vacío');
    // Esperamos más que el tiempo de espera.
    await new Promise((r) => setTimeout(r, 30));
    // No hay nada guardado.
    expect(await baseDatos.leer(CLAVES.datos)).toBeUndefined();
    // Leemos (app nueva: nada).
    expect(await almacenamiento.getItem('x')).toBeNull();
    // Tres guardados seguidos...
    almacenamiento.setItem('x', 'uno');
    // Segundo.
    almacenamiento.setItem('x', 'dos');
    // Tercero.
    almacenamiento.setItem('x', 'tres');
    // ...y guardamos ya.
    await almacenamiento.vaciar();
    // Queda el último.
    expect(await leerDatos(llaveActual()!)).toBe('tres');
  });
});

describe('bloqueo con código', () => {
  test('espera tras 5 fallos', () => {
    // Los 4 primeros sin espera.
    expect(segundosDeEspera(4)).toBe(0);
    // Al 5.º, 30 segundos.
    expect(segundosDeEspera(5)).toBe(30);
    // Al 8.º, 15 minutos.
    expect(segundosDeEspera(8)).toBe(900);
  });

  test('poner código, bloquear, desbloquear, cambiar y quitar el código sin perder datos', async () => {
    // Almacenamiento.
    const almacenamiento = crearAlmacenamientoCifrado({ antiguos: { leer: () => null, borrar: () => undefined }, esperaMs: 10 });
    // Abrimos sin código.
    await useSeguridad.getState().iniciar();
    // Está abierta.
    expect(useSeguridad.getState().estado).toBe('abierta');
    // Leemos y guardamos unos datos.
    await almacenamiento.getItem('x');
    // Datos.
    almacenamiento.setItem('x', 'mis datos');
    // Guardamos ya.
    await almacenamiento.vaciar();
    // Ponemos un PIN.
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Ya hay código y no queda llave del dispositivo.
    expect(useSeguridad.getState().codigoActivo).toBe(true);
    // Sin llave del dispositivo.
    expect(await baseDatos.leer(CLAVES.llaveDispositivo)).toBeUndefined();
    // Bloqueamos.
    await useSeguridad.getState().bloquear();
    // Bloqueada y sin llave en memoria.
    expect(useSeguridad.getState().estado).toBe('bloqueada');
    // Sin llave.
    expect(llaveActual()).toBeNull();
    // Código incorrecto: no abre y cuenta un fallo.
    await expect(useSeguridad.getState().desbloquearConCodigo('111222')).resolves.toBe(false);
    // Un fallo.
    expect(useSeguridad.getState().intentosFallidos).toBe(1);
    // Código correcto: abre y pone los fallos a cero.
    await expect(useSeguridad.getState().desbloquearConCodigo('482915')).resolves.toBe(true);
    // Abierta.
    expect(useSeguridad.getState().estado).toBe('abierta');
    // Sin fallos.
    expect(useSeguridad.getState().intentosFallidos).toBe(0);
    // Los datos siguen ahí (cifrados con la llave nueva).
    expect(await leerDatos(llaveActual()!)).toBe('mis datos');
    // Cambiar el código con un código actual incorrecto no cambia nada.
    await expect(useSeguridad.getState().cambiarCodigo('000001', 'otra-clave-larga', 'contrasena')).resolves.toBe(false);
    // Con el correcto, sí.
    await expect(useSeguridad.getState().cambiarCodigo('482915', 'otra-clave-larga', 'contrasena')).resolves.toBe(true);
    // Ahora es una contraseña.
    expect(useSeguridad.getState().tipoCodigo).toBe('contrasena');
    // Simulamos cerrar y volver a abrir la app: empieza bloqueada.
    olvidarLlave();
    // Volvemos a iniciar.
    await useSeguridad.getState().iniciar();
    // Bloqueada.
    expect(useSeguridad.getState().estado).toBe('bloqueada');
    // El PIN antiguo ya no sirve.
    await expect(useSeguridad.getState().desbloquearConCodigo('482915')).resolves.toBe(false);
    // La contraseña nueva sí.
    await expect(useSeguridad.getState().desbloquearConCodigo('otra-clave-larga')).resolves.toBe(true);
    // Quitamos el código.
    await expect(useSeguridad.getState().quitarCodigo('otra-clave-larga')).resolves.toBe(true);
    // Sin código.
    expect(useSeguridad.getState().codigoActivo).toBe(false);
    // Reabrimos: entra sin código y los datos siguen ahí.
    olvidarLlave();
    // Iniciamos.
    await useSeguridad.getState().iniciar();
    // Abierta.
    expect(useSeguridad.getState().estado).toBe('abierta');
    // Datos intactos.
    expect(await leerDatos(llaveActual()!)).toBe('mis datos');
  });

  test('tras 5 códigos incorrectos hay que esperar aunque luego se acierte', async () => {
    // Abrimos y ponemos un PIN.
    await useSeguridad.getState().iniciar();
    // PIN.
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Bloqueamos.
    await useSeguridad.getState().bloquear();
    // Cinco fallos.
    for (let i = 0; i < 5; i++) await useSeguridad.getState().desbloquearConCodigo('000111');
    // Hay que esperar.
    expect(useSeguridad.getState().esperaHasta).toBeGreaterThan(Date.now());
    // Aunque se acierte, durante la espera no abre.
    await expect(useSeguridad.getState().desbloquearConCodigo('482915')).resolves.toBe(false);
    // Sigue bloqueada.
    expect(useSeguridad.getState().estado).toBe('bloqueada');
  });
});

// Pruebas de la contraseña recordada de la última copia de seguridad.
describe('contraseña de la última copia', () => {
  test('se guarda cifrada y se vuelve a leer', async () => {
    // Abrimos sin código.
    await useSeguridad.getState().iniciar();
    // Sin copia previa no hay nada que rellenar.
    await expect(leerContrasenaCopia()).resolves.toBeNull();
    // Recordamos una contraseña.
    await recordarContrasenaCopia('mi-copia-segura');
    // Lo guardado no contiene la contraseña en claro.
    const bloque = await baseDatos.leer<BloqueCifrado>(CLAVES.contrasenaCopia);
    // El texto cifrado no la contiene.
    expect(comoTexto(bloque!.datos)).not.toContain('mi-copia-segura');
    // Se vuelve a leer igual.
    await expect(leerContrasenaCopia()).resolves.toBe('mi-copia-segura');
    // La siguiente copia la sustituye.
    await recordarContrasenaCopia('otra-copia-segura');
    // Ahora sale la nueva.
    await expect(leerContrasenaCopia()).resolves.toBe('otra-copia-segura');
  });

  test('sobrevive a poner y quitar el código y no se lee con la app bloqueada', async () => {
    // Abrimos sin código y recordamos una contraseña.
    await useSeguridad.getState().iniciar();
    // Recordada.
    await recordarContrasenaCopia('mi-copia-segura');
    // Ponemos un PIN (la llave de datos cambia).
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Sigue leyéndose con la llave nueva.
    await expect(leerContrasenaCopia()).resolves.toBe('mi-copia-segura');
    // Bloqueamos: sin llave no se puede leer.
    await useSeguridad.getState().bloquear();
    // Nada.
    await expect(leerContrasenaCopia()).resolves.toBeNull();
    // Con la app bloqueada tampoco se guarda nada nuevo.
    await recordarContrasenaCopia('intento-bloqueado');
    // Desbloqueamos.
    await useSeguridad.getState().desbloquearConCodigo('482915');
    // Sigue la de antes.
    await expect(leerContrasenaCopia()).resolves.toBe('mi-copia-segura');
    // Quitamos el código (la llave de datos vuelve a cambiar).
    await useSeguridad.getState().quitarCodigo('482915');
    // Sigue ahí.
    await expect(leerContrasenaCopia()).resolves.toBe('mi-copia-segura');
  });

  test('se olvida al pedirlo', async () => {
    // Abrimos y recordamos una contraseña.
    await useSeguridad.getState().iniciar();
    // Recordada.
    await recordarContrasenaCopia('mi-copia-segura');
    // La olvidamos.
    await olvidarContrasenaCopia();
    // Ya no está.
    await expect(baseDatos.leer(CLAVES.contrasenaCopia)).resolves.toBeUndefined();
    // Y no se rellena.
    await expect(leerContrasenaCopia()).resolves.toBeNull();
  });
});

// Pruebas de la sesión de Dropbox de la copia automática (otro de los secretos de la bóveda).
describe('sesión de Dropbox', () => {
  test('se guarda cifrada, sobrevive a poner el código y se olvida', async () => {
    // Abrimos sin código.
    await useSeguridad.getState().iniciar();
    // Guardamos una sesión de prueba.
    await recordarSecreto(CLAVES.sesionNube, '{"tokenRenovacion":"token-secreto"}');
    // Lo guardado no contiene el token en claro.
    const bloque = await baseDatos.leer<BloqueCifrado>(CLAVES.sesionNube);
    // El texto cifrado no lo contiene.
    expect(comoTexto(bloque!.datos)).not.toContain('token-secreto');
    // Ponemos un PIN (la llave de datos cambia).
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Se sigue leyendo con la llave nueva.
    await expect(leerSecreto(CLAVES.sesionNube)).resolves.toBe('{"tokenRenovacion":"token-secreto"}');
    // La contraseña de la copia y la sesión no se confunden (cada una tiene su sitio y su contexto).
    await expect(leerContrasenaCopia()).resolves.toBeNull();
    // Al desconectar se olvida.
    await olvidarSecreto(CLAVES.sesionNube);
    // Ya no está.
    await expect(leerSecreto(CLAVES.sesionNube)).resolves.toBeNull();
  });
});
