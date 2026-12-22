// =============================================================================
// ANÁLISIS DEL PERIODO · CÁLCULOS
// -----------------------------------------------------------------------------
// Junta los meses del periodo elegido arriba en Resumen (un mes o varios) para
// verlos de un vistazo:
//
//   1. CADA MES se calcula igual que el resumen de un mes (ingresos, gastos
//      fijos, gastos del día a día y lo que sobra), así las cifras cuadran.
//      Solo se cuentan los meses que ya han empezado y tienen algún movimiento
//      apuntado o importado: si un mes no tiene nada, es que aún no usabas la
//      app y se deja fuera.
//   2. EL PERIODO es la suma de esos meses: cuánto entró, cuánto salió, cuánto
//      ahorraste y qué parte de lo que ganaste ahorraste (tasa de ahorro).
//   3. AHORRO E INVERSIÓN: tu objetivo del reparto (ahorro + inversión) frente
//      a lo que de verdad te sobró.
//   4. GANANCIAS: lo que ganan tus cuentas de ahorro e inversión mes a mes:
//      en los meses pasados, los intereses y dividendos cobrados (categoría
//      "Intereses y dividendos"); en el mes actual y los futuros, lo que se
//      prevé ganar con la previsión de cada cuenta (tras el IRPF si se activa).
// =============================================================================

// Fechas: mes de una fecha y días de un mes.
import { diasDelMes, mesDeFecha } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Categoría de los intereses y dividendos.
import { CATEGORIA_INTERESES } from '@/features/cuentas/intereses';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Movimientos de un mes y suma de importes.
import { movimientosDelMes, quesitosPorCategoria, sumarImportes, type QuesitoCategoria } from '@/features/movimientos/calculos';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Meses del periodo y distancia entre meses.
import { esUnMes, mesesDelPeriodo, mesesEntre, type RangoMeses } from '@/features/periodo/periodo';
// Saber si un ingreso o gasto fijo está marcado en un mes.
import { estaMarcado } from '@/features/plan-mensual/calculos';
// Previsión de cada cuenta.
import { previsionDeCuenta, tienePrevision, type PuntoPrevision } from '@/features/prevision/calculos';
// Cálculo de un mes (el mismo que usa el resumen de un mes).
import { calcularResumenMes, mediaGastoVariable, type DatosResumen, type ResumenMes } from '@/features/resumen/capacidad';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Lo que pasó en un mes del periodo.
export interface MesAnalizado {
  mes: string; // Mes ('AAAA-MM').
  conDatos: boolean; // Si tiene algún movimiento (si no, no se cuenta).
  ingresos: number; // Todo lo que entró (ingresos mensuales + extra).
  gastosFijos: number; // Gastos fijos (alquiler, recibos...).
  gastosDiaADia: number; // Gastos del día a día.
  gastos: number; // Gastos fijos + del día a día.
  ahorro: number; // Lo que sobró (ingresos − gastos); negativo si faltó.
  objetivoAhorro: number; // Lo que tu reparto pedía apartar (ahorro + inversión).
  objetivosPorSeccion: { id: string; importe: number }[]; // Dinero de cada sección del reparto ese mes.
  rendimientos: number; // Intereses y dividendos cobrados.
  conPrevistos: boolean; // Si usa importes previstos de fijos sin marcar.
}

// Resultado completo del periodo.
export interface ResumenPeriodo {
  periodo: RangoMeses; // Periodo calculado.
  meses: MesAnalizado[]; // Meses del periodo que ya han empezado (con y sin datos).
  mesesConDatos: MesAnalizado[]; // Solo los meses que se cuentan.
  ingresos: number; // Total que entró.
  gastosFijos: number; // Total de gastos fijos.
  gastosDiaADia: number; // Total de gastos del día a día.
  gastos: number; // Total de gastos.
  ahorro: number; // Lo que sobró en el periodo.
  tasaAhorro: number | null; // Parte de los ingresos que se ahorró (0 a 1), o null sin ingresos.
  objetivoAhorro: number; // Lo que el reparto pedía apartar en esos meses (ahorro + inversión).
  objetivosPorSeccion: { id: string; importe: number }[]; // Dinero de cada sección del reparto, sumando los meses.
  rendimientos: number; // Intereses y dividendos cobrados.
  mediaGastoMensual: number; // Gasto medio de un mes.
  mesMasGasto: MesAnalizado | null; // Mes en el que más se gastó.
  mesMasAhorro: MesAnalizado | null; // Mes en el que más sobró.
  hayPrevistos: boolean; // Si algún mes usa importes previstos.
  gastosDelPeriodo: Movimiento[]; // Gastos apuntados en los meses que se cuentan (para el gráfico por categorías).
}

