// Pruebas automáticas de las utilidades generales.

// Funciones a probar.
import { limitar, mezclarColores } from './utilidades';

// Mezcla de colores.
describe('mezclarColores', () => {
  // En los extremos, cada color.
  test('devuelve el primer color con 0 y el segundo con 1', () => {
    // Inicio.
    expect(mezclarColores('#000000', '#FFFFFF', 0)).toBe('#000000');
    // Final.
    expect(mezclarColores('#000000', '#ffffff', 1)).toBe('#ffffff');
  });
  // A mitad, el punto medio.
  test('mezcla a partes iguales con 0,5', () => {
    // Gris medio.
    expect(mezclarColores('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });
  // Fuera de rango se limita.
  test('limita la proporción entre 0 y 1', () => {
    // Más de 1: el segundo color.
    expect(mezclarColores('#102030', '#405060', 3)).toBe('#405060');
  });
});

// Limitar números.
test('limitar deja el valor entre el mínimo y el máximo', () => {
  // Por debajo, por encima y dentro.
  expect(limitar(-5, 0, 10)).toBe(0);
  expect(limitar(15, 0, 10)).toBe(10);
  expect(limitar(5, 0, 10)).toBe(5);
});
