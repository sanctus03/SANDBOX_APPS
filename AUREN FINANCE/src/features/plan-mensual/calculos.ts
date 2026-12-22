// =============================================================================
// PLAN MENSUAL · CÁLCULOS
// -----------------------------------------------------------------------------
// Cada mes, un ingreso mensual o un gasto fijo puede estar en dos situaciones:
//   - PREVISTO: todavía no lo has marcado como cobrado/pagado. La app usa el
//     importe que configuraste como estimación.
//   - MARCADO: lo has marcado como cobrado/pagado. Entonces se crea un
//     movimiento real (que también ajusta el saldo de la cuenta) y la app usa
//     el importe real de ese movimiento, que puedes editar si fue distinto.
// =============================================================================

// Importamos las funciones de fechas necesarias.
import { fechaEnMes, mesDeFecha } from '@/compartido/fechas';
// Importamos el redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos el tipo de los movimientos.
import type { Movimiento, TipoMovimiento } from '@/features/movimientos/tipos';
// Importamos el tipo de los recurrentes.
import type { Recurrente } from './tipos';

// Devuelve los movimientos de un mes que se crearon al marcar un recurrente concreto.
export function movimientosDeRecurrente(
  movimientos: Movimiento[], // Todos los movimientos guardados.
  recurrenteId: string, // Id del ingreso mensual o gasto fijo.
  mes: string, // Mes en formato 'AAAA-MM'.
): Movimiento[] {
  // Filtramos por recurrente y por mes.
  return movimientos.filter((m) => m.recurrenteId === recurrenteId && mesDeFecha(m.fecha) === mes);
}

// Indica si un recurrente ya está marcado como cobrado/pagado en un mes.
export function estaMarcado(movimientos: Movimiento[], recurrenteId: string, mes: string): boolean {
  // Si hay al menos un movimiento suyo ese mes, está marcado.
  return movimientosDeRecurrente(movimientos, recurrenteId, mes).length > 0;
}

// Calcula el total de ingresos mensuales (tipo 'ingreso') o de gastos fijos
// (tipo 'gasto') de un mes, mezclando lo real (marcado) y lo previsto.
export function totalRecurrentesDelMes(
  recurrentes: Recurrente[], // Lista de ingresos mensuales y gastos fijos configurados.
  movimientos: Movimiento[], // Todos los movimientos guardados.
  mes: string, // Mes a calcular.
  tipo: TipoMovimiento, // 'ingreso' o 'gasto'.
): number {
  // 1) Lo REAL: movimientos de ese mes que vienen de algún recurrente de este tipo.
  //    (Se cuentan aunque el recurrente se haya borrado después: el dinero se movió).
  const reales = movimientos.filter(
    (m) => m.tipo === tipo && m.recurrenteId !== null && mesDeFecha(m.fecha) === mes,
  );
  // Sumamos sus importes.
  const totalReal = reales.reduce((total, m) => total + m.importe, 0);
  // Guardamos qué recurrentes ya tienen movimiento real ese mes.
  const yaMarcados = new Set(reales.map((m) => m.recurrenteId));
  // 2) Lo PREVISTO: recurrentes de este tipo que aún no se han marcado ese mes.
  const totalPrevisto = recurrentes
    .filter((r) => r.tipo === tipo && !yaMarcados.has(r.id)) // Solo los no marcados.
    .reduce((total, r) => total + r.importe, 0); // Sumamos su importe previsto.
  // El total del mes es lo real más lo previsto, redondeado a céntimos.
  return redondear(totalReal + totalPrevisto);
}

// -----------------------------------------------------------------------------
// El Plan de un mes (pantalla Plan y asistente)
// -----------------------------------------------------------------------------
// Todo lo que hay que saber del Plan de un mes, calculado en un solo sitio:
// qué ingresos y fijos hay, cuáles están marcados, con qué importe cuenta cada
// uno y los totales. Así la pantalla Plan y el asistente dan siempre la misma
// respuesta y las reglas se pueden probar con tests.

// Una fila del Plan: un ingreso mensual o gasto fijo y cómo está en el mes.
export interface FilaPlan {
  recurrente: Recurrente; // El ingreso mensual o gasto fijo.
  marcado: boolean; // true si ya está marcado como cobrado/pagado ese mes.
  importe: number; // Importe real (suma de sus movimientos) si está marcado; si no, el previsto.
}

