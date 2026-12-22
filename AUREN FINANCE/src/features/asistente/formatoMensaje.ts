// =============================================================================
// ASISTENTE · NEGRITAS DE LOS MENSAJES
// -----------------------------------------------------------------------------
// Las respuestas marcan lo importante entre dobles asteriscos: "te quedan
// **300 €**". Esta función parte el texto en trozos normales y en negrita para
// dibujarlos. Los saltos de línea se conservan tal cual.
// =============================================================================

// Un trozo del mensaje.
export interface Trozo {
  texto: string; // Texto del trozo.
  negrita: boolean; // true si va en negrita.
}

// Parte el texto en trozos normales y en negrita.
export function partirNegritas(texto: string): Trozo[] {
  // Resultado.
  const trozos: Trozo[] = [];
  // Partimos por "**": los trozos impares quedan entre asteriscos (negrita).
  const partes = texto.split('**');
  // Si el número de "**" es impar, el último no se cerró: lo tratamos como texto normal.
  const sinCerrar = partes.length % 2 === 0;
  // Recorremos los trozos.
  partes.forEach((parte, posicion) => {
    // Los vacíos no aportan nada.
    if (!parte) return;
    // Negrita si está en posición impar (salvo el último sin cerrar).
    const negrita = posicion % 2 === 1 && !(sinCerrar && posicion === partes.length - 1);
    // Si es el último sin cerrar, devolvemos sus asteriscos para no perderlos.
    const textoTrozo = sinCerrar && posicion === partes.length - 1 ? `**${parte}` : parte;
    // Lo añadimos.
    trozos.push({ texto: textoTrozo, negrita });
  });
  // Devolvemos los trozos.
  return trozos;
}
