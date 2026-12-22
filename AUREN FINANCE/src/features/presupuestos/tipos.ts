// =============================================================================
// PRESUPUESTOS POR CATEGORÍA · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Un "presupuesto" es un límite al mes, opcional, para una categoría de gasto:
// por ejemplo, 200 € al mes para restaurantes. La app muestra en Resumen cómo
// vas en cada una y avisa en Movimientos al pasar del 80 % y del 100 %.
// Es una ayuda extra: no cambia la capacidad de gasto que calcula la app.
// =============================================================================

// Límite al mes de una categoría de gasto.
export interface Presupuesto {
  categoriaId: string; // Categoría de gasto (supermercado, restaurantes...).
  limite: number; // Dinero máximo al mes (siempre mayor que 0).
}

// Proporción a partir de la cual se avisa de que te acercas al límite (80 %).
export const UMBRAL_AVISO = 0.8;
