// =============================================================================
// CUENTAS · IBAN
// -----------------------------------------------------------------------------
// El IBAN es el número internacional de una cuenta bancaria (en España, ES y 22
// cifras: ES12 3456 7890 1234 5678 9012). Es opcional en cada cuenta y sirve
// para dos cosas al importar el extracto del banco:
//   1. Reconocer de qué cuenta es el extracto.
//   2. Saber si una transferencia va a otra cuenta TUYA (un traspaso, que no es
//      un gasto) o a la de otra persona (que sí lo es).
// Aquí están las funciones para limpiarlo, comprobarlo, mostrarlo y buscarlo
// dentro de un texto.
// =============================================================================

// Quita espacios, guiones y puntos y lo pasa a mayúsculas: 'es12 3456-…' → 'ES123456…'.
export function normalizarIban(texto: string): string {
  // Mayúsculas y sin separadores.
  return texto.toUpperCase().replace(/[\s.-]/g, '');
}

// ¿Es un IBAN válido? Comprueba la forma y los dos dígitos de control (algoritmo
// oficial "módulo 97"), así se detecta si falta un número o hay uno cambiado.
export function esIbanValido(texto: string): boolean {
  // IBAN limpio.
  const iban = normalizarIban(texto);
  // Forma: dos letras, dos cifras y de 11 a 30 letras o cifras.
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  // Pasamos los 4 primeros caracteres al final.
  const reordenado = iban.slice(4) + iban.slice(0, 4);
  // Cada letra se cambia por un número (A = 10, B = 11... Z = 35).
  const numeros = reordenado.replace(/[A-Z]/g, (letra) => String(letra.charCodeAt(0) - 55));
  // Resto de dividir entre 97, cifra a cifra (el número es demasiado largo para hacerlo de golpe).
  let resto = 0;
  // Recorremos las cifras.
  for (const cifra of numeros) resto = (resto * 10 + Number(cifra)) % 97;
  // Es válido si el resto es 1.
  return resto === 1;
}

// Muestra el IBAN en grupos de 4: 'ES1234567890…' → 'ES12 3456 7890 …'.
export function formatearIban(iban: string): string {
  // Grupos de 4 caracteres separados por espacios.
  return normalizarIban(iban).replace(/(.{4})(?=.)/g, '$1 ');
}

// Las 4 últimas cifras de un IBAN ('ES12…9012' → '9012').
export function finalIban(iban: string): string {
  // Últimos 4 caracteres del IBAN limpio.
  return normalizarIban(iban).slice(-4);
}

// IBAN dentro de un texto: dos letras, dos cifras y grupos de 4 (pueden venir tapados con * o X).
const ES_IBAN = /\b[A-Z]{2}\d{2}(?:[ -]?[0-9A-Z*]{4}){3,7}(?:[ -]?[0-9*]{1,4})?/;

// IBAN encontrado en un texto.
export interface IbanEncontrado {
  completo: string | null; // IBAN completo y válido (null si viene tapado o no es válido).
  final: string; // Sus 4 últimas cifras.
}

// Busca un IBAN en un texto (por ejemplo, la cabecera del extracto o el concepto de una transferencia).
export function buscarIban(texto: string): IbanEncontrado | null {
  // Buscamos la forma de un IBAN (en mayúsculas).
  const encontrado = texto.toUpperCase().match(ES_IBAN);
  // Si no hay, nada.
  if (!encontrado) return null;
  // Quitamos espacios y guiones, y las letras que se hayan colado al final ("… 9012 PARA").
  const limpio = encontrado[0].replace(/[ -]/g, '').replace(/[^0-9]+$/, '');
  // Sus 4 últimas cifras.
  const final = limpio.slice(-4);
  // Tienen que ser 4 cifras.
  if (!/^\d{4}$/.test(final)) return null;
  // Si está completo y es válido, lo devolvemos entero.
  return { completo: esIbanValido(limpio) ? limpio : null, final };
}
