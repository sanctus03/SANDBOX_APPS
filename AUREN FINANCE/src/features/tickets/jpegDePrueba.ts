// =============================================================================
// TICKETS ADJUNTOS · JPEG DE PRUEBA (SOLO PARA LAS PRUEBAS AUTOMÁTICAS)
// -----------------------------------------------------------------------------
// Crea los bytes de un JPEG mínimo con la cabecera que mira la app (el ancho y
// el alto) y un comentario con un texto reconocible, para comprobar que se
// guarda cifrado. No es una imagen que se pueda dibujar: solo la usan las
// pruebas (tickets.test.ts y copia.test.ts).
// =============================================================================

// Bytes de un JPEG de prueba de ancho × alto píxeles con un texto dentro.
export function jpegDePrueba(ancho = 800, alto = 600, texto = 'TICKET-DE-PRUEBA'): Uint8Array {
  // Texto como bytes.
  const comentario = new TextEncoder().encode(texto);
  // Partes del archivo.
  const partes = [
    [0xff, 0xd8], // Inicio de la imagen.
    [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00], // Cabecera JFIF.
    [0xff, 0xc0, 0x00, 0x0b, 0x08, alto >> 8, alto & 0xff, ancho >> 8, ancho & 0xff, 0x01, 0x01, 0x11, 0x00], // SOF0: alto y ancho.
    [0xff, 0xfe, (comentario.length + 2) >> 8, (comentario.length + 2) & 0xff, ...comentario], // Comentario con el texto.
    [0xff, 0xd9], // Fin de la imagen.
  ];
  // Juntamos todo.
  return new Uint8Array(partes.flat());
}
