// =============================================================================
// DÓNDE SE GUARDAN LOS DATOS (VERSIÓN iOS Y ANDROID NATIVOS)
// -----------------------------------------------------------------------------
// En la app nativa los datos se guardan, como siempre, en AsyncStorage (el
// almacenamiento privado de la app). La versión web, cifrada, está en
// almacenamiento.web.ts.
// =============================================================================

// Almacenamiento privado de la app.
import AsyncStorage from '@react-native-async-storage/async-storage';
// Tipo del "cajón" que espera el almacén de datos.
import type { StateStorage } from 'zustand/middleware';

// Crea el almacenamiento de los datos de la app.
export function crearAlmacenamientoDatos(): StateStorage {
  // AsyncStorage tal cual.
  return AsyncStorage;
}
