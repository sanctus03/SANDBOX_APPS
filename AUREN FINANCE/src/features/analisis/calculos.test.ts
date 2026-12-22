// Pruebas automáticas del análisis del periodo.

// Tipos de datos usados en las pruebas.
import type { Cuenta } from '@/features/cuentas/tipos';
import type { Movimiento } from '@/features/movimientos/tipos';
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Tipo de los datos del cálculo.
import type { DatosResumen } from '@/features/resumen/capacidad';
// Funciones a probar.
import { acumuladoPorDia, beneficioPrevisto, calcularResumenPeriodo, calcularVistaPeriodo, gananciasDelPeriodo, mesesIniciados, saldoAhorroEInversion } from './calculos';

// Crea un movimiento de prueba.
function movimiento(datos: Partial<Movimiento> & { id: string; fecha: string; importe: number }): Movimiento {
  // Gasto de supermercado sin cuenta por defecto.
  return { tipo: 'gasto', categoriaId: 'supermercado', cuentaId: null, nota: '', recurrenteId: null, ...datos };
}

// Sueldo de 2.000 € y alquiler de 600 €.
const recurrentes: Recurrente[] = [
  { id: 'sueldo', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: null, diaDelMes: 28 },
  { id: 'alquiler', tipo: 'gasto', nombre: 'Alquiler', importe: 600, categoriaId: 'vivienda', cuentaId: null, diaDelMes: 1 },
];

// Datos: marzo y abril de 2026 con movimientos; febrero vacío.
const datos: DatosResumen = {
  movimientos: [
    // Marzo: sueldo y alquiler marcados, 300 € de compras y 12 € de intereses.
    movimiento({ id: 's3', tipo: 'ingreso', categoriaId: 'nomina', fecha: '2026-03-28', importe: 2000, recurrenteId: 'sueldo' }),
    movimiento({ id: 'a3', categoriaId: 'vivienda', fecha: '2026-03-01', importe: 600, recurrenteId: 'alquiler' }),
    movimiento({ id: 'c3', fecha: '2026-03-10', importe: 300 }),
    movimiento({ id: 'i3', tipo: 'ingreso', categoriaId: 'rendimientos', fecha: '2026-03-31', importe: 12 }),
    // Abril: sueldo y alquiler marcados y 900 € de compras.
    movimiento({ id: 's4', tipo: 'ingreso', categoriaId: 'nomina', fecha: '2026-04-28', importe: 2000, recurrenteId: 'sueldo' }),
    movimiento({ id: 'a4', categoriaId: 'vivienda', fecha: '2026-04-01', importe: 600, recurrenteId: 'alquiler' }),
    movimiento({ id: 'c4', fecha: '2026-04-15', importe: 900 }),
  ],
  recurrentes, // Fijos.
  reparto: seccionesBasicas(70, 20, 10), // 30 % para ahorro e inversión.
  baseReparto: 'ingresos', // Sobre los ingresos.
};

// Meses del periodo que ya han empezado.
describe('mesesIniciados', () => {
  // Periodo con meses futuros: llega hasta el mes de hoy.
  test('no cuenta los meses que aún no han empezado', () => {
    // Año 2026 visto a 10 de abril de 2026.
    expect(mesesIniciados({ desde: '2026-01', hasta: '2026-12' }, '2026-04-10')).toEqual(['2026-01', '2026-02', '2026-03', '2026-04']);
  });
  // Periodo pasado: todos sus meses.
  test('en un periodo pasado están todos los meses', () => {
    // 2025 visto en 2026.
    expect(mesesIniciados({ desde: '2025-01', hasta: '2025-12' }, '2026-04-10')).toHaveLength(12);
  });
  // Periodo futuro: ninguno.
  test('en un periodo futuro no hay meses', () => {
    // 2027 visto en 2026.
    expect(mesesIniciados({ desde: '2027-01', hasta: '2027-03' }, '2026-04-10')).toEqual([]);
  });
});

