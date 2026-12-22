// Pruebas automáticas del Plan de un mes (ingresos mensuales y gastos fijos).

// Tipos de datos usados en las pruebas.
import type { Movimiento } from '@/features/movimientos/tipos';
// Funciones a probar.
import { crearMovimientoDeRecurrente, planDelMes, totalRecurrentesDelMes } from './calculos';
// Tipo Recurrente.
import type { Recurrente } from './tipos';

// Ingresos y fijos de ejemplo (a propósito, desordenados por día del mes).
const recurrentes: Recurrente[] = [
  { id: 'luz', tipo: 'gasto', nombre: 'Luz', importe: 60.1, categoriaId: 'suministros', cuentaId: null, diaDelMes: 15 }, // Fijo del día 15.
  { id: 'sueldo', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: null, diaDelMes: 28 }, // Ingreso del 28.
  { id: 'alquiler', tipo: 'gasto', nombre: 'Alquiler', importe: 600, categoriaId: 'vivienda', cuentaId: null, diaDelMes: 1 }, // Fijo del día 1.
  { id: 'clases', tipo: 'ingreso', nombre: 'Clases', importe: 150, categoriaId: 'otros-ingresos', cuentaId: null, diaDelMes: 5 }, // Ingreso del 5.
];

// Busca un recurrente de ejemplo por su id.
function recurrente(id: string): Recurrente {
  // Lo buscamos en la lista (siempre existe en estas pruebas).
  return recurrentes.find((r) => r.id === id)!;
}

// Pruebas del Plan del mes.
describe('planDelMes', () => {
  // Sin nada marcado, todo es previsto.
  it('ordena por día y usa lo previsto si no hay nada marcado', () => {
    // Plan de diciembre sin movimientos.
    const plan = planDelMes(recurrentes, [], '2026-12');
    // Ingresos ordenados por día: clases (5) y sueldo (28).
    expect(plan.ingresos.map((f) => f.recurrente.id)).toEqual(['clases', 'sueldo']);
    // Fijos ordenados por día: alquiler (1) y luz (15).
    expect(plan.fijos.map((f) => f.recurrente.id)).toEqual(['alquiler', 'luz']);
    // Nada marcado.
    expect(plan.ingresos.every((f) => !f.marcado)).toBe(true);
    // Totales previstos.
    expect(plan.totalIngresos).toBe(2150);
    expect(plan.totalFijos).toBe(660.1);
    // Lo libre, ya redondeado a céntimos.
    expect(plan.libre).toBe(1489.9);
    // Ninguno cobrado ni pagado.
    expect(plan.cobrados).toBe(0);
    expect(plan.pagados).toBe(0);
    // Falta por pagar todo lo previsto de los fijos.
    expect(plan.faltaPagar).toBe(660.1);
  });

  // Al marcar, cuenta el importe real.
  it('usa el importe real de lo marcado y cuenta lo cobrado y pagado', () => {
    // El sueldo se cobró con 2.100 (más de lo previsto) y el alquiler se pagó.
    const sueldo = { ...crearMovimientoDeRecurrente(recurrente('sueldo'), '2026-12', 'm1'), importe: 2100 };
    const alquiler = crearMovimientoDeRecurrente(recurrente('alquiler'), '2026-12', 'm2');
    // Un cobro de noviembre no cuenta en diciembre.
    const noviembre = crearMovimientoDeRecurrente(recurrente('clases'), '2026-11', 'm3');
    // Plan de diciembre.
    const plan = planDelMes(recurrentes, [sueldo, alquiler, noviembre], '2026-12');
    // El sueldo está marcado con su importe real.
    expect(plan.ingresos[1]).toEqual({ recurrente: recurrente('sueldo'), marcado: true, importe: 2100 });
    // Las clases siguen previstas (su cobro es de noviembre).
    expect(plan.ingresos[0]).toEqual({ recurrente: recurrente('clases'), marcado: false, importe: 150 });
    // Totales: lo real + lo previsto.
    expect(plan.totalIngresos).toBe(2250);
    expect(plan.totalFijos).toBe(660.1);
    // Uno cobrado de dos y uno pagado de dos.
    expect(plan.cobrados).toBe(1);
    expect(plan.pagados).toBe(1);
    // Solo falta la luz.
    expect(plan.faltaPagar).toBe(60.1);
  });

  // Los totales son los mismos que los del resumen del mes.
  it('da los mismos totales que totalRecurrentesDelMes (también con fijos borrados)', () => {
    // Pago de un fijo que ya no existe (se borró después de pagarlo): el dinero salió.
    const borrado: Movimiento = { id: 'm9', tipo: 'gasto', importe: 30, fecha: '2026-12-03', categoriaId: 'ocio', cuentaId: null, nota: 'Gimnasio', recurrenteId: 'gimnasio' };
    // Plan de diciembre.
    const plan = planDelMes(recurrentes, [borrado], '2026-12');
    // El total de fijos incluye ese pago, igual que en Resumen.
    expect(plan.totalFijos).toBe(totalRecurrentesDelMes(recurrentes, [borrado], '2026-12', 'gasto'));
    expect(plan.totalFijos).toBe(690.1);
    // Pero no aparece como fila (ya no está en el Plan).
    expect(plan.fijos).toHaveLength(2);
  });
});