// El Plan completo de un mes.
export interface PlanDelMes {
  ingresos: FilaPlan[]; // Ingresos mensuales, ordenados por día del mes.
  fijos: FilaPlan[]; // Gastos fijos, ordenados por día del mes.
  totalIngresos: number; // Total de ingresos mensuales del mes (reales + previstos).
  totalFijos: number; // Total de gastos fijos del mes (reales + previstos).
  libre: number; // Lo que queda libre tras los gastos fijos.
  cobrados: number; // Cuántos ingresos mensuales están cobrados.
  pagados: number; // Cuántos gastos fijos están pagados.
  faltaPagar: number; // Dinero previsto de los gastos fijos que aún no se han pagado.
}

// Prepara las filas de un tipo (ingresos o fijos) con su estado en el mes.
function filasDelMes(recurrentes: Recurrente[], movimientos: Movimiento[], mes: string, tipo: TipoMovimiento): FilaPlan[] {
  // Nos quedamos con los de ese tipo y los ordenamos por día del mes.
  const delTipo = recurrentes.filter((r) => r.tipo === tipo).sort((a, b) => a.diaDelMes - b.diaDelMes);
  // A cada uno le añadimos su estado en el mes.
  return delTipo.map((recurrente) => {
    // Movimientos reales de este recurrente en el mes.
    const reales = movimientosDeRecurrente(movimientos, recurrente.id, mes);
    // Está marcado si tiene algún movimiento real.
    const marcado = reales.length > 0;
    // Importe: el real (suma de sus movimientos, redondeada a céntimos) si está marcado; si no, el previsto.
    const importe = marcado ? redondear(reales.reduce((total, m) => total + m.importe, 0)) : recurrente.importe;
    // Devolvemos la fila.
    return { recurrente, marcado, importe };
  });
}

// Calcula el Plan de un mes: filas con su estado y los totales.
export function planDelMes(recurrentes: Recurrente[], movimientos: Movimiento[], mes: string): PlanDelMes {
  // Ingresos mensuales con su estado.
  const ingresos = filasDelMes(recurrentes, movimientos, mes, 'ingreso');
  // Gastos fijos con su estado.
  const fijos = filasDelMes(recurrentes, movimientos, mes, 'gasto');
  // Total de ingresos (reales + previstos; incluye cobros de ingresos ya borrados, porque ese dinero entró).
  const totalIngresos = totalRecurrentesDelMes(recurrentes, movimientos, mes, 'ingreso');
  // Total de gastos fijos (reales + previstos; incluye pagos de fijos ya borrados).
  const totalFijos = totalRecurrentesDelMes(recurrentes, movimientos, mes, 'gasto');
  // Devolvemos el Plan del mes.
  return {
    ingresos, // Filas de ingresos.
    fijos, // Filas de gastos fijos.
    totalIngresos, // Total de ingresos.
    totalFijos, // Total de fijos.
    libre: redondear(totalIngresos - totalFijos), // Lo libre tras los fijos, redondeado a céntimos.
    cobrados: ingresos.filter((f) => f.marcado).length, // Ingresos ya cobrados.
    pagados: fijos.filter((f) => f.marcado).length, // Fijos ya pagados.
    faltaPagar: redondear(fijos.filter((f) => !f.marcado).reduce((total, f) => total + f.importe, 0)), // Lo que falta por pagar.
  };
}

// Crea el movimiento real que representa haber cobrado/pagado un recurrente en un mes.
export function crearMovimientoDeRecurrente(recurrente: Recurrente, mes: string, id: string): Movimiento {
  // Devolvemos un movimiento con los datos del recurrente.
  return {
    id, // Id nuevo que nos pasan.
    tipo: recurrente.tipo, // Mismo tipo (ingreso o gasto).
    importe: recurrente.importe, // Importe previsto (luego se puede editar).
    fecha: fechaEnMes(mes, recurrente.diaDelMes), // Su día habitual dentro del mes elegido.
    categoriaId: recurrente.categoriaId, // Misma categoría.
    cuentaId: recurrente.cuentaId, // Misma cuenta.
    nota: recurrente.nombre, // Usamos su nombre como nota para reconocerlo en la lista.
    recurrenteId: recurrente.id, // Lo enlazamos con su recurrente.
  };
}
