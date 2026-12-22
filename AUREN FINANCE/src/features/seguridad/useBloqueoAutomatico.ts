// =============================================================================
// BLOQUEO AUTOMÁTICO AL SALIR DE LA APP
// -----------------------------------------------------------------------------
// Si hay código, vigila cuándo sales de la app (cambias de app, bloqueas el
// móvil o vas a la pantalla de inicio):
//   - Con "Al salir", se bloquea en ese mismo momento.
//   - Con 1, 5 o 15 minutos, se bloquea al volver si has estado fuera más de
//     ese tiempo.
// Mientras estás fuera devuelve true para tapar la app con una "cortina": así
// la vista previa del selector de apps del móvil no enseña tus saldos.
// En la web, AppState de React Native avisa con los cambios de visibilidad
// de la página.
// =============================================================================

// Hooks de React.
import { useEffect, useState } from 'react';
// AppState avisa al pasar a segundo plano y al volver.
import { AppState } from 'react-native';

// Estado del bloqueo.
import { useSeguridad } from './seguridad';

// Hook que bloquea la app al salir y devuelve si hay que tapar la pantalla.
export function useBloqueoAutomatico(): boolean {
  // ¿Hay código?
  const codigoActivo = useSeguridad((s) => s.codigoActivo);
  // ¿Está la app en segundo plano?
  const [fuera, setFuera] = useState(false);

  // Escuchamos los cambios de primer plano / segundo plano mientras haya código.
  useEffect(() => {
    // Sin código no hay nada que vigilar.
    if (!codigoActivo) return;
    // Momento en que se salió de la app (null = estamos dentro).
    let desde: number | null = null;
    // Nos suscribimos a los cambios.
    const suscripcion = AppState.addEventListener('change', (estado) => {
      // Tiempo elegido (en segundos) y acción de bloquear.
      const { tiempoBloqueo, bloquear } = useSeguridad.getState();
      // Volvemos a la app.
      if (estado === 'active') {
        // Quitamos la cortina.
        setFuera(false);
        // Si estuvimos fuera más del tiempo elegido, bloqueamos.
        if (desde !== null && Date.now() - desde >= tiempoBloqueo * 1000) bloquear();
        // Ya estamos dentro.
        desde = null;
        // Terminamos.
        return;
      }
      // Salimos de la app: apuntamos cuándo (solo la primera vez).
      if (desde === null) desde = Date.now();
      // Ponemos la cortina.
      setFuera(true);
      // Con "Al salir", bloqueamos ya.
      if (tiempoBloqueo === 0) bloquear();
    });
    // Al terminar, dejamos de escuchar.
    return () => suscripcion.remove();
  }, [codigoActivo]);

  // Cortina solo si hay código y estamos fuera.
  return codigoActivo && fuera;
}
