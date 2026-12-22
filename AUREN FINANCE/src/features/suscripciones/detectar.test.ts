// =============================================================================
// PRUEBAS AUTOMÁTICAS · SUSCRIPCIONES DETECTADAS
// -----------------------------------------------------------------------------
// Comprueban que se reconocen los cargos que se repiten cada mes del mismo
// comercio (y no los gastos sueltos), que se avisa de las subidas de precio y
// que no se proponen las ignoradas ni las que ya son gasto fijo.
// =============================================================================

// Tipo de movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Tipo de gasto fijo.
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Funciones a probar.
import { claveComercio, claveSubida, detectarSuscripciones, fijoDeSuscripcion, nombreComercio, subidasDeFijos } from './detectar';

// Día de "hoy" en las pruebas.
const HOY = '2026-12-10';

// Crea un cargo de prueba.
function cargo(id: string, nota: string, importe: number, fecha: string, extra: Partial<Movimiento> = {}): Movimiento {
  // Gasto con categoría de suscripciones.
  return { id, tipo: 'gasto', importe, fecha, categoriaId: 'suscripciones', cuentaId: 'c1', nota, recurrenteId: null, ...extra };
}

// Cargos de Spotify en tres meses seguidos (el último, más caro).
const SPOTIFY = [
  cargo('s1', 'SPOTIFY P1A2B3 Stockholm', 10.99, '2026-10-05'), // Octubre.
  cargo('s2', 'Spotify P9Z8Y7 Stockholm', 10.99, '2026-11-05'), // Noviembre.
  cargo('s3', 'SPOTIFY P5Q4W3 Stockholm', 11.99, '2026-12-05'), // Diciembre.
];

// Nombre del comercio.
describe('claveComercio y nombreComercio', () => {
  // Quita cifras, códigos y mayúsculas.
  test('saca la misma clave de conceptos distintos del mismo comercio', () => {
    // Las tres notas de Spotify dan la misma clave.
    expect(new Set(SPOTIFY.map((m) => claveComercio(m.nota))).size).toBe(1);
    // Nombre legible.
    expect(nombreComercio(claveComercio('NETFLIX.COM Amsterdam'))).toBe('Netflix');
  });
});

// Detección.
describe('detectarSuscripciones', () => {
  // Tres meses seguidos: suscripción con subida.
  test('detecta un cargo mensual y su subida de precio', () => {
    // Detección.
    const [s] = detectarSuscripciones(SPOTIFY, [], [], HOY);
    // Es Spotify, con el último importe y la subida.
    expect(s.nombre).toBe('Spotify');
    expect(s.importe).toBe(11.99);
    expect(s.importeAnterior).toBe(10.99);
    expect(s.subida).toBe(true);
    expect(s.meses).toBe(3);
    expect(s.diaDelMes).toBe(5);
    expect(s.movimientoIds).toEqual(['s1', 's2', 's3']);
  });

  // Dos meses iguales también cuentan.
  test('dos meses con el mismo importe bastan', () => {
    // Disney+ en noviembre y diciembre.
    const disney = [cargo('d1', 'DISNEY PLUS', 9.99, '2026-11-12'), cargo('d2', 'DISNEY PLUS', 9.99, '2026-12-12')];
    // Se detecta.
    expect(detectarSuscripciones(disney, [], [], HOY)).toHaveLength(1);
  });

  // Gastos sueltos del mismo sitio no son suscripción.
  test('no confunde compras sueltas con una suscripción', () => {
    // Dos compras distintas en dos meses (importes muy diferentes).
    const sueltas = [cargo('m1', 'MERCADONA VALENCIA', 23.4, '2026-11-03'), cargo('m2', 'MERCADONA VALENCIA', 61.2, '2026-12-02')];
    // Varias compras el mismo mes.
    const variasAlMes = [...SPOTIFY, cargo('s4', 'SPOTIFY P7T6R5 Stockholm', 10.99, '2026-12-20')];
    // Ninguna de las dos se propone.
    expect(detectarSuscripciones(sueltas, [], [], HOY)).toEqual([]);
    expect(detectarSuscripciones(variasAlMes, [], [], HOY)).toEqual([]);
  });

  // Antiguas: ya no se cobran.
  test('no propone las que dejaron de cobrarse hace más de dos meses', () => {
    // Los mismos cargos, pero vistos en marzo.
    expect(detectarSuscripciones(SPOTIFY, [], [], '2027-03-20')).toEqual([]);
  });

  // Ignoradas o ya fijas.
  test('no propone las ignoradas ni las que ya son gasto fijo', () => {
    // Clave de Spotify.
    const clave = claveComercio(SPOTIFY[0].nota);
    // Ignorada.
    expect(detectarSuscripciones(SPOTIFY, [], [clave], HOY)).toEqual([]);
    // Ya existe un gasto fijo llamado «Spotify Premium».
    const fijo: Recurrente = { id: 'r1', tipo: 'gasto', nombre: 'Spotify Premium', importe: 10.99, categoriaId: 'suscripciones', cuentaId: 'c1', diaDelMes: 5 };
    expect(detectarSuscripciones(SPOTIFY, [fijo], [], HOY)).toEqual([]);
    // Los cargos ya enlazados a un fijo tampoco cuentan.
    expect(detectarSuscripciones(SPOTIFY.map((m) => ({ ...m, recurrenteId: 'r1' })), [], [], HOY)).toEqual([]);
  });
});

