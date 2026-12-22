// =============================================================================
// SUSCRIPCIONES DETECTADAS · BUSCAR CARGOS QUE SE REPITEN CADA MES
// -----------------------------------------------------------------------------
// Repasa tus gastos (sobre todo los importados de los extractos) y busca los
// que se repiten cada mes con el mismo comercio: Netflix, Spotify, el gimnasio,
// la compañía del móvil... Todo se calcula en el propio dispositivo.
//
// Cómo decide que algo es una suscripción:
//   1. Saca del concepto una "clave del comercio" (NETFLIX.COM 866-579-7172 →
//      «netflix»): sin números, sin prefijos del banco y sin palabras vacías.
//   2. Junta los gastos con la misma clave y se queda con los grupos que
//      tienen un solo cargo por mes, en meses SEGUIDOS, con un importe parecido:
//        - 2 meses seguidos si el importe es casi igual (2 % o 0,50 €), o
//        - 3 meses seguidos si se parece (15 %).
//   3. El último cargo tiene que ser reciente (de los últimos 62 días): si no,
//      la suscripción probablemente ya está cancelada.
//   4. Se descartan los que ya son un gasto fijo del Plan y los que el usuario
//      ha pedido ignorar.
//
// Además avisa si un cargo sube de precio («Netflix ha pasado de 12,99 € a
// 13,99 €»), tanto en las suscripciones detectadas como en los gastos fijos que
// salieron de una de ellas (o son de la categoría Suscripciones).
// =============================================================================

// Fechas: mes de una fecha, sumar meses y días, y día del mes.
import { diaDeFecha, mesDeFecha, sumarDias, sumarMeses } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Tipo Recurrente (gasto fijo).
import type { Recurrente } from '@/features/plan-mensual/tipos';

// Días como mucho desde el último cargo para considerar que la suscripción sigue activa.
const DIAS_ACTIVA = 62;
// Palabras que no dicen nada del comercio (prefijos del banco, formas jurídicas, dominios...).
const PALABRAS_VACIAS = new Set([
  'compra', 'compras', 'pago', 'pagos', 'cargo', 'recibo', 'adeudo', 'domiciliacion', 'domiciliado', 'sepa', 'tarj', 'tarjeta',
  'card', 'payment', 'purchase', 'debit', 'direct', 'en', 'de', 'del', 'la', 'el', 'los', 'las', 'con', 'por', 'a', 'y', 'e',
  'com', 'www', 'es', 'net', 'org', 'eu', 'sl', 'sa', 'slu', 'sau', 'inc', 'ltd', 'llc', 'bv', 'gmbh', 'europe', 'spain',
  'espana', 'madrid', 'barcelona', 'online', 'contactless', 'visa', 'mastercard', 'fecha', 'operacion', 'ref', 'referencia',
]);

// Una suscripción encontrada.
export interface Suscripcion {
  clave: string; // Clave del comercio (sirve para ignorarla o enlazar el gasto fijo).
  nombre: string; // Nombre legible para mostrar («Netflix»).
  importe: number; // Importe del último cargo.
  importeAnterior: number; // Importe del cargo anterior.
  subida: boolean; // true si el último cargo es más caro que el anterior.
  diaDelMes: number; // Día del mes del último cargo (para el gasto fijo).
  categoriaId: string; // Categoría más usada en sus cargos.
  cuentaId: string | null; // Cuenta más usada en sus cargos.
  meses: number; // Meses seguidos en los que se ha cobrado.
  movimientoIds: string[]; // Ids de sus cargos (se enlazan con el gasto fijo al convertirla).
  ultimaFecha: string; // Fecha del último cargo.
}

// Un gasto fijo que ha subido de precio.
export interface SubidaFijo {
  recurrente: Recurrente; // El gasto fijo.
  importeNuevo: number; // Lo que se ha pagado la última vez.
  fecha: string; // Fecha de ese último pago.
  clave: string; // Clave para ignorar este aviso ('subida:<id>:<importe>').
}