// Meses del periodo que ya han empezado (no se cuentan los meses futuros).
export function mesesIniciados(periodo: RangoMeses, hoy: string): string[] {
  // Mes de hoy ('AAAA-MM').
  const mesHoy = mesDeFecha(hoy);
  // Meses del periodo hasta el de hoy.
  return mesesDelPeriodo(periodo).filter((mes) => mes <= mesHoy);
}

// Calcula el resumen de un periodo. "hoy" es la fecha actual ('AAAA-MM-DD').
export function calcularResumenPeriodo(datos: DatosResumen, periodo: RangoMeses, hoy: string): ResumenPeriodo {
  // Calculamos cada mes del periodo que ya ha empezado.
  const meses: MesAnalizado[] = mesesIniciados(periodo, hoy).map((mes) => {
    // Movimientos del mes.
    const delMes = movimientosDelMes(datos.movimientos, mes);
    // Mismo cálculo que el resumen de un mes.
    const resumen = calcularResumenMes(datos, mes, hoy);
    // Intereses y dividendos cobrados ese mes.
    const rendimientos = sumarImportes(delMes.filter((m) => m.tipo === 'ingreso' && m.categoriaId === CATEGORIA_INTERESES));
    // Datos del mes.
    return {
      mes, // Mes.
      conDatos: delMes.length > 0, // ¿Tiene movimientos?
      ingresos: resumen.ingresosTotales, // Ingresos.
      gastosFijos: resumen.gastosFijos, // Fijos.
      gastosDiaADia: resumen.gastosVariables, // Día a día.
      gastos: resumen.gastosTotales, // Gastos.
      ahorro: resumen.balance, // Lo que sobró.
      objetivoAhorro: redondear(resumen.objetivoAhorro + resumen.objetivoInversion), // Objetivo del reparto.
      objetivosPorSeccion: resumen.objetivosPorSeccion, // Dinero de cada sección.
      rendimientos, // Intereses y dividendos.
      conPrevistos: hayPrevistosEnMes(datos, mes), // ¿Hay previstos?
    };
  });
  // Solo cuentan los meses con datos.
  const mesesConDatos = meses.filter((m) => m.conDatos);
  // Suma de un dato en los meses con datos.
  const sumar = (dato: (m: MesAnalizado) => number) => redondear(mesesConDatos.reduce((suma, m) => suma + dato(m), 0));
  // Totales del periodo.
  const ingresos = sumar((m) => m.ingresos);
  const gastos = sumar((m) => m.gastos);
  const ahorro = redondear(ingresos - gastos);
  // Mes con más gasto y mes con más ahorro (el primero si hay empate).
  const mesMasGasto = mesesConDatos.reduce<MesAnalizado | null>((mejor, m) => (!mejor || m.gastos > mejor.gastos ? m : mejor), null);
  const mesMasAhorro = mesesConDatos.reduce<MesAnalizado | null>((mejor, m) => (!mejor || m.ahorro > mejor.ahorro ? m : mejor), null);
  // Dinero de cada sección del reparto sumando los meses (por su id).
  const secciones = new Map<string, number>();
  // Recorremos las secciones de cada mes.
  mesesConDatos.forEach((m) => m.objetivosPorSeccion.forEach((o) => secciones.set(o.id, (secciones.get(o.id) ?? 0) + o.importe)));
  // Meses que se cuentan (para filtrar los gastos del periodo).
  const contados = new Set(mesesConDatos.map((m) => m.mes));
  // Devolvemos el resumen.
  return {
    periodo, // Periodo.
    meses, // Meses que ya han empezado.
    mesesConDatos, // Meses con datos.
    ingresos, // Ingresos.
    gastosFijos: sumar((m) => m.gastosFijos), // Fijos.
    gastosDiaADia: sumar((m) => m.gastosDiaADia), // Día a día.
    gastos, // Gastos.
    ahorro, // Ahorro.
    tasaAhorro: ingresos > 0 ? ahorro / ingresos : null, // Tasa de ahorro.
    objetivoAhorro: sumar((m) => m.objetivoAhorro), // Objetivo de ahorro e inversión.
    objetivosPorSeccion: [...secciones].map(([id, importe]) => ({ id, importe: redondear(importe) })), // Secciones.
    rendimientos: sumar((m) => m.rendimientos), // Intereses y dividendos.
    mediaGastoMensual: mesesConDatos.length > 0 ? redondear(gastos / mesesConDatos.length) : 0, // Gasto medio.
    mesMasGasto, // Mes de más gasto.
    mesMasAhorro, // Mes de más ahorro.
    hayPrevistos: mesesConDatos.some((m) => m.conPrevistos), // ¿Hay previstos?
    gastosDelPeriodo: datos.movimientos.filter((m) => m.tipo === 'gasto' && contados.has(mesDeFecha(m.fecha))), // Gastos.
  };
}

