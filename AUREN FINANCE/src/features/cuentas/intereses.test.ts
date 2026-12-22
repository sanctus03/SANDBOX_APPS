// Pruebas automáticas del cálculo de intereses de las cuentas remuneradas.

// Funciones a probar.
import { calcularIntereses, esDiaDeAbono, interesesMensualesEstimados, proximoAbono, tasaDiaria } from './intereses';
// Tipo Cuenta.
import type { Cuenta } from './tipos';

// Crea una cuenta remunerada de prueba.
function cuenta(saldo: number, tae: number | null, interesesHasta: string | null, restoIntereses = 0): Cuenta {
  // Devolvemos la cuenta con los datos indicados.
  return { id: 'c', nombre: 'Remunerada', banco: '', tipo: 'ahorro', saldo, color: '#000', tae, interesesHasta, restoIntereses };
}

// Pruebas del tipo diario.
describe('tasaDiaria', () => {
  // Repetido 365 días, el tipo diario da exactamente la TAE.
  it('equivale a la TAE al cabo de un año', () => {
    // Crecimiento en un año con interés compuesto diario.
    const crecimiento = Math.pow(1 + tasaDiaria(2.27), 365) - 1;
    // Debe ser 2,27 %.
    expect(crecimiento).toBeCloseTo(0.0227, 10);
  });
});

// Pruebas del cálculo de intereses pendientes.
describe('calcularIntereses', () => {
  // Un año completo con 1.000 € al 2 % TAE da 20 € (con margen de un céntimo).
  it('da la TAE completa al cabo de un año', () => {
    // Calculamos todo 2025 (del 1 de enero al 31 de diciembre).
    const resultado = calcularIntereses(cuenta(1000, 2, '2024-12-31'), '2026-01-01');
    // Suma de todos los meses.
    const total = resultado!.pagos.reduce((suma, pago) => suma + pago.importe, 0);
    // Unos 20 €.
    expect(total).toBeCloseTo(20, 1);
    // Un pago por cada mes del año.
    expect(resultado!.pagos).toHaveLength(12);
    // Calculado hasta ayer.
    expect(resultado!.interesesHasta).toBe('2025-12-31');
  });

  // Si se cruza un cambio de mes, se separan los intereses de cada mes.
  it('separa los intereses por meses', () => {
    // Último cálculo el 29 de noviembre; hoy es 3 de diciembre → días 30/11, 1/12 y 2/12.
    const resultado = calcularIntereses(cuenta(10000, 3, '2026-11-29'), '2026-12-03');
    // Dos grupos: noviembre y diciembre.
    expect(resultado!.pagos.map((pago) => [pago.mes, pago.ultimaFecha])).toEqual([
      ['2026-11', '2026-11-30'], // Un día de noviembre.
      ['2026-12', '2026-12-02'], // Dos días de diciembre.
    ]);
    // Calculado hasta ayer.
    expect(resultado!.interesesHasta).toBe('2026-12-02');
  });

  // Con saldos pequeños las fracciones de céntimo se acumulan y no se pierden.
  it('guarda las fracciones de céntimo para los días siguientes', () => {
    // 10 € al 2 %: cada día se ganan unos 0,0005 €, menos de un céntimo.
    const resultado = calcularIntereses(cuenta(10, 2, '2026-11-30'), '2026-12-02');
    // Tras un día no se ha pagado ningún céntimo entero...
    expect(resultado!.pagos).toHaveLength(0);
    // ...pero queda la fracción guardada.
    expect(resultado!.resto).toBeGreaterThan(0);
  });

  // Sin días pendientes o sin TAE no se calcula nada.
  it('no calcula nada si ya está al día o si la cuenta no es remunerada', () => {
    // Ya calculado hasta ayer.
    expect(calcularIntereses(cuenta(1000, 2, '2026-12-01'), '2026-12-02')).toBeNull();
    // Sin TAE.
    expect(calcularIntereses(cuenta(1000, null, '2026-11-01'), '2026-12-02')).toBeNull();
  });

  // Una cuenta en negativo no gana intereses.
  it('no da intereses con saldo negativo', () => {
    // Saldo negativo durante un mes.
    const resultado = calcularIntereses(cuenta(-500, 2, '2026-11-01'), '2026-12-01');
    // Ningún pago.
    expect(resultado!.pagos).toHaveLength(0);
  });
});

