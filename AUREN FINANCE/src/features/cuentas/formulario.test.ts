// Pruebas automáticas de las reglas del formulario de cuenta (formulario.ts).

// Funciones a probar.
import { admiteTae, prepararCuenta, type CamposCuenta } from './formulario';
// Tipo Cuenta.
import type { Cuenta } from './tipos';

// Hoy, fijo para que las pruebas no dependan del día en que se ejecutan.
const HOY = '2026-12-03';
// Id fijo para las cuentas nuevas.
const nuevoId = () => 'nueva';

// Campos de una cuenta corriente sencilla bien escrita, con los cambios indicados.
function campos(cambios: Partial<CamposCuenta> = {}): CamposCuenta {
  // Valores por defecto y cambios encima.
  return {
    nombre: ' Nómina ', // Con espacios sobrantes.
    banco: 'BBVA', // Banco.
    iban: '', // Sin IBAN.
    tipo: 'corriente', // Corriente.
    saldo: '1.250,50', // Saldo escrito a la española.
    color: '#123456', // Color.
    remunerada: false, // No remunerada.
    tae: '', // Sin TAE.
    frecuencia: 'diaria', // Abono diario.
    rentabilidad: '', // Sin rentabilidad.
    aportacion: '', // Sin aportación.
    irpf: false, // Sin IRPF.
    ...cambios, // Cambios de cada prueba.
  };
}

// Cuenta remunerada ya existente que lleva intereses contados hasta el 30 de noviembre.
const REMUNERADA: Cuenta = {
  id: 'c1', // Id.
  nombre: 'Ahorro', // Nombre.
  banco: 'Revolut', // Banco.
  tipo: 'ahorro', // Ahorro.
  saldo: 5000, // Saldo.
  color: '#000000', // Color.
  tae: 2.27, // Remunerada.
  interesesHasta: '2026-11-30', // Intereses sumados hasta aquí.
  restoIntereses: 0.42, // Acumulado sin sumar.
  abonoIntereses: 'mensual', // Abono mensual.
};

// Pruebas de qué cuentas pueden dar intereses.
describe('admiteTae', () => {
  it('todas menos inversión y efectivo', () => {
    // Corriente y ahorro sí.
    expect(admiteTae('corriente')).toBe(true);
    // Ahorro sí.
    expect(admiteTae('ahorro')).toBe(true);
    // Inversión no (usa la rentabilidad esperada).
    expect(admiteTae('inversion')).toBe(false);
    // Efectivo no.
    expect(admiteTae('efectivo')).toBe(false);
  });
});

