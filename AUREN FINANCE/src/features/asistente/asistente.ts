// =============================================================================
// ASISTENTE · RESPONDER UNA PREGUNTA
// -----------------------------------------------------------------------------
// Une el buscador, la base de conocimiento y las respuestas calculadas:
//
//   1. Busca la entrada que mejor encaja con la pregunta.
//   2. Si la pregunta trae números ("si gano 10.000 €"), da prioridad a las
//      calculadoras.
//   3. Si la pregunta es muy corta y no se entiende sola ("¿y el ahorro?"), la
//      junta con la anterior para entenderla en contexto. Si la anterior fue una
//      calculadora y la nueva solo cambia los números ("¿y si gano 60.000 €?"),
//      repite esa calculadora con los números nuevos.
//   4. Según lo seguro que esté:
//        alta  → responde.
//        media → responde, pero ofrece otras opciones por si no era eso.
//        baja  → no inventa: propone las preguntas más parecidas o los temas.
//
// Nunca se queda sin respuesta: siempre devuelve algo útil que tocar.
// =============================================================================

// Buscador.
import { buscar, crearIndice, terminos, type Indice, type Resultado } from './buscador';
// Base de conocimiento.
import { BASE_CONOCIMIENTO } from './conocimiento';
// Números de la pregunta.
import { extraerCantidades, type Cantidad } from './calculadoras';
// Respuestas calculadas.
import { calcularRespuesta, type DatosAsistente } from './respuestas';
// Limpieza del texto.
import { normalizar } from './texto';
// Tipos.
import type { Confianza, Entrada, IdCalculo, Respuesta, Sugerencia } from './tipos';

// Nota a partir de la que se considera que la pregunta se ha entendido bien.
export const UMBRAL_ALTO = 0.55;
// Nota a partir de la que se responde, pero ofreciendo alternativas.
export const UMBRAL_MEDIO = 0.36;
// Nota mínima para proponer una entrada como "¿quizá te refieres a...?".
const UMBRAL_SUGERENCIA = 0.15;
// Extra para las calculadoras cuando la pregunta trae números.
const EXTRA_NUMEROS = 0.5;
// Palabras como mucho de una pregunta de seguimiento ("¿y con el 4 %?").
const PALABRAS_SEGUIMIENTO = 6;
// Palabras con las que suele empezar una pregunta de seguimiento ("¿y si...?", "¿con 500 €?").
const INICIO_SEGUIMIENTO: ReadonlySet<string> = new Set(['y', 'e', 'con', 'si', 'para', 'al', 'a', 'en', 'pues', 'entonces', 'ahora', 'otra', 'otro', 'y si']);
// Calculadoras que se pueden repetir cambiando solo los números.
const CALCULADORAS: ReadonlySet<IdCalculo> = new Set<IdCalculo>(['calc-irpf', 'calc-irpf-sueldo', 'calc-interes', 'calc-objetivo', 'calc-porcentaje', 'calc-72']);
// Longitud máxima de una pregunta (lo de más se ignora).
export const LONGITUD_MAXIMA = 500;

// Temas que se ofrecen cuando no se entiende nada (ids de entradas).
export const TEMAS_INICIALES = ['capacidad', 'categoria-top', 'primeros-pasos', 'fondo-emergencia', 'fondo-indexado', 'codigo-poner'];

// Índice de búsqueda, creado la primera vez que se necesita.
let indice: Indice | null = null;

// Devuelve el índice (lo crea una sola vez).
export function indiceAsistente(): Indice {
  // Si no existe, lo creamos con toda la base.
  if (!indice) indice = crearIndice(BASE_CONOCIMIENTO);
  // Lo devolvemos.
  return indice;
}

// Convierte una entrada en sugerencia (su primera forma de preguntar).
function aSugerencia(entrada: Entrada): Sugerencia {
  // Id y pregunta.
  return { id: entrada.id, pregunta: entrada.preguntas[0] };
}

