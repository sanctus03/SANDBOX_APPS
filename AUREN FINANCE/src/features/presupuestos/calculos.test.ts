// =============================================================================
// PRUEBAS AUTOMÁTICAS · PRESUPUESTOS POR CATEGORÍA
// -----------------------------------------------------------------------------
// Comprueban lo gastado por categoría en el mes, la situación (bien, cerca al
// 80 % o pasado), los avisos y cómo se pone o se quita un límite.
// =============================================================================

// Tipo de movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Funciones a probar.
import { avisosPresupuesto, cambiarLimite, estadoPresupuesto, seguimientoPresupuestos } from './calculos';

// Crea un gasto de prueba.
function gasto(id: string, categoriaId: string, importe: number, fecha = '2026-12-02'): Movimiento {
  // Gasto con cuenta vacía.
  return { id, tipo: 'gasto', importe, fecha, categoriaId, cuentaId: null, nota: '', recurrenteId: null };
}

// Situación de un presupuesto.
describe('estadoPresupuesto', () => {
  // Umbrales.
  test('bien por debajo del 80 %, cerca desde el 80 % y pasado desde el 100 %', () => {
    // Por debajo.
    expect(estadoPresupuesto(0.79)).toBe('bien');
    // Al 80 %.
    expect(estadoPresupuesto(0.8)).toBe('cerca');
    // Al 100 %.
    expect(estadoPresupuesto(1)).toBe('pasado');
  });
});

// Seguimiento del mes.
describe('seguimientoPresupuestos', () => {
  // Suma solo los gastos de la categoría y del mes.
  test('suma los gastos de la categoría en ese mes', () => {
    // Gastos de diciembre y uno de noviembre; un ingreso que no cuenta.
    const movimientos: Movimiento[] = [
      gasto('1', 'restaurantes', 30), // Cuenta.
      gasto('2', 'restaurantes', 21), // Cuenta.
      gasto('3', 'restaurantes', 99, '2026-11-20'), // Otro mes.
      gasto('4', 'ocio', 10), // Otra categoría.
      { ...gasto('5', 'restaurantes', 500), tipo: 'ingreso' }, // Ingreso.
    ];
    // Seguimiento con un límite de 60 en restaurantes.
    const [s] = seguimientoPresupuestos([{ categoriaId: 'restaurantes', limite: 60 }], movimientos, '2026-12');
    // 51 de 60: quedan 9 y está cerca (85 %).
    expect(s.gastado).toBe(51);
    expect(s.restante).toBe(9);
    expect(s.estado).toBe('cerca');
  });

  // Orden y avisos.
  test('ordena de más a menos gastado y avisa de los que van mal', () => {
    // Ocio al 10 %, súper pasado y restaurantes cerca.
    const movimientos = [gasto('1', 'ocio', 8), gasto('2', 'supermercado', 120), gasto('3', 'restaurantes', 50)];
    // Tres límites.
    const seguimiento = seguimientoPresupuestos(
      [
        { categoriaId: 'ocio', limite: 80 },
        { categoriaId: 'supermercado', limite: 100 },
        { categoriaId: 'restaurantes', limite: 60 },
      ],
      movimientos,
      '2026-12',
    );
    // Orden: súper (120 %), restaurantes (83 %), ocio (10 %).
    expect(seguimiento.map((s) => s.categoriaId)).toEqual(['supermercado', 'restaurantes', 'ocio']);
    // Avisos: los dos primeros.
    expect(avisosPresupuesto(seguimiento).map((s) => s.estado)).toEqual(['pasado', 'cerca']);
    // El súper se ha pasado 20.
    expect(seguimiento[0].restante).toBe(-20);
  });
});

// Poner y quitar límites.
describe('cambiarLimite', () => {
  // Poner, cambiar y quitar.
  test('pone, cambia y quita el límite de una categoría', () => {
    // Ponemos 60.
    const uno = cambiarLimite([], 'ocio', 60);
    expect(uno).toEqual([{ categoriaId: 'ocio', limite: 60 }]);
    // Lo cambiamos a 75,5 (sin repetir la categoría).
    expect(cambiarLimite(uno, 'ocio', 75.5)).toEqual([{ categoriaId: 'ocio', limite: 75.5 }]);
    // Lo quitamos.
    expect(cambiarLimite(uno, 'ocio', null)).toEqual([]);
    // Un límite de 0 o negativo también lo quita.
    expect(cambiarLimite(uno, 'ocio', 0)).toEqual([]);
  });
});
