// =============================================================================
// RESUMEN · CÁLCULO DE LA CAPACIDAD DE GASTO MENSUAL
// -----------------------------------------------------------------------------
// Este es el "cerebro" de la app. Para un mes calcula:
//
//   1. INGRESOS = ingresos mensuales (sueldo...) + ingresos extra sueltos.
//   2. GASTOS FIJOS = alquiler, luz, suscripciones...
//   3. BASE DEL REPARTO = los ingresos, o los ingresos menos los fijos (según ajustes).
//   4. OBJETIVOS = base × porcentaje de cada sección; las secciones se suman por
//      grupo (gasto, ahorro o inversión).
//   5. CAPACIDAD DE GASTO VARIABLE = lo que puedes gastar en el día a día:
//        - si la base son los ingresos: presupuesto de gasto − gastos fijos
//        - si la base es "tras fijos": el presupuesto de gasto completo
//   6. DISPONIBLE = capacidad − lo que ya has gastado este mes en el día a día.
//   7. Si es el mes en curso: cuánto puedes gastar al día y a qué ritmo vas.
// =============================================================================

// Importamos las utilidades de fechas.
import { diaDeFecha, diasDelMes, mesDeFecha, sumarMeses } from '@/compartido/fechas';
// Importamos el redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos los cálculos de movimientos.
import { movimientosDelMes, movimientosSueltos, sumarImportes, totalesPorCategoria } from '@/features/movimientos/calculos';
// Importamos el tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Importamos el cálculo de ingresos mensuales y gastos fijos.
import { totalRecurrentesDelMes } from '@/features/plan-mensual/calculos';
// Importamos el tipo Recurrente.
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Importamos el reparto del dinero según porcentajes.
import { repartirImporte } from '@/features/reparto/calculos';
// Importamos los tipos del reparto.
import type { BaseReparto, Reparto } from '@/features/reparto/tipos';

// Días del mes que tienen que haber pasado para estimar el gasto a final de mes.
export const DIAS_MINIMOS_PROYECCION = 7;

// Datos que necesita el cálculo (los mismos que guarda la app).
export interface DatosResumen {
  movimientos: Movimiento[]; // Todos los gastos e ingresos apuntados.
  recurrentes: Recurrente[]; // Ingresos mensuales y gastos fijos.
  reparto: Reparto; // Secciones del reparto con sus porcentajes.
  baseReparto: BaseReparto; // Sobre qué se aplican los porcentajes.
}

// Situación del mes, para pintar avisos de colores.
//   - 'sin-ingresos': aún no hay ingresos, no se puede calcular nada.
//   - 'bien': vas dentro del presupuesto.
//   - 'justo': has consumido mucho o, a este ritmo, te pasarás.
//   - 'excedido': ya has gastado más de lo que te correspondía.
export type EstadoMes = 'sin-ingresos' | 'bien' | 'justo' | 'excedido';

// Resultado completo del cálculo de un mes.
export interface ResumenMes {
  mes: string; // Mes calculado ('AAAA-MM').
  esMesActual: boolean; // Si es el mes en el que estamos.
  ingresosMensuales: number; // Sueldo y demás ingresos mensuales (reales o previstos).
  ingresosExtra: number; // Ingresos sueltos (paga extra, una venta...).
  ingresosTotales: number; // Suma de los dos anteriores.
  gastosFijos: number; // Gastos fijos del mes (reales o previstos).
  gastosVariables: number; // Gastos sueltos del día a día ya apuntados.
  gastosTotales: number; // Gastos fijos + variables.
  balance: number; // Ingresos totales − gastos totales (lo que sobra o falta).
  baseReparto: number; // Cantidad sobre la que se aplican los porcentajes.
  objetivoGasto: number; // Parte del reparto destinada a gastar.
  objetivoAhorro: number; // Parte del reparto destinada a ahorrar.
  objetivoInversion: number; // Parte del reparto destinada a invertir.
  objetivosPorSeccion: { id: string; importe: number }[]; // Dinero de cada sección del reparto (también las personalizadas).
  capacidadGastoVariable: number; // Lo que puedes gastar en el día a día este mes.
  disponible: number; // Lo que te queda por gastar (capacidad − gastos variables).
  proporcionConsumida: number; // Parte de la capacidad ya gastada (0 = nada, 1 = toda).
  diasRestantes: number; // Días que quedan del mes contando hoy (0 si el mes ya pasó).
  disponiblePorDia: number | null; // Cuánto puedes gastar cada día que queda (si aplica).
  proyeccionGastoVariable: number | null; // Gasto variable estimado a final de mes (mes actual).
  fijosSuperanPresupuesto: boolean; // Aviso: los fijos superan la parte de gasto del reparto.
  estado: EstadoMes; // Situación general del mes.
  gastosPorCategoria: { categoriaId: string; total: number; proporcion: number }[]; // Desglose.
}

