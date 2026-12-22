// =============================================================================
// TICKETS ADJUNTOS · BORRAR LAS FOTOS QUE YA NO SE USAN
// -----------------------------------------------------------------------------
// Las fotos se guardan aparte de los movimientos. Para no dejar fotos
// "huérfanas" (que ocupan sitio y siguen siendo datos tuyos), este módulo
// vigila los movimientos: cuando una foto deja de estar en alguno (se borra el
// movimiento, se quita la foto, se cargan los datos de ejemplo, se recupera
// una copia o se borra todo), su archivo cifrado se borra del dispositivo.
//
// Se activa al importarlo una vez al arrancar la app (en src/app/_layout.tsx).
// Además, al abrir la app se borran las fotos que se quedaron sin movimiento
// (por ejemplo, si se cerró la app justo entre guardar la foto y el movimiento).
// =============================================================================

// Almacén de datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Borrar fotos, ids de fotos de unos movimientos y si hay fotos en este dispositivo.
import { borrarTickets, idsDeMovimientos, guardadaEnEstaSesion, idsTicketsGuardados, TICKETS_DISPONIBLES } from './almacenTickets';

// Fotos que ya no usa ningún movimiento: las que estaban antes y no están ahora.
export function ticketsQuitados(antes: { tickets?: string[] }[], ahora: { tickets?: string[] }[]): string[] {
  // Ids que se usan ahora.
  const usados = new Set(idsDeMovimientos(ahora));
  // Ids de antes que ya no se usan (sin repetir).
  return [...new Set(idsDeMovimientos(antes))].filter((id) => !usados.has(id));
}

// Solo donde hay fotos (la web app con cifrado).
if (TICKETS_DISPONIBLES) {
  // Escuchamos cada cambio de los datos.
  useAlmacen.subscribe((estado, anterior) => {
    // Si la lista de movimientos no ha cambiado, no hay nada que mirar.
    if (estado.movimientos === anterior.movimientos) return;
    // Fotos que han dejado de usarse.
    const quitados = ticketsQuitados(anterior.movimientos, estado.movimientos);
    // Si hay alguna, la borramos (si falla, se quedará cifrada y sin usar: no es grave).
    if (quitados.length > 0) borrarTickets(quitados).catch(() => undefined);
  });
}

// Borra las fotos guardadas que no usa ningún movimiento (se llama una vez al abrir la app, con los datos cargados).
// disponibles: si hay fotos en este dispositivo (las pruebas lo fuerzan a true).
export async function limpiarTicketsHuerfanos(disponibles: boolean = TICKETS_DISPONIBLES): Promise<void> {
  // Solo donde hay fotos.
  if (!disponibles) return;
  // Intentamos (si falla, no es grave: se intentará en la próxima apertura).
  try {
    // Fotos guardadas en el dispositivo.
    const guardadas = await idsTicketsGuardados();
    // Fotos que usan los movimientos AHORA (después de leer la lista).
    const usados = new Set(idsDeMovimientos(useAlmacen.getState().movimientos));
    // Fotos que nadie usa (sin tocar las recién guardadas, que pueden estar a punto de tener movimiento).
    const sobran = guardadas.filter((id) => !usados.has(id) && !guardadaEnEstaSesion(id));
    // Las borramos.
    if (sobran.length > 0) await borrarTickets(sobran);
  } catch {
    // Nada: la foto sigue cifrada y sin usar.
  }
}
