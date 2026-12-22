// =============================================================================
// ASISTENTE · BUSCADOR
// -----------------------------------------------------------------------------
// Encuentra la entrada de la base de conocimiento que mejor responde a una
// pregunta, aunque esté escrita de otra forma o con faltas de ortografía.
//
// Cómo puntúa (de 0 a ~1):
//   1. La pregunta se reduce a sus palabras útiles, en raíz y con sinónimos
//      (ver texto.ts y sinonimos.ts).
//   2. Cada palabra tiene un PESO: las raras ("irpf", "tae", "faceid") pesan
//      mucho; las que salen en muchas respuestas ("dinero", "mes") pesan poco.
//   3. Una palabra que no está en la base se busca entre las parecidas (faltas
//      de ortografía: "contrasela" → "contrasena") o que empiezan igual
//      (palabras a medias: "categ" → "categoria").
//   4. Se compara con cada forma de preguntar de cada entrada:
//        60 % → qué parte de TU pregunta encaja con esa forma,
//        40 % → qué parte de esa forma aparece en tu pregunta.
//   5. Las "claves" de la entrada suman también, algo menos.
// =============================================================================

// Limpieza del texto, raíces y distancia entre palabras.
import { distancia, erroresPermitidos, fraseExacta, palabrasUtiles, raiz } from './texto';
// Sinónimos.
import { raicesConSinonimo, raizOficial } from './sinonimos';
// Tipos del asistente.
import type { Entrada } from './tipos';

// Un término de búsqueda: raíz oficial de una palabra.
type Termino = string;

// Ficha de una entrada ya preparada para buscar rápido.
interface Ficha {
  entrada: Entrada; // La entrada original.
  variantes: Set<Termino>[]; // Términos de cada forma de preguntar.
  claves: Set<Termino>; // Términos de las claves.
}

// Índice de búsqueda: se crea una vez con toda la base de conocimiento.
export interface Indice {
  fichas: Ficha[]; // Todas las entradas preparadas.
  peso: Map<Termino, number>; // Peso de cada término (más raro = más peso).
  vocabulario: Termino[]; // Términos conocidos (para buscar palabras a medias).
  candidatos: Termino[]; // Términos conocidos y palabras con sinónimo (para buscar parecidos).
  porId: Map<string, Entrada>; // Entradas por id.
  frases: Map<string, Entrada>; // Preguntas exactas de la base (normalizadas) y su entrada.
}

// Un término de la pregunta ya resuelto contra el vocabulario.
interface TerminoPregunta {
  termino: Termino; // Término del vocabulario con el que encaja (o el original si no encaja).
  peso: number; // Peso con el que cuenta en la pregunta.
  calidad: number; // 1 = igual, menos si es un parecido o una palabra a medias, 0 = desconocido.
}

// Resultado de buscar: una entrada y su puntuación.
export interface Resultado {
  entrada: Entrada; // Entrada encontrada.
  puntos: number; // Puntuación (más es mejor).
}

// Peso de un término que no aparece en la base (cuenta en la pregunta, pero no encaja con nada).
const PESO_DESCONOCIDO = 1;
// Parte de la nota que viene de cubrir tu pregunta (el resto, de cubrir la forma de preguntar).
const PARTE_PREGUNTA = 0.6;
// Lo que valen las claves frente a una forma de preguntar completa.
const FACTOR_CLAVES = 0.8;
// Extra por cada clave que también encaja (desempata a favor de la entrada más relacionada).
const EXTRA_CLAVES = 0.1;
// Calidad de un parecido por falta de ortografía.
const CALIDAD_PARECIDO = 0.8;
// Calidad de una palabra a medias ("categ" → "categoria").
const CALIDAD_A_MEDIAS = 0.7;

// ¿Es un número? ("72", "720").
function esNumero(termino: string): boolean {
  // Solo cifras.
  return /^\d+$/.test(termino);
}

