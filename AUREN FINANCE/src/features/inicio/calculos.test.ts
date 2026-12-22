// Pruebas automáticas de los cálculos de la página de Inicio.

// Tipo Cuenta para crear cuentas de prueba.
import type { Cuenta } from '@/features/cuentas/tipos';
// Importamos las funciones a probar.
import { dineroNegativo, dineroPositivo, evolucionDinero, repartoPorCuenta } from './calculos';

// Crea una cuenta de prueba con el id y el saldo indicados.
function cuenta(id: string, saldo: number): Cuenta {
  // Devolvemos una cuenta con datos sencillos.
  return { id, nombre: `Cuenta ${id}`, banco: '', tipo: 'corriente', saldo, color: '#000000' };
}

// Pruebas de las sumas de dinero positivo y negativo.
describe('dineroPositivo y dineroNegativo', () => {
  // Cuentas con saldos positivos y uno negativo.
  const cuentas = [cuenta('a', 1000), cuenta('b', 250.5), cuenta('c', -300)];
  // El positivo solo suma lo que está por encima de cero.
  it('suma por separado lo positivo y lo negativo', () => {
    expect(dineroPositivo(cuentas)).toBe(1250.5); // 1000 + 250,50.
    expect(dineroNegativo(cuentas)).toBe(-300); // Solo la cuenta en negativo.
  });
  // Sin cuentas, las dos sumas son cero.
  it('devuelve cero si no hay cuentas', () => {
    expect(dineroPositivo([])).toBe(0); // Nada positivo.
    expect(dineroNegativo([])).toBe(0); // Nada negativo.
  });
});

// Pruebas del reparto por cuenta.
describe('repartoPorCuenta', () => {
  // Ordena de más a menos dinero y calcula la parte de cada una.
  it('ordena las cuentas y calcula su proporción', () => {
    // Tres cuentas en desorden.
    const resultado = repartoPorCuenta([cuenta('a', 250), cuenta('b', 750), cuenta('c', 0)]);
    // El orden debe ser b (750), a (250), c (0).
    expect(resultado.map((porcion) => porcion.cuenta.id)).toEqual(['b', 'a', 'c']);
    // Y sus proporciones 75 %, 25 % y 0 %.
    expect(resultado.map((porcion) => porcion.proporcion)).toEqual([0.75, 0.25, 0]);
  });
  // Una cuenta en negativo cuenta como 0 % y no altera el resto.
  it('ignora las cuentas en negativo al repartir', () => {
    // Una cuenta con dinero y otra en negativo.
    const resultado = repartoPorCuenta([cuenta('a', -200), cuenta('b', 500)]);
    // La de 500 tiene el 100 % y la negativa el 0 %.
    expect(resultado.map((porcion) => porcion.proporcion)).toEqual([1, 0]);
  });
  // Si no hay dinero positivo, todas valen 0 (y no se divide entre cero).
  it('devuelve 0 % si no hay dinero', () => {
    expect(repartoPorCuenta([cuenta('a', 0), cuenta('b', -50)]).every((porcion) => porcion.proporcion === 0)).toBe(true);
  });
  // No cambia el orden de la lista original.
  it('no modifica la lista original', () => {
    // Lista original.
    const original = [cuenta('a', 1), cuenta('b', 2)];
    // Calculamos el reparto.
    repartoPorCuenta(original);
    // La original sigue en el mismo orden.
    expect(original.map((c) => c.id)).toEqual(['a', 'b']);
  });
});

// Evolución del dinero total con la previsión de las cuentas.
describe('evolucionDinero', () => {
  // Una cuenta corriente sin rentabilidad y una remunerada al 2 % TAE.
  const cuentas: Cuenta[] = [cuenta('nomina', 1000), { ...cuenta('ahorro', 10000), tipo: 'ahorro', tae: 2 }];
  // Evolución a 12 meses.
  const e = evolucionDinero(cuentas, 12);
  // Empieza en el total de hoy.
  it('empieza con el dinero de hoy', () => {
    // Hoy: 11.000.
    expect(e.total[0]).toBe(11000);
    // Trece puntos (hoy y doce meses).
    expect(e.meses).toHaveLength(13);
  });
  // Crece con los intereses de la cuenta remunerada.
  it('suma los intereses previstos', () => {
    // A los 12 meses, unos 200 € más (2 % de 10.000).
    expect(e.ganancia[12]).toBeCloseTo(200, 0);
    expect(e.total[12]).toBeCloseTo(11200, 0);
    // Sin rentabilidad seguiría igual.
    expect(e.sinRendimiento[12]).toBe(11000);
  });
});
