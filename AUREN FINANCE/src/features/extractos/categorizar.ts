// =============================================================================
// EXTRACTOS · PROPONER UNA CATEGORÍA SEGÚN EL CONCEPTO
// -----------------------------------------------------------------------------
// El concepto que pone el banco suele incluir el nombre de la tienda o de la
// empresa ("COMPRA TARJ. MERCADONA VALENCIA", "RECIBO IBERDROLA..."). Aquí hay
// una lista de palabras clave por categoría: si el concepto contiene alguna,
// se propone esa categoría. El usuario la puede cambiar antes de importar.
//
// Para añadir una tienda basta con escribirla (en minúsculas y sin tildes) en
// la lista de su categoría.
// =============================================================================

// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';

// Quita tildes y pasa a minúsculas (igual que en analizar.ts, repetido aquí para no crear un ciclo).
function normalizar(texto: string): string {
  // NFD separa las tildes de las letras y luego las quitamos.
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// ¿El texto contiene la clave al principio de una palabra? Así "dia " no coincide con
// "mediodia" pero sí con "COMPRA DIA" o con "TARJ.DIA".
export function contiene(texto: string, clave: string): boolean {
  // Primera aparición de la clave.
  let posicion = texto.indexOf(clave);
  // Recorremos todas las apariciones.
  while (posicion !== -1) {
    // Carácter justo antes (vacío si está al principio).
    const antes = posicion === 0 ? '' : texto[posicion - 1];
    // Si no hay letra ni cifra justo antes, empieza una palabra: coincide.
    if (!/[a-z0-9]/.test(antes)) return true;
    // Si no, buscamos la siguiente aparición.
    posicion = texto.indexOf(clave, posicion + 1);
  }
  // No aparece al principio de ninguna palabra.
  return false;
}

// Palabras clave de cada categoría de GASTO (el orden importa: gana la primera que coincide).
const CLAVES_GASTO: { categoriaId: string; claves: string[] }[] = [
  // Suscripciones antes que otras (por ejemplo, "amazon prime" no es una compra normal).
  {
    categoriaId: 'suscripciones',
    claves: ['netflix', 'spotify', 'hbo', 'disney', 'prime video', 'amazon prime', 'apple.com', 'icloud', 'youtube', 'dazn', 'filmin', 'movistar plus', 'chatgpt', 'openai', 'audible', 'kindle unlimited'],
  },
  // Supermercados.
  {
    categoriaId: 'supermercado',
    claves: ['mercadona', 'carrefour', 'lidl', 'aldi', 'eroski', 'alcampo', 'consum', 'hipercor', 'supermercado', 'ahorramas', 'bonpreu', 'condis', 'caprabo', 'froiz', 'gadis', 'mas y mas', 'supercor', 'simply', 'spar', 'coviran', 'dia ', 'dia%', 'super '],
  },
  // Restaurantes y comida a domicilio.
  {
    categoriaId: 'restaurantes',
    claves: ['restaurante', 'rest.', 'bar ', 'cafe', 'cafeteria', 'burger', 'mcdonald', 'telepizza', 'domino', 'kfc', 'glovo', 'just eat', 'uber eats', 'deliveroo', 'starbucks', 'taberna', 'pizzeria', 'sushi', 'tapas', 'cerveceria'],
  },
  // Viajes antes que transporte (un vuelo es un viaje).
  {
    categoriaId: 'viajes',
    claves: ['ryanair', 'vueling', 'iberia', 'easyjet', 'air europa', 'booking', 'airbnb', 'hotel', 'edreams', 'expedia', 'trivago', 'hostal'],
  },
  // Transporte, coche y gasolina.
  {
    categoriaId: 'transporte',
    claves: ['repsol', 'cepsa', 'galp', 'shell', 'gasolinera', 'carburante', 'bp ', 'renfe', 'metro', 'emt', 'tmb', 'uber', 'cabify', 'bolt', 'taxi', 'parking', 'aparcamiento', 'peaje', 'autopista', 'alsa', 'ouigo', 'iryo', 'blablacar', 'itv', 'taller'],
  },
  // Vivienda.
  { categoriaId: 'vivienda', claves: ['alquiler', 'hipoteca', 'comunidad', 'ibi', 'seguro hogar', 'inmobiliaria'] },
  // Luz, agua, gas, internet y móvil.
  {
    categoriaId: 'suministros',
    claves: ['iberdrola', 'endesa', 'naturgy', 'holaluz', 'repsol luz', 'totalenergies', 'aguas', 'canal de isabel', 'movistar', 'vodafone', 'orange', 'digi', 'jazztel', 'masmovil', 'yoigo', 'pepephone', 'lowi', 'simyo', 'o2 ', 'finetwork', 'luz', 'electricidad'],
  },
  // Salud.
  {
    categoriaId: 'salud',
    claves: ['farmacia', 'clinica', 'hospital', 'dentista', 'dental', 'optica', 'sanitas', 'adeslas', 'dkv', 'asisa', 'mapfre salud', 'fisioterapia', 'medico'],
  },
  // Deporte (antes que ropa, por Decathlon).
  { categoriaId: 'deporte', claves: ['gimnasio', 'gym', 'basic fit', 'basic-fit', 'decathlon', 'mcfit', 'altafit', 'vivagym', 'padel', 'piscina', 'fitness'] },
  // Ropa.
  {
    categoriaId: 'ropa',
    claves: ['zara', 'mango', 'primark', 'h&m', 'pull&bear', 'pull and bear', 'bershka', 'stradivarius', 'massimo dutti', 'uniqlo', 'zalando', 'shein', 'lefties', 'oysho', 'springfield', 'cortefiel', 'kiabi'],
  },
  // Ocio.
  {
    categoriaId: 'ocio',
    claves: ['cine', 'yelmo', 'cinesa', 'teatro', 'entradas', 'ticketmaster', 'steam', 'playstation', 'xbox', 'nintendo', 'concierto', 'museo', 'bowling', 'fnac'],
  },
  // Educación.
  { categoriaId: 'educacion', claves: ['colegio', 'universidad', 'academia', 'escuela', 'curso', 'udemy', 'coursera', 'libreria', 'matricula'] },
  // Mascotas.
  { categoriaId: 'mascotas', claves: ['veterinari', 'kiwoko', 'tiendanimal', 'mascota', 'zooplus'] },
  // Regalos.
  { categoriaId: 'regalos', claves: ['regalo', 'floristeria', 'interflora'] },
];

// Palabras clave de cada categoría de INGRESO.
const CLAVES_INGRESO: { categoriaId: string; claves: string[] }[] = [
  // Nómina.
  { categoriaId: 'nomina', claves: ['nomina', 'salario', 'payroll', 'salary'] },
  // Paga extra.
  { categoriaId: 'paga-extra', claves: ['paga extra', 'extra navidad', 'extra verano'] },
  // Intereses y dividendos.
  { categoriaId: 'rendimientos', claves: ['interes', 'dividendo', 'rendimiento', 'remuneracion', 'interest', 'cashback'] },
  // Ventas.
  { categoriaId: 'ventas', claves: ['wallapop', 'vinted', 'venta', 'milanuncios', 'ebay'] },
  // Alquiler cobrado.
  { categoriaId: 'alquiler-cobrado', claves: ['alquiler', 'arrendamiento', 'renta'] },
];

// Palabras que indican que un movimiento es un ingreso (cuando el extracto no lo dice).
const PALABRAS_INGRESO = ['nomina', 'salario', 'abono', 'ingreso', 'transferencia recibida', 'transf. recibida', 'recibida', 'bizum de', 'devolucion', 'reembolso', 'interes', 'dividendo', 'payroll', 'refund', 'money in'];

// Palabras de traspasos entre cuentas propias o hacia inversiones: no son gastos ni ingresos,
// solo mueven tu dinero de un sitio a otro (por ejemplo, a la cuenta de ahorro o al bróker).
const PALABRAS_TRASPASO = [
  'traspaso', 'transferencia a cuenta', 'transferencia propia', 'transferencia interna', 'entre cuentas', 'cuenta ahorro',
  'cuenta de ahorro', 'a ahorro', 'hucha', 'apartado', 'transfer to', 'transfer from', 'to savings', 'from savings', 'pocket',
  'vault', 'internal transfer', 'top-up', 'recarga desde', 'plan de pensiones', 'indexa', 'myinvestor', 'trade republic',
  'degiro', 'interactive brokers', 'scalable capital', 'fondo de inversion',
];

// ¿El concepto parece un traspaso entre tus cuentas (o a tus inversiones)?
export function esTraspaso(concepto: string): boolean {
  // Concepto normalizado, con un espacio al final.
  const texto = `${normalizar(concepto)} `;
  // Es traspaso si contiene alguna de las palabras.
  return PALABRAS_TRASPASO.some((palabra) => contiene(texto, palabra));
}

// ¿El concepto parece de un ingreso? (solo se usa si el extracto no indica el signo ni el saldo).
export function pareceIngreso(concepto: string): boolean {
  // Concepto normalizado, con un espacio al final para las claves que terminan en espacio.
  const texto = `${normalizar(concepto)} `;
  // Es ingreso si contiene alguna de las palabras de ingreso.
  return PALABRAS_INGRESO.some((palabra) => contiene(texto, palabra));
}

// Propone la categoría de un movimiento según su concepto y su tipo.
export function adivinarCategoria(concepto: string, tipo: TipoMovimiento): string {
  // Concepto normalizado, con un espacio al final para las claves que terminan en espacio ("bar ").
  const texto = `${normalizar(concepto)} `;
  // Lista de claves según el tipo.
  const listas = tipo === 'gasto' ? CLAVES_GASTO : CLAVES_INGRESO;
  // Primera categoría con alguna clave contenida en el concepto.
  const encontrada = listas.find((lista) => lista.claves.some((clave) => contiene(texto, clave)));
  // Si no hay ninguna, "Otros gastos" u "Otros ingresos".
  return encontrada?.categoriaId ?? (tipo === 'gasto' ? 'otros-gastos' : 'otros-ingresos');
}