// Convierte un texto en sus términos (raíces oficiales de las palabras útiles).
export function terminos(texto: string): Termino[] {
  // Palabras útiles → raíz → raíz oficial (sinónimos). Fuera las letras sueltas (los números se quedan).
  return palabrasUtiles(texto)
    .filter((palabra) => palabra.length > 1 || esNumero(palabra)) // Fuera letras sueltas.
    .map((palabra) => raizOficial(raiz(palabra))); // Raíz oficial.
}

// Crea el índice de búsqueda a partir de la base de conocimiento.
export function crearIndice(entradas: Entrada[]): Indice {
  // Fichas de cada entrada.
  const fichas: Ficha[] = entradas.map((entrada) => {
    // En las calculadoras, los números de los ejemplos no cuentan ("10.000 €" es solo un ejemplo).
    const utiles = (texto: string) => terminos(texto).filter((t) => !(entrada.calculo?.startsWith('calc-') && esNumero(t)));
    // Ficha con los términos de cada forma de preguntar y de las claves.
    return {
      entrada, // La entrada.
      variantes: entrada.preguntas.map((p) => new Set(utiles(p))).filter((v) => v.size > 0), // Términos de cada forma.
      claves: new Set((entrada.claves ?? []).flatMap(utiles)), // Términos de las claves.
    };
  });
  // En cuántas entradas aparece cada término.
  const apariciones = new Map<Termino, number>();
  // Recorremos las fichas.
  for (const ficha of fichas) {
    // Todos los términos de la ficha, sin repetir.
    const todos = new Set<Termino>([...ficha.claves, ...ficha.variantes.flatMap((v) => [...v])]);
    // Sumamos una aparición a cada uno.
    for (const t of todos) apariciones.set(t, (apariciones.get(t) ?? 0) + 1);
  }
  // Número de entradas.
  const total = fichas.length;
  // Peso de cada término: cuanto menos aparece, más pesa (logaritmo para suavizar).
  const peso = new Map<Termino, number>();
  // Calculamos el peso de cada término.
  for (const [t, veces] of apariciones) peso.set(t, Math.log((total + 1) / veces) + 0.5);
  // Entradas por id.
  const porId = new Map(entradas.map((e) => [e.id, e]));
  // Preguntas exactas: si alguien escribe una tal cual, se reconoce al momento (la primera entrada gana).
  const frases = new Map<string, Entrada>();
  // Recorremos todas las preguntas de todas las entradas.
  for (const e of entradas) for (const p of e.preguntas) if (!frases.has(fraseExacta(p))) frases.set(fraseExacta(p), e);
  // Términos conocidos.
  const vocabulario = [...peso.keys()];
  // Candidatos para los parecidos: el vocabulario y las palabras con sinónimo, sin repetir.
  const candidatos = [...new Set([...vocabulario, ...raicesConSinonimo()])];
  // Índice listo.
  return { fichas, peso, vocabulario, candidatos, porId, frases };
}