// Resumen del periodo.
describe('calcularResumenPeriodo', () => {
  // Calculamos el año 2026 a 30 de abril.
  const r = calcularResumenPeriodo(datos, { desde: '2026-01', hasta: '2026-12' }, '2026-04-30');

  // Solo cuentan los meses con movimientos.
  test('cuenta solo los meses con datos', () => {
    // Enero a abril, pero solo marzo y abril tienen movimientos.
    expect(r.meses).toHaveLength(4);
    expect(r.mesesConDatos.map((m) => m.mes)).toEqual(['2026-03', '2026-04']);
  });

  // Totales del periodo.
  test('suma ingresos, gastos y ahorro', () => {
    // Ingresos: 2.000 + 12 (marzo) + 2.000 (abril).
    expect(r.ingresos).toBe(4012);
    // Fijos: 600 + 600; día a día: 300 + 900.
    expect(r.gastosFijos).toBe(1200);
    expect(r.gastosDiaADia).toBe(1200);
    expect(r.gastos).toBe(2400);
    // Ahorro: 4.012 − 2.400.
    expect(r.ahorro).toBe(1612);
    // Tasa de ahorro: 1.612 / 4.012.
    expect(r.tasaAhorro).toBeCloseTo(1612 / 4012);
    // Gasto medio: 2.400 / 2 meses.
    expect(r.mediaGastoMensual).toBe(1200);
  });

  // Ahorro e inversión.
  test('calcula el objetivo de ahorro e inversión y los rendimientos', () => {
    // 30 % de 2.012 + 30 % de 2.000.
    expect(r.objetivoAhorro).toBeCloseTo(0.3 * 2012 + 0.3 * 2000, 1);
    // Intereses de marzo.
    expect(r.rendimientos).toBe(12);
    // Secciones del reparto sumadas: ahorro (20 %) de 2.012 + 2.000.
    expect(r.objetivosPorSeccion.find((o) => o.id === 'ahorro')?.importe).toBeCloseTo(0.2 * 4012, 1);
  });

  // Meses destacados.
  test('encuentra el mes de más gasto y el de más ahorro', () => {
    // Abril (1.500) gasta más que marzo (900).
    expect(r.mesMasGasto?.mes).toBe('2026-04');
    // Marzo ahorra más.
    expect(r.mesMasAhorro?.mes).toBe('2026-03');
  });

  // Gastos para el gráfico.
  test('reúne los gastos del periodo', () => {
    // Alquileres y compras de marzo y abril.
    expect(r.gastosDelPeriodo.map((m) => m.id).sort()).toEqual(['a3', 'a4', 'c3', 'c4']);
    // Todos los fijos están marcados: no hay importes previstos.
    expect(r.hayPrevistos).toBe(false);
  });
});

// Cuentas de prueba: una de ahorro remunerada y una de inversión.
const cuentas: Cuenta[] = [
  { id: 'a', nombre: 'Ahorro', banco: '', tipo: 'ahorro', saldo: 10000, color: '#000000', tae: 2 },
  { id: 'i', nombre: 'Fondos', banco: '', tipo: 'inversion', saldo: 5000, color: '#000000', rentabilidadEsperada: 6, irpf: true },
  { id: 'c', nombre: 'Nómina', banco: '', tipo: 'corriente', saldo: 1500, color: '#000000' },
];

// Previsión y saldos.
describe('ahorro e inversión', () => {
  // Saldo de ahorro e inversión.
  test('suma solo las cuentas de ahorro e inversión', () => {
    // 10.000 + 5.000.
    expect(saldoAhorroEInversion(cuentas)).toBe(15000);
  });
  // Previsión a 12 meses.
  test('suma la previsión de las cuentas que la tienen', () => {
    // Previsión.
    const p = beneficioPrevisto(cuentas);
    // Dos cuentas con previsión.
    expect(p.numeroCuentas).toBe(2);
    // Unos 200 € de intereses y 300 € de rentabilidad.
    expect(p.bruto).toBeGreaterThan(490);
    expect(p.bruto).toBeLessThan(510);
    // IRPF del 19 % de la rentabilidad de los fondos (unos 57 €).
    expect(p.impuestos).toBeCloseTo(57, 0);
    // Neto = bruto − impuestos.
    expect(p.neto).toBeCloseTo(p.bruto - p.impuestos, 2);
  });
});

// Ganancias de ahorro e inversión en el periodo.
describe('gananciasDelPeriodo', () => {
  // Intereses cobrados en marzo (cuenta de ahorro) y periodo de marzo a junio visto a 30 de abril.
  const movimientos = [movimiento({ id: 'i3', tipo: 'ingreso', categoriaId: 'rendimientos', fecha: '2026-03-31', importe: 12, cuentaId: 'a' })];
  // Cálculo.
  const g = gananciasDelPeriodo(cuentas, movimientos, { desde: '2026-03', hasta: '2026-06' }, '2026-04-30');

  // Meses pasados cobrados; el actual y los futuros, previstos.
  test('separa lo cobrado de lo previsto', () => {
    // Tipos de cada mes.
    expect(g.meses.map((m) => m.tipo)).toEqual(['cobrado', 'previsto', 'previsto', 'previsto']);
    // Marzo: lo cobrado.
    expect(g.meses[0].importe).toBe(12);
    // Cada mes previsto gana algo.
    expect(g.meses.slice(1).every((m) => m.importe > 0)).toBe(true);
    // Totales.
    expect(g.cobrado).toBe(12);
    expect(g.total).toBeCloseTo(g.cobrado + g.previsto, 2);
  });

  // Desglose por cuenta.
  test('reparte las ganancias por cuenta', () => {
    // Dos cuentas con previsión (la corriente no gana nada).
    expect(g.cuentasConPrevision).toBe(2);
    expect(g.cuentas.map((c) => c.cuentaId).sort()).toEqual(['a', 'i']);
    // La de ahorro tiene lo cobrado de marzo.
    expect(g.cuentas.find((c) => c.cuentaId === 'a')?.cobrado).toBe(12);
  });

  // Un periodo pasado sin cobros no gana nada.
  test('un periodo pasado sin cobros no tiene ganancias', () => {
    // Enero y febrero sin intereses.
    const pasado = gananciasDelPeriodo(cuentas, [], { desde: '2026-01', hasta: '2026-02' }, '2026-04-30');
    // Todo a cero.
    expect(pasado.total).toBe(0);
    expect(pasado.cuentas).toEqual([]);
  });
});

