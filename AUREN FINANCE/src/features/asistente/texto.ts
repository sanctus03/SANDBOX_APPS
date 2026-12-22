// =============================================================================
// ASISTENTE · LIMPIEZA DEL TEXTO
// -----------------------------------------------------------------------------
// Antes de buscar una respuesta, la pregunta se "limpia" para que dé igual cómo
// se escriba:
//
//   "¿¿Cuánto puedo GASTAAAR hoy??"  →  ["cuant", "gast", "hoy"]
//
//   1. Minúsculas y sin tildes ("Cuánto" → "cuanto", "contraseña" → "contrasena").
//   2. Fuera signos y letras repetidas de más ("gastaaar" → "gastar").
//   3. Abreviaturas de chat ("q" → "que", "xq" → "porque", "dnd" → "donde").
//   4. Fuera las palabras que no aportan nada (el, la, de, para, quiero...).
//   5. Cada palabra se reduce a su raíz ("gastar", "gasto", "gastos" → "gast"),
//      así da igual el plural o el tiempo verbal.
//
// También está aquí la "distancia" entre dos palabras, que sirve para entender
// las faltas de ortografía ("contrasela" se parece mucho a "contrasena").
// =============================================================================

// Abreviaturas y formas de escribir de chat, ya sin tildes, y la palabra que significan.
const ABREVIATURAS: Record<string, string> = {
  q: 'que', // "q es la tae".
  k: 'que', // "k es".
  ke: 'que', // "ke es".
  xq: 'porque', // "xq no va".
  pq: 'porque', // "pq no sale".
  porq: 'porque', // "porq".
  xk: 'porque', // "xk".
  dnd: 'donde', // "dnd está".
  tb: 'tambien', // "tb".
  tmb: 'tambien', // "tmb".
  pls: 'favor', // "pls".
  plis: 'favor', // "plis".
  porfa: 'favor', // "porfa".
  x: 'por', // "x mes".
  d: 'de', // "d ahorro".
  cta: 'cuenta', // "cta corriente".
  ctas: 'cuentas', // "ctas".
  aplicacion: 'app', // "aplicación" = "app".
  apli: 'app', // "la apli".
  tlf: 'movil', // "el tlf".
  telefono: 'movil', // "teléfono" = "móvil".
  celular: 'movil', // "celular" = "móvil".
  euros: 'euro', // Plural de euro.
  eur: 'euro', // Código del euro.
  deberia: 'objetivo', // "¿Cuánto debería ahorrar?" pregunta por un objetivo.
  deberias: 'objetivo', // "¿Cuánto deberías...?".
  recomendable: 'objetivo', // "¿Cuánto es recomendable...?".
  pa: 'para', // "pa qué sirve".
  ok: 'vale', // "ok".
  okey: 'vale', // "okey".
  thx: 'gracias', // "thx".
  ty: 'gracias', // "ty".
  hi: 'hola', // Saludo en inglés.
  hello: 'hola', // Saludo en inglés.
  hey: 'hola', // "hey".
  buenas: 'hola', // "buenas".
  wenas: 'hola', // "wenas".
};

// Palabras que aparecen en casi cualquier pregunta y no ayudan a saber de qué va.
// Se escriben ya sin tildes. "no" y "cuanto" NO están: sí cambian el sentido.
export const PALABRAS_VACIAS = new Set<string>([
  'a', 'al', 'algo', 'alguien', 'algun', 'alguna', 'alguno', 'ante', 'aqui', 'asi', 'aun', 'bien', 'cosa', 'cosas',
  'como', 'con', 'cual', 'cuales', 'de', 'del', 'desde', 'donde', 'e', 'el', 'ella', 'ellos', 'en', 'entre',
  'era', 'eres', 'es', 'esa', 'esas', 'ese', 'eso', 'esos', 'esta', 'estan', 'estas', 'este', 'esto', 'estos', 'estoy',
  'favor', 'fue', 'ha', 'han', 'has', 'hay', 'he', 'la', 'las', 'le', 'les', 'lo', 'los', 'me', 'mas', 'mi',
  'mis', 'mucho', 'muy', 'nos', 'o', 'os', 'otra', 'otro', 'para', 'pero', 'por', 'porque', 'pues', 'que', 'quien',
  'se', 'sea', 'ser', 'si', 'sobre', 'son', 'soy', 'su', 'sus', 'tambien', 'te', 'ti', 'tu', 'tus', 'u', 'un', 'una',
  'uno', 'unos', 'unas', 'y', 'ya', 'yo', 'podria', 'podrias', 'quiero',
  'quisiera', 'queria', 'saber', 'necesito', 'dime', 'decir', 'explica', 'explicame', 'explicar', 'hacer',
  'hace', 'tengo', 'tiene', 'tienes', 'tener', 'mio', 'mia', 'mios', 'mias', 'oye', 'bueno', 'porfavor',
  'gustaria', 'seria', 'the', 'is', 'to', 'of', 'and', 'my', 'i', 'do', 'how', 'what', 'can', 'in', 'it',
  'for', 'on', 'an', 'alla', 'ahi', 'aca', 'tal', 'tan', 'hacia', 'hasta', 'sin', 'segun', 'tras',
  'tendria', 'ir',
]);

// Terminaciones que se quitan para quedarse con la raíz de la palabra, de la más
// larga a la más corta (se prueba en este orden y se quita la primera que encaje).
const TERMINACIONES = [
  'amientos', 'imientos', 'amiento', 'imiento', 'aciones', 'iciones', 'uciones', 'adoras', 'adores', 'idades',
  'ancias', 'encias', 'mente', 'acion', 'icion', 'ucion', 'idad', 'ancia', 'encia', 'ables', 'ibles', 'adora',
  'ador', 'istas', 'ista', 'able', 'ible', 'iendo', 'yendo', 'ando', 'ados', 'adas', 'idos', 'idas', 'aban', 'aria',
  'eria', 'iria', 'aran', 'eran', 'iran', 'ado', 'ada', 'ido', 'ida', 'aba', 'are', 'ere', 'ire', 'ar', 'er', 'ir',
  'as', 'es', 'os', 'is', 'a', 'e', 'o', 's',
];

