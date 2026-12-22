// =============================================================================
// PRUEBAS AUTOMÁTICAS · MODO PRIVADO
// -----------------------------------------------------------------------------
// Comprueban que las cifras se ocultan con «•••• €», que «Ocultar las cifras
// al abrir la app» las oculta ya y al volver a la app, y que al bloquearse la
// app (con código) vuelven a ocultarse si se eligió.
// =============================================================================

// Almacén de datos.
import { DATOS_INICIALES, useAlmacen } from '@/datos/almacen';
// Estado del bloqueo.
import { useSeguridad } from '@/features/seguridad/seguridad';
// Funciones a probar.
import { alCambiarEstadoApp, CIFRA_OCULTA, ocultarImporte } from './privacidad';

// Antes de cada prueba: datos vacíos y cifras a la vista.
beforeEach(() => {
  // Datos iniciales, sin modo privado.
  useAlmacen.setState({ ...DATOS_INICIALES, modoPrivado: false });
});

// Cifra oculta.
describe('ocultarImporte', () => {
  // Puntos y el símbolo de la moneda.
  test('devuelve puntos con el símbolo de la moneda', () => {
    // Euros.
    expect(ocultarImporte('EUR')).toBe(`${CIFRA_OCULTA} €`);
    // No contiene ninguna cifra.
    expect(ocultarImporte('USD')).not.toMatch(/\d/);
  });
});

// Interruptores.
describe('interruptores del modo privado', () => {
  // Encender "al abrir" también oculta ya.
  test('«al abrir» oculta las cifras en el momento', () => {
    // Lo encendemos.
    useAlmacen.getState().cambiarPrivadoAlAbrir(true);
    // Las cifras ya están ocultas.
    expect(useAlmacen.getState().modoPrivado).toBe(true);
    // Apagarlo no vuelve a mostrar las cifras (eso se hace con el ojo).
    useAlmacen.getState().cambiarPrivadoAlAbrir(false);
    // Siguen ocultas.
    expect(useAlmacen.getState().modoPrivado).toBe(true);
  });

  // Al irse a segundo plano.
  test('al salir de la app se ocultan si se eligió', () => {
    // Elegido "al abrir", pero las cifras se mostraron a mano.
    useAlmacen.setState({ privadoAlAbrir: true, modoPrivado: false });
    // La app sigue en primer plano: nada cambia.
    alCambiarEstadoApp('active');
    // Siguen a la vista.
    expect(useAlmacen.getState().modoPrivado).toBe(false);
    // La app se va a segundo plano.
    alCambiarEstadoApp('background');
    // Ya están ocultas.
    expect(useAlmacen.getState().modoPrivado).toBe(true);
  });

  // Sin elegirlo, salir no cambia nada.
  test('sin «al abrir», salir no oculta nada', () => {
    // La app se va a segundo plano.
    alCambiarEstadoApp('background');
    // Siguen a la vista.
    expect(useAlmacen.getState().modoPrivado).toBe(false);
  });

  // Al bloquearse con código.
  test('al bloquearse la app se ocultan si se eligió', () => {
    // Elegido "al abrir", cifras a la vista.
    useAlmacen.setState({ privadoAlAbrir: true, modoPrivado: false });
    // La app está abierta...
    useSeguridad.setState({ estado: 'abierta' });
    // ...y se bloquea.
    useSeguridad.setState({ estado: 'bloqueada' });
    // Las cifras se han ocultado.
    expect(useAlmacen.getState().modoPrivado).toBe(true);
  });
});
