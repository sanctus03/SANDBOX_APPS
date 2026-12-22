// =============================================================================
// TICKETS ADJUNTOS · HOOK PARA VER UNA FOTO GUARDADA
// -----------------------------------------------------------------------------
// Lee la foto cifrada, la descifra en memoria y crea una dirección temporal
// ("blob:") para dibujarla. Al dejar de verse, la dirección se libera: la foto
// en claro solo existe mientras está en pantalla.
// =============================================================================

// Estado y efectos de React.
import { useEffect, useState } from 'react';

// Leer y descifrar una foto.
import { leerTicket } from './almacenTickets';
// Dirección temporal para dibujarla y cómo liberarla.
import { crearVista, liberarVista } from './imagen';

// Resultado del hook.
export interface FotoTicket {
  uri: string | null; // Dirección para dibujar la foto (null mientras carga o si falla).
  error: boolean; // true si no se ha podido leer.
}

// Hook: devuelve la dirección de la foto con ese id (o de los bytes indicados, si es una foto nueva sin guardar).
export function useFotoTicket(id: string, bytes?: Uint8Array): FotoTicket {
  // Estado: dirección y error.
  const [foto, setFoto] = useState<FotoTicket>({ uri: null, error: false });
  // Al montar (o si cambia la foto), la preparamos.
  useEffect(() => {
    // ¿Sigue en pantalla? (para no actualizar si ya se ha ido).
    let activa = true;
    // Dirección creada (para liberarla al salir).
    let direccion: string | null = null;
    // Bytes nuevos o la foto guardada (descifrada).
    const lectura = bytes ? Promise.resolve(bytes) : leerTicket(id);
    // Cuando estén...
    lectura
      .then((leidos) => {
        // Si ya no está en pantalla o no existe, nada.
        if (!activa) return;
        // Si no existe, error.
        if (!leidos) return setFoto({ uri: null, error: true });
        // Creamos la dirección temporal.
        direccion = crearVista(leidos);
        // La mostramos.
        setFoto({ uri: direccion, error: false });
      })
      // Si no se puede descifrar, error.
      .catch(() => activa && setFoto({ uri: null, error: true }));
    // Al salir: marcamos que ya no está y liberamos la dirección.
    return () => {
      // Ya no está en pantalla.
      activa = false;
      // Liberamos la memoria.
      if (direccion) liberarVista(direccion);
    };
  }, [id, bytes]);
  // Devolvemos la foto.
  return foto;
}
