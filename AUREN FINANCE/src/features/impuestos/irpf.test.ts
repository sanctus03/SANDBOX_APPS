// Pruebas automáticas del cálculo del IRPF del ahorro.

// Funciones a probar.
import { calcularIrpfAhorro, irpfAhorro } from './irpf';

// Pruebas del cálculo por tramos.
describe('calcularIrpfAhorro', () => {
  // Por debajo de 6.000 € todo va al 19 %.
  it('aplica el 19 % a las ganancias pequeñas', () => {
    expect(irpfAhorro(1000)).toBe(190); // 1.000 × 19 %.
    expect(irpfAhorro(6000)).toBe(1140); // 6.000 × 19 %.
  });
  // Cada tramo se aplica solo a su parte.
  it('reparte la ganancia entre los tramos', () => {
    // 10.000 €: 6.000 al 19 % (1.140) + 4.000 al 21 % (840).
    const r = calcularIrpfAhorro(10000);
    expect(r.total).toBe(1980); // Total.
    expect(r.tramos).toHaveLength(2); // Dos tramos usados.
    expect(r.neto).toBe(8020); // Lo que queda.
    expect(r.tipoMedio).toBeCloseTo(19.8, 5); // 1.980 / 10.000.
  });
  // El último tramo es del 30 % desde 2025.
  it('aplica el 30 % por encima de 300.000 €', () => {
    // 1.140 + 9.240 + 34.500 + 27.000 + 30.000 (100.000 × 30 %).
    expect(irpfAhorro(400000)).toBe(101880);
  });
  // Las pérdidas no pagan.
  it('no cobra nada si no hay ganancia', () => {
    expect(irpfAhorro(0)).toBe(0); // Cero.
    expect(irpfAhorro(-500)).toBe(0); // Pérdida.
  });
});
