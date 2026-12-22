// =============================================================================
// PRUEBAS AUTOMÁTICAS · OBJETIVOS DE AHORRO
// -----------------------------------------------------------------------------
// Comprueban cuánto lleva cada objetivo (a mano o en una cuenta compartida),
// cuánto hay que apartar al mes, los hitos y la comparación con el reparto.
// =============================================================================

// Tipo de cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Funciones a probar.
import {
  ahorradoPorObjetivo,
  compararConReparto,
  hitoDe,
  hitoPorCelebrar,
  mesesHasta,
  ordenarObjetivos,
  progresoDeObjetivos,
  progresoObjetivo,
} from './calculos';
// Tipo de objetivo.
import type { Objetivo } from './tipos';

// Crea un objetivo de prueba (con valores por defecto).
function objetivo(datos: Partial<Objetivo> & { id: string }): Objetivo {
  // Valores por defecto y los indicados.
  return { nombre: datos.id, icono: 'airplane', color: '#0891B2', meta: 1000, fecha: null, cuentaId: null, ahorrado: 0, hito: 0, creado: '2026-01-01', ...datos };
}

// Cuenta de ahorro de prueba.
const AHORRO: Cuenta = { id: 'a', nombre: 'Ahorro', banco: '', tipo: 'ahorro', saldo: 1500, color: '#000' };

// Orden.
describe('ordenarObjetivos', () => {
  // Primero los de fecha más cercana; los que no tienen fecha, al final.
  test('ordena por fecha y deja sin fecha al final', () => {
    // Tres objetivos.
    const lista = [objetivo({ id: 'sin' }), objetivo({ id: 'lejos', fecha: '2028-01-01' }), objetivo({ id: 'cerca', fecha: '2027-01-01' })];
    // Orden esperado.
    expect(ordenarObjetivos(lista).map((o) => o.id)).toEqual(['cerca', 'lejos', 'sin']);
  });
});

// Dinero de cada objetivo.
describe('ahorradoPorObjetivo', () => {
  // A mano: lo apartado.
  test('usa lo apartado a mano si no tiene cuenta', () => {
    // Objetivo a mano con 300.
    const mapa = ahorradoPorObjetivo([objetivo({ id: 'x', ahorrado: 300 })], []);
    // Lleva 300.
    expect(mapa.get('x')).toBe(300);
  });

  // Cuenta compartida: se reparte por orden, cada uno hasta su meta.
  test('reparte el saldo de una cuenta compartida por orden', () => {
    // Dos objetivos en la misma cuenta (1.500 €): el cercano pide 1.000 y el lejano 2.000.
    const lista = [objetivo({ id: 'lejano', cuentaId: 'a', meta: 2000, fecha: '2028-01-01' }), objetivo({ id: 'cercano', cuentaId: 'a', meta: 1000, fecha: '2027-01-01' })];
    // Reparto.
    const mapa = ahorradoPorObjetivo(lista, [AHORRO]);
    // El cercano se llena (1.000) y el lejano se queda con el resto (500).
    expect(mapa.get('cercano')).toBe(1000);
    expect(mapa.get('lejano')).toBe(500);
  });

  // Una cuenta en negativo no cuenta.
  test('una cuenta en negativo no aporta nada', () => {
    // Cuenta en rojo.
    const mapa = ahorradoPorObjetivo([objetivo({ id: 'x', cuentaId: 'a' })], [{ ...AHORRO, saldo: -50 }]);
    // Lleva 0.
    expect(mapa.get('x')).toBe(0);
  });
});

// Meses que quedan.
describe('mesesHasta', () => {
  // Cuenta el mes actual.
  test('cuenta el mes actual y el de la fecha', () => {
    // De diciembre a febrero: diciembre, enero y febrero.
    expect(mesesHasta('2027-02-15', '2026-12-03')).toBe(3);
    // Este mismo mes.
    expect(mesesHasta('2026-12-31', '2026-12-03')).toBe(1);
    // Ya pasó.
    expect(mesesHasta('2026-11-30', '2026-12-03')).toBe(0);
  });
});

// Progreso.
describe('progresoObjetivo', () => {
  // Aporte mensual.
  test('calcula lo que hay que apartar al mes', () => {
    // 3.000 para dentro de 3 meses, con 1.200 ya apartados.
    const p = progresoObjetivo(objetivo({ id: 'x', meta: 3000, fecha: '2027-02-28' }), 1200, '2026-12-03');
    // Faltan 1.800 en 3 meses: 600 al mes.
    expect(p.falta).toBe(1800);
    expect(p.aporteMensual).toBe(600);
    // Lleva el 40 %: hito del 25 %.
    expect(p.hitoAlcanzado).toBe(25);
    // No está vencido ni completado.
    expect(p.vencido).toBe(false);
    expect(p.completado).toBe(false);
  });

  // Vencido.
  test('marca como vencido si la fecha pasó sin llegar', () => {
    // Fecha del mes pasado.
    const p = progresoObjetivo(objetivo({ id: 'x', fecha: '2026-11-01' }), 100, '2026-12-03');
    // Vencido y sin aporte.
    expect(p.vencido).toBe(true);
    expect(p.aporteMensual).toBeNull();
  });

  // Completado.
  test('al llegar a la meta queda completado', () => {
    // 1.000 de 1.000.
    const p = progresoObjetivo(objetivo({ id: 'x', fecha: '2027-06-01' }), 1000, '2026-12-03');
    // Completado, sin aporte y en el hito 100.
    expect(p.completado).toBe(true);
    expect(p.aporteMensual).toBeNull();
    expect(p.hitoAlcanzado).toBe(100);
  });
});

// Hitos.
describe('hitos', () => {
  // Hito de cada proporción.
  test('hitoDe da el mayor hito alcanzado', () => {
    // Algunos valores.
    expect(hitoDe(0.1)).toBe(0);
    expect(hitoDe(0.25)).toBe(25);
    expect(hitoDe(0.74)).toBe(50);
    expect(hitoDe(1)).toBe(100);
  });

  // Solo se celebra un hito nuevo.
  test('solo se celebra un hito que aún no se celebró', () => {
    // Al 60 % y ya celebrado el 50.
    const yaCelebrado = progresoDeObjetivos([objetivo({ id: 'x', ahorrado: 600, hito: 50 })], [], '2026-12-03');
    // Nada que celebrar.
    expect(hitoPorCelebrar(yaCelebrado)).toBeNull();
    // Al 60 % y celebrado solo el 25.
    const pendiente = progresoDeObjetivos([objetivo({ id: 'x', ahorrado: 600, hito: 25 })], [], '2026-12-03');
    // Toca celebrar el 50.
    expect(hitoPorCelebrar(pendiente)?.hito).toBe(50);
  });
});

// Comparación con el reparto.
describe('compararConReparto', () => {
  // Suma los aportes y compara.
  test('dice si el ahorro del reparto llega', () => {
    // Dos metas: 600 y 200 al mes.
    const progresos = progresoDeObjetivos(
      [objetivo({ id: 'a', meta: 3000, fecha: '2027-02-28', ahorrado: 1200 }), objetivo({ id: 'b', meta: 600, fecha: '2027-02-28' })],
      [],
      '2026-12-03',
    );
    // Con 1.000 de ahorro en el reparto, llega y sobran 200.
    expect(compararConReparto(progresos, 1000)).toEqual({ necesarioAlMes: 800, ahorroDelReparto: 1000, diferencia: 200, llega: true });
    // Con 500, faltan 300.
    expect(compararConReparto(progresos, 500).llega).toBe(false);
    expect(compararConReparto(progresos, 500).diferencia).toBe(-300);
  });
});
