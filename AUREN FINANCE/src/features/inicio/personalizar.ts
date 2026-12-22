// =============================================================================
// INICIO A TU GUSTO · ¿ESTÁ ABIERTA LA HOJA DE PERSONALIZAR?
// -----------------------------------------------------------------------------
// Un estado pequeño (solo en memoria) para abrir la hoja «Personalizar Inicio»
// desde varios sitios: la pulsación larga en la pestaña Inicio, el enlace del
// final de Inicio y la opción de Ajustes.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Estado compartido.
import { create } from 'zustand';

// Estado de la hoja.
interface EstadoPersonalizar {
  abierta: boolean; // ¿Se ve la hoja?
  cerrar: () => void; // La cierra.
}

// Estado compartido de la hoja (empieza cerrada).
export const usePersonalizarInicio = create<EstadoPersonalizar>()((set) => ({
  abierta: false, // Cerrada.
  cerrar: () => set({ abierta: false }), // Cerrar.
}));

// Va a Inicio y abre la hoja.
export function abrirPersonalizarInicio(): void {
  // Pestaña Inicio.
  router.navigate('/');
  // Abrimos la hoja.
  usePersonalizarInicio.setState({ abierta: true });
}
