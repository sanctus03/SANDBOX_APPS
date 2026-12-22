// =============================================================================
// COPIA EN LA NUBE · UNA COPIA POR DÍA Y SOLO LAS ÚLTIMAS
// -----------------------------------------------------------------------------
// Cada día se usa un archivo con la fecha en el nombre
// (auren-finance-copia-2026-12-03.json): los cambios de un mismo día lo
// sustituyen, y al día siguiente empieza otro. Así, si una copia sale mal (o
// borras algo sin querer), puedes volver a la de un día anterior.
//
// Para no llenar tu nube se guardan solo las últimas copias (7 por defecto).
// Se cuentan copias, no días: si no abres la app en un mes, siguen quedando 7.
// =============================================================================

// Nombre del archivo de copia de un día (el mismo que usa la copia manual).
import { nombreArchivoCopia } from '@/features/copia-seguridad/copia';

// Número de copias que se guardan en la nube.
export const COPIAS_A_GUARDAR = 7;
// Forma del nombre de una copia: auren-finance-copia-AAAA-MM-DD.json (se guarda la fecha).
const PATRON_COPIA = /^auren-finance-copia-(\d{4}-\d{2}-\d{2})\.json$/i;

// Ruta en la nube de la copia del día de "ahora" (dentro de la carpeta de la app).
export function rutaCopiaDelDia(ahora: Date): string {
  // Barra inicial + nombre del archivo del día.
  return `/${nombreArchivoCopia(ahora)}`;
}

// Fecha (AAAA-MM-DD) de un nombre de copia, o null si el archivo no es una copia.
export function fechaDeCopia(nombre: string): string | null {
  // Comprobamos la forma del nombre.
  const coincidencia = PATRON_COPIA.exec(nombre);
  // Devolvemos la fecha o null.
  return coincidencia ? coincidencia[1] : null;
}

// Ordena los nombres de copias de la más reciente a la más antigua (ignora los demás archivos).
export function copiasOrdenadas(nombres: string[]): string[] {
  // Nos quedamos solo con las copias.
  return nombres
    .filter((nombre) => fechaDeCopia(nombre) !== null) // Solo copias.
    .sort((a, b) => (fechaDeCopia(b) as string).localeCompare(fechaDeCopia(a) as string)); // Más reciente primero.
}

// La copia más reciente (o null si no hay ninguna).
export function copiaMasReciente(nombres: string[]): string | null {
  // La primera de la lista ordenada.
  return copiasOrdenadas(nombres)[0] ?? null;
}

// Copias que sobran (las más antiguas, a partir de la número "guardar").
export function copiasQueSobran(nombres: string[], guardar = COPIAS_A_GUARDAR): string[] {
  // Siempre se guarda al menos una.
  const cuantas = Math.max(1, guardar);
  // Todo lo que queda después de las "cuantas" más recientes.
  return copiasOrdenadas(nombres).slice(cuantas);
}
