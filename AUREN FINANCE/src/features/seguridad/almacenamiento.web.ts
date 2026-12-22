// =============================================================================
// DÓNDE SE GUARDAN LOS DATOS (VERSIÓN WEB)
// -----------------------------------------------------------------------------
// En la web app los datos se guardan CIFRADOS en IndexedDB (ver
// almacenamientoCifrado.ts). Si el navegador es demasiado antiguo para cifrar,
// se guardan como antes (localStorage) para que la app siga funcionando.
// La versión para iOS y Android nativos está en almacenamiento.ts.
// =============================================================================

// Almacenamiento de siempre (en la web, localStorage).
import AsyncStorage from '@react-native-async-storage/async-storage';
// Tipo del "cajón" que espera el almacén de datos.
import type { StateStorage } from 'zustand/middleware';

// Almacenamiento cifrado.
import { crearAlmacenamientoCifrado } from './almacenamientoCifrado';
// ¿Se puede cifrar? y datos antiguos sin cifrar.
import { datosAntiguos, SEGURIDAD_DISPONIBLE } from './plataforma';

// Crea el almacenamiento de los datos de la app.
export function crearAlmacenamientoDatos(): StateStorage {
  // Navegador sin cifrado: como en la versión 1.5.
  if (!SEGURIDAD_DISPONIBLE) return AsyncStorage;
  // Almacenamiento cifrado.
  const almacenamiento = crearAlmacenamientoCifrado({ antiguos: datosAntiguos });
  // Guarda ya lo pendiente (al salir de la app no se espera).
  const guardarYa = () => {
    // Ignoramos errores (se reintentará en el siguiente cambio).
    almacenamiento.vaciar().catch(() => undefined);
  };
  // Si hay página (siempre en la web)...
  if (typeof document !== 'undefined') {
    // ...al pasar a segundo plano (cambiar de app, bloquear el móvil) guardamos.
    document.addEventListener('visibilitychange', () => {
      // Solo al ocultarse.
      if (document.visibilityState === 'hidden') guardarYa();
    });
  }
  // Al cerrar la página también guardamos.
  if (typeof window !== 'undefined') window.addEventListener('pagehide', guardarYa);
  // Devolvemos el almacenamiento.
  return almacenamiento;
}