// -----------------------------------------------------------------------------
// Ganancias de las cuentas de ahorro e inversión en el periodo
// -----------------------------------------------------------------------------
// Lo ganado (o previsto) en un mes del periodo.
export interface GananciaMes {
  mes: string; // Mes ('AAAA-MM').
  importe: number; // Dinero ganado o previsto ese mes.
  tipo: 'cobrado' | 'previsto'; // Cobrado (meses pasados) o previsto (mes actual y futuros).
}

// Lo ganado (o previsto) por una cuenta en el periodo.
export interface GananciaCuenta {
  cuentaId: string; // Id de la cuenta ('' si son cobros sin cuenta).
  nombre: string; // Nombre de la cuenta.
  color: string | null; // Color de la cuenta (null si son cobros sin cuenta).
  cobrado: number; // Cobrado en los meses pasados.
  previsto: number; // Previsto en el mes actual y los futuros.
  total: number; // Cobrado + previsto.
}

// Resultado de las ganancias del periodo.
export interface GananciasPeriodo {
  meses: GananciaMes[]; // Un dato por mes del periodo.
  cuentas: GananciaCuenta[]; // Una fila por cuenta (de más a menos).
  cobrado: number; // Total cobrado.
  previsto: number; // Total previsto.
  total: number; // Cobrado + previsto.
  cuentasConPrevision: number; // Cuentas que tienen previsión (remuneradas o de inversión).
}

// Ganancia neta (tras IRPF) acumulada en el mes "k" de una previsión (0 si no existe).
function netoAcumulado(puntos: PuntoPrevision[], k: number): number {
  // Punto de ese mes.
  const punto = puntos[k];
  // Rendimiento menos impuestos.
  return punto ? punto.rendimiento - punto.impuestos : 0;
}

