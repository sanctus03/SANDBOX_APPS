// =============================================================================
// PRESUPUESTOS POR CATEGORÍA · CÁLCULOS
// -----------------------------------------------------------------------------
// Para cada categoría con límite, cuánto llevas gastado en un mes, qué parte
// del límite supone y en qué situación estás:
//   - 'bien':    por debajo del 80 %.
//   - 'cerca':   entre el 80 % y el 100 % (aviso naranja).
//   - 'pasado':  el 100 % o más (aviso rojo).
// Cuenta TODO lo gastado en la categoría ese mes (también los gastos fijos ya
// pagados), porque un límite de «Suministros» debe incluir el recibo de la luz.
// =============================================================================

// Mes de una fecha.
import { mesDeFecha } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Tipos y umbral de aviso.
import { UMBRAL_AVISO, type Presupuesto } from './tipos';

// Situación de una categoría con límite.
export type EstadoPresupuesto = 'bien' | 'cerca' | 'pasado';

// Cómo va una categoría con límite en un mes.
export interface SeguimientoPresupuesto {
  categoriaId: string; // Categoría.
  limite: number; // Límite al mes.
  gastado: number; // Lo gastado ese mes en la categoría.
  restante: number; // Lo que queda (negativo si te has pasado).
  proporcion: number; // gastado / límite (puede pasar de 1).
  estado: EstadoPresupuesto; // bien, cerca o pasado.
}

// Situación según la proporción gastada.
export function estadoPresupuesto(proporcion: number): EstadoPresupuesto {
  // El 100 % o más: pasado.
  if (proporcion >= 1) return 'pasado';
  // Del 80 % al 100 %: cerca.
  if (proporcion >= UMBRAL_AVISO) return 'cerca';
  // Menos: bien.
  return 'bien';
}

// Calcula cómo va cada presupuesto en un mes ('AAAA-MM'), en el orden de mayor a menor proporción gastada.
export function seguimientoPresupuestos(presupuestos: Presupuesto[], movimientos: Movimiento[], mes: string): SeguimientoPresupuesto[] {
  // Sin presupuestos, nada que calcular.
  if (presupuestos.length === 0) return [];
  // Gastado por categoría en ese mes.
  const gastado = new Map<string, number>();
  // Recorremos los movimientos una sola vez.
  for (const m of movimientos) {
    // Solo gastos de ese mes.
    if (m.tipo !== 'gasto' || mesDeFecha(m.fecha) !== mes) continue;
    // Sumamos a su categoría.
    gastado.set(m.categoriaId, (gastado.get(m.categoriaId) ?? 0) + m.importe);
  }
  // Un seguimiento por presupuesto válido (límite mayor que 0).
  return presupuestos
    .filter((p) => p.limite > 0)
    .map((p) => {
      // Gastado en la categoría (redondeado a céntimos).
      const total = redondear(gastado.get(p.categoriaId) ?? 0);
      // Parte del límite.
      const proporcion = total / p.limite;
      // Seguimiento.
      return {
        categoriaId: p.categoriaId, // Categoría.
        limite: p.limite, // Límite.
        gastado: total, // Gastado.
        restante: redondear(p.limite - total), // Restante.
        proporcion, // Proporción.
        estado: estadoPresupuesto(proporcion), // Situación.
      };
    })
    .sort((a, b) => b.proporcion - a.proporcion);
}

// Solo los presupuestos que necesitan aviso (del 80 % en adelante).
export function avisosPresupuesto(seguimiento: SeguimientoPresupuesto[]): SeguimientoPresupuesto[] {
  // Los que están cerca o pasados.
  return seguimiento.filter((s) => s.estado !== 'bien');
}

// Pone, cambia o quita (límite null o 0) el límite de una categoría en la lista.
export function cambiarLimite(presupuestos: Presupuesto[], categoriaId: string, limite: number | null): Presupuesto[] {
  // Lista sin esa categoría.
  const resto = presupuestos.filter((p) => p.categoriaId !== categoriaId);
  // Si se quita (o no es mayor que 0), devolvemos la lista sin ella.
  if (limite === null || !(limite > 0)) return resto;
  // Si no, la añadimos con su límite redondeado.
  return [...resto, { categoriaId, limite: redondear(limite) }];
}
