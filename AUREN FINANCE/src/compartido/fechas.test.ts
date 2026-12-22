// Pruebas automáticas de las funciones de fechas.

// Importamos las funciones a probar.
import { diasDelMes, fechaEnMes, fechaLegible, mesActual, nombreMes, sumarDias, sumarMeses } from './fechas';

// Pruebas de sumarMeses.
describe('sumarMeses', () => {
  // Cambio de año hacia delante y hacia atrás.
  it('cambia de año correctamente', () => {
    expect(sumarMeses('2026-12', 1)).toBe('2027-01'); // Diciembre + 1 = enero del año siguiente.
    expect(sumarMeses('2026-01', -1)).toBe('2025-12'); // Enero − 1 = diciembre del año anterior.
  });
});

// Pruebas de diasDelMes.
describe('diasDelMes', () => {
  // Meses de distinta longitud, incluido un año bisiesto.
  it('conoce la duración de cada mes', () => {
    expect(diasDelMes('2026-02')).toBe(28); // Febrero normal.
    expect(diasDelMes('2028-02')).toBe(29); // Febrero bisiesto.
    expect(diasDelMes('2026-12')).toBe(31); // Diciembre.
  });
});

// Pruebas de fechaEnMes.
describe('fechaEnMes', () => {
  // Si el día no existe en ese mes, se usa el último.
  it('ajusta el día al último del mes si no existe', () => {
    expect(fechaEnMes('2026-02', 31)).toBe('2026-02-28'); // 31 de febrero → 28.
    expect(fechaEnMes('2026-12', 5)).toBe('2026-12-05'); // Día normal.
  });
});

// Pruebas de textos y cálculos varios.
describe('otras utilidades de fechas', () => {
  // Nombre legible del mes.
  it('da nombre a los meses', () => {
    expect(nombreMes('2026-12')).toBe('Diciembre 2026'); // Con mayúscula inicial.
  });
  // Fecha legible con día de la semana.
  it('escribe fechas legibles', () => {
    expect(fechaLegible('2026-12-01')).toBe('Martes, 1 de diciembre'); // El 1/12/2026 es martes.
  });
  // Suma de días con cambio de año.
  it('suma días cambiando de año', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01'); // Nochevieja + 1 = Año Nuevo.
  });
  // Mes actual a partir de una fecha dada.
  it('calcula el mes actual', () => {
    expect(mesActual(new Date(2026, 11, 1))).toBe('2026-12'); // 1 de diciembre de 2026.
  });
});
