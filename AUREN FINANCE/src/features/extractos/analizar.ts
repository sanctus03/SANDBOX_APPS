// =============================================================================
// EXTRACTOS · ENCONTRAR LOS MOVIMIENTOS EN EL TEXTO DEL PDF
// -----------------------------------------------------------------------------
// Recibe el texto del extracto línea a línea y busca las líneas que son
// movimientos: las que empiezan por una fecha y tienen al menos un importe.
//
// Cada banco escribe el extracto a su manera, así que la búsqueda es flexible:
//   - Fechas: 01/11/2026, 1-11-26, 01.11.2026, 01/11 (el año se saca del
//     resto del extracto), 2026-11-01, "1 nov 2026", "Nov 1, 2026"...
//   - Importes: formato español (1.234,56) o inglés (1,234.56), con o sin
//     símbolo de moneda, y con el signo delante o detrás (45,30-).
//   - Si la línea tiene dos o más importes, el último es el saldo de la cuenta
//     tras el movimiento y el penúltimo es el importe del movimiento.
//
// ¿Gasto o ingreso? Si el importe lleva signo, manda el signo. Si no lo lleva
// (algunos bancos usan columnas de "cargo" y "abono"), se mira cómo cambia el
// saldo de una línea a otra: si sube es un ingreso y si baja, un gasto. Si
// tampoco hay saldo, se adivina por el concepto y se marca como "dudoso" para
// que el usuario lo revise.
//
// Son funciones puras (sin pantallas), así que se prueban con tests.
// =============================================================================

// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Categoría propuesta según el concepto.
import { adivinarCategoria, esTraspaso, pareceIngreso } from './categorizar';
// Tipos de los movimientos encontrados.
import type { MovimientoExtracto } from './tipos';

// Resultado de analizar un extracto.
export interface ResultadoAnalisis {
  movimientos: MovimientoExtracto[]; // Movimientos encontrados, en orden cronológico.
  saldoFinal: number | null; // Saldo de la cuenta al final del extracto (si se sabe).
  desde: string | null; // Fecha del primer movimiento.
  hasta: string | null; // Fecha del último movimiento.
}

// Nombres (y abreviaturas) de los meses en español e inglés, con su número.
const MESES: Record<string, number> = {
  ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, oct: 10, nov: 11, dic: 12, dec: 12,
};
// Parte de expresión regular con las abreviaturas de los meses.
const NOMBRES_MES = 'ene|jan|feb|mar|abr|apr|may|jun|jul|ago|aug|sep|oct|nov|dic|dec';

