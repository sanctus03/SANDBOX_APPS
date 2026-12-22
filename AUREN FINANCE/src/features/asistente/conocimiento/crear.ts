// =============================================================================
// ASISTENTE · AYUDA PARA ESCRIBIR LA BASE DE CONOCIMIENTO
// -----------------------------------------------------------------------------
// Cada archivo de esta carpeta reúne las dudas de un tema. Con conTema() no hace
// falta repetir el tema en cada entrada.
// =============================================================================

// Tipos del asistente.
import type { Entrada, Tema } from '../tipos';

// Una entrada sin el tema (se añade con conTema).
export type EntradaSinTema = Omit<Entrada, 'tema'>;

// Añade el tema a todas las entradas de una lista.
export function conTema(tema: Tema, lista: EntradaSinTema[]): Entrada[] {
  // Copiamos cada entrada con su tema.
  return lista.map((entrada) => ({ ...entrada, tema }));
}