// Pruebas de la estimación mensual.
describe('interesesMensualesEstimados', () => {
  // 12.000 € al 2,27 % dan algo más de 22 € al mes.
  it('estima los intereses de un mes', () => {
    expect(interesesMensualesEstimados(12000, 2.27)).toBeCloseTo(22.47, 1);
  });
  // Sin saldo, cero.
  it('devuelve cero sin saldo', () => {
    expect(interesesMensualesEstimados(0, 2.27)).toBe(0);
  });
});

// Cuentas que pagan los intereses cada cierto tiempo (no cada día).
describe('abono de intereses cada cierto tiempo', () => {
  // Días de abono.
  it('reconoce los días de abono de cada frecuencia', () => {
    // Cada mes: el último día del mes.
    expect(esDiaDeAbono('2026-02-28', 'mensual')).toBe(true);
    expect(esDiaDeAbono('2026-02-27', 'mensual')).toBe(false);
    // Cada 3 meses: final de marzo, sí; final de abril, no.
    expect(esDiaDeAbono('2026-03-31', 'trimestral')).toBe(true);
    expect(esDiaDeAbono('2026-04-30', 'trimestral')).toBe(false);
    // Cada año: solo el 31 de diciembre.
    expect(esDiaDeAbono('2026-12-31', 'anual')).toBe(true);
    expect(esDiaDeAbono('2026-06-30', 'anual')).toBe(false);
    // Sin indicar: cada día.
    expect(esDiaDeAbono('2026-06-15', undefined)).toBe(true);
  });

  // Próximo abono.
  it('calcula el próximo día de abono', () => {
    // Cada 6 meses, desde el 1 de julio: el 31 de diciembre.
    expect(proximoAbono('2026-07-01', 'semestral')).toBe('2026-12-31');
  });

  // Con abono mensual, a mitad de mes no se suma nada: se acumula.
  it('acumula los intereses hasta el día de abono', () => {
    // 10.000 € al 2 % TAE, abono mensual, del 1 al 15 de marzo.
    const resultado = calcularIntereses({ ...cuenta(10000, 2, '2026-02-28'), abonoIntereses: 'mensual' }, '2026-03-16');
    // No hay pagos todavía.
    expect(resultado?.pagos).toEqual([]);
    // Pero hay unos 8 € acumulados (15 días).
    expect(resultado?.resto).toBeGreaterThan(7.5);
    expect(resultado?.resto).toBeLessThan(8.5);
  });

  // El último día del mes se abona todo lo del mes.
  it('abona lo acumulado el último día del mes', () => {
    // Todo marzo.
    const resultado = calcularIntereses({ ...cuenta(10000, 2, '2026-02-28'), abonoIntereses: 'mensual' }, '2026-04-01');
    // Un solo pago, el 31 de marzo, de unos 16,5 € (10.000 · ((1,02)^(1/12) − 1) · 31/30,4).
    expect(resultado?.pagos).toHaveLength(1);
    expect(resultado?.pagos[0].ultimaFecha).toBe('2026-03-31');
    expect(resultado?.pagos[0].importe).toBeGreaterThan(16);
    expect(resultado?.pagos[0].importe).toBeLessThan(17);
  });

  // Un año con abonos trimestrales da la TAE.
  it('con abonos cada 3 meses da la TAE al cabo de un año', () => {
    // Todo 2025.
    const resultado = calcularIntereses({ ...cuenta(1000, 2, '2024-12-31'), abonoIntereses: 'trimestral' }, '2026-01-01');
    // Cuatro meses con abono.
    expect(resultado?.pagos.map((p) => p.mes)).toEqual(['2025-03', '2025-06', '2025-09', '2025-12']);
    // Unos 20 € en total (margen de 10 céntimos por los días de cada trimestre).
    const total = (resultado?.pagos ?? []).reduce((suma, p) => suma + p.importe, 0);
    expect(Math.abs(total - 20)).toBeLessThan(0.1);
  });
});