// Formas de escribir una fecha al principio de una línea. Cada una devuelve [día, mes, año].
const PATRONES_FECHA: { patron: RegExp; partes: (m: RegExpMatchArray) => [string, string, string | undefined] }[] = [
  // 2026-11-01 (año, mes, día).
  { patron: /^(\d{4})-(\d{1,2})-(\d{1,2})\b/, partes: (m) => [m[3], m[2], m[1]] },
  // 01/11/2026, 1-11-26, 01.11.2026.
  { patron: /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/, partes: (m) => [m[1], m[2], m[3]] },
  // 01/11 (sin año). No debe ir seguido de otra cifra ni de una coma (sería un importe).
  { patron: /^(\d{1,2})[/.-](\d{1,2})(?![\d,./-])/, partes: (m) => [m[1], m[2], undefined] },
  // 1 nov 2026, 1 de noviembre de 2026, 1 Nov. 2026, 01 nov (sin año).
  {
    patron: new RegExp(`^(\\d{1,2})\\s+(?:de\\s+)?(${NOMBRES_MES})[a-zñ]*\\.?,?(?:\\s+(?:de\\s+)?(\\d{4}))?(?![\\d])`, 'i'),
    partes: (m) => [m[1], m[2], m[3]],
  },
  // Nov 1, 2026 (forma inglesa: primero el mes).
  { patron: new RegExp(`^(${NOMBRES_MES})[a-z]*\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'i'), partes: (m) => [m[2], m[1], m[3]] },
];

// Convierte el texto de un mes ("11", "nov", "Noviembre") en su número (o NaN).
function numeroMes(texto: string): number {
  // Si es un número, lo devolvemos tal cual.
  if (/^\d+$/.test(texto)) return Number(texto);
  // Si es un nombre, buscamos sus tres primeras letras.
  return MESES[texto.slice(0, 3).toLowerCase()] ?? NaN;
}

// Busca una fecha al principio del texto. Devuelve la fecha y cuánto texto ocupa (o null).
export function leerFecha(texto: string, anioPorDefecto: number): { fecha: string; largo: number; conAnio: boolean } | null {
  // Probamos cada forma de escribir la fecha.
  for (const { patron, partes } of PATRONES_FECHA) {
    // ¿Coincide al principio?
    const encontrada = texto.match(patron);
    // Si no, probamos la siguiente forma.
    if (!encontrada) continue;
    // Día, mes y año como texto.
    const [diaTexto, mesTexto, anioTexto] = partes(encontrada);
    // Día como número.
    const dia = Number(diaTexto);
    // Mes como número.
    const mes = numeroMes(mesTexto);
    // Año: si tiene 2 cifras, es del 2000; si no viene, el de por defecto.
    const anio = anioTexto ? (anioTexto.length === 2 ? 2000 + Number(anioTexto) : Number(anioTexto)) : anioPorDefecto;
    // Si el día o el mes no tienen sentido, no es una fecha.
    if (!(dia >= 1 && dia <= 31 && mes >= 1 && mes <= 12 && anio >= 1990 && anio <= 2100)) continue;
    // Fecha en formato 'AAAA-MM-DD'.
    const fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    // Devolvemos la fecha, cuánto ocupa y si traía año.
    return { fecha, largo: encontrada[0].length, conAnio: anioTexto !== undefined };
  }
  // No empieza por una fecha.
  return null;
}

// Formato de los importes del extracto: español (1.234,56) o inglés (1,234.56).
type FormatoNumero = 'es' | 'en';

// Expresiones para encontrar importes en cada formato. Grupos: signo delante, cifra entera, céntimos, signo detrás.
const IMPORTE: Record<FormatoNumero, RegExp> = {
  // Español: 1.234,56 · -45,30 · 45,30- · 45,30 € · -€45,30.
  es: /(?<![\d.,])([-−+]?)\s?(?:€|EUR)?\s?(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})(?![\d])(?:\s?(?:€|EUR))?(-?)/g,
  // Inglés: 1,234.56 · -45.30 · €45.30 · -€45.30.
  en: /(?<![\d.,])([-−+]?)\s?(?:€|EUR|\$|£)?\s?(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?![\d])(?:\s?(?:€|EUR))?(-?)/g,
};

// Importe encontrado en una línea.
interface ImporteTexto {
  valor: number; // Valor con su signo (si lo tenía).
  conSigno: boolean; // Si el texto traía signo (+ o −).
  posicion: number; // Dónde empieza dentro de la línea.
  fin: number; // Dónde termina dentro de la línea.
}

// Busca todos los importes de una línea en el formato indicado.
export function leerImportes(texto: string, formato: FormatoNumero): ImporteTexto[] {
  // Lista de importes encontrados.
  const importes: ImporteTexto[] = [];
  // Recorremos todas las coincidencias.
  for (const m of texto.matchAll(IMPORTE[formato])) {
    // Parte entera sin separadores de miles.
    const entero = m[2].replace(/[.,]/g, '');
    // Valor sin signo.
    const absoluto = Number(`${entero}.${m[3]}`);
    // ¿Es negativo? (signo delante o un guion detrás).
    const negativo = m[1] === '-' || m[1] === '−' || m[4] === '-';
    // ¿Traía signo?
    const conSigno = m[1] !== '' || m[4] === '-';
    // Guardamos el importe con su signo y su posición.
    importes.push({ valor: negativo ? -absoluto : absoluto, conSigno, posicion: m.index ?? 0, fin: (m.index ?? 0) + m[0].length });
  }
  // Devolvemos la lista.
  return importes;
}

// Decide si el extracto usa formato español o inglés contando qué formato aparece más.
export function detectarFormato(lineas: string[]): FormatoNumero {
  // Coincidencias de cada formato.
  let es = 0;
  let en = 0;
  // Contamos en todas las líneas.
  for (const linea of lineas) {
    // Importes en formato español.
    es += leerImportes(linea, 'es').length;
    // Importes en formato inglés.
    en += leerImportes(linea, 'en').length;
  }
  // Gana el más frecuente (en caso de empate, el español).
  return en > es ? 'en' : 'es';
}

// Busca el año del extracto (para las fechas que no lo traen): el primer año de 4 cifras que aparezca.
export function detectarAnio(lineas: string[], anioPorDefecto: number): number {
  // Recorremos las líneas buscando un año razonable.
  for (const linea of lineas) {
    // Años entre 2000 y 2099.
    const anio = linea.match(/\b(20\d{2})\b/);
    // Si hay uno, lo devolvemos.
    if (anio) return Number(anio[1]);
  }
  // Si no hay ninguno, el de por defecto.
  return anioPorDefecto;
}

// Normaliza un texto para compararlo: minúsculas y sin tildes.
export function normalizar(texto: string): string {
  // NFD separa las tildes de las letras y luego las quitamos.
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Líneas que hablan del saldo y no son movimientos ("Saldo anterior", "Saldo final"...).
const ES_LINEA_SALDO = /\b(saldo|balance|total|suma)\b/;
// Líneas del saldo al empezar el extracto.
const ES_SALDO_INICIAL = /saldo (anterior|inicial)|opening balance|starting balance/;
// Líneas del saldo al acabar el extracto.
const ES_SALDO_FINAL = /saldo (final|actual)|closing balance|ending balance/;

// Fila intermedia mientras se analiza (antes de decidir gasto o ingreso).
interface FilaBruta {
  fecha: string; // Fecha del movimiento.
  concepto: string; // Concepto.
  valor: number; // Importe con signo (si lo tenía).
  conSigno: boolean; // Si el importe traía signo.
  saldo: number | null; // Saldo tras el movimiento.
}

// Compara dos importes con un margen de medio céntimo.
function iguales(a: number, b: number): boolean {
  // Diferencia menor que medio céntimo (más un poco por los decimales).
  return Math.abs(a - b) < 0.006;
}

// Analiza el texto de un extracto y devuelve los movimientos encontrados.
export function analizarExtracto(lineas: string[], anioPorDefecto: number): ResultadoAnalisis {
  // Formato de los números (español o inglés).
  const formato = detectarFormato(lineas);
  // Año para las fechas que no lo traen.
  const anio = detectarAnio(lineas, anioPorDefecto);
  // Filas encontradas.
  const filas: FilaBruta[] = [];
  // Saldo inicial y final si el extracto los indica en una línea propia.
  let saldoInicialIndicado: number | null = null;
  let saldoFinalIndicado: number | null = null;
  // Clave de la última fila, para no repetir líneas duplicadas por el PDF.
  let claveAnterior = '';

  // ¿Una línea puede ser la continuación de un movimiento? (sin fecha, sin saldo y sin número de página).
  const esContinuacion = (texto: string) =>
    !leerFecha(texto, anio) && !ES_LINEA_SALDO.test(normalizar(texto)) && !/\b(pagina|page)\b/.test(normalizar(texto));

  // Recorremos todas las líneas (con su posición, porque a veces hay que juntar varias).
  for (let indice = 0; indice < lineas.length; indice++) {
    // Quitamos espacios en los extremos.
    const linea = lineas[indice].trim();
    // Versión normalizada para buscar palabras.
    const normal = normalizar(linea);
    // Fecha al principio de la línea.
    const fecha = leerFecha(linea, anio);
    // Las líneas de saldo inicial o final guardan el saldo (tengan fecha o no).
    if (ES_SALDO_INICIAL.test(normal) || ES_SALDO_FINAL.test(normal)) {
      // Importes de la línea.
      const importes = leerImportes(linea, formato);
      // El último importe es el saldo.
      const saldo = importes.length > 0 ? importes[importes.length - 1].valor : null;
      // Lo guardamos como inicial o final (el primero que aparezca de cada uno).
      if (ES_SALDO_INICIAL.test(normal)) saldoInicialIndicado ??= saldo;
      else saldoFinalIndicado ??= saldo;
      // No es un movimiento.
      continue;
    }
    // Sin fecha al principio no es un movimiento.
    if (!fecha) continue;
    // Resto de la línea tras la fecha.
    let resto = linea.slice(fecha.largo).trim();
    // Muchos bancos ponen dos fechas (operación y valor): quitamos la segunda.
    const segunda = leerFecha(resto, anio);
    // Si hay segunda fecha, la saltamos.
    if (segunda) resto = resto.slice(segunda.largo).trim();
    // Importes del resto de la línea.
    let importes = leerImportes(resto, formato);
    // Si el concepto ocupa varias líneas en el PDF, los importes pueden estar en la línea de
    // abajo: juntamos hasta 3 líneas siguientes (sin fecha) hasta encontrar los importes.
    if (importes.length === 0) {
      // Texto acumulado y siguiente línea a mirar.
      let unido = resto;
      let siguiente = indice + 1;
      // Miramos como mucho 3 líneas más.
      while (siguiente < lineas.length && siguiente <= indice + 3 && esContinuacion(lineas[siguiente].trim())) {
        // Añadimos la línea.
        unido += `  ${lineas[siguiente].trim()}`;
        // Pasamos a la siguiente.
        siguiente++;
        // Si ya hay importes, miramos si la línea de después es el final del concepto (sin importes) y paramos.
        if (leerImportes(unido, formato).length > 0) {
          // Línea de después.
          const despues = lineas[siguiente]?.trim();
          // Si es corta, sin importes y no es otra cosa, es el final del concepto.
          if (despues && despues.length <= 60 && esContinuacion(despues) && leerImportes(despues, formato).length === 0) {
            // La añadimos.
            unido += `  ${despues}`;
            // Y la saltamos.
            siguiente++;
          }
          // Ya está el movimiento completo.
          break;
        }
      }
      // Importes del texto juntado.
      importes = leerImportes(unido, formato);
      // Si sigue sin importes, no es un movimiento.
      if (importes.length === 0) continue;
      // Usamos el texto juntado y saltamos las líneas que hemos usado.
      resto = unido;
      indice = siguiente - 1;
    }
    // Concepto: el texto antes del primer importe y, si queda algo, el de después del último.
    let concepto = `${resto.slice(0, importes[0].posicion)} ${resto.slice(importes[importes.length - 1].fin)}`
      .replace(/\b(EUR)\b/g, '')
      .replace(/\s+/g, ' ')
      .replace(/[\s€-]+$/, '')
      .trim();
    // Si la línea solo tiene fecha e importes, el concepto está en la línea de arriba y/o la de abajo
    // (pasa cuando el concepto ocupa dos líneas y la fecha y los importes van centrados entre ellas).
    if (concepto === '') {
      // ¿Sirve una línea como parte del concepto? (sin fecha, sin importes y sin ser cabecera, saldo o página).
      const sirve = (texto: string | undefined) =>
        texto !== undefined &&
        texto.trim() !== '' &&
        esContinuacion(texto.trim()) &&
        leerImportes(texto, formato).length === 0 &&
        !/\b(concepto|importe|fecha|descripcion)\b/.test(normalizar(texto));
      // Línea de arriba y de abajo.
      const arriba = lineas[indice - 1];
      const abajo = lineas[indice + 1];
      // Juntamos las que sirvan.
      concepto = [sirve(arriba) ? arriba.trim() : '', sirve(abajo) ? abajo.trim() : ''].filter(Boolean).join(' ');
      // Si hemos usado la de abajo, la saltamos.
      if (sirve(abajo)) indice++;
    }
    // Las líneas de saldo ("Saldo anterior", "Total") no son movimientos.
    if (concepto === '' || ES_LINEA_SALDO.test(normalizar(concepto))) continue;
    // Si hay dos o más importes: penúltimo = movimiento, último = saldo.
    const movimiento = importes.length >= 2 ? importes[importes.length - 2] : importes[0];
    // Saldo tras el movimiento (si lo hay).
    const saldo = importes.length >= 2 ? importes[importes.length - 1].valor : null;
    // Clave para detectar líneas repetidas por el PDF.
    const clave = `${fecha.fecha}|${concepto}|${movimiento.valor}|${saldo}`;
    // Si la línea es idéntica a la anterior y tiene saldo, es un duplicado del PDF.
    if (clave === claveAnterior && saldo !== null) continue;
    // Guardamos la clave.
    claveAnterior = clave;
    // Añadimos la fila.
    filas.push({ fecha: fecha.fecha, concepto, valor: movimiento.valor, conSigno: movimiento.conSigno, saldo });
  }

  // ¿El extracto va del más reciente al más antiguo? (comparamos la primera y la última fecha).
  const alReves = filas.length > 1 && filas[0].fecha > filas[filas.length - 1].fecha;
  // Ponemos las filas en orden cronológico (de la más antigua a la más reciente).
  const cronologicas = alReves ? [...filas].reverse() : filas;

  // Decidimos gasto o ingreso de cada fila.
  const movimientos: MovimientoExtracto[] = cronologicas.map((fila, indice) => {
    // Valor absoluto del importe.
    const importe = redondear(Math.abs(fila.valor));
    // Tipo y si estamos seguros.
    let tipo: 'gasto' | 'ingreso' | null = null;
    let seguro = false;
    // 1) Si el importe traía signo, manda el signo.
    if (fila.conSigno) {
      // Negativo = gasto; positivo = ingreso.
      tipo = fila.valor < 0 ? 'gasto' : 'ingreso';
      // Estamos seguros.
      seguro = true;
    }
    // 2) Si no, miramos cómo cambia el saldo respecto a la fila anterior con saldo.
    if (!tipo && fila.saldo !== null) {
      // Saldo justo antes: el de la fila anterior con saldo o, en la primera, el "saldo anterior" del extracto.
      const previo = cronologicas.slice(0, indice).reverse().find((f) => f.saldo !== null)?.saldo ?? saldoInicialIndicado;
      // Si lo conocemos, comparamos.
      if (previo !== null) {
        // Si el saldo subió el importe, es un ingreso.
        if (iguales(previo + importe, fila.saldo)) tipo = 'ingreso';
        // Si bajó el importe, es un gasto.
        else if (iguales(previo - importe, fila.saldo)) tipo = 'gasto';
      }
      // Si el saldo lo ha decidido, estamos seguros.
      if (tipo) seguro = true;
    }
    // 3) Si seguimos sin saberlo, lo adivinamos por el concepto (y lo marcamos como dudoso).
    if (!tipo) tipo = pareceIngreso(fila.concepto) ? 'ingreso' : 'gasto';
    // Devolvemos el movimiento encontrado.
    return {
      id: `extracto-${indice}`, // Id provisional.
      fecha: fila.fecha, // Fecha.
      concepto: fila.concepto, // Concepto.
      importe, // Importe en positivo.
      tipo, // Gasto o ingreso.
      signoSeguro: seguro, // Si estamos seguros del tipo.
      saldo: fila.saldo, // Saldo tras el movimiento.
      categoriaId: adivinarCategoria(fila.concepto, tipo), // Categoría propuesta.
      traspaso: esTraspaso(fila.concepto), // ¿Traspaso entre tus cuentas?
    };
  });

  // Saldo final: el indicado o, si no, el de la fila más reciente que tenga saldo.
  const ultimoConSaldo = [...movimientos].reverse().find((m) => m.saldo !== null);
  // Devolvemos el resultado.
  return {
    movimientos, // Movimientos en orden cronológico.
    saldoFinal: saldoFinalIndicado ?? ultimoConSaldo?.saldo ?? null, // Saldo final.
    desde: movimientos[0]?.fecha ?? null, // Primera fecha.
    hasta: movimientos[movimientos.length - 1]?.fecha ?? null, // Última fecha.
  };
}