// Calculadora que mejor encaja con las cantidades escritas (por sus unidades), si alguna.
export function calculadoraPorCantidades(texto: string): IdCalculo | null {
  // Cantidades de la pregunta.
  const cantidades = extraerCantidades(texto);
  // Sin números, ninguna.
  if (cantidades.length === 0) return null;
  // Texto sin tildes para buscar palabras.
  const limpio = normalizar(texto);
  // ¿Hay porcentaje, plazo o aportación mensual?
  const hay = (unidad: Cantidad['unidad']) => cantidades.some((c) => c.unidad === unidad);
  // ¿Habla de inversiones o ahorro (bolsa, intereses, vender...)?
  const deAhorro = /\b(bolsa|ganancia|ganancias|plusvalia|interes|intereses|dividendo|dividendos|accion|acciones|fondo|fondos|etf|cripto|bitcoin|vender|vendo|vendi|inversion|inversiones|ahorro)/.test(limpio);
  // ¿Habla de un sueldo (bruto, nómina, al año...)?
  const deSueldo = /\b(sueldo|salario|nomina|bruto|brutos|cobro|cobrando|me pagan|al ano|anual|anuales|pagas|trabajo|me corresponde|al mes|mensual|mensuales)/.test(limpio);
  // Impuestos: IRPF del sueldo o del ahorro.
  if (/\b(irpf|impuesto|impuestos|hacienda|tribut|retencion|retienen)/.test(limpio)) return deSueldo && !deAhorro ? 'calc-irpf-sueldo' : 'calc-irpf';
  // De bruto a neto, aunque no diga "IRPF" ("¿cuánto cobro neto con 25.000 brutos?").
  if (/\b(bruto|brutos)\b/.test(limpio) && /\b(neto|netos|limpio|me queda|me quedan)\b/.test(limpio)) return 'calc-irpf-sueldo';
  // Duplicar el dinero.
  if (/\b(duplic|doble|regla del 72|regla 72)/.test(limpio)) return 'calc-72';
  // Las demás calculadoras necesitan al menos dos números (por ejemplo, dinero y plazo).
  if (cantidades.length < 2) return null;
  // Porcentaje con plazo, o "al X %" con dinero: interés compuesto.
  if (hay('porcentaje') && (hay('anios') || hay('meses') || hay('al-mes') || /\b(gano|ganare|tendre|tendria|rinde|valdr|interes)/.test(limpio))) return 'calc-interes';
  // Porcentaje sin plazo: "el 21 % de 80" o "¿qué porcentaje es 30 de 120?".
  if (hay('porcentaje') || /que porcentaje/.test(limpio)) return 'calc-porcentaje';
  // Plazo sin porcentaje: cuánto ahorrar para un objetivo.
  if (hay('anios') || hay('meses')) return 'calc-objetivo';
  // Ninguna clara.
  return null;
}

// Busca dando prioridad a las calculadoras si la pregunta trae números.
function buscarConNumeros(texto: string): Resultado[] {
  // Resultados normales.
  const resultados = buscar(indiceAsistente(), texto, 8);
  // Calculadora que encaja por las unidades de los números (si alguna).
  const preferida = calculadoraPorCantidades(texto);
  // Sin calculadora clara, tal cual.
  if (!preferida) return resultados;
  // Entrada de esa calculadora.
  const entrada = BASE_CONOCIMIENTO.find((e) => e.calculo === preferida);
  // Si no está entre los resultados, la añadimos con la nota mínima para responder.
  if (entrada && !resultados.some((r) => r.entrada.id === entrada.id)) resultados.push({ entrada, puntos: UMBRAL_MEDIO });
  // La calculadora preferida sube.
  return resultados
    .map((r) => (r.entrada.calculo === preferida ? { ...r, puntos: r.puntos + EXTRA_NUMEROS } : r)) // Extra.
    .sort((a, b) => b.puntos - a.puntos); // Reordenamos.
}

// Calculadora anterior que se repite con los números nuevos ("¿y si gano 60.000 €?"), si es el caso.
function seguirCalculadora(pregunta: string, contexto: Contexto): Entrada | null {
  // Entrada respondida antes.
  const anterior = contexto.ultimaEntrada ? indiceAsistente().porId.get(contexto.ultimaEntrada) : undefined;
  // Solo si fue una calculadora.
  if (!anterior?.calculo || !CALCULADORAS.has(anterior.calculo)) return null;
  // La nueva tiene que traer números.
  if (extraerCantidades(pregunta).length === 0) return null;
  // Palabras de la pregunta.
  const palabras = normalizar(pregunta).split(' ').filter(Boolean);
  // Tiene que ser corta (una pregunta larga es otra cosa).
  if (palabras.length > PALABRAS_SEGUIMIENTO) return null;
  // Palabras de unidades, que acompañan a los números ("20 años", "500 euros").
  const unidades = new Set(terminos('euros euro año años mes meses porcentaje ciento'));
  // Y sonar a seguimiento: empezar por "y", "con", "si"... o ser solo números ("¿60.000 €?", "¿20 años?").
  const soloNumeros = terminos(pregunta).every((termino) => /\d/.test(termino) || unidades.has(termino));
  // Si no, es otra pregunta ("tengo 2 cuentas").
  if (!INICIO_SEGUIMIENTO.has(palabras[0] ?? '') && !soloNumeros) return null;
  // Si los números apuntan claramente a otra calculadora, mejor esa.
  const preferida = calculadoraPorCantidades(pregunta);
  // Otra distinta: no seguimos.
  if (preferida && preferida !== anterior.calculo) return null;
  // Repetimos la anterior.
  return anterior;
}

