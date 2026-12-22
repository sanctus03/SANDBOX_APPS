// =============================================================================
// INICIO · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones "puras" que preparan los datos de la página de Inicio: qué parte
// del dinero hay en cada cuenta, cuánto dinero hay en cuentas en negativo y
// cómo evolucionaría el dinero total con la previsión de cada cuenta.
// No dependen de la pantalla, así que se pueden probar con tests automáticos.
// =============================================================================

// Importamos la función que redondea a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos el tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Previsión de cada cuenta (intereses o rentabilidad, aportaciones e IRPF).
import { previsionDeCuenta, type PuntoPrevision } from '@/features/prevision/calculos';

// Una cuenta junto con la parte del dinero total que representa.
export interface PorcionCuenta {
  cuenta: Cuenta; // La cuenta.
  proporcion: number; // Parte del dinero (de 0 a 1). Las cuentas en negativo valen 0.
}

// Suma solo los saldos positivos (el dinero que realmente tienes en las cuentas).
export function dineroPositivo(cuentas: Cuenta[]): number {
  // Recorremos las cuentas sumando su saldo solo si es mayor que cero.
  const total = cuentas.reduce((acumulado, cuenta) => acumulado + Math.max(0, cuenta.saldo), 0);
  // Redondeamos a céntimos.
  return redondear(total);
}

// Suma solo los saldos negativos (por ejemplo, una tarjeta de crédito). Devuelve un número ≤ 0.
export function dineroNegativo(cuentas: Cuenta[]): number {
  // Recorremos las cuentas sumando su saldo solo si es menor que cero.
  const total = cuentas.reduce((acumulado, cuenta) => acumulado + Math.min(0, cuenta.saldo), 0);
  // Redondeamos a céntimos.
  return redondear(total);
}

// Ordena las cuentas de más a menos dinero y calcula qué parte del total tiene cada una.
// Las proporciones se calculan sobre el dinero positivo, así que siempre suman 1 (el 100 %).
export function repartoPorCuenta(cuentas: Cuenta[]): PorcionCuenta[] {
  // Dinero total en positivo (la base para calcular los porcentajes).
  const positivo = dineroPositivo(cuentas);
  // Devolvemos la lista ordenada con su proporción.
  return (
    // Copiamos la lista con [...cuentas] para no cambiar el orden de la original.
    [...cuentas]
      // Ordenamos de mayor a menor saldo.
      .sort((a, b) => b.saldo - a.saldo)
      // Añadimos a cada cuenta la parte del total que representa.
      .map((cuenta) => ({
        cuenta, // La cuenta.
        proporcion: positivo > 0 ? Math.max(0, cuenta.saldo) / positivo : 0, // Su parte (0 si no hay dinero).
      }))
  );
}

// -----------------------------------------------------------------------------
// Evolución prevista del dinero total
// -----------------------------------------------------------------------------
// Al tocar el bloque del dinero total se ve cómo evolucionaría con la previsión
// de las cuentas remuneradas (TAE) y de inversión (rentabilidad esperada).
// Las demás cuentas se quedan con su saldo de hoy (y sus aportaciones, si las tienen).

// Evolución del total mes a mes.
export interface EvolucionDinero {
  meses: number[]; // Meses desde hoy (0 = hoy).
  total: number[]; // Dinero total previsto (tras el IRPF de las cuentas que lo descuentan).
  sinRendimiento: number[]; // Lo que habría sin intereses ni rentabilidad (solo saldos y aportaciones).
  ganancia: number[]; // Ganado con intereses y rentabilidad hasta ese mes (tras IRPF).
}

// Calcula la evolución del dinero total durante "meses" meses.
export function evolucionDinero(cuentas: Cuenta[], meses: number): EvolucionDinero {
  // Previsión de cada cuenta (las que no tienen rentabilidad crecen solo con sus aportaciones).
  const previsiones = cuentas.map((cuenta) => previsionDeCuenta(cuenta, meses));
  // Lista de meses: 0, 1, 2... meses.
  const lista = Array.from({ length: meses + 1 }, (_, i) => i);
  // Suma de un dato de todas las cuentas en el mes "i".
  const sumar = (i: number, dato: (p: PuntoPrevision, saldoHoy: number) => number) =>
    redondear(previsiones.reduce((suma, puntos, c) => suma + dato(puntos[i], cuentas[c].saldo), 0));
  // Resultado.
  return {
    meses: lista, // Meses.
    total: lista.map((i) => sumar(i, (p) => p.saldoNeto)), // Total previsto tras IRPF.
    sinRendimiento: lista.map((i) => sumar(i, (p, saldoHoy) => saldoHoy + p.aportado)), // Saldo + aportaciones.
    ganancia: lista.map((i) => sumar(i, (p) => p.rendimiento - p.impuestos)), // Lo ganado.
  };
}