// Longitud mínima de una raíz (para no dejar palabras cortas irreconocibles: "tae" se queda "tae").
const RAIZ_MINIMA = 3;

// Pasa un texto a minúsculas, sin tildes, sin signos y sin letras repetidas de más.
export function normalizar(texto: string): string {
  // Recorremos el texto paso a paso.
  return (
    texto
      // Todo en minúsculas.
      .toLowerCase()
      // Los separadores dentro de los números se quitan ("10.000" → "10000").
      .replace(/(\d)[.,](?=\d)/g, '$1')
      // Separamos las tildes de las letras ("á" → "a" + tilde)...
      .normalize('NFD')
      // ...y quitamos las tildes (también la de la ñ: "contraseña" → "contrasena").
      .replace(/[̀-ͯ]/g, '')
      // Los signos (¿?¡!.,;:()"...) se cambian por espacios. Se quedan letras y números.
      .replace(/[^a-z0-9\s]/g, ' ')
      // Tres o más letras iguales seguidas se dejan en una ("holaaa" → "hola").
      .replace(/([a-z])\1{2,}/g, '$1')
      // Espacios repetidos, uno solo.
      .replace(/\s+/g, ' ')
      // Sin espacios al principio ni al final.
      .trim()
  );
}

// Reduce una palabra (ya normalizada) a su raíz quitando la terminación.
export function raiz(palabra: string): string {
  // Los números se quedan tal cual.
  if (/^\d+$/.test(palabra)) return palabra;
  // Probamos cada terminación, de la más larga a la más corta.
  for (const terminacion of TERMINACIONES) {
    // Si la palabra acaba así y la raíz que queda es suficientemente larga...
    if (palabra.endsWith(terminacion) && palabra.length - terminacion.length >= RAIZ_MINIMA) {
      // ...la devolvemos sin la terminación.
      return palabra.slice(0, palabra.length - terminacion.length);
    }
  }
  // Si ninguna terminación encaja, la palabra entera es la raíz.
  return palabra;
}

// Frase completa normalizada y con las abreviaturas cambiadas (sin quitar ninguna palabra).
// Sirve para reconocer al instante una pregunta escrita igual que en la base ("¿Quién eres?").
export function fraseExacta(texto: string): string {
  // Cada palabra, con su abreviatura cambiada por la palabra completa.
  return normalizar(texto)
    .split(' ')
    .map((palabra) => ABREVIATURAS[palabra] ?? palabra)
    .join(' ');
}

// Separa un texto en palabras útiles: normalizadas, sin abreviaturas y sin palabras vacías.
export function palabrasUtiles(texto: string): string[] {
  // Palabras del texto normalizado.
  const palabras = normalizar(texto).split(' ');
  // Resultado.
  const utiles: string[] = [];
  // Recorremos cada palabra.
  for (const original of palabras) {
    // Si es una abreviatura, la cambiamos por la palabra completa.
    const palabra = ABREVIATURAS[original] ?? original;
    // Nos saltamos las vacías y los huecos.
    if (!palabra || PALABRAS_VACIAS.has(palabra)) continue;
    // Guardamos la palabra útil.
    utiles.push(palabra);
  }
  // Devolvemos la lista.
  return utiles;
}

// Distancia entre dos palabras: cuántas letras hay que cambiar, añadir o quitar
// para pasar de una a otra ("gasto" → "gsto" = 1). Si supera "maximo", se deja de
// contar y se devuelve maximo + 1 (así es mucho más rápido).
export function distancia(a: string, b: string, maximo: number): number {
  // Si las longitudes ya se diferencian demasiado, no merece la pena calcular.
  if (Math.abs(a.length - b.length) > maximo) return maximo + 1;
  // Fila anterior de la tabla de distancias (de "" a cada prefijo de b).
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);
  // Recorremos cada letra de a.
  for (let i = 1; i <= a.length; i++) {
    // Fila nueva: de los primeros i caracteres de a a cada prefijo de b.
    const actual = [i];
    // Menor valor de la fila (para cortar pronto).
    let menorFila = i;
    // Recorremos cada letra de b.
    for (let j = 1; j <= b.length; j++) {
      // Coste de cambiar la letra (0 si son iguales).
      const coste = a[i - 1] === b[j - 1] ? 0 : 1;
      // La mejor de las tres operaciones: quitar, añadir o cambiar.
      const valor = Math.min(anterior[j] + 1, actual[j - 1] + 1, anterior[j - 1] + coste);
      // Guardamos el valor.
      actual.push(valor);
      // Actualizamos el menor de la fila.
      if (valor < menorFila) menorFila = valor;
    }
    // Si toda la fila supera el máximo, ya no puede bajar: cortamos.
    if (menorFila > maximo) return maximo + 1;
    // La fila nueva pasa a ser la anterior.
    anterior = actual;
  }
  // Distancia final.
  return anterior[b.length];
}

// Errores de escritura que se toleran según la longitud de la palabra.
export function erroresPermitidos(longitud: number): number {
  // Palabras muy cortas ("pin", "tae"): ninguno, se confundirían con otras.
  if (longitud <= 2) return 0;
  // Palabras normales: uno.
  if (longitud <= 6) return 1;
  // Palabras largas ("rentabilidad", "contrasena"): dos.
  return 2;
}