// Quita las tildes y pasa a minúsculas.
function sinTildes(texto: string): string {
  // NFD separa las tildes de las letras; después las quitamos.
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Palabras significativas de un concepto (sin números ni palabras vacías).
export function palabrasComercio(concepto: string): string[] {
  // Todo en minúsculas y sin tildes.
  return sinTildes(concepto)
    .replace(/[^a-z0-9]+/g, ' ') // Cualquier cosa que no sea letra o número separa palabras.
    .split(' ') // Palabras.
    .filter((palabra) => palabra.length >= 2 && !/\d/.test(palabra) && !PALABRAS_VACIAS.has(palabra)); // Sin cifras ni vacías.
}

// Clave del comercio de un concepto: sus dos primeras palabras significativas ('' si no tiene).
export function claveComercio(concepto: string): string {
  // Dos primeras palabras unidas por un espacio.
  return palabrasComercio(concepto).slice(0, 2).join(' ');
}

// Nombre legible a partir de la clave: la primera palabra (o las dos si la primera es muy corta), en mayúscula inicial.
export function nombreComercio(clave: string): string {
  // Palabras de la clave.
  const palabras = clave.split(' ');
  // Si la primera tiene 4 letras o más, basta con ella.
  const elegidas = palabras[0].length >= 4 ? palabras.slice(0, 1) : palabras;
  // Mayúscula inicial en cada una.
  return elegidas.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

// ¿Dos importes son "casi iguales" (2 % o 50 céntimos)?
function casiIguales(a: number, b: number): boolean {
  // Diferencia pequeña en euros o en proporción.
  return Math.abs(a - b) <= Math.max(0.5, Math.max(a, b) * 0.02);
}

// ¿Dos importes son "parecidos" (15 %)?
function parecidos(a: number, b: number): boolean {
  // Diferencia de hasta el 15 % del mayor.
  return Math.abs(a - b) <= Math.max(a, b) * 0.15;
}

// Elemento que más se repite en una lista (el primero que aparece si hay empate).
function masRepetido<T>(lista: T[]): T {
  // Cuántas veces sale cada uno.
  const veces = new Map<T, number>();
  // Contamos.
  for (const elemento of lista) veces.set(elemento, (veces.get(elemento) ?? 0) + 1);
  // El de más veces (Map conserva el orden de aparición: en empate gana el primero).
  let mejor = lista[0];
  // Recorremos los recuentos.
  for (const [elemento, cuenta] of veces) if (cuenta > (veces.get(mejor) ?? 0)) mejor = elemento;
  // Devolvemos el más repetido.
  return mejor;
}

// ¿El nombre de un gasto fijo corresponde a ese comercio? (comparten una palabra de 4 letras o más)
function fijoDelComercio(recurrente: Recurrente, clave: string): boolean {
  // Si se creó desde esta suscripción, sí.
  if (recurrente.comercio === clave) return true;
  // Palabras largas de la clave.
  const palabrasClave = clave.split(' ').filter((p) => p.length >= 4);
  // Palabras del nombre del fijo.
  const palabrasFijo = palabrasComercio(recurrente.nombre);
  // ¿Alguna en común?
  return palabrasClave.some((p) => palabrasFijo.includes(p));
}

// Busca las suscripciones en los gastos. "ignoradas" son las claves que el usuario descartó.
export function detectarSuscripciones(
  movimientos: Movimiento[], // Todos los movimientos.
  recurrentes: Recurrente[], // Ingresos mensuales y gastos fijos.
  ignoradas: string[], // Claves ignoradas.
  hoy: string, // Día de hoy ('AAAA-MM-DD').
): Suscripcion[] {
  // Gastos fijos (para no proponer lo que ya está en el Plan).
  const fijos = recurrentes.filter((r) => r.tipo === 'gasto');
  // Grupos de cargos por clave del comercio.
  const grupos = new Map<string, Movimiento[]>();
  // Recorremos los gastos sueltos con concepto (no fijos ni automáticos).
  for (const m of movimientos) {
    // Solo gastos sueltos y con nota.
    if (m.tipo !== 'gasto' || m.recurrenteId !== null || m.automatico || !m.nota) continue;
    // Clave del comercio.
    const clave = claveComercio(m.nota);
    // Sin clave, no se puede agrupar.
    if (!clave) continue;
    // Lo añadimos a su grupo.
    grupos.set(clave, [...(grupos.get(clave) ?? []), m]);
  }
  // Día más antiguo que aún cuenta como reciente.
  const limiteReciente = sumarDias(hoy, -DIAS_ACTIVA);
  // Resultado.
  const resultado: Suscripcion[] = [];
  // Revisamos cada grupo.
  for (const [clave, cargos] of grupos) {
    // Descartados por el usuario o que ya son un gasto fijo: fuera.
    if (ignoradas.includes(clave) || fijos.some((r) => fijoDelComercio(r, clave))) continue;
    // Cargos por mes.
    const porMes = new Map<string, Movimiento[]>();
    // Los repartimos.
    for (const cargo of cargos) porMes.set(mesDeFecha(cargo.fecha), [...(porMes.get(mesDeFecha(cargo.fecha)) ?? []), cargo]);
    // Más de un cargo en algún mes: es una compra habitual (súper, gasolina...), no una suscripción.
    if ([...porMes.values()].some((lista) => lista.length > 1)) continue;
    // Cargos ordenados por fecha (uno por mes).
    const ordenados = [...cargos].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
    // Último cargo.
    const ultimo = ordenados[ordenados.length - 1];
    // Si el último cargo no es reciente, la suscripción ya no está activa.
    if (ultimo.fecha < limiteReciente) continue;
    // Racha de meses seguidos que acaba en el último cargo (contando hacia atrás).
    const racha = [ultimo];
    // Vamos hacia atrás mientras el cargo anterior sea del mes anterior y de importe parecido.
    for (let i = ordenados.length - 2; i >= 0; i--) {
      // Cargo anterior y el siguiente de la racha.
      const anterior = ordenados[i];
      // Primer cargo de la racha.
      const primero = racha[0];
      // Debe ser del mes justo anterior...
      if (mesDeFecha(anterior.fecha) !== sumarMeses(mesDeFecha(primero.fecha), -1)) break;
      // ...y con un importe parecido.
      if (!parecidos(anterior.importe, primero.importe)) break;
      // Entra en la racha.
      racha.unshift(anterior);
    }
    // ¿Todos los importes de la racha casi iguales al primero?
    const iguales = racha.every((c) => casiIguales(c.importe, racha[0].importe));
    // Hacen falta 2 meses seguidos casi iguales o 3 parecidos.
    if (racha.length < 2 || (racha.length < 3 && !iguales)) continue;
    // Cargo anterior al último.
    const penultimo = racha[racha.length - 2];
    // La añadimos.
    resultado.push({
      clave, // Clave.
      nombre: nombreComercio(clave), // Nombre legible.
      importe: ultimo.importe, // Último importe.
      importeAnterior: penultimo.importe, // Importe anterior.
      subida: ultimo.importe > penultimo.importe + 0.005, // ¿Ha subido?
      diaDelMes: diaDeFecha(ultimo.fecha), // Día del cargo.
      categoriaId: masRepetido(racha.map((c) => c.categoriaId)), // Categoría más usada.
      cuentaId: masRepetido(racha.map((c) => c.cuentaId)), // Cuenta más usada.
      meses: racha.length, // Meses seguidos.
      movimientoIds: racha.map((c) => c.id), // Sus cargos.
      ultimaFecha: ultimo.fecha, // Último cargo.
    });
  }
  // Las más caras primero.
  return resultado.sort((a, b) => b.importe - a.importe);
}

// Gasto fijo que sale de una suscripción detectada: el último importe, el día y la cuenta de
// sus cargos, y su clave de comercio. Esa clave es la que hace que detectarSuscripciones no la
// vuelva a proponer y que subidasDeFijos avise si sube de precio: por eso se monta aquí.
export function fijoDeSuscripcion(suscripcion: Suscripcion, id: string): Recurrente {
  // Gasto fijo listo para guardar.
  return {
    id, // Id nuevo.
    tipo: 'gasto', // Gasto fijo.
    nombre: suscripcion.nombre, // «Spotify».
    importe: suscripcion.importe, // Último importe.
    categoriaId: suscripcion.categoriaId, // Categoría.
    cuentaId: suscripcion.cuentaId, // Cuenta.
    diaDelMes: suscripcion.diaDelMes, // Día del cargo.
    comercio: suscripcion.clave, // Comercio (para reconocer sus cargos y avisar de subidas).
  };
}

// Clave para ignorar el aviso de subida de un fijo a un importe concreto.
export function claveSubida(recurrenteId: string, importe: number): string {
  // 'subida:<id>:<importe en céntimos>'.
  return `subida:${recurrenteId}:${Math.round(importe * 100)}`;
}

// Gastos fijos de suscripciones cuyo último pago ha sido más caro que el importe previsto.
export function subidasDeFijos(movimientos: Movimiento[], recurrentes: Recurrente[], ignoradas: string[], hoy: string): SubidaFijo[] {
  // Día más antiguo que aún cuenta como reciente.
  const limiteReciente = sumarDias(hoy, -DIAS_ACTIVA);
  // Resultado.
  const resultado: SubidaFijo[] = [];
  // Recorremos los gastos fijos de suscripciones (creados desde una detectada o de la categoría Suscripciones).
  for (const r of recurrentes) {
    // Solo gastos fijos de suscripciones.
    if (r.tipo !== 'gasto' || (!r.comercio && r.categoriaId !== 'suscripciones')) continue;
    // Último pago real de ese fijo.
    const ultimo = movimientos
      .filter((m) => m.recurrenteId === r.id) // Sus pagos.
      .reduce<Movimiento | null>((mejor, m) => (!mejor || m.fecha > mejor.fecha ? m : mejor), null); // El más reciente.
    // Si no hay pago reciente, nada que avisar.
    if (!ultimo || ultimo.fecha < limiteReciente) continue;
    // ¿Ha costado más de lo previsto?
    if (ultimo.importe <= r.importe + 0.005) continue;
    // Clave del aviso.
    const clave = claveSubida(r.id, ultimo.importe);
    // Si el usuario lo ignoró, no avisamos.
    if (ignoradas.includes(clave)) continue;
    // Lo añadimos.
    resultado.push({ recurrente: r, importeNuevo: redondear(ultimo.importe), fecha: ultimo.fecha, clave });
  }
  // Devolvemos los avisos.
  return resultado;
}
