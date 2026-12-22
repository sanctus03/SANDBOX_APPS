// =============================================================================
// PESTAÑA CONGELABLE
// -----------------------------------------------------------------------------
// Envuelve cada pestaña de la barra inferior. Mientras NO se está viendo:
//   - Se "congela": no se vuelve a dibujar aunque cambien los datos (por
//     ejemplo, al apuntar un gasto o importar un extracto solo se redibuja la
//     pestaña que tienes delante). Al volver a ella se pone al día de una vez.
//   - Se saca de la página (no ocupa sitio ni trabajo al desplazar en otra).
// Si la pestaña se ha "precargado" sin abrirla (ver usePrecargarPestanas), se
// dibuja con la prioridad más baja, cuando el móvil no tiene nada que hacer,
// así que el primer toque en ella es casi instantáneo.
//
// Usa <Activity> de React (modo "hidden" = oculta y congelada). Antes (1.6) se
// pedía "freezeOnBlur" al navegador de pestañas, pero la versión actual de
// Expo Router lo ignora: las pestañas ocultas se redibujaban igualmente.
// =============================================================================

// Activity congela y oculta una parte de la app; ReactNode es "algo que se dibuja".
import { Activity, type ReactNode } from 'react';
// ¿Es esta pestaña la que se está viendo?
import { useIsFocused } from 'expo-router';

// Componente que envuelve una pestaña.
export function PestanaCongelable({ children }: { children: ReactNode }) {
  // true mientras la pestaña está delante.
  const enfocada = useIsFocused();
  // Visible y viva si está delante; oculta y congelada si no.
  return <Activity mode={enfocada ? 'visible' : 'hidden'}>{children}</Activity>;
}
