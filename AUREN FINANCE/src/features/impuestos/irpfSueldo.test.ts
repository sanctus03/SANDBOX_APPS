// Pruebas automáticas de la estimación del IRPF de un sueldo.

// Funciones que se prueban.
import { calcularIrpfSueldo, cuotaEscala, ESCALA_ESTATAL_GENERAL, reduccionTrabajo, tipoDelTramo } from './irpfSueldo';

// Escala estatal.
describe('cuotaEscala', () => {
  // Cuotas de la tabla oficial al empezar cada tramo.
  it('coincide con la tabla de la Agencia Tributaria', () => {
    // A 20.200 € la cuota estatal es 2.112,75 €.
    expect(cuotaEscala(20200, ESCALA_ESTATAL_GENERAL)).toBeCloseTo(2112.75, 2);
    // A 60.000 € es 8.950,75 €.
    expect(cuotaEscala(60000, ESCALA_ESTATAL_GENERAL)).toBeCloseTo(8950.75, 2);
    // A 300.000 € es 62.950,75 €.
    expect(cuotaEscala(300000, ESCALA_ESTATAL_GENERAL)).toBeCloseTo(62950.75, 2);
  });

  // Tipo del tramo.
  it('devuelve el tipo del tramo de cada base', () => {
    // 10.000 €: primer tramo.
    expect(tipoDelTramo(10000, ESCALA_ESTATAL_GENERAL)).toBe(9.5);
    // 50.000 €: cuarto tramo.
    expect(tipoDelTramo(50000, ESCALA_ESTATAL_GENERAL)).toBe(18.5);
    // 400.000 €: último tramo.
    expect(tipoDelTramo(400000, ESCALA_ESTATAL_GENERAL)).toBe(24.5);
  });
});

// Reducción por rendimientos del trabajo.
describe('reduccionTrabajo', () => {
  // Los tres escalones de la renta 2025.
  it('sigue los escalones de la renta 2025', () => {
    // Hasta 14.852 €: 7.302 €.
    expect(reduccionTrabajo(12000)).toBe(7302);
    // En 17.673,52 €: 2.364,34 €.
    expect(reduccionTrabajo(17673.52)).toBeCloseTo(2364.34, 2);
    // Desde 19.747,50 €: nada.
    expect(reduccionTrabajo(25000)).toBe(0);
  });
});

// Estimación completa.
describe('calcularIrpfSueldo', () => {
  // Sueldo medio.
  it('estima el IRPF de 30.000 € brutos', () => {
    // Resultado.
    const r = calcularIrpfSueldo(30000);
    // Seguridad Social: 6,48 % de 30.000 = 1.944 €.
    expect(r.seguridadSocial).toBe(1944);
    // Base: 30.000 − 1.944 − 2.000 = 26.056 €.
    expect(r.baseLiquidable).toBe(26056);
    // IRPF: (2.991,15 − 527,25) × 2 = 4.927,80 €.
    expect(r.irpf).toBeCloseTo(4927.8, 2);
    // Tipo marginal del tramo de 20.200 a 35.200 €: 30 %.
    expect(r.tipoMarginal).toBe(30);
    // Neto: 30.000 − 1.944 − 4.927,80.
    expect(r.neto).toBeCloseTo(23128.2, 2);
  });

  // Sueldo bajo.
  it('un sueldo cercano al mínimo no paga IRPF', () => {
    // 15.000 € brutos.
    expect(calcularIrpfSueldo(15000).irpf).toBe(0);
  });

  // Sin sueldo.
  it('sin sueldo todo es cero', () => {
    // Resultado.
    const r = calcularIrpfSueldo(0);
    // Sin impuesto.
    expect(r.irpf).toBe(0);
    // Sin tipo medio.
    expect(r.tipoMedio).toBe(0);
  });

  // La Seguridad Social tiene tope.
  it('limita la Seguridad Social a la base máxima', () => {
    // 100.000 € brutos cotizan como 58.914 €.
    expect(calcularIrpfSueldo(100000).seguridadSocial).toBeCloseTo(3817.63, 2);
  });
});
