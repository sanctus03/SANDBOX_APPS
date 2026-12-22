// =============================================================================
// COPIA EN LA NUBE · ABRIR AJUSTES AL VOLVER DE DROPBOX
// -----------------------------------------------------------------------------
// Al volver de la página de Dropbox, la app se abre por la portada (Inicio).
// Este hook la lleva a Ajustes para que veas enseguida si se ha conectado
// (o, en un móvil nuevo, la oferta de recuperar tu última copia).
// Se usa una sola vez, desde el arranque de la app (src/app/_layout.tsx).
// =============================================================================

// Navegación y estado de la navegación principal.
import { router, useRootNavigationState } from 'expo-router';
// useEffect ejecuta código cuando cambian ciertos valores.
import { useEffect } from 'react';

// Estado de la copia en la nube.
import { useCopiaNube } from './copiaAutomatica';

// listo: true cuando la app ya enseña sus pantallas (datos cargados y desbloqueada).
export function useVueltaDropbox(listo: boolean): void {
  // ¿Venimos de Dropbox?
  const vieneDeDropbox = useCopiaNube((estado) => estado.vieneDeDropbox);
  // Estado de la navegación principal (tiene "key" cuando ya está lista para navegar).
  const navegacion = useRootNavigationState();
  // Clave de la navegación (undefined mientras se prepara).
  const navegacionLista = navegacion?.key;

  // Cuando todo esté listo, vamos a Ajustes (una sola vez).
  useEffect(() => {
    // Hace falta venir de Dropbox, tener las pantallas y la navegación lista.
    if (!listo || !vieneDeDropbox || !navegacionLista) return;
    // Ya no venimos de Dropbox (para no repetirlo).
    useCopiaNube.setState({ vieneDeDropbox: false });
    // Abrimos Ajustes.
    router.navigate('/configuracion');
  }, [listo, vieneDeDropbox, navegacionLista]);
}
