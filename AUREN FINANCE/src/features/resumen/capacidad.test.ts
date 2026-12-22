// Pruebas automáticas del cálculo de la capacidad de gasto mensual.

// Tipos de datos usados en las pruebas.
import type { Movimiento } from '@/features/movimientos/tipos';
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Funciones a probar.
import { calcularResumenMes, mediaGastoVariable, type DatosResumen } from './capacidad';

// Ingresos y gastos fijos de ejemplo: sueldo de 2.000 y alquiler de 600.
const recurrentes: Recurrente[] = [
  { id: 'sueldo', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: null, diaDelMes: 28 }, // Ingreso.
  { id: 'alquiler', tipo: 'gasto', nombre: 'Alquiler', importe: 600, categoriaId: 'vivienda', cuentaId: null, diaDelMes: 1 }, // Fijo.
];

// Función de ayuda para crear un gasto suelto.
function gasto(id: string, fecha: string, importe: number): Movimiento {
  // Devolvemos un movimiento de gasto sin cuenta ni recurrente.
  return { id, tipo: 'gasto', importe, fecha, categoriaId: 'supermercado', cuentaId: null, nota: '', recurrenteId: null };
}

// Datos base para las pruebas: reparto 70/20/10 sobre todos los ingresos.
const base: DatosResumen = {
  movimientos: [gasto('g1', '2026-12-02', 100), gasto('g2', '2026-12-05', 200)], // 300 gastados.
  recurrentes, // Sueldo y alquiler.
  reparto: seccionesBasicas(70, 20, 10), // Reparto.
  baseReparto: 'ingresos', // Base: ingresos totales.
};