// Acumulado día a día de un mes.
test('acumuladoPorDia suma lo que entra y sale hasta cada día', () => {
  // Abril de 2026 visto el 16 de abril.
  const a = acumuladoPorDia(datos.movimientos, '2026-04', '2026-04-16');
  // Del 1 al 16.
  expect(a.dias).toHaveLength(16);
  // El día 1 se paga el alquiler (600) y el 15 las compras (900).
  expect(a.gastos[0]).toBe(600);
  expect(a.gastos[14]).toBe(1500);
  // El sueldo llega el 28: aún no ha entrado nada.
  expect(a.ingresos[15]).toBe(0);
});

// Lo que enseña Resumen: las mismas preguntas con un mes o con varios.
describe('calcularVistaPeriodo', () => {
  // Un mes: las cifras salen del cálculo de ese mes.
  test('con un mes usa el cálculo del mes (con su capacidad y su día a día)', () => {
    // Abril de 2026 visto a 30 de abril.
    const vista = calcularVistaPeriodo(datos, { desde: '2026-04', hasta: '2026-04' }, '2026-04-30');
    // Es un solo mes.
    expect(vista.unMes).toBe(true);
    // Balance de abril: 2.000 de sueldo, 600 de alquiler y 900 de compras.
    expect(vista.cifras).toEqual({ ingresos: 2000, gastosFijos: 600, gastosDiaADia: 900, ahorro: 500, tasaAhorro: 0.25, hayPrevistos: false });
    // Objetivo de ahorro + inversión: el 30 % de 2.000.
    expect(vista.objetivo).toBe(600);
    // Los gastos del mes incluyen el fijo: 600 + 900.
    expect(vista.totalGastos).toBe(1500);
    // Hay día a día (30 días de abril) y media de los meses anteriores (marzo: 300).
    expect(vista.diario?.dias).toHaveLength(30);
    expect(vista.media).toBe(300);
    // Con datos: ni guía de inicio ni periodo vacío.
    expect(vista.sinEmpezar).toBe(false);
    expect(vista.periodoVacio).toBe(false);
  });

  // Un mes sin movimientos: los fijos previstos cuentan igual.
  test('con un mes sin movimientos cuenta lo previsto', () => {
    // Mayo de 2026 visto a 10 de mayo: aún no hay nada apuntado.
    const vista = calcularVistaPeriodo(datos, { desde: '2026-05', hasta: '2026-05' }, '2026-05-10');
    // Sueldo y alquiler previstos.
    expect(vista.cifras.ingresos).toBe(2000);
    expect(vista.cifras.gastosFijos).toBe(600);
    expect(vista.cifras.hayPrevistos).toBe(true);
    // No hay gastos apuntados, así que no hay quesitos.
    expect(vista.quesitos).toEqual([]);
  });

  // Varios meses: la suma de los meses con datos.
  test('con varios meses suma solo los meses con datos', () => {
    // De febrero a abril (febrero vacío) visto a 30 de abril.
    const vista = calcularVistaPeriodo(datos, { desde: '2026-02', hasta: '2026-04' }, '2026-04-30');
    // Varios meses.
    expect(vista.unMes).toBe(false);
    // Marzo + abril: 4.012 de ingresos, 1.200 de fijos y 1.200 del día a día.
    expect(vista.cifras.ingresos).toBe(4012);
    expect(vista.cifras.gastosFijos).toBe(1200);
    expect(vista.cifras.gastosDiaADia).toBe(1200);
    expect(vista.cifras.ahorro).toBe(1612);
    // Objetivo: el 30 % de los ingresos de cada mes (603,60 + 600).
    expect(vista.objetivo).toBe(1203.6);
    // Gastos de los meses que cuentan: 600 + 300 + 600 + 900.
    expect(vista.totalGastos).toBe(2400);
    // Sin gráfico día a día.
    expect(vista.diario).toBeNull();
  });

  // Varios meses sin ningún dato.
  test('avisa si un periodo de varios meses no tiene datos', () => {
    // 2025 entero, cuando aún no se usaba la app.
    const vista = calcularVistaPeriodo(datos, { desde: '2025-01', hasta: '2025-12' }, '2026-04-30');
    // Periodo vacío (y nunca la guía de inicio, que es solo para un mes).
    expect(vista.periodoVacio).toBe(true);
    expect(vista.sinEmpezar).toBe(false);
  });

  // Sin nada guardado: guía de primeros pasos.
  test('con un mes y la app vacía enseña la guía de inicio', () => {
    // Sin movimientos ni fijos.
    const vacia = calcularVistaPeriodo({ ...datos, movimientos: [], recurrentes: [] }, { desde: '2026-04', hasta: '2026-04' }, '2026-04-10');
    // Guía de inicio.
    expect(vacia.sinEmpezar).toBe(true);
  });
});
