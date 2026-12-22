// =============================================================================
// MODO PRIVADO · CIFRAS OCULTAS
// -----------------------------------------------------------------------------
// Con el modo privado encendido, todas las cifras de dinero de la app se ven
// como «•••• €» (por ejemplo, para enseñar la app a alguien o usarla en el
// metro). Se enciende con el botón del ojo de la cabecera de Inicio o en
// Ajustes, y puede encenderse solo cada vez que se abre la app.
//
// Las cifras no desaparecen de los datos: solo se dejan de mostrar. Todo pasa
// por useMoneda (src/datos/useMoneda.ts), así que basta con este interruptor
// para que se oculten en todas las pantallas y en las respuestas del asistente.
// =============================================================================

// AppState avisa cuando la app pasa a segundo plano.
import { AppState, type AppStateStatus } from 'react-native';

// Tipo de las monedas y su símbolo.
import { simboloMoneda, type CodigoMoneda } from '@/compartido/formato';
// Almacén de datos (donde está el interruptor).
import { useAlmacen } from '@/datos/almacen';

// Puntos que sustituyen a una cifra.
export const CIFRA_OCULTA = '••••';

// Importe oculto con el símbolo de la moneda: «•••• €».
export function ocultarImporte(moneda: CodigoMoneda): string {
  // Puntos y el símbolo (el símbolo no dice nada de cuánto dinero hay).
  return `${CIFRA_OCULTA} ${simboloMoneda(moneda)}`;
}

// ¿Está encendido el modo privado ahora mismo?
export function usePrivado(): boolean {
  // Leemos el interruptor del almacén.
  return useAlmacen((estado) => estado.modoPrivado);
}

// Qué hacer cuando la app cambia de estado: al irse a segundo plano, si se eligió «Ocultar las
// cifras al abrir la app», se ocultan ya (así, al volver, se ve igual que al abrirla).
export function alCambiarEstadoApp(estadoApp: AppStateStatus): void {
  // Solo al irse a segundo plano.
  if (estadoApp !== 'background') return;
  // Datos actuales.
  const datos = useAlmacen.getState();
  // Si se eligió, ocultamos las cifras.
  if (datos.privadoAlAbrir && !datos.modoPrivado) datos.cambiarModoPrivado(true);
}

// Empieza a vigilar la app (se llama una vez al arrancar, en src/app/_layout.tsx).
export function iniciarModoPrivadoAlSalir(): void {
  // Escuchamos los cambios de estado de la app.
  AppState.addEventListener('change', alCambiarEstadoApp);
}
