// =============================================================================
// PRUEBAS AUTOMÁTICAS · TICKETS ADJUNTOS
// -----------------------------------------------------------------------------
// Comprueban que las fotos de los tickets:
//   - Se guardan CIFRADAS (en la base de datos no hay ni un byte de la foto en
//     claro) y se leen igual.
//   - No se pueden leer ni guardar con la app bloqueada.
//   - Siguen abriéndose después de poner y quitar el código (la llave de datos
//     cambia y las fotos se vuelven a cifrar con ella).
//   - Solo se aceptan fotos JPEG con un id seguro.
//   - Se borran cuando ya no las usa ningún movimiento.
// Usan la base de datos en memoria y el Web Crypto de Node.
// =============================================================================

// Base de datos en memoria.
import { baseDatos } from '@/features/seguridad/baseDatosLocal';
// Llave de datos en memoria.
import { olvidarLlave } from '@/features/seguridad/boveda';
// Estado del bloqueo.
import { useSeguridad } from '@/features/seguridad/seguridad';
// Funciones a probar.
import { borrarTickets, dimensionesJpeg, esFotoValida, esIdTicket, esJpeg, guardarTickets, idsDeMovimientos, idsTicketsGuardados, leerTicket, PREFIJO_TICKET } from './almacenTickets';
// Fotos que dejan de usarse.
import { limpiarTicketsHuerfanos, ticketsQuitados } from './sincronizar';

// JPEG de prueba.
import { jpegDePrueba } from './jpegDePrueba';

// Una "foto" JPEG de prueba: cabecera JPEG de 800 × 600 y un texto reconocible.
const FOTO = jpegDePrueba(800, 600, 'TICKET-MERCADONA-12,50');

// Antes de cada prueba: todo vacío y la app sin abrir.
beforeEach(async () => {
  // Vaciamos la base de datos en memoria.
  await baseDatos.borrarTodo();
  // Sin llave.
  olvidarLlave();
  // Estado inicial del bloqueo.
  useSeguridad.setState({ estado: 'iniciando', codigoActivo: false, tipoCodigo: null, biometriaActiva: false, intentosFallidos: 0, esperaHasta: 0, error: null });
});

