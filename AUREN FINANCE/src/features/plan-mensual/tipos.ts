// =============================================================================
// PLAN MENSUAL · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Un "recurrente" es algo que se repite TODOS LOS MESES:
//   - Ingresos mensuales: el sueldo, una pensión, un alquiler que cobras...
//   - Gastos fijos: el alquiler o la hipoteca, la luz, el gimnasio, Netflix...
// Con ellos la app puede estimar el mes antes de que ocurra.
// =============================================================================

// Importamos el tipo de movimiento: un recurrente también es ingreso o gasto.
import type { TipoMovimiento } from '@/features/movimientos/tipos';

// Información de un ingreso mensual o de un gasto fijo.
export interface Recurrente {
  id: string; // Identificador único e interno.
  tipo: TipoMovimiento; // 'ingreso' (sueldo...) o 'gasto' (gasto fijo).
  nombre: string; // Nombre que le da el usuario: "Sueldo", "Alquiler piso"...
  importe: number; // Cantidad prevista cada mes.
  categoriaId: string; // Categoría para clasificarlo.
  cuentaId: string | null; // Cuenta donde se cobra o desde la que se paga.
  diaDelMes: number; // Día aproximado del mes en que se cobra o se paga (1 a 31).
  // Si el gasto fijo se creó desde una suscripción detectada (1.7), la clave de su comercio
  // («netflix»): así la app reconoce sus cargos y avisa si sube de precio.
  comercio?: string;
}