// Calcula lo que ganan (o se prevé que ganen) las cuentas de ahorro e inversión en cada mes del periodo.
export function gananciasDelPeriodo(cuentas: Cuenta[], movimientos: Movimiento[], periodo: RangoMeses, hoy: string): GananciasPeriodo {
  // Mes de hoy.
  const mesHoy = mesDeFecha(hoy);
  // Meses del periodo.
  const meses = mesesDelPeriodo(periodo);
  // Cuentas con previsión.
  const conPrevision = cuentas.filter(tienePrevision);
  // Meses de previsión necesarios (desde hoy hasta el último mes del periodo).
  const horizonte = periodo.hasta >= mesHoy ? mesesEntre(mesHoy, periodo.hasta) + 1 : 0;
  // Previsión de cada cuenta (solo si hace falta).
  const previsiones = conPrevision.map((cuenta) => ({ cuenta, puntos: horizonte > 0 ? previsionDeCuenta(cuenta, horizonte) : [] }));
  // Totales por cuenta (id → cobrado y previsto).
  const porCuenta = new Map<string, { cobrado: number; previsto: number }>();
  // Suma un importe a una cuenta.
  const anotar = (id: string, campo: 'cobrado' | 'previsto', importe: number) => {
    // Totales que ya tenía la cuenta (o ceros).
    const actual = porCuenta.get(id) ?? { cobrado: 0, previsto: 0 };
    // Sumamos el importe.
    porCuenta.set(id, { ...actual, [campo]: actual[campo] + importe });
  };

  // Un dato por mes.
  const porMes: GananciaMes[] = meses.map((mes) => {
    // Intereses y dividendos cobrados ese mes.
    const cobros = movimientos.filter((m) => m.tipo === 'ingreso' && m.categoriaId === CATEGORIA_INTERESES && mesDeFecha(m.fecha) === mes);
    // Total cobrado ese mes.
    const cobrado = sumarImportes(cobros);
    // Anota los cobros en sus cuentas.
    const anotarCobros = () => cobros.forEach((m) => anotar(m.cuentaId ?? '', 'cobrado', m.importe));
    // Mes pasado: lo cobrado.
    if (mes < mesHoy) {
      // Anotamos por cuenta.
      anotarCobros();
      // Dato del mes.
      return { mes, importe: cobrado, tipo: 'cobrado' };
    }
    // Mes actual o futuro: posición en la previsión (1 = el mes actual).
    const k = mesesEntre(mesHoy, mes) + 1;
    // Lo que se prevé ganar ese mes en cada cuenta.
    const previstos = previsiones.map(({ cuenta, puntos }) => ({ id: cuenta.id, importe: netoAcumulado(puntos, k) - netoAcumulado(puntos, k - 1) }));
    // Total previsto ese mes.
    const previsto = redondear(previstos.reduce((suma, p) => suma + p.importe, 0));
    // En el mes actual, si ya se ha cobrado más de lo previsto, cuenta lo cobrado.
    if (mes === mesHoy && cobrado > 0 && cobrado >= previsto) {
      // Anotamos por cuenta.
      anotarCobros();
      // Dato del mes.
      return { mes, importe: cobrado, tipo: 'cobrado' };
    }
    // Si no, lo previsto.
    previstos.forEach((p) => anotar(p.id, 'previsto', p.importe));
    // Dato del mes.
    return { mes, importe: previsto, tipo: 'previsto' };
  });

  // Filas por cuenta.
  const filas: GananciaCuenta[] = [...porCuenta]
    .map(([id, totales]) => {
      // Cuenta (si existe).
      const cuenta = cuentas.find((c) => c.id === id);
      // Importes redondeados.
      const cobrado = redondear(totales.cobrado);
      const previsto = redondear(totales.previsto);
      // Fila.
      return {
        cuentaId: id, // Id.
        nombre: cuenta?.nombre ?? t('Otros cobros'), // Nombre (o "Otros cobros" si no tiene cuenta).
        color: cuenta?.color ?? null, // Color.
        cobrado, // Cobrado.
        previsto, // Previsto.
        total: redondear(cobrado + previsto), // Total.
      };
    })
    .filter((f) => f.total > 0) // Solo las que ganan algo.
    .sort((a, b) => b.total - a.total); // De más a menos.
  // Totales.
  const cobrado = redondear(porMes.filter((m) => m.tipo === 'cobrado').reduce((suma, m) => suma + m.importe, 0));
  const previsto = redondear(porMes.filter((m) => m.tipo === 'previsto').reduce((suma, m) => suma + m.importe, 0));
  // Resultado.
  return { meses: porMes, cuentas: filas, cobrado, previsto, total: redondear(cobrado + previsto), cuentasConPrevision: conPrevision.length };
}

// Lo que se espera ganar con las cuentas de ahorro e inversión en 12 meses.
export interface BeneficioPrevisto {
  bruto: number; // Intereses o rentabilidad esperados.
  impuestos: number; // IRPF estimado (solo de las cuentas que lo descuentan).
  neto: number; // Lo que queda después del IRPF.
  numeroCuentas: number; // Cuentas que tienen previsión.
}

// Suma la previsión a 12 meses de todas las cuentas que la tienen.
export function beneficioPrevisto(cuentas: Cuenta[]): BeneficioPrevisto {
  // Cuentas con previsión (inversión o remuneradas).
  const conPrevision = cuentas.filter(tienePrevision);
  // Punto a 12 meses de cada una.
  const puntos = conPrevision.map((cuenta) => previsionDeCuenta(cuenta, 12)[12]);
  // Sumas.
  const bruto = redondear(puntos.reduce((suma, p) => suma + p.rendimiento, 0));
  const impuestos = redondear(puntos.reduce((suma, p) => suma + p.impuestos, 0));
  // Resultado.
  return { bruto, impuestos, neto: redondear(bruto - impuestos), numeroCuentas: conPrevision.length };
}

// Dinero que hay hoy en las cuentas de ahorro y de inversión.
export function saldoAhorroEInversion(cuentas: Cuenta[]): number {
  // Suma de los saldos de esas cuentas.
  return redondear(cuentas.filter((c) => c.tipo === 'ahorro' || c.tipo === 'inversion').reduce((suma, c) => suma + c.saldo, 0));
}