// Pruebas de la cuenta preparada.
describe('prepararCuenta', () => {
  it('crea una cuenta corriente limpia con un id nuevo', () => {
    // Preparamos.
    const { cuenta, errores } = prepararCuenta(campos(), undefined, HOY, nuevoId);
    // Sin errores.
    expect(Object.values(errores).every((error) => error === null)).toBe(true);
    // Cuenta con el nombre recortado, el saldo como número y sin intereses.
    expect(cuenta).toMatchObject({ id: 'nueva', nombre: 'Nómina', saldo: 1250.5, tae: null, interesesHasta: null, restoIntereses: 0, irpf: false });
  });

  it('una cuenta que se hace remunerada empieza a contar intereses hoy', () => {
    // Activamos la TAE en una cuenta nueva.
    const { cuenta } = prepararCuenta(campos({ tipo: 'ahorro', remunerada: true, tae: '2,27', frecuencia: 'mensual' }), undefined, HOY, nuevoId);
    // Intereses contados hasta ayer (los de hoy se suman mañana) y nada acumulado.
    expect(cuenta).toMatchObject({ tae: 2.27, interesesHasta: '2026-12-02', restoIntereses: 0, abonoIntereses: 'mensual' });
  });

  it('al editar una cuenta que ya era remunerada se conserva lo que llevaba', () => {
    // Cambiamos solo el nombre y la TAE.
    const { cuenta } = prepararCuenta(campos({ nombre: 'Ahorro nuevo', tipo: 'ahorro', remunerada: true, tae: '2,5', frecuencia: 'mensual' }), REMUNERADA, HOY, nuevoId);
    // Mismo id, misma fecha de intereses y mismo acumulado (ni se cuentan dos veces ni se pierden).
    expect(cuenta).toMatchObject({ id: 'c1', tae: 2.5, interesesHasta: '2026-11-30', restoIntereses: 0.42 });
  });

  it('al quitar la remuneración se borran la TAE y los intereses pendientes', () => {
    // Apagamos el interruptor.
    const { cuenta } = prepararCuenta(campos({ tipo: 'ahorro', remunerada: false }), REMUNERADA, HOY, nuevoId);
    // Sin TAE ni intereses.
    expect(cuenta).toMatchObject({ tae: null, interesesHasta: null, restoIntereses: 0, abonoIntereses: undefined });
  });

  it('una cuenta de inversión usa la rentabilidad esperada y no la TAE', () => {
    // Inversión con el interruptor puesto (no debe contar), rentabilidad, aportación e IRPF.
    const { cuenta } = prepararCuenta(campos({ tipo: 'inversion', remunerada: true, tae: '3', rentabilidad: '5', aportacion: '100', irpf: true }), undefined, HOY, nuevoId);
    // Sin TAE, con rentabilidad, aportación e IRPF.
    expect(cuenta).toMatchObject({ tae: null, rentabilidadEsperada: 5, aportacionMensual: 100, irpf: true });
  });

  it('el efectivo no guarda aportación ni IRPF', () => {
    // Efectivo con aportación e IRPF escritos (no deben guardarse).
    const { cuenta } = prepararCuenta(campos({ tipo: 'efectivo', aportacion: '100', irpf: true }), undefined, HOY, nuevoId);
    // Sin ellos.
    expect(cuenta).toMatchObject({ aportacionMensual: null, irpf: false, rentabilidadEsperada: null });
  });

  it('marca cada error y no prepara cuenta', () => {
    // Todo mal escrito.
    const { cuenta, errores } = prepararCuenta(
      campos({ nombre: '  ', iban: 'ES00 1234', saldo: 'mucho', tipo: 'ahorro', remunerada: true, tae: '0', aportacion: '-5' }),
      undefined,
      HOY,
      nuevoId,
    );
    // Sin cuenta.
    expect(cuenta).toBeNull();
    // Errores de nombre, IBAN, saldo, TAE y aportación.
    expect(errores.nombre).not.toBeNull();
    // IBAN.
    expect(errores.iban).not.toBeNull();
    // Saldo.
    expect(errores.saldo).not.toBeNull();
    // TAE 0.
    expect(errores.tae).not.toBeNull();
    // Aportación negativa.
    expect(errores.aportacion).not.toBeNull();
  });

  it('límites de la TAE y de la rentabilidad', () => {
    // TAE por encima de 100.
    expect(prepararCuenta(campos({ tipo: 'ahorro', remunerada: true, tae: '101' }), undefined, HOY, nuevoId).errores.tae).not.toBeNull();
    // Rentabilidad por debajo de −100.
    expect(prepararCuenta(campos({ tipo: 'inversion', rentabilidad: '-101' }), undefined, HOY, nuevoId).errores.rentabilidad).not.toBeNull();
    // Rentabilidad negativa dentro del margen: vale.
    expect(prepararCuenta(campos({ tipo: 'inversion', rentabilidad: '-20' }), undefined, HOY, nuevoId).cuenta?.rentabilidadEsperada).toBe(-20);
  });

  it('saldo vacío cuenta como 0 y el IBAN se guarda sin espacios', () => {
    // Saldo vacío e IBAN válido con espacios.
    const { cuenta } = prepararCuenta(campos({ saldo: '', iban: 'ES91 2100 0418 4502 0005 1332' }), undefined, HOY, nuevoId);
    // Saldo 0 e IBAN limpio.
    expect(cuenta).toMatchObject({ saldo: 0, iban: 'ES9121000418450200051332' });
  });
});
