// =============================================================================
// OBJETIVOS DE AHORRO · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones "puras" (sin pantallas) que responden a las preguntas de cada meta:
//   - ¿Cuánto llevo ahorrado? (de su cuenta o de lo apartado a mano)
//   - ¿Cuánto me falta y qué parte llevo?
//   - ¿Cuánto debo apartar cada mes para llegar a tiempo?
//   - ¿He pasado un hito nuevo (25 %, 50 %...) que haya que celebrar?
//   - ¿Lo que piden todas mis metas cabe en el ahorro de mi reparto?
// Al ser puras se pueden probar con tests (calculos.test.ts).
// =============================================================================

// Fechas: mes de una fecha y suma de meses.
import { mesDeFecha, partesMes } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Tipo Objetivo y lista de hitos.
import { HITOS, type Objetivo } from './tipos';

// Situación de un objetivo en un día concreto.
export interface ProgresoObjetivo {
  objetivo: Objetivo; // El objetivo.
  ahorrado: number; // Dinero que ya cuenta para él.
  falta: number; // Lo que queda por reunir (0 si ya está).
  proporcion: number; // Parte conseguida (de 0 a 1).
  completado: boolean; // true si ya se ha reunido la meta.
  mesesRestantes: number | null; // Meses que quedan contando este (null si no tiene fecha; 0 si ya pasó).
  aporteMensual: number | null; // Lo que habría que apartar cada mes para llegar (null si no tiene fecha o ya está).
  vencido: boolean; // true si la fecha ya pasó y aún falta dinero.
  hitoAlcanzado: number; // Mayor hito alcanzado (0, 25, 50, 75 o 100).
}

// Orden en que se reparten los saldos y se muestran las metas: primero las que vencen
// antes, después las que no tienen fecha y, a igualdad, la que se creó antes.
export function ordenarObjetivos(objetivos: Objetivo[]): Objetivo[] {
  // Copiamos la lista para no cambiar la original y la ordenamos.
  return [...objetivos].sort((a, b) => {
    // Las que no tienen fecha van al final (fecha "infinita").
    const fechaA = a.fecha ?? '9999-12-31';
    // Igual para la segunda.
    const fechaB = b.fecha ?? '9999-12-31';
    // Si las fechas son distintas, la más próxima primero.
    if (fechaA !== fechaB) return fechaA < fechaB ? -1 : 1;
    // Si no, la que se creó antes.
    return a.creado < b.creado ? -1 : a.creado > b.creado ? 1 : 0;
  });
}

// Calcula cuánto lleva ahorrado cada objetivo. Los que viven en una cuenta se
// reparten su saldo (en positivo) en orden: la meta que vence antes se llena primero.
export function ahorradoPorObjetivo(objetivos: Objetivo[], cuentas: Cuenta[]): Map<string, number> {
  // Resultado: id del objetivo → dinero ahorrado.
  const resultado = new Map<string, number>();
  // Saldo que aún queda por repartir en cada cuenta (solo lo positivo cuenta).
  const restante = new Map(cuentas.map((c) => [c.id, Math.max(0, c.saldo)]));
  // Recorremos las metas en su orden.
  for (const objetivo of ordenarObjetivos(objetivos)) {
    // ¿Vive en una cuenta que existe?
    if (objetivo.cuentaId && restante.has(objetivo.cuentaId)) {
      // Saldo disponible de esa cuenta.
      const disponible = restante.get(objetivo.cuentaId) ?? 0;
      // La meta toma lo que necesita (como mucho, su meta).
      const toma = Math.min(disponible, objetivo.meta);
      // Lo guardamos.
      resultado.set(objetivo.id, redondear(toma));
      // Y lo quitamos de lo que queda en la cuenta para las siguientes metas.
      restante.set(objetivo.cuentaId, disponible - toma);
    } else {
      // Sin cuenta (o la cuenta se borró): lo apartado a mano (nunca negativo).
      resultado.set(objetivo.id, redondear(Math.max(0, objetivo.ahorrado)));
    }
  }
  // Devolvemos el reparto.
  return resultado;
}

// Meses que quedan hasta la fecha límite contando el mes actual (0 si ya pasó).
// Por ejemplo, del 3 de diciembre de 2026 al 30 de junio de 2027 quedan 7 meses (dic–jun).
export function mesesHasta(fecha: string, hoy: string): number {
  // Año y mes de hoy.
  const desde = partesMes(mesDeFecha(hoy));
  // Año y mes del límite.
  const hasta = partesMes(mesDeFecha(fecha));
  // Diferencia en meses (+1 para contar el mes actual).
  const meses = (hasta.anio - desde.anio) * 12 + (hasta.mes - desde.mes) + 1;
  // Si la fecha ya pasó (también si es hoy mismo un día antes), 0.
  return fecha < hoy ? 0 : Math.max(0, meses);
}