// Calculadoras que reutilizan los números de la pregunta anterior ("¿y a 20 años?" mantiene el dinero y el %).
const COMBINAN_NUMEROS: ReadonlySet<IdCalculo> = new Set<IdCalculo>(['calc-interes', 'calc-objetivo']);

// Grupo de cada unidad: un número nuevo sustituye al anterior del mismo grupo.
function grupoUnidad(unidad: Cantidad['unidad']): string {
  // Años y meses son el plazo.
  if (unidad === 'anios' || unidad === 'meses') return 'plazo';
  // Euros o número suelto: un importe.
  if (unidad === 'euros' || unidad === null) return 'importe';
  // El resto, tal cual (porcentaje, al mes).
  return unidad;
}

// Escribe una cantidad como texto que las calculadoras entienden.
function cantidadATexto(cantidad: Cantidad): string {
  // Número con como mucho 2 decimales (con punto, que se lee como decimal).
  const numero = String(Number(cantidad.valor.toFixed(2)));
  // Según la unidad.
  switch (cantidad.unidad) {
    case 'porcentaje':
      return `al ${numero} %`; // Rentabilidad.
    case 'anios':
      return `${numero} años`; // Años.
    case 'meses':
      return `${numero} meses`; // Meses.
    case 'al-mes':
      return `${numero} € al mes`; // Aportación.
    default:
      return `${numero} €`; // Importe.
  }
}

// Junta los números de la pregunta anterior con los de la nueva (los nuevos mandan).
export function combinarCantidades(anterior: string, nueva: string): string {
  // Números de la nueva.
  const nuevas = extraerCantidades(nueva);
  // Grupos que trae la nueva.
  const grupos = new Set(nuevas.map((c) => grupoUnidad(c.unidad)));
  // De la anterior, solo los grupos que la nueva no cambia.
  const quedan = extraerCantidades(anterior).filter((c) => !grupos.has(grupoUnidad(c.unidad)));
  // Texto con todos los números.
  return [...quedan, ...nuevas].map(cantidadATexto).join(' ');
}

// Sugerencias para acompañar una respuesta: primero las relacionadas, luego otras parecidas.
function sugerenciasPara(entrada: Entrada | null, otros: Resultado[], excluir: Set<string>): Sugerencia[] {
  // Resultado.
  const lista: Sugerencia[] = [];
  // Ids ya usados.
  const usados = new Set(excluir);
  // Añade una entrada si no está repetida.
  const anadir = (e: Entrada | undefined) => {
    // Si no existe o ya está, nada.
    if (!e || usados.has(e.id)) return;
    // La apuntamos.
    usados.add(e.id);
    // La añadimos.
    lista.push(aSugerencia(e));
  };
  // Nota de la mejor alternativa (para saber cuáles le hacen sombra a la respuesta).
  const notaCorte = Math.max(UMBRAL_ALTO, (otros[0]?.puntos ?? 0) - 0.15);
  // Hasta 2 alternativas casi tan buenas como la respuesta (por si no era esa).
  for (const r of otros.slice(0, 2)) if (r.puntos >= notaCorte) anadir(r.entrada);
  // Relacionadas de la entrada elegida (las escogidas a mano).
  for (const id of entrada?.relacionadas ?? []) anadir(indiceAsistente().porId.get(id));
  // Si aún hay pocas, otras parecidas con buena nota.
  for (const r of otros) if (lista.length < 3 && r.puntos >= UMBRAL_MEDIO) anadir(r.entrada);
  // Como mucho 4.
  return lista.slice(0, 4);
}

// Texto de una entrada (fijo o calculado).
function textoDe(entrada: Entrada, pregunta: string, datos: DatosAsistente): string {
  // Si tiene cálculo, lo intentamos.
  if (entrada.calculo) {
    // Respuesta calculada (o null si hay que usar la fija).
    const calculada = calcularRespuesta(entrada.calculo, pregunta, datos);
    // Si hay, la usamos.
    if (calculada) return calculada;
  }
  // Texto fijo.
  return entrada.respuesta;
}

