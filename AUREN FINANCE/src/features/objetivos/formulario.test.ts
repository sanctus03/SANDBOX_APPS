// =============================================================================
// PRUEBAS AUTOMÁTICAS · REGLAS DEL FORMULARIO DE OBJETIVOS
// -----------------------------------------------------------------------------
// Comprueban qué se escribe bien y qué no en un objetivo de ahorro, y que al
// editar se conserva lo que el formulario no enseña (id, hitos, creación y lo
// apartado a mano cuando el dinero pasa a una cuenta).
// =============================================================================

// Funciones a probar.
import { prepararObjetivo, type CamposObjetivo } from './formulario';
// Tipo y límites de los objetivos.
import { LARGO_NOMBRE_OBJETIVO, META_MAXIMA, type Objetivo } from './tipos';

// Día de "hoy" en las pruebas.
const HOY = '2026-12-03';
// Id para los objetivos nuevos.
const nuevoId = () => 'nuevo-1';

// Campos de un objetivo bien escrito (con los cambios que se pidan).
function campos(cambios: Partial<CamposObjetivo> = {}): CamposObjetivo {
  // Viaje a Japón: 3.000 € para dentro de un año, apuntado a mano.
  return { nombre: 'Viaje a Japón', meta: '3000', conFecha: true, fecha: '2027-12-01', cuentaId: null, ahorrado: '', icono: 'airplane', color: '#0891B2', ...cambios };
}

// Objetivo ya guardado (para editarlo).
const EXISTENTE: Objetivo = {
  id: 'o1', nombre: 'Coche', icono: 'car-sport', color: '#0891B2', meta: 8000, fecha: null, cuentaId: null, ahorrado: 1200, hito: 25, creado: '2026-06-01',
};

describe('prepararObjetivo', () => {
  // Uno nuevo bien escrito.
  test('prepara un objetivo nuevo', () => {
    // Preparado.
    const { objetivo, errores } = prepararObjetivo(campos({ nombre: '  Viaje   a Japón ', ahorrado: '250,50' }), null, HOY, nuevoId);
    // Sin errores.
    expect(errores).toEqual({ nombre: null, meta: null, ahorrado: null, fecha: null });
    // Con id nuevo, nombre limpio, lo apartado a mano y creado hoy.
    expect(objetivo).toEqual({
      id: 'nuevo-1', nombre: 'Viaje a Japón', icono: 'airplane', color: '#0891B2', meta: 3000, fecha: '2027-12-01', cuentaId: null, ahorrado: 250.5, hito: 0, creado: HOY,
    });
  });

  // Errores de cada campo.
  test('marca los campos mal escritos', () => {
    // Nombre vacío, meta 0, apartado negativo y fecha pasada.
    const { objetivo, errores } = prepararObjetivo(campos({ nombre: '   ', meta: '0', ahorrado: '-5', fecha: '2026-12-02' }), null, HOY, nuevoId);
    // Sin objetivo.
    expect(objetivo).toBeNull();
    // Los cuatro errores.
    expect(Object.values(errores).every((e) => typeof e === 'string')).toBe(true);
    // Meta por encima del máximo.
    expect(prepararObjetivo(campos({ meta: String(META_MAXIMA + 1) }), null, HOY, nuevoId).errores.meta).not.toBeNull();
    // Sin fecha límite, la fecha pasada no importa.
    expect(prepararObjetivo(campos({ conFecha: false, fecha: '2020-01-01' }), null, HOY, nuevoId).objetivo?.fecha).toBeNull();
  });

  // En una cuenta no se mira lo apartado a mano.
  test('con el dinero en una cuenta ignora lo apartado a mano', () => {
    // Apartado mal escrito, pero en una cuenta.
    const { objetivo, errores } = prepararObjetivo(campos({ cuentaId: 'c1', ahorrado: 'abc' }), null, HOY, nuevoId);
    // Sin error y con 0 apartado.
    expect(errores.ahorrado).toBeNull();
    expect(objetivo?.ahorrado).toBe(0);
  });

  // Al editar se conserva lo que no se ve.
  test('al editar conserva el id, los hitos, la creación y lo apartado', () => {
    // Pasamos el coche a una cuenta.
    const { objetivo } = prepararObjetivo(campos({ nombre: 'Coche', meta: '9000', cuentaId: 'c1' }), EXISTENTE, HOY, nuevoId);
    // Mismo id, hito y creación; lo apartado a mano se guarda por si vuelve a mano.
    expect(objetivo).toMatchObject({ id: 'o1', meta: 9000, cuentaId: 'c1', ahorrado: 1200, hito: 25, creado: '2026-06-01' });
  });

  // Nombre largo.
  test('recorta los nombres demasiado largos', () => {
    // Nombre de 100 letras.
    const { objetivo } = prepararObjetivo(campos({ nombre: 'a'.repeat(100) }), null, HOY, nuevoId);
    // Recortado al máximo.
    expect(objetivo?.nombre).toHaveLength(LARGO_NOMBRE_OBJETIVO);
  });
});