// -----------------------------------------------------------------------------
// Ingresos y gastos acumulados día a día (gráfico de un solo mes)
// -----------------------------------------------------------------------------
// Ingresos y gastos acumulados de cada día del mes.
export interface AcumuladoDiario {
  dias: string[]; // Fechas ('AAAA-MM-DD') desde el día 1 hasta hoy (o hasta fin de mes si ya pasó).
  ingresos: number[]; // Ingresos acumulados hasta cada día.
  gastos: number[]; // Gastos acumulados hasta cada día.
}

// Calcula, para cada día del mes, lo que ha entrado y salido desde el día 1.
export function acumuladoPorDia(movimientos: Movimiento[], mes: string, hoy: string): AcumuladoDiario {
  // Movimientos del mes.
  const delMes = movimientosDelMes(movimientos, mes);
  // Último día: hoy si es el mes actual; el último del mes si ya pasó; ninguno si es futuro.
  const ultimoDia = mes === mesDeFecha(hoy) ? Number(hoy.slice(8, 10)) : mes < mesDeFecha(hoy) ? diasDelMes(mes) : 0;
  // Listas que vamos llenando.
  const dias: string[] = [];
  const ingresos: number[] = [];
  const gastos: number[] = [];
  // Sumas que se van acumulando.
  let entrado = 0;
  let salido = 0;
  // Recorremos los días.
  for (let dia = 1; dia <= ultimoDia; dia += 1) {
    // Fecha del día.
    const fecha = `${mes}-${String(dia).padStart(2, '0')}`;
    // Movimientos de ese día.
    const delDia = delMes.filter((m) => m.fecha === fecha);
    // Sumamos lo que entró y salió.
    entrado += sumarImportes(delDia.filter((m) => m.tipo === 'ingreso'));
    salido += sumarImportes(delDia.filter((m) => m.tipo === 'gasto'));
    // Guardamos el día.
    dias.push(fecha);
    ingresos.push(redondear(entrado));
    gastos.push(redondear(salido));
  }
  // Resultado.
  return { dias, ingresos, gastos };
}

// -----------------------------------------------------------------------------
// Lo que enseña la pestaña Resumen del periodo (un mes o varios)
// -----------------------------------------------------------------------------
// Resumen enseña lo mismo con un mes que con varios (balance, reparto, gastos por
// categoría...), pero las cifras salen de sitios distintos:
//   - Con UN mes: del cálculo de ese mes (con los fijos previstos aunque el mes
//     aún no tenga movimientos, y con la capacidad y el ritmo de gasto).
//   - Con VARIOS meses: de la suma de los meses que ya tienen datos.
// Esta función decide eso en un solo sitio, así la pantalla solo dibuja.

// Cifras principales del balance (vienen del resumen de un mes o del periodo).
export interface CifrasBalance {
  ingresos: number; // Todo lo que entró.
  gastosFijos: number; // Gastos fijos.
  gastosDiaADia: number; // Gastos del día a día.
  ahorro: number; // Lo que sobró (negativo si faltó).
  tasaAhorro: number | null; // Parte de lo ganado que sobró (0 a 1), o null sin ingresos.
  hayPrevistos: boolean; // Si se usan importes previstos de fijos sin marcar.
}

// Todo lo que enseña Resumen para el periodo elegido.
export interface VistaPeriodo {
  unMes: boolean; // ¿El periodo es un solo mes?
  resumenMes: ResumenMes; // Cálculo completo del último mes del periodo (capacidad, ritmo de gasto...).
  resumenPeriodo: ResumenPeriodo; // Suma de los meses del periodo (tabla y gráfico de varios meses).
  cifras: CifrasBalance; // Cifras del balance: del mes (con previstos) o del periodo.
  objetivosPorSeccion: { id: string; importe: number }[]; // Dinero de cada sección del reparto en el periodo.
  objetivo: number; // Objetivo de ahorro + inversión del periodo.
  gastos: Movimiento[]; // Gastos del periodo (fijos y del día a día), para los quesitos por categoría.
  quesitos: QuesitoCategoria[]; // Quesitos del gráfico de gastos por categoría.
  totalGastos: number; // Total gastado (la suma de los quesitos).
  diario: AcumuladoDiario | null; // Ingresos y gastos acumulados día a día (solo con un mes).
  media: number | null; // Gasto del día a día medio de los 3 meses anteriores (para la capacidad).
  sinEmpezar: boolean; // Un mes sin ingresos y sin ningún movimiento: se enseña la guía de primeros pasos.
  periodoVacio: boolean; // Varios meses sin ningún dato: se invita a apuntar o importar extractos.
}