// Guardar y leer.
describe('fotos cifradas', () => {
  // PBKDF2 con muchas vueltas tarda un poco.
  jest.setTimeout(30_000);

  // Ida y vuelta, y nada en claro.
  test('se guardan cifradas y se leen igual', async () => {
    // Abrimos la app (sin código).
    await useSeguridad.getState().iniciar();
    // Guardamos la foto.
    await guardarTickets([{ id: 'foto-1', bytes: FOTO }]);
    // Lo guardado en la base de datos.
    const bloque = await baseDatos.leer<{ datos: Uint8Array }>(PREFIJO_TICKET + 'foto-1');
    // No contiene el texto de la foto en claro.
    expect(String.fromCharCode(...bloque!.datos)).not.toContain('MERCADONA');
    // Se lee igual.
    await expect(leerTicket('foto-1')).resolves.toEqual(FOTO);
    // Aparece en la lista de fotos guardadas.
    await expect(idsTicketsGuardados()).resolves.toEqual(['foto-1']);
  });

  // Con la app bloqueada no hay foto.
  test('no se leen ni se guardan con la app bloqueada', async () => {
    // Abrimos con código y guardamos una foto.
    await useSeguridad.getState().iniciar();
    // PIN.
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Foto guardada.
    await guardarTickets([{ id: 'foto-1', bytes: FOTO }]);
    // Bloqueamos.
    await useSeguridad.getState().bloquear();
    // No se puede leer.
    await expect(leerTicket('foto-1')).rejects.toThrow();
    // Ni guardar otra.
    await expect(guardarTickets([{ id: 'foto-2', bytes: FOTO }])).rejects.toThrow();
  });

  // Cambiar la llave no las rompe.
  test('siguen abriéndose tras poner y quitar el código', async () => {
    // Abrimos sin código y guardamos una foto.
    await useSeguridad.getState().iniciar();
    // Foto guardada.
    await guardarTickets([{ id: 'foto-1', bytes: FOTO }]);
    // Ponemos un PIN (la llave de datos cambia).
    await useSeguridad.getState().activarCodigo('482915', 'pin');
    // Se sigue leyendo.
    await expect(leerTicket('foto-1')).resolves.toEqual(FOTO);
    // Quitamos el código (la llave vuelve a cambiar).
    await useSeguridad.getState().quitarCodigo('482915');
    // Y se sigue leyendo.
    await expect(leerTicket('foto-1')).resolves.toEqual(FOTO);
  });

  // Solo fotos JPEG con id seguro.
  test('rechaza lo que no es una foto JPEG o tiene un id raro', async () => {
    // Abrimos la app.
    await useSeguridad.getState().iniciar();
    // Un texto no es una foto.
    await expect(guardarTickets([{ id: 'foto-1', bytes: new TextEncoder().encode('<script>') }])).rejects.toThrow();
    // Un id con caracteres raros tampoco vale.
    await expect(guardarTickets([{ id: '../config', bytes: FOTO }])).rejects.toThrow();
    // No se ha guardado nada.
    await expect(idsTicketsGuardados()).resolves.toEqual([]);
    // Comprobaciones sueltas.
    expect(esJpeg(FOTO)).toBe(true); // JPEG.
    expect(esIdTicket('0b6c2f9e-1a2b-4c3d-8e9f-001122334455')).toBe(true); // Id como los de crearId.
    expect(esIdTicket('__proto__')).toBe(false); // Id peligroso.
  });

  // Fotos trucadas: muchos píxeles en pocos bytes (pentest 1.7).
  test('rechaza fotos demasiado grandes en píxeles', async () => {
    // Abrimos la app.
    await useSeguridad.getState().iniciar();
    // Lee el ancho y el alto de la cabecera.
    expect(dimensionesJpeg(FOTO)).toEqual({ ancho: 800, alto: 600 });
    // Una "bomba" de 16000 × 16000 px (1 GB al dibujarla) no es válida...
    const bomba = jpegDePrueba(16000, 16000);
    expect(esFotoValida(bomba)).toBe(false);
    // ...ni se guarda.
    await expect(guardarTickets([{ id: 'bomba', bytes: bomba }])).rejects.toThrow();
    // Un JPEG sin cabecera de tamaño tampoco.
    expect(esFotoValida(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBe(false);
  });

  // Borrar.
  test('se borran', async () => {
    // Abrimos la app.
    await useSeguridad.getState().iniciar();
    // Dos fotos.
    await guardarTickets([{ id: 'foto-1', bytes: FOTO }, { id: 'foto-2', bytes: FOTO }]);
    // Borramos una.
    await borrarTickets(['foto-1']);
    // Solo queda la otra.
    await expect(idsTicketsGuardados()).resolves.toEqual(['foto-2']);
  });
});

// Fotos que dejan de usarse.
describe('ticketsQuitados', () => {
  // Al quitar una foto o borrar un movimiento, sus fotos dejan de usarse.
  test('devuelve las fotos que ya no usa ningún movimiento', () => {
    // Antes: dos movimientos con fotos.
    const antes = [{ tickets: ['a', 'b'] }, { tickets: ['c'] }, {}];
    // Después: se quitó "b" y se borró el segundo movimiento.
    const ahora = [{ tickets: ['a'] }, {}];
    // Dejan de usarse "b" y "c".
    expect(ticketsQuitados(antes, ahora)).toEqual(['b', 'c']);
    // Ids de unos movimientos.
    expect(idsDeMovimientos(antes)).toEqual(['a', 'b', 'c']);
    // Si se añade una, no se borra nada.
    expect(ticketsQuitados(ahora, [...ahora, { tickets: ['d'] }])).toEqual([]);
  });
});

// Limpieza al abrir la app.
describe('limpiarTicketsHuerfanos', () => {
  // Las fotos sin movimiento se borran, salvo las recién guardadas.
  test('borra las fotos sin movimiento que no son de esta sesión', async () => {
    // Abrimos la app.
    await useSeguridad.getState().iniciar();
    // Una foto "vieja" escrita directamente en la base de datos (como si fuera de otra sesión).
    await baseDatos.guardar({ [PREFIJO_TICKET + 'vieja']: { iv: new Uint8Array(12), datos: new Uint8Array(4) } });
    // Una foto recién guardada (aún sin movimiento).
    await guardarTickets([{ id: 'nueva', bytes: FOTO }]);
    // Limpiamos (como en la web app, donde hay fotos).
    await limpiarTicketsHuerfanos(true);
    // Solo queda la recién guardada.
    await expect(idsTicketsGuardados()).resolves.toEqual(['nueva']);
  });
});