// Respuesta cuando no se entiende la pregunta.
function noEntendida(resultados: Resultado[]): Respuesta {
  // Entradas parecidas aunque sea poco.
  const parecidas = resultados.filter((r) => r.puntos >= UMBRAL_SUGERENCIA).slice(0, 4).map((r) => aSugerencia(r.entrada));
  // Si hay alguna parecida, las ofrecemos.
  if (parecidas.length > 0) {
    // Respuesta con sugerencias.
    return {
      texto: 'No estoy seguro de haberte entendido. ¿Te refieres a alguna de estas? Si no, prueba a decirlo con otras palabras (más corto suele funcionar mejor).', // Texto.
      sugerencias: parecidas, // Opciones.
      confianza: 'baja', // No entendida.
    };
  }
  // Si no hay nada parecido, ofrecemos los temas principales.
  return {
    texto: 'No tengo una respuesta para eso. Puedo ayudarte con tus números (cuánto puedes gastar, en qué gastas más), con cómo usar la app y con dudas de ahorro, inversión, impuestos o seguridad. Prueba con una de estas:', // Texto.
    sugerencias: TEMAS_INICIALES.map((id) => indiceAsistente().porId.get(id)).filter((e): e is Entrada => !!e).map(aSugerencia), // Temas.
    confianza: 'baja', // No entendida.
  };
}

// Contexto de la conversación para entender preguntas cortas encadenadas.
export interface Contexto {
  anterior?: string; // Pregunta anterior del usuario.
  ultimaEntrada?: string; // Id de la última entrada respondida.
}

// Responde a una pregunta.
export function responder(preguntaOriginal: string, datos: DatosAsistente, contexto: Contexto = {}): Respuesta {
  // Recortamos espacios y longitud.
  const pregunta = preguntaOriginal.trim().slice(0, LONGITUD_MAXIMA);
  // Pregunta vacía.
  if (!pregunta) return { texto: 'Escribe tu duda y te ayudo. Por ejemplo: «¿Cuánto puedo gastar hoy?».', sugerencias: [], confianza: 'baja' };
  // Buscamos.
  let resultados = buscarConNumeros(pregunta);
  // Mejor nota.
  let mejor = resultados[0];
  // Pregunta corta y poco clara con una anterior: probamos a juntarlas ("¿y el ahorro?").
  if (contexto.anterior && terminos(pregunta).length <= 3 && (!mejor || mejor.puntos < UMBRAL_ALTO)) {
    // Resultados con la pregunta anterior delante.
    const juntos = buscarConNumeros(`${contexto.anterior} ${pregunta}`);
    // Si así se entiende mejor y no repite la misma respuesta, nos quedamos con ello.
    if (juntos[0] && juntos[0].puntos >= UMBRAL_ALTO && juntos[0].entrada.id !== contexto.ultimaEntrada && juntos[0].puntos > (mejor?.puntos ?? 0)) {
      // Nuevos resultados.
      resultados = juntos;
      // Nueva mejor.
      mejor = juntos[0];
    }
  }
  // Pregunta con la que se calcula (puede llevar los números de la anterior).
  let consulta = pregunta;
  // Seguimiento de una calculadora: la repetimos con los números nuevos.
  const calculadora = seguirCalculadora(pregunta, contexto);
  // Si toca, pasa a ser la mejor (con nota alta) delante de las demás.
  if (calculadora) {
    // Resultados sin ella, y ella primero.
    resultados = [{ entrada: calculadora, puntos: UMBRAL_ALTO }, ...resultados.filter((r) => r.entrada.id !== calculadora.id)];
    // Nueva mejor.
    mejor = resultados[0];
    // Interés y objetivo mantienen los números de antes que no se han cambiado.
    if (calculadora.calculo && COMBINAN_NUMEROS.has(calculadora.calculo) && contexto.anterior) consulta = combinarCantidades(contexto.anterior, pregunta);
  }
  // Sin nada suficiente: no inventamos.
  if (!mejor || mejor.puntos < UMBRAL_MEDIO) return noEntendida(resultados);
  // Confianza según la nota.
  const confianza: Confianza = mejor.puntos >= UMBRAL_ALTO ? 'alta' : 'media';
  // Texto de la respuesta.
  let texto = textoDe(mejor.entrada, consulta, datos);
  // Con confianza media, lo decimos.
  if (confianza === 'media') texto = `Creo que preguntas por esto:\n${texto}`;
  // Otras entradas (para sugerencias).
  const otros = resultados.slice(1);
  // Respuesta completa.
  return {
    texto, // Texto.
    ir: mejor.entrada.ir, // Botón "Ir a...".
    sugerencias: sugerenciasPara(mejor.entrada, otros, new Set([mejor.entrada.id])), // Sugerencias.
    confianza, // Confianza.
    entradaId: mejor.entrada.id, // Entrada usada.
    consulta, // Pregunta tal como se entendió.
  };
}

// Preguntas para el principio de la conversación.
export function sugerenciasIniciales(): Sugerencia[] {
  // Las de los temas iniciales.
  return TEMAS_INICIALES.map((id) => indiceAsistente().porId.get(id)).filter((e): e is Entrada => !!e).map(aSugerencia);
}
