// =============================================================================
// IMPUESTOS · IRPF DEL AHORRO (ESPAÑA)
// -----------------------------------------------------------------------------
// En España, lo que ganas con tu dinero (intereses de una cuenta, dividendos o
// la ganancia al vender una inversión) tributa en la "base del ahorro" del IRPF.
// Se paga por TRAMOS: los primeros 6.000 € al 19 %, de 6.000 a 50.000 € al 21 %,
// y así sucesivamente. Cada tramo solo se aplica a la parte de la ganancia que
// cae dentro de él (no a toda la ganancia).
//
// Ejemplo con 10.000 € de ganancia:
//   6.000 € × 19 % = 1.140 €   +   4.000 € × 21 % = 840 €   →   1.980 € de IRPF.
//
// Tramos vigentes desde 2025 (Ley 7/2024): el último tramo, por encima de
// 300.000 €, pasó del 28 % al 30 %.
// =============================================================================

// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Un tramo del IRPF del ahorro.
export interface TramoIrpf {
  desde: number; // Ganancia a partir de la que se aplica (en euros).
  hasta: number | null; // Ganancia hasta la que se aplica (null = sin límite).
  tipo: number; // Porcentaje que se paga en este tramo.
}

// Tramos de la base del ahorro, de menor a mayor.
export const TRAMOS_IRPF_AHORRO: TramoIrpf[] = [
  { desde: 0, hasta: 6000, tipo: 19 }, // Hasta 6.000 €: 19 %.
  { desde: 6000, hasta: 50000, tipo: 21 }, // De 6.000 a 50.000 €: 21 %.
  { desde: 50000, hasta: 200000, tipo: 23 }, // De 50.000 a 200.000 €: 23 %.
  { desde: 200000, hasta: 300000, tipo: 27 }, // De 200.000 a 300.000 €: 27 %.
  { desde: 300000, hasta: null, tipo: 30 }, // Más de 300.000 €: 30 %.
];

// Lo que se paga en un tramo concreto.
export interface CuotaTramo {
  tramo: TramoIrpf; // El tramo.
  base: number; // Parte de la ganancia que cae en este tramo.
  cuota: number; // Impuesto de este tramo (base × tipo).
}

// Resultado del cálculo del IRPF de una ganancia.
export interface ResultadoIrpf {
  ganancia: number; // Ganancia sobre la que se calcula (0 si era negativa).
  total: number; // IRPF total a pagar.
  tipoMedio: number; // Porcentaje real que se paga sobre toda la ganancia (total / ganancia).
  neto: number; // Lo que queda tras pagar el IRPF (ganancia − total).
  tramos: CuotaTramo[]; // Detalle de cada tramo que se usa.
}

// Calcula el IRPF del ahorro de una ganancia, tramo a tramo.
export function calcularIrpfAhorro(ganancia: number): ResultadoIrpf {
  // Una pérdida (o cero) no paga impuestos.
  const base = Math.max(0, ganancia);
  // Detalle de los tramos usados.
  const tramos: CuotaTramo[] = [];
  // Recorremos los tramos de menor a mayor.
  for (const tramo of TRAMOS_IRPF_AHORRO) {
    // Si la ganancia no llega a este tramo, hemos terminado.
    if (base <= tramo.desde) break;
    // Límite superior del tramo (sin límite en el último).
    const techo = tramo.hasta ?? Infinity;
    // Parte de la ganancia que cae dentro de este tramo.
    const enTramo = Math.min(base, techo) - tramo.desde;
    // Guardamos el tramo con su impuesto.
    tramos.push({ tramo, base: redondear(enTramo), cuota: redondear((enTramo * tramo.tipo) / 100) });
  }
  // Sumamos el impuesto de todos los tramos.
  const total = redondear(tramos.reduce((suma, t) => suma + t.cuota, 0));
  // Devolvemos el resultado completo.
  return {
    ganancia: redondear(base), // Ganancia.
    total, // Impuesto total.
    tipoMedio: base > 0 ? (total / base) * 100 : 0, // Tipo medio en %.
    neto: redondear(base - total), // Lo que queda.
    tramos, // Detalle.
  };
}

// Atajo: solo el IRPF a pagar por una ganancia.
export function irpfAhorro(ganancia: number): number {
  // Calculamos y devolvemos solo el total.
  return calcularIrpfAhorro(ganancia).total;
}

// Texto de un tramo para mostrarlo: "Hasta 6.000 €", "De 6.000 a 50.000 €", "Más de 300.000 €".
export function textoTramo(tramo: TramoIrpf, dinero: (importe: number) => string): string {
  // Primer tramo.
  if (tramo.desde === 0 && tramo.hasta !== null) return t('Hasta {0}', dinero(tramo.hasta));
  // Último tramo.
  if (tramo.hasta === null) return t('Más de {0}', dinero(tramo.desde));
  // Tramos intermedios.
  return t('De {0} a {1}', dinero(tramo.desde), dinero(tramo.hasta));
}
