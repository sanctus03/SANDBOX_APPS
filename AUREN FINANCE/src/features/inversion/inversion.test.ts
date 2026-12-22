// Pruebas automáticas de la pantalla de inversión.

// Tipo de las cuentas.
import type { Cuenta } from '@/features/cuentas/tipos';
// Cálculos del resumen.
import { resumirInversiones } from './calculos';
// Dirección del widget de mercados.
import { ORIGEN_WIDGET, urlWidgetMercados } from './mercados';

// Crea una cuenta de prueba con lo mínimo.
function cuenta(datos: Partial<Cuenta>): Cuenta {
  // Valores por defecto y los indicados.
  return { id: 'x', nombre: 'Cuenta', banco: '', tipo: 'inversion', saldo: 0, color: '#000000', ...datos };
}

// Resumen de inversiones.
describe('resumirInversiones', () => {
  // Suma solo las cuentas de inversión y calcula la media ponderada.
  it('suma las inversiones y pondera la rentabilidad por el dinero', () => {
    // Dos inversiones (una sin rentabilidad) y una cuenta corriente.
    const resumen = resumirInversiones([
      cuenta({ id: 'a', saldo: 1000, rentabilidadEsperada: 10, aportacionMensual: 100 }),
      cuenta({ id: 'b', saldo: 3000, rentabilidadEsperada: 2 }),
      cuenta({ id: 'c', saldo: 500 }),
      cuenta({ id: 'd', tipo: 'corriente', saldo: 9999, rentabilidadEsperada: 50 }),
    ]);
    // Total: 1000 + 3000 + 500 (sin la corriente).
    expect(resumen.total).toBe(4500);
    // Ganancia: 1000 × 10 % + 3000 × 2 % = 160.
    expect(resumen.gananciaAnual).toBe(160);
    // Media sobre las cuentas con rentabilidad (4000 €): 160 / 4000 = 4 %.
    expect(resumen.rentabilidadMedia).toBe(4);
    // Aportaciones.
    expect(resumen.aportacionMensual).toBe(100);
    // Ordenadas de más a menos dinero.
    expect(resumen.cuentas.map((c) => c.id)).toEqual(['b', 'a', 'c']);
  });
  // Sin inversiones: todo a cero y sin media.
  it('funciona sin cuentas de inversión', () => {
    // Resumen vacío.
    expect(resumirInversiones([])).toEqual({ cuentas: [], total: 0, gananciaAnual: 0, rentabilidadMedia: null, aportacionMensual: 0 });
  });
});

// Dirección del widget.
describe('urlWidgetMercados', () => {
  // Apunta a TradingView con el idioma y la configuración tras "#".
  it('crea la dirección del widget con idioma, tema y pestañas', () => {
    // Dirección en español y modo oscuro.
    const url = urlWidgetMercados('es', true);
    // Siempre del dominio del widget (nunca otro).
    expect(url.startsWith(`${ORIGEN_WIDGET}/embed-widget/market-overview/?locale=es#`)).toBe(true);
    // La configuración se puede leer y tiene el tema y el IBEX 35 en la primera pestaña.
    const configuracion = JSON.parse(decodeURIComponent(url.split('#')[1]));
    expect(configuracion.colorTheme).toBe('dark');
    expect(configuracion.tabs[0].symbols[0].s).toBe('BME:IBC');
  });
});