// ¿El mes usa importes previstos? (algún ingreso mensual o gasto fijo sin marcar ese mes).
function hayPrevistosEnMes(datos: DatosResumen, mes: string): boolean {
  // Basta con que uno no esté marcado.
  return datos.recurrentes.some((r) => !estaMarcado(datos.movimientos, r.id, mes));
}

// Calcula lo que enseña Resumen. El mes elegido es siempre el último del periodo
// (al elegir un rango, el almacén pone como mes elegido su último mes).
export function calcularVistaPeriodo(datos: DatosResumen, periodo: RangoMeses, hoy: string): VistaPeriodo {
  // ¿Es un solo mes?
  const unMes = esUnMes(periodo);
  // Mes elegido: el último del periodo.
  const mes = periodo.hasta;
  // Cálculo completo del mes elegido (capacidad, reparto... de un mes).
  const resumenMes = calcularResumenMes(datos, mes, hoy);
  // Cálculo del periodo (suma de sus meses con datos).
  const resumenPeriodo = calcularResumenPeriodo(datos, periodo, hoy);
  // Cifras del balance: del mes (con previstos) o del periodo.
  const cifras: CifrasBalance = unMes
    ? {
        ingresos: resumenMes.ingresosTotales, // Ingresos del mes.
        gastosFijos: resumenMes.gastosFijos, // Fijos del mes.
        gastosDiaADia: resumenMes.gastosVariables, // Día a día del mes.
        ahorro: resumenMes.balance, // Lo que sobra.
        tasaAhorro: resumenMes.ingresosTotales > 0 ? resumenMes.balance / resumenMes.ingresosTotales : null, // Tasa.
        hayPrevistos: hayPrevistosEnMes(datos, mes), // ¿Previstos?
      }
    : {
        ingresos: resumenPeriodo.ingresos, // Ingresos del periodo.
        gastosFijos: resumenPeriodo.gastosFijos, // Fijos del periodo.
        gastosDiaADia: resumenPeriodo.gastosDiaADia, // Día a día del periodo.
        ahorro: resumenPeriodo.ahorro, // Lo que sobró.
        tasaAhorro: resumenPeriodo.tasaAhorro, // Tasa.
        hayPrevistos: resumenPeriodo.hayPrevistos, // ¿Previstos?
      };
  // Gastos del periodo: con un mes, todos los del mes; con varios, los de los meses que se cuentan.
  const gastos = unMes ? movimientosDelMes(datos.movimientos, mes).filter((m) => m.tipo === 'gasto') : resumenPeriodo.gastosDelPeriodo;
  // Quesitos de los gastos por categoría.
  const quesitos = quesitosPorCategoria(gastos);
  // Devolvemos todo junto.
  return {
    unMes, // ¿Un mes?
    resumenMes, // Cálculo del mes.
    resumenPeriodo, // Cálculo del periodo.
    cifras, // Cifras del balance.
    objetivosPorSeccion: unMes ? resumenMes.objetivosPorSeccion : resumenPeriodo.objetivosPorSeccion, // Objetivos del reparto.
    objetivo: unMes ? resumenMes.objetivoAhorro + resumenMes.objetivoInversion : resumenPeriodo.objetivoAhorro, // Ahorro + inversión.
    gastos, // Gastos del periodo.
    quesitos, // Quesitos.
    totalGastos: quesitos.reduce((suma, q) => suma + q.total, 0), // Total de los quesitos.
    diario: unMes ? acumuladoPorDia(datos.movimientos, mes, hoy) : null, // Día a día (solo un mes).
    media: mediaGastoVariable(datos.movimientos, mes), // Gasto medio de los meses anteriores.
    sinEmpezar: unMes && resumenMes.estado === 'sin-ingresos' && datos.movimientos.length === 0, // ¿Guía de inicio?
    periodoVacio: !unMes && resumenPeriodo.mesesConDatos.length === 0, // ¿Varios meses sin datos?
  };
}