// Mayor hito alcanzado con una proporción (0,5 → 50).
export function hitoDe(proporcion: number): number {
  // Recorremos los hitos de mayor a menor y devolvemos el primero que se ha pasado.
  for (const hito of [...HITOS].reverse()) if (proporcion >= hito / 100 - 1e-9) return hito;
  // Ninguno.
  return 0;
}

// Calcula la situación de un objetivo con lo ahorrado y el día de hoy.
export function progresoObjetivo(objetivo: Objetivo, ahorrado: number, hoy: string): ProgresoObjetivo {
  // Lo que falta (nunca negativo).
  const falta = redondear(Math.max(0, objetivo.meta - ahorrado));
  // Parte conseguida (de 0 a 1).
  const proporcion = objetivo.meta > 0 ? Math.min(1, ahorrado / objetivo.meta) : 0;
  // ¿Completado?
  const completado = falta === 0;
  // Meses que quedan (null si no tiene fecha).
  const mesesRestantes = objetivo.fecha ? mesesHasta(objetivo.fecha, hoy) : null;
  // Lo que hay que apartar al mes: lo que falta entre los meses que quedan.
  const aporteMensual = !completado && mesesRestantes !== null && mesesRestantes > 0 ? redondear(falta / mesesRestantes) : null;
  // Devolvemos todo.
  return {
    objetivo, // Objetivo.
    ahorrado: redondear(ahorrado), // Ahorrado.
    falta, // Falta.
    proporcion, // Parte conseguida.
    completado, // ¿Completado?
    mesesRestantes, // Meses que quedan.
    aporteMensual, // Aporte al mes.
    vencido: !completado && mesesRestantes === 0, // La fecha pasó sin llegar.
    hitoAlcanzado: hitoDe(proporcion), // Mayor hito alcanzado.
  };
}

// Progreso de todas las metas, en su orden (las que vencen antes primero; las completadas al final).
export function progresoDeObjetivos(objetivos: Objetivo[], cuentas: Cuenta[], hoy: string): ProgresoObjetivo[] {
  // Dinero de cada meta.
  const ahorrado = ahorradoPorObjetivo(objetivos, cuentas);
  // Progreso de cada una en su orden.
  const lista = ordenarObjetivos(objetivos).map((o) => progresoObjetivo(o, ahorrado.get(o.id) ?? 0, hoy));
  // Las completadas pasan al final (sort es estable: dentro de cada grupo se mantiene el orden).
  return lista.sort((a, b) => Number(a.completado) - Number(b.completado));
}

// Primer objetivo con un hito nuevo por celebrar (null si no hay ninguno).
export function hitoPorCelebrar(progresos: ProgresoObjetivo[]): { objetivo: Objetivo; hito: number } | null {
  // Buscamos el primero cuyo hito alcanzado sea mayor que el último celebrado.
  const encontrado = progresos.find((p) => p.hitoAlcanzado > p.objetivo.hito);
  // Devolvemos el objetivo y el hito (o null).
  return encontrado ? { objetivo: encontrado.objetivo, hito: encontrado.hitoAlcanzado } : null;
}

// Comparación de lo que piden las metas con lo que el reparto dedica a ahorrar cada mes.
export interface ComparacionReparto {
  necesarioAlMes: number; // Suma de lo que hay que apartar cada mes entre todas las metas con fecha.
  ahorroDelReparto: number; // Lo que el reparto dedica a ahorrar este mes.
  diferencia: number; // ahorroDelReparto − necesarioAlMes (positivo = sobra; negativo = falta).
  llega: boolean; // true si el ahorro del reparto cubre lo que piden las metas.
}

// Compara lo que piden las metas al mes con el ahorro del reparto.
export function compararConReparto(progresos: ProgresoObjetivo[], ahorroDelReparto: number): ComparacionReparto {
  // Suma de los aportes mensuales (solo las metas con fecha y sin completar).
  const necesarioAlMes = redondear(progresos.reduce((total, p) => total + (p.aporteMensual ?? 0), 0));
  // Diferencia con el ahorro del reparto.
  const diferencia = redondear(ahorroDelReparto - necesarioAlMes);
  // Devolvemos la comparación.
  return { necesarioAlMes, ahorroDelReparto: redondear(ahorroDelReparto), diferencia, llega: diferencia >= 0 };
}