// Subidas de los gastos fijos.
describe('subidasDeFijos', () => {
  // Gasto fijo convertido desde una suscripción.
  const fijo: Recurrente = { id: 'r1', tipo: 'gasto', nombre: 'Spotify', importe: 10.99, categoriaId: 'suscripciones', cuentaId: 'c1', diaDelMes: 5, comercio: 'spotify' };

  // Avisa si el último pago enlazado es más caro.
  test('avisa cuando el último pago supera lo previsto', () => {
    // Pagos enlazados al fijo (el último, a 11,99).
    const pagos = SPOTIFY.map((m) => ({ ...m, recurrenteId: 'r1' }));
    // Una subida.
    const [subida] = subidasDeFijos(pagos, [fijo], [], HOY);
    // A 11,99 el 5 de diciembre.
    expect(subida.importeNuevo).toBe(11.99);
    expect(subida.fecha).toBe('2026-12-05');
    // Ignorada esa subida, ya no avisa.
    expect(subidasDeFijos(pagos, [fijo], [claveSubida('r1', 11.99)], HOY)).toEqual([]);
    // Con el importe ya actualizado, tampoco.
    expect(subidasDeFijos(pagos, [{ ...fijo, importe: 11.99 }], [], HOY)).toEqual([]);
  });
});

// Convertir una suscripción en gasto fijo.
describe('fijoDeSuscripcion', () => {
  // El fijo deja de proponerse y avisa de sus subidas.
  test('crea el gasto fijo enlazado a su comercio', () => {
    // Spotify detectado.
    const [spotify] = detectarSuscripciones(SPOTIFY, [], [], HOY);
    // Gasto fijo que sale de ella.
    const fijo = fijoDeSuscripcion(spotify, 'r1');
    // Con el último importe, el día y la cuenta de sus cargos.
    expect(fijo).toEqual({ id: 'r1', tipo: 'gasto', nombre: spotify.nombre, importe: 11.99, categoriaId: 'suscripciones', cuentaId: 'c1', diaDelMes: 5, comercio: spotify.clave });
    // Ya no se propone como suscripción.
    expect(detectarSuscripciones(SPOTIFY, [fijo], [], HOY)).toEqual([]);
    // Y si su siguiente cargo enlazado sube, avisa.
    const pagos = [...SPOTIFY.map((m) => ({ ...m, recurrenteId: 'r1' })), cargo('s4', 'SPOTIFY X', 12.99, '2026-12-09', { recurrenteId: 'r1' })];
    expect(subidasDeFijos(pagos, [fijo], [], HOY).map((s) => s.importeNuevo)).toEqual([12.99]);
  });
});
