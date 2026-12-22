// =============================================================================
// IMPUESTOS · IRPF DE UN SUELDO (ESTIMACIÓN)
// -----------------------------------------------------------------------------
// Calcula de forma aproximada el IRPF anual de un sueldo bruto, con las reglas
// de la renta 2025 publicadas por la Agencia Tributaria:
//
//   1. Bruto − Seguridad Social (6,48 % del trabajador, con tope) − 2.000 € de
//      "otros gastos" = rendimiento neto del trabajo.
//   2. Si es bajo, se resta la reducción por rendimientos del trabajo (hasta
//      7.302 €) → base liquidable.
//   3. Se aplica la escala general (estatal + autonómica) y se resta lo que
//      correspondería al mínimo personal (5.550 €).
//
// Supone una persona sin hijos ni otras rentas y una escala autonómica igual a
// la estatal (cada comunidad cambia algo). Es una estimación, no la cuenta
// exacta de Hacienda.
// =============================================================================

// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';

// Un tramo de una escala.
export interface TramoEscala {
  hasta: number | null; // Límite superior del tramo (null = sin límite).
  tipo: number; // Porcentaje del tramo.
}

// Escala estatal de la base general (renta 2025).
export const ESCALA_ESTATAL_GENERAL: TramoEscala[] = [
  { hasta: 12450, tipo: 9.5 }, // Hasta 12.450 €.
  { hasta: 20200, tipo: 12 }, // Hasta 20.200 €.
  { hasta: 35200, tipo: 15 }, // Hasta 35.200 €.
  { hasta: 60000, tipo: 18.5 }, // Hasta 60.000 €.
  { hasta: 300000, tipo: 22.5 }, // Hasta 300.000 €.
  { hasta: null, tipo: 24.5 }, // Más de 300.000 €.
];

// Cotización del trabajador a la Seguridad Social en 2025 (contingencias comunes, desempleo, formación y MEI), en %.
export const COTIZACION_TRABAJADOR = 6.48;
// Base máxima de cotización anual en 2025 (4.909,50 € al mes × 12).
export const BASE_MAXIMA_COTIZACION = 58914;
// "Otros gastos" deducibles del trabajo que se restan siempre.
export const OTROS_GASTOS_TRABAJO = 2000;
// Mínimo personal general.
export const MINIMO_PERSONAL = 5550;

// Cuota de una escala para una base (sumando tramo a tramo).
export function cuotaEscala(base: number, escala: TramoEscala[]): number {
  // Total acumulado.
  let cuota = 0;
  // Límite inferior del tramo actual.
  let desde = 0;
  // Recorremos los tramos.
  for (const tramo of escala) {
    // Si la base no llega a este tramo, terminamos.
    if (base <= desde) break;
    // Límite superior (sin límite en el último).
    const techo = tramo.hasta ?? Infinity;
    // Parte de la base que cae en este tramo.
    cuota += ((Math.min(base, techo) - desde) * tramo.tipo) / 100;
    // El siguiente tramo empieza donde acaba este.
    desde = techo;
  }
  // Devolvemos la cuota.
  return cuota;
}

// Tipo (%) del tramo en el que cae una base.
export function tipoDelTramo(base: number, escala: TramoEscala[]): number {
  // Primer tramo cuyo techo supera la base (o el último).
  const tramo = escala.find((t) => t.hasta === null || base < t.hasta) ?? escala[escala.length - 1];
  // Su tipo.
  return tramo.tipo;
}

// Reducción por obtención de rendimientos del trabajo (renta 2025) según el rendimiento neto.
export function reduccionTrabajo(rendimientoNeto: number): number {
  // Hasta 14.852 €: 7.302 €.
  if (rendimientoNeto <= 14852) return 7302;
  // De 14.852 a 17.673,52 €: baja 1,75 € por cada euro.
  if (rendimientoNeto <= 17673.52) return Math.max(0, 7302 - 1.75 * (rendimientoNeto - 14852));
  // De 17.673,52 a 19.747,50 €: baja 1,14 € por cada euro.
  if (rendimientoNeto < 19747.5) return Math.max(0, 2364.34 - 1.14 * (rendimientoNeto - 17673.52));
  // Por encima, ninguna.
  return 0;
}

// Resultado de la estimación.
export interface ResultadoIrpfSueldo {
  bruto: number; // Sueldo bruto anual.
  seguridadSocial: number; // Cotizaciones del trabajador.
  otrosGastos: number; // Gastos deducibles fijos.
  reduccion: number; // Reducción por rendimientos del trabajo.
  baseLiquidable: number; // Base sobre la que se aplica la escala.
  irpf: number; // IRPF anual estimado.
  tipoMedio: number; // IRPF / bruto, en %.
  tipoMarginal: number; // Tipo (estatal + autonómico) del último euro, en %.
  neto: number; // Bruto − Seguridad Social − IRPF.
}

// Estima el IRPF anual de un sueldo bruto.
export function calcularIrpfSueldo(brutoAnual: number): ResultadoIrpfSueldo {
  // Bruto sin negativos.
  const bruto = Math.max(0, brutoAnual);
  // Cotizaciones del trabajador (con la base máxima como tope).
  const seguridadSocial = (Math.min(bruto, BASE_MAXIMA_COTIZACION) * COTIZACION_TRABAJADOR) / 100;
  // Rendimiento neto tras Seguridad Social y otros gastos (sin bajar de cero).
  const rendimientoNeto = Math.max(0, bruto - seguridadSocial - OTROS_GASTOS_TRABAJO);
  // Reducción para rendimientos bajos (no puede dejar la base en negativo).
  const reduccion = Math.min(rendimientoNeto, reduccionTrabajo(rendimientoNeto));
  // Base liquidable general.
  const baseLiquidable = rendimientoNeto - reduccion;
  // Cuota estatal: escala sobre la base menos escala sobre el mínimo personal.
  const cuotaEstatal = Math.max(0, cuotaEscala(baseLiquidable, ESCALA_ESTATAL_GENERAL) - cuotaEscala(Math.min(MINIMO_PERSONAL, baseLiquidable), ESCALA_ESTATAL_GENERAL));
  // IRPF total: estatal + autonómica (supuesta igual a la estatal).
  const irpf = cuotaEstatal * 2;
  // Tipo marginal: el del tramo de la base (doble, por la parte autonómica); 0 si no llega al mínimo.
  const tipoMarginal = baseLiquidable > MINIMO_PERSONAL ? tipoDelTramo(baseLiquidable, ESCALA_ESTATAL_GENERAL) * 2 : 0;
  // Devolvemos todo redondeado a céntimos.
  return {
    bruto: redondear(bruto), // Bruto.
    seguridadSocial: redondear(seguridadSocial), // Seguridad Social.
    otrosGastos: Math.min(OTROS_GASTOS_TRABAJO, Math.max(0, bruto - seguridadSocial)), // Otros gastos usados.
    reduccion: redondear(reduccion), // Reducción.
    baseLiquidable: redondear(baseLiquidable), // Base liquidable.
    irpf: redondear(irpf), // IRPF.
    tipoMedio: bruto > 0 ? (irpf / bruto) * 100 : 0, // Tipo medio.
    tipoMarginal, // Tipo marginal.
    neto: redondear(bruto - seguridadSocial - irpf), // Neto.
  };
}
