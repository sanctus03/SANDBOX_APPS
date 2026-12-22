// Pruebas automáticas de las funciones del IBAN.

// Funciones a probar.
import { buscarIban, esIbanValido, finalIban, formatearIban, normalizarIban } from './iban';

// IBAN de ejemplo válido (el que usan los bancos españoles en sus ejemplos).
const VALIDO = 'ES91 2100 0418 4502 0005 1332';

// Limpiar y mostrar.
describe('formato del IBAN', () => {
  // Quita espacios y guiones y pasa a mayúsculas.
  test('normaliza el IBAN', () => {
    expect(normalizarIban('es91 2100-0418 4502 0005 1332')).toBe('ES9121000418450200051332');
  });
  // Grupos de 4.
  test('lo muestra en grupos de 4', () => {
    expect(formatearIban('ES9121000418450200051332')).toBe(VALIDO);
  });
  // Últimas cifras.
  test('da sus 4 últimas cifras', () => {
    expect(finalIban(VALIDO)).toBe('1332');
  });
});

// Dígitos de control.
describe('esIbanValido', () => {
  // Un IBAN correcto.
  test('acepta un IBAN correcto', () => {
    expect(esIbanValido(VALIDO)).toBe(true);
  });
  // Una cifra cambiada.
  test('detecta una cifra cambiada', () => {
    expect(esIbanValido('ES91 2100 0418 4502 0005 1333')).toBe(false);
  });
  // Muy corto.
  test('rechaza un IBAN incompleto', () => {
    expect(esIbanValido('ES91 2100')).toBe(false);
  });
});

// Buscar un IBAN en un texto.
describe('buscarIban', () => {
  // Completo dentro de una frase.
  test('encuentra un IBAN completo dentro de un texto', () => {
    expect(buscarIban(`TRANSFERENCIA A ${VALIDO} AHORRO`)).toEqual({ completo: 'ES9121000418450200051332', final: '1332' });
  });
  // Tapado con asteriscos.
  test('encuentra uno tapado (sin el IBAN completo)', () => {
    expect(buscarIban('TRASPASO A ES91 **** **** **** **** 1332')).toEqual({ completo: null, final: '1332' });
  });
  // Sin IBAN.
  test('no confunde un número de tarjeta con un IBAN', () => {
    expect(buscarIban('COMPRA TARJ. 5402XXXXXXXX1234 ZARA')).toBeNull();
  });
});
