// Pruebas automáticas de la previsión de cuentas.

// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Funciones a probar.
import { calcularPrevision, rentabilidadAnual, tienePrevision } from './calculos';

// Cuenta base para las pruebas.
const BASE: Cuenta = { id: 'c', nombre: 'Cuenta', banco: '', tipo: 'corriente', saldo: 1000, color: '#000' };

// Pruebas de qué cuentas tienen previsión.
describe('tienePrevision y rentabilidadAnual', () => {
  // Una cuenta corriente normal no tiene previsión.
  it('no muestra previsión en cuentas normales', () => {
    expect(tienePrevision(BASE)).toBe(false); // Sin previsión.
    expect(rentabilidadAnual(BASE)).toBe(0); // Sin rentabilidad.
  });
  // Una cuenta remunerada usa su TAE.
  it('usa la TAE en las cuentas remuneradas', () => {
    // Cuenta con TAE.
    const remunerada = { ...BASE, tae: 2.5 };
    expect(tienePrevision(remunerada)).toBe(true); // Con previsión.
    expect(rentabilidadAnual(remunerada)).toBe(2.5); // TAE.
  });
  // Una cuenta de inversión usa su rentabilidad esperada (o 0).
  it('usa la rentabilidad esperada en las de inversión', () => {
    expect(tienePrevision({ ...BASE, tipo: 'inversion' })).toBe(true); // Con previsión aunque no tenga rentabilidad.
    expect(rentabilidadAnual({ ...BASE, tipo: 'inversion' })).toBe(0); // Sin rentabilidad indicada.
    expect(rentabilidadAnual({ ...BASE, tipo: 'inversion', rentabilidadEsperada: 7 })).toBe(7); // Con rentabilidad.
  });
});

// Pruebas del cálculo.
describe('calcularPrevision', () => {
  // Al cabo de 12 meses, el saldo crece exactamente la rentabilidad anual.
  it('crece la rentabilidad anual en 12 meses', () => {
    // 10.000 € al 5 % sin aportaciones.
    const puntos = calcularPrevision(10000, 5, 0);
    // 13 puntos: hoy y 12 meses.
    expect(puntos).toHaveLength(13);
    // Hoy: 10.000 €.
    expect(puntos[0].saldo).toBe(10000);
    // En 12 meses: 10.500 €.
    expect(puntos[12].saldo).toBeCloseTo(10500, 2);
    // Todo lo ganado es rendimiento.
    expect(puntos[12].rendimiento).toBeCloseTo(500, 2);
  });
  // Las aportaciones se suman cada mes y también generan rendimiento.
  it('suma las aportaciones mensuales', () => {
    // 0 € al 0 % con 100 € al mes.
    const sinRentabilidad = calcularPrevision(0, 0, 100);
    // En 6 meses: 600 € aportados.
    expect(sinRentabilidad[6].saldo).toBe(600);
    expect(sinRentabilidad[6].aportado).toBe(600);
    // Con rentabilidad, el saldo supera lo aportado.
    const conRentabilidad = calcularPrevision(0, 10, 100);
    expect(conRentabilidad[12].saldo).toBeGreaterThan(1200);
  });
  // Con IRPF se resta el impuesto de lo ganado.
  it('descuenta el IRPF de lo ganado si se pide', () => {
    // 10.000 € al 5 % con IRPF: 500 € ganados → 95 € de IRPF (19 %).
    const puntos = calcularPrevision(10000, 5, 0, 12, true);
    expect(puntos[12].impuestos).toBeCloseTo(95, 1); // IRPF.
    expect(puntos[12].saldoNeto).toBeCloseTo(10405, 1); // 10.500 − 95.
    // Sin IRPF, el saldo neto es el mismo que el saldo.
    const sinIrpf = calcularPrevision(10000, 5, 0, 12);
    expect(sinIrpf[12].impuestos).toBe(0); // Sin impuestos.
    expect(sinIrpf[12].saldoNeto).toBe(sinIrpf[12].saldo); // Igual.
  });
  // Las aportaciones no pagan IRPF (solo lo ganado).
  it('no cobra IRPF por las aportaciones', () => {
    // 0 € al 0 % con 100 € al mes: no se gana nada, no hay impuesto.
    expect(calcularPrevision(0, 0, 100, 12, true)[12].impuestos).toBe(0);
  });
  // Un saldo negativo no genera rendimiento.
  it('no da rendimiento con saldo negativo', () => {
    // −500 € al 5 % sin aportaciones.
    const puntos = calcularPrevision(-500, 5, 0, 3);
    // Sigue igual.
    expect(puntos[3].saldo).toBe(-500);
  });
});