// Pruebas del cálculo principal.
describe('calcularResumenMes', () => {
  // Caso típico con base "ingresos".
  it('calcula la capacidad con base en los ingresos', () => {
    // Calculamos diciembre de 2026 a día 10.
    const r = calcularResumenMes(base, '2026-12', '2026-12-10');
    expect(r.ingresosTotales).toBe(2000); // Sueldo previsto.
    expect(r.gastosFijos).toBe(600); // Alquiler previsto.
    expect(r.objetivoGasto).toBe(1400); // 70 % de 2.000.
    expect(r.objetivoAhorro).toBe(400); // 20 % de 2.000.
    expect(r.objetivoInversion).toBe(200); // 10 % de 2.000.
    expect(r.capacidadGastoVariable).toBe(800); // 1.400 − 600 de alquiler.
    expect(r.gastosVariables).toBe(300); // 100 + 200.
    expect(r.disponible).toBe(500); // 800 − 300.
    expect(r.diasRestantes).toBe(22); // Del 10 al 31, ambos incluidos.
    expect(r.disponiblePorDia).toBe(22.73); // 500 / 22.
    expect(r.proyeccionGastoVariable).toBe(930); // 300 / 10 días × 31 días.
    expect(r.estado).toBe('justo'); // La proyección (930) supera la capacidad (800).
  });

  // Caso con base "tras fijos".
  it('calcula la capacidad con base en lo que queda tras los fijos', () => {
    // Misma situación pero con la otra base.
    const r = calcularResumenMes({ ...base, baseReparto: 'tras-fijos' }, '2026-12', '2026-12-10');
    expect(r.baseReparto).toBe(1400); // 2.000 − 600.
    expect(r.objetivoAhorro).toBe(280); // 20 % de 1.400.
    expect(r.capacidadGastoVariable).toBe(980); // 70 % de 1.400 (los fijos ya están fuera).
  });

  // Lo real (marcado) sustituye a lo previsto.
  it('usa el importe real cuando un ingreso mensual está marcado como cobrado', () => {
    // Movimiento real del sueldo, que este mes fue de 2.100.
    const cobro: Movimiento = { ...gasto('c1', '2026-12-28', 2100), tipo: 'ingreso', categoriaId: 'nomina', recurrenteId: 'sueldo' };
    // Calculamos con ese cobro.
    const r = calcularResumenMes({ ...base, movimientos: [...base.movimientos, cobro] }, '2026-12', '2026-12-28');
    expect(r.ingresosMensuales).toBe(2100); // El real, no el previsto (no se suman ambos).
    expect(r.ingresosExtra).toBe(0); // El cobro no cuenta como ingreso extra.
  });

  // Excederse del presupuesto.
  it('marca el mes como excedido si se gasta más de la capacidad', () => {
    // Añadimos un gasto grande de 600.
    const r = calcularResumenMes({ ...base, movimientos: [...base.movimientos, gasto('g3', '2026-12-08', 600)] }, '2026-12', '2026-12-10');
    expect(r.disponible).toBe(-100); // 800 − 900.
    expect(r.estado).toBe('excedido'); // Te has pasado.
  });

  // Al principio del mes no se estima el gasto final (habría muy pocos datos).
  it('no estima el gasto de final de mes durante la primera semana', () => {
    // Día 2 de diciembre con 300 ya gastados.
    const r = calcularResumenMes(base, '2026-12', '2026-12-02');
    expect(r.proyeccionGastoVariable).toBeNull(); // Sin estimación todavía.
    expect(r.estado).toBe('bien'); // 300 de 800 (37 %): va bien.
  });

  // Meses pasados y futuros.
  it('no da consejo diario en meses pasados y usa todos los días en meses futuros', () => {
    // Noviembre visto desde diciembre (ya pasó).
    const pasado = calcularResumenMes(base, '2026-11', '2026-12-10');
    expect(pasado.diasRestantes).toBe(0); // No quedan días.
    expect(pasado.disponiblePorDia).toBeNull(); // Sin consejo diario.
    // Enero visto desde diciembre (aún no ha empezado).
    const futuro = calcularResumenMes(base, '2027-01', '2026-12-10');
    expect(futuro.diasRestantes).toBe(31); // Todos los días de enero.
    expect(futuro.proyeccionGastoVariable).toBeNull(); // Sin proyección.
  });

  // Sin ingresos no hay estimación.
  it('indica "sin-ingresos" si no hay ingresos', () => {
    // Sin recurrentes ni movimientos.
    const r = calcularResumenMes({ ...base, recurrentes: [], movimientos: [] }, '2026-12', '2026-12-10');
    expect(r.estado).toBe('sin-ingresos'); // No se puede calcular.
  });

  // Aviso de gastos fijos demasiado altos.
  it('avisa si los gastos fijos superan la parte de gasto', () => {
    // Alquiler de 1.500 con un sueldo de 2.000 y un 70 % de gasto (1.400).
    const caros = recurrentes.map((r) => (r.id === 'alquiler' ? { ...r, importe: 1500 } : r));
    const r = calcularResumenMes({ ...base, recurrentes: caros }, '2026-12', '2026-12-10');
    expect(r.fijosSuperanPresupuesto).toBe(true); // 1.500 > 1.400.
    expect(r.estado).toBe('excedido'); // No queda nada para el día a día.
  });

  // Las secciones personalizadas suman a su grupo.
  it('suma las secciones personalizadas a su grupo', () => {
    // Reparto 60/20/10 + "Caprichos" (10 %, grupo gasto).
    const reparto = [
      ...seccionesBasicas(60, 20, 10), // Básicas.
      { id: 'caprichos', nombre: 'Caprichos', grupo: 'gasto' as const, porcentaje: 10, color: '#DB2777', personalizada: true }, // Propia.
    ];
    // Calculamos el mes con ese reparto.
    const r = calcularResumenMes({ ...base, reparto }, '2026-12', '2026-12-10');
    expect(r.objetivoGasto).toBe(1400); // 60 % + 10 % de 2.000.
    expect(r.capacidadGastoVariable).toBe(800); // 1.400 − 600 de alquiler.
    expect(r.objetivosPorSeccion.find((s) => s.id === 'caprichos')?.importe).toBe(200); // 10 % de 2.000.
  });
});

// Pruebas de la media de gasto.
describe('mediaGastoVariable', () => {
  // Solo cuenta los meses con datos.
  it('hace la media de los meses anteriores que tienen datos', () => {
    // Gastos en octubre (300) y noviembre (100); septiembre sin datos.
    const movimientos = [gasto('a', '2026-10-03', 300), gasto('b', '2026-11-03', 100)];
    expect(mediaGastoVariable(movimientos, '2026-12')).toBe(200); // (300 + 100) / 2.
  });
  // Sin datos no hay media.
  it('devuelve null si no hay meses anteriores con datos', () => {
    expect(mediaGastoVariable([], '2026-12')).toBeNull(); // Sin datos.
  });
});
