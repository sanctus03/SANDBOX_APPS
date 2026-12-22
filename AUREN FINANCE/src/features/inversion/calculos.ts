// =============================================================================
// RESUMEN DE TUS INVERSIONES
// -----------------------------------------------------------------------------
// Con tus cuentas de tipo "Inversión" calcula cuánto tienes invertido, cuánto
// esperas ganar al año con la rentabilidad que pusiste en cada una y la
// rentabilidad media (ponderada por el dinero de cada cuenta).
// Todo se calcula en el móvil con tus datos; no se usa ningún precio de fuera.
// =============================================================================

// Tipo de las cuentas.
import type { Cuenta } from '@/features/cuentas/tipos';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';

// Resultado del resumen.
export interface ResumenInversiones {
  cuentas: Cuenta[]; // Cuentas de inversión, de mayor a menor saldo.
  total: number; // Dinero total invertido.
  gananciaAnual: number; // Ganancia esperada en un año (con la rentabilidad de cada cuenta).
  rentabilidadMedia: number | null; // Rentabilidad media ponderada en % (null si ninguna la tiene).
  aportacionMensual: number; // Suma de las aportaciones mensuales.
}

// Calcula el resumen a partir de todas las cuentas.
export function resumirInversiones(todas: Cuenta[]): ResumenInversiones {
  // Solo las de inversión, ordenadas de más a menos dinero.
  const cuentas = todas.filter((c) => c.tipo === 'inversion').sort((a, b) => b.saldo - a.saldo);
  // Total invertido.
  const total = redondear(cuentas.reduce((suma, c) => suma + c.saldo, 0));
  // Cuentas con rentabilidad esperada y saldo positivo (las que cuentan para la media).
  const conRentabilidad = cuentas.filter((c) => typeof c.rentabilidadEsperada === 'number' && c.saldo > 0);
  // Dinero de esas cuentas.
  const base = conRentabilidad.reduce((suma, c) => suma + c.saldo, 0);
  // Ganancia esperada en un año: saldo × rentabilidad de cada una.
  const gananciaAnual = redondear(conRentabilidad.reduce((suma, c) => suma + (c.saldo * (c.rentabilidadEsperada as number)) / 100, 0));
  // Rentabilidad media ponderada por el dinero (null si no hay base).
  const rentabilidadMedia = base > 0 ? Math.round((gananciaAnual / base) * 10000) / 100 : null;
  // Aportaciones mensuales de todas las cuentas de inversión.
  const aportacionMensual = redondear(cuentas.reduce((suma, c) => suma + (c.aportacionMensual ?? 0), 0));
  // Resumen.
  return { cuentas, total, gananciaAnual, rentabilidadMedia, aportacionMensual };
}
