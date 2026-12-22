// =============================================================================
// PRECARGAR LAS PESTAÑAS EN LOS RATOS LIBRES
// -----------------------------------------------------------------------------
// Al abrir la app solo se dibuja Inicio. Poco después, cuando el móvil está
// desocupado, se preparan una a una las demás pestañas (ocultas y con la
// prioridad más baja, ver PestanaCongelable). Así, al tocarlas la primera vez
// aparecen al momento en lugar de tardar en construirse.
//   - Se prepara una pestaña por cada rato libre (nunca todas de golpe).
//   - Orden: las que más se usan primero.
//   - Si el usuario toca algo mientras tanto, lo suyo va antes (lo oculto
//     tiene siempre la prioridad más baja).
// =============================================================================

// useEffect arranca la precarga al montar las pestañas.
import { useEffect } from 'react';
// router.prefetch prepara una pantalla sin abrirla.
import { router } from 'expo-router';

// Pestañas a preparar, de la más usada a la menos.
const PESTANAS = ['/movimientos', '/resumen', '/plan', '/configuracion'] as const;
// Espera inicial (ms) para no competir con el primer dibujo de Inicio.
const ESPERA_INICIAL = 600;

// Pide al navegador un rato libre (o, si no sabe, espera un poco) y ejecuta la tarea.
function enRatoLibre(tarea: () => void): () => void {
  // requestIdleCallback existe en los navegadores modernos (no en Safari antiguo ni en el móvil nativo).
  const pedir = (globalThis as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  // Cancelación correspondiente.
  const cancelar = (globalThis as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
  // Con rato libre: como mucho espera 2 segundos.
  if (pedir && cancelar) {
    // Pedimos el rato libre.
    const id = pedir(tarea, { timeout: 2000 });
    // Devolvemos cómo cancelarlo.
    return () => cancelar(id);
  }
  // Sin rato libre: un pequeño retraso.
  const id = setTimeout(tarea, 250);
  // Devolvemos cómo cancelarlo.
  return () => clearTimeout(id);
}

// Hook: precarga las pestañas una a una en los ratos libres.
export function usePrecargarPestanas(): void {
  // Al montar la barra de pestañas.
  useEffect(() => {
    // Cancelación de lo que esté pendiente.
    let cancelarPendiente: () => void = () => {};
    // ¿Se ha desmontado? (para no seguir precargando).
    let terminado = false;
    // Prepara la pestaña número "indice" y programa la siguiente.
    const siguiente = (indice: number) => {
      // Si ya no hace falta o no quedan, paramos.
      if (terminado || indice >= PESTANAS.length) return;
      // Esperamos un rato libre.
      cancelarPendiente = enRatoLibre(() => {
        // Preparamos la pestaña (oculta).
        router.prefetch(PESTANAS[indice]);
        // Y pasamos a la siguiente en el próximo rato libre.
        siguiente(indice + 1);
      });
    };
    // Empezamos tras la espera inicial.
    const inicio = setTimeout(() => siguiente(0), ESPERA_INICIAL);
    // Al desmontar, cancelamos todo.
    return () => {
      // Marcamos como terminado.
      terminado = true;
      // Cancelamos la espera inicial.
      clearTimeout(inicio);
      // Y el rato libre pendiente.
      cancelarPendiente();
    };
  }, []);
}
