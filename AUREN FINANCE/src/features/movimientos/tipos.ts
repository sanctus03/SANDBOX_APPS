// =============================================================================
// MOVIMIENTOS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Un "movimiento" es cualquier gasto o ingreso concreto que el usuario apunta:
// la compra del supermercado, una cena, una paga extra, el cobro de la nómina...
// =============================================================================

// Un movimiento puede ser un gasto (sale dinero) o un ingreso (entra dinero).
export type TipoMovimiento = 'gasto' | 'ingreso';

// Información de un movimiento.
export interface Movimiento {
  id: string; // Identificador único e interno.
  tipo: TipoMovimiento; // Gasto o ingreso.
  importe: number; // Cantidad de dinero, siempre en positivo.
  fecha: string; // Día en el que ocurrió, con formato 'AAAA-MM-DD'.
  categoriaId: string; // Categoría (supermercado, ocio, nómina...).
  cuentaId: string | null; // Cuenta de la que sale o a la que llega (null = ninguna).
  nota: string; // Texto libre opcional, por ejemplo "Cena con amigos".
  // Si el movimiento es el cobro de un ingreso mensual o el pago de un gasto fijo,
  // aquí se guarda el id de ese ingreso/gasto fijo. Si es un movimiento suelto, null.
  recurrenteId: string | null;
  // Si la app creó el movimiento sola, indica el motivo. 'intereses' = intereses de una
  // cuenta remunerada (la app suma los de cada día en un único movimiento por mes).
  automatico?: 'intereses';
  // Si el movimiento se importó del extracto de un banco, 'extracto'. Estos movimientos
  // NO cambian el saldo de la cuenta (el saldo ya los incluye: es el que dice el banco).
  origen?: 'extracto';
  // Fotos del ticket o la factura (1.7): identificadores de las imágenes, que se guardan
  // aparte y cifradas en este dispositivo (ver src/features/tickets). Como mucho 3.
  tickets?: string[];
}