// Busca el término del vocabulario que corresponde a una palabra de la pregunta.
function resolverTermino(indice: Indice, termino: Termino): TerminoPregunta {
  // Si el término existe tal cual, perfecto.
  const exacto = indice.peso.get(termino);
  // Lo devolvemos con calidad 1.
  if (exacto !== undefined) return { termino, peso: exacto, calidad: 1 };
  // Un número que no está en la base (un importe, un plazo...) no cuenta: lo usan las calculadoras.
  if (esNumero(termino)) return { termino, peso: 0, calidad: 0 };
  // Errores que se toleran según la longitud.
  const maximo = erroresPermitidos(termino.length);
  // Mejor parecido encontrado.
  let mejor: { termino: Termino; distancia: number; peso: number } | null = null;
  // Si se tolera algún error, buscamos parecidos.
  if (maximo > 0) {
    // Candidatos: el vocabulario y las palabras con sinónimo (para entender "contrasela" → "contrasena").
    for (const candidato of indice.candidatos) {
      // Distancia entre las dos palabras.
      const d = distancia(termino, candidato, maximo);
      // Si está fuera del margen, siguiente.
      if (d > maximo) continue;
      // Término oficial del candidato.
      const oficial = raizOficial(candidato);
      // Peso del candidato (si no está en la base, no sirve).
      const pesoCandidato = indice.peso.get(oficial);
      // Sin peso, siguiente.
      if (pesoCandidato === undefined) continue;
      // Nos quedamos con el más parecido; a igualdad, el más común (más probable).
      if (!mejor || d < mejor.distancia || (d === mejor.distancia && pesoCandidato < mejor.peso)) {
        // Guardamos el nuevo mejor.
        mejor = { termino: oficial, distancia: d, peso: pesoCandidato };
      }
    }
  }
  // Si hay un parecido, lo devolvemos con algo menos de calidad.
  if (mejor) return { termino: mejor.termino, peso: mejor.peso, calidad: CALIDAD_PARECIDO };
  // Palabras a medias: la escrita es el principio de una conocida (al menos 4 letras).
  if (termino.length >= 4) {
    // Buscamos la primera conocida que empiece así (la más común).
    let aMedias: { termino: Termino; peso: number } | null = null;
    // Recorremos el vocabulario.
    for (const candidato of indice.vocabulario) {
      // Si empieza igual y es más común que la anterior, la guardamos.
      if (candidato.startsWith(termino)) {
        // Peso del candidato.
        const p = indice.peso.get(candidato) as number;
        // Nos quedamos con el más común.
        if (!aMedias || p < aMedias.peso) aMedias = { termino: candidato, peso: p };
      }
    }
    // Si hay una, la devolvemos.
    if (aMedias) return { termino: aMedias.termino, peso: aMedias.peso, calidad: CALIDAD_A_MEDIAS };
  }
  // Palabra desconocida: cuenta en la pregunta, pero no encaja con nada.
  return { termino, peso: PESO_DESCONOCIDO, calidad: 0 };
}

// Prepara los términos de una pregunta (sin repetir) resueltos contra el vocabulario.
function prepararPregunta(indice: Indice, texto: string): TerminoPregunta[] {
  // Términos sin repetir.
  const unicos = [...new Set(terminos(texto))];
  // Cada uno resuelto (los números desconocidos, con peso 0, se descartan).
  const resueltos = unicos.map((t) => resolverTermino(indice, t)).filter((r) => r.peso > 0);
  // Si dos palabras acaban en el mismo término, nos quedamos con la de más calidad.
  const porTermino = new Map<Termino, TerminoPregunta>();
  // Recorremos los resueltos.
  for (const r of resueltos) {
    // El que ya había con ese término.
    const previo = porTermino.get(r.termino);
    // Guardamos el de más calidad.
    if (!previo || r.calidad > previo.calidad) porTermino.set(r.termino, r);
  }
  // Lista final.
  return [...porTermino.values()];
}