// Calcula el resumen completo de un mes. "hoy" es la fecha actual ('AAAA-MM-DD').
export function calcularResumenMes(datos: DatosResumen, mes: string, hoy: string): ResumenMes {
  // ---------------------------------------------------------------------------
  // 1) Movimientos del mes
  // ---------------------------------------------------------------------------
  // Todos los movimientos apuntados en este mes.
  const delMes = movimientosDelMes(datos.movimientos, mes);
  // Gastos sueltos del día a día (no vienen de un gasto fijo).
  const gastosSueltos = movimientosSueltos(delMes, 'gasto');
  // Ingresos sueltos (no vienen de un ingreso mensual).
  const ingresosSueltos = movimientosSueltos(delMes, 'ingreso');

  // ---------------------------------------------------------------------------
  // 2) Ingresos y gastos
  // ---------------------------------------------------------------------------
  // Ingresos mensuales (reales si están marcados como cobrados, si no, previstos).
  const ingresosMensuales = totalRecurrentesDelMes(datos.recurrentes, datos.movimientos, mes, 'ingreso');
  // Suma de los ingresos sueltos.
  const ingresosExtra = sumarImportes(ingresosSueltos);
  // Total de ingresos del mes.
  const ingresosTotales = redondear(ingresosMensuales + ingresosExtra);
  // Gastos fijos (reales si están marcados como pagados, si no, previstos).
  const gastosFijos = totalRecurrentesDelMes(datos.recurrentes, datos.movimientos, mes, 'gasto');
  // Suma de los gastos variables del día a día.
  const gastosVariables = sumarImportes(gastosSueltos);
  // Total de gastos del mes.
  const gastosTotales = redondear(gastosFijos + gastosVariables);
  // Lo que sobra (positivo) o falta (negativo) al final del mes.
  const balance = redondear(ingresosTotales - gastosTotales);

  // ---------------------------------------------------------------------------
  // 3) Reparto según los porcentajes del usuario
  // ---------------------------------------------------------------------------
  // Elegimos la base: todos los ingresos, o lo que queda tras pagar los fijos.
  const baseReparto =
    datos.baseReparto === 'ingresos' ? ingresosTotales : redondear(ingresosTotales - gastosFijos);
  // Aplicamos los porcentajes a la base para obtener los objetivos en dinero.
  // Las secciones personalizadas suman a su grupo (gasto, ahorro o inversión).
  const objetivos = repartirImporte(baseReparto, datos.reparto);
  // Si la base son los ingresos, los gastos fijos se pagan con la parte de gasto,
  // así que para el día a día queda la parte de gasto menos los fijos.
  // Si la base ya descuenta los fijos, toda la parte de gasto es para el día a día.
  const capacidadGastoVariable =
    datos.baseReparto === 'ingresos' ? redondear(objetivos.gasto - gastosFijos) : objetivos.gasto;
  // Aviso cuando los fijos no caben en la parte de gasto (solo con base "ingresos").
  const fijosSuperanPresupuesto = datos.baseReparto === 'ingresos' && gastosFijos > objetivos.gasto;
  // Lo que queda por gastar este mes.
  const disponible = redondear(capacidadGastoVariable - gastosVariables);
  // Parte de la capacidad ya consumida. Si no hay capacidad, cualquier gasto es "pasarse".
  const proporcionConsumida =
    capacidadGastoVariable > 0 ? gastosVariables / capacidadGastoVariable : gastosVariables > 0 ? 1 : 0;

  // ---------------------------------------------------------------------------
  // 4) Ritmo de gasto (solo tiene sentido en el mes actual o en meses futuros)
  // ---------------------------------------------------------------------------
  // Mes de la fecha de hoy.
  const mesHoy = mesDeFecha(hoy);
  // ¿Estamos calculando el mes en curso?
  const esMesActual = mes === mesHoy;
  // Número total de días del mes.
  const totalDias = diasDelMes(mes);
  // Días que quedan: en el mes actual contamos hoy; en un mes futuro, todos; en uno pasado, 0.
  const diasRestantes = esMesActual ? totalDias - diaDeFecha(hoy) + 1 : mes > mesHoy ? totalDias : 0;
  // Dinero disponible por cada día restante (sin bajar de 0).
  const disponiblePorDia = diasRestantes > 0 ? redondear(Math.max(0, disponible) / diasRestantes) : null;
  // Días ya transcurridos del mes actual (incluido hoy).
  const diasTranscurridos = esMesActual ? diaDeFecha(hoy) : 0;
  // Si seguimos gastando al mismo ritmo diario, ¿cuánto habremos gastado a final de mes?
  // Solo lo estimamos a partir del día 7: antes hay muy pocos días y la estimación engaña
  // (por ejemplo, una compra grande el día 1 haría creer que gastarás 31 veces eso).
  const proyeccionGastoVariable =
    esMesActual && diasTranscurridos >= DIAS_MINIMOS_PROYECCION
      ? redondear((gastosVariables / diasTranscurridos) * totalDias)
      : null;

  // ---------------------------------------------------------------------------
  // 5) Estado general del mes
  // ---------------------------------------------------------------------------
  // Empezamos suponiendo que todo va bien.
  let estado: EstadoMes = 'bien';
  // Sin ingresos no podemos estimar nada.
  if (ingresosTotales <= 0) estado = 'sin-ingresos';
  // Si ya no queda dinero disponible (o los fijos se lo comen todo), estamos excedidos.
  else if (disponible < 0 || capacidadGastoVariable <= 0) estado = 'excedido';
  // Si hemos consumido el 85 % o la proyección supera la capacidad, vamos justos.
  else if (
    proporcionConsumida >= 0.85 ||
    (proyeccionGastoVariable !== null && proyeccionGastoVariable > capacidadGastoVariable)
  )
    estado = 'justo';

  // Devolvemos todos los resultados juntos.
  return {
    mes, // Mes calculado.
    esMesActual, // ¿Es el mes en curso?
    ingresosMensuales, // Sueldo y otros ingresos mensuales.
    ingresosExtra, // Ingresos sueltos.
    ingresosTotales, // Total de ingresos.
    gastosFijos, // Gastos fijos.
    gastosVariables, // Gastos del día a día.
    gastosTotales, // Total de gastos.
    balance, // Lo que sobra o falta.
    baseReparto, // Base sobre la que se aplican los porcentajes.
    objetivoGasto: objetivos.gasto, // Parte para gastar.
    objetivoAhorro: objetivos.ahorro, // Parte para ahorrar.
    objetivoInversion: objetivos.inversion, // Parte para invertir.
    objetivosPorSeccion: objetivos.secciones, // Dinero de cada sección.
    capacidadGastoVariable, // Lo que puedes gastar en el día a día.
    disponible, // Lo que te queda.
    proporcionConsumida, // Parte consumida.
    diasRestantes, // Días que quedan.
    disponiblePorDia, // Dinero por día.
    proyeccionGastoVariable, // Estimación a final de mes.
    fijosSuperanPresupuesto, // Aviso de fijos demasiado altos.
    estado, // Situación general.
    gastosPorCategoria: totalesPorCategoria(gastosSueltos), // Desglose por categoría.
  };
}

// Calcula el gasto variable medio de los meses anteriores a "mes" que tengan datos.
// Sirve para comparar el mes actual con tu costumbre. Devuelve null si no hay datos.
export function mediaGastoVariable(movimientos: Movimiento[], mes: string, numeroMeses = 3): number | null {
  // Aquí guardaremos el total de cada mes anterior que tenga movimientos.
  const totales: number[] = [];
  // Recorremos los meses anteriores: el mes pasado (1), el anterior (2)...
  for (let i = 1; i <= numeroMeses; i++) {
    // Calculamos qué mes es restando i meses.
    const mesAnterior = sumarMeses(mes, -i);
    // Movimientos de ese mes.
    const delMes = movimientosDelMes(movimientos, mesAnterior);
    // Si ese mes no tiene ningún movimiento, no lo contamos (no se usaba la app).
    if (delMes.length === 0) continue;
    // Guardamos lo que se gastó en el día a día ese mes.
    totales.push(sumarImportes(movimientosSueltos(delMes, 'gasto')));
  }
  // Si no hay ningún mes con datos, no hay media.
  if (totales.length === 0) return null;
  // La media es la suma de los totales entre el número de meses.
  return redondear(totales.reduce((suma, total) => suma + total, 0) / totales.length);
}
