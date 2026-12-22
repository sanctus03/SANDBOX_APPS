// =============================================================================
// EXTRACTOS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Formas de la información que se maneja al importar el extracto de un banco.
// =============================================================================

// Tipo de movimiento (gasto o ingreso).
import type { TipoMovimiento } from '@/features/movimientos/tipos';

// Resultado de leer un PDF: su nombre y su texto línea a línea.
export interface PdfLeido {
  nombre: string; // Nombre del archivo (por ejemplo, "extracto-noviembre.pdf").
  lineas: string[]; // Texto del PDF, una entrada por línea.
}

// Un movimiento encontrado en el extracto, antes de añadirlo a la app.
export interface MovimientoExtracto {
  id: string; // Identificador provisional (para la lista de revisión).
  fecha: string; // Día del movimiento ('AAAA-MM-DD').
  concepto: string; // Texto del banco (por ejemplo, "COMPRA MERCADONA VALENCIA").
  importe: number; // Cantidad, siempre en positivo.
  tipo: TipoMovimiento; // Gasto o ingreso.
  signoSeguro: boolean; // false si no se ha podido saber con certeza si es gasto o ingreso.
  saldo: number | null; // Saldo de la cuenta tras el movimiento (si el extracto lo indica).
  categoriaId: string; // Categoría propuesta según el concepto.
  traspaso: boolean; // true si parece un traspaso entre tus cuentas (no es gasto ni ingreso).
}