// Puntúa una ficha frente a la pregunta.
function puntuar(indice: Indice, ficha: Ficha, pregunta: TerminoPregunta[], pesoPregunta: number): number {
  // Mejor nota entre las formas de preguntar.
  let mejorVariante = 0;
  // Recorremos cada forma.
  for (const variante of ficha.variantes) {
    // Peso de lo que encaja de la pregunta.
    let encaja = 0;
    // Peso de lo que encaja de la variante.
    let cubierto = 0;
    // Recorremos los términos de la pregunta.
    for (const t of pregunta) {
      // Si la variante tiene el término...
      if (t.calidad > 0 && variante.has(t.termino)) {
        // ...suma su peso por la calidad del encaje...
        encaja += t.peso * t.calidad;
        // ...y cubre ese término de la variante.
        cubierto += (indice.peso.get(t.termino) ?? 0) * t.calidad;
      }
    }
    // Si no encaja nada, siguiente.
    if (encaja === 0) continue;
    // Peso total de la variante.
    let pesoVariante = 0;
    // Sumamos el peso de cada término de la variante.
    for (const v of variante) pesoVariante += indice.peso.get(v) ?? 0;
    // Nota de esta forma.
    const nota = PARTE_PREGUNTA * (encaja / pesoPregunta) + (1 - PARTE_PREGUNTA) * (cubierto / pesoVariante);
    // Nos quedamos con la mejor.
    if (nota > mejorVariante) mejorVariante = nota;
  }
  // Peso de lo que encaja con las claves.
  let encajaClaves = 0;
  // Recorremos los términos de la pregunta.
  for (const t of pregunta) if (t.calidad > 0 && ficha.claves.has(t.termino)) encajaClaves += t.peso * t.calidad;
  // Parte de la pregunta cubierta por las claves.
  const coberturaClaves = encajaClaves / pesoPregunta;
  // Nota final: lo mejor de las formas o de las claves, más un extra si las claves también encajan.
  return Math.max(mejorVariante, FACTOR_CLAVES * coberturaClaves) + EXTRA_CLAVES * coberturaClaves;
}

// Nota de una pregunta escrita exactamente igual que en la base (por encima de cualquier otra).
export const NOTA_EXACTA = 1.5;
// Pequeño extra para desempatar según cómo se pregunta.
const EXTRA_DESEMPATE = 0.05;

// Busca las entradas que mejor responden a un texto, de mejor a peor.
export function buscar(indice: Indice, texto: string, cuantas = 5): Resultado[] {
  // Frase completa normalizada.
  const frase = fraseExacta(texto);
  // ¿Está escrita exactamente igual que una pregunta de la base?
  const exacta = indice.frases.get(frase);
  // Términos de la pregunta.
  const pregunta = prepararPregunta(indice, texto);
  // Peso total de la pregunta.
  const pesoPregunta = pregunta.reduce((suma, t) => suma + t.peso, 0);
  // Puntuamos todas las fichas.
  const resultados: Resultado[] = [];
  // ¿Pregunta por un concepto ("qué es", "qué significa")? Desempata a favor de las explicaciones.
  const preguntaConcepto = /^(que es|que son|que significa|que quiere decir|para que sirve|explica)/.test(frase);
  // ¿Habla de lo suyo ("mi", "mis", "llevo", "me queda")? Desempata a favor de las respuestas con tus datos.
  const preguntaPropia = /\b(mi|mis|llevo|me queda|me quedan|tengo)\b/.test(frase);
  // Si hay algo útil, recorremos las fichas.
  if (pesoPregunta > 0) {
    // Recorremos las fichas.
    for (const ficha of indice.fichas) {
      // Nota de la ficha.
      let puntos = puntuar(indice, ficha, pregunta, pesoPregunta);
      // Si no encaja nada, siguiente.
      if (puntos <= 0) continue;
      // Desempate: explicación ante "qué es...".
      if (preguntaConcepto && !ficha.entrada.calculo) puntos += EXTRA_DESEMPATE;
      // Desempate: tus datos ante "mis...".
      if (preguntaPropia && ficha.entrada.tema === 'tus-datos') puntos += EXTRA_DESEMPATE;
      // La guardamos.
      resultados.push({ entrada: ficha.entrada, puntos });
    }
  }
  // Ordenamos de mayor a menor nota.
  resultados.sort((a, b) => b.puntos - a.puntos);
  // Si la frase es exacta, esa entrada va la primera con la nota máxima.
  if (exacta) {
    // Quitamos su puntuación normal (si estaba).
    const resto = resultados.filter((r) => r.entrada.id !== exacta.id);
    // La ponemos delante.
    return [{ entrada: exacta, puntos: NOTA_EXACTA }, ...resto].slice(0, cuantas);
  }
  // Devolvemos las mejores.
  return resultados.slice(0, cuantas);
}
