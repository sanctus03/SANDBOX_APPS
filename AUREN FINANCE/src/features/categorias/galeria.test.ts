// Pruebas automáticas de la galería de iconos de las categorías propias.

// Categorías de la app.
import { CATEGORIAS, type Categoria } from '@/features/movimientos/categorias';
// Funciones a probar.
import { crearIdCategoria, GALERIA_ICONOS, iconosLibres, limpiarNombre, nombreRepetido } from './galeria';

// Iconos libres.
describe('iconosLibres', () => {
  // No ofrece iconos que ya usa otra categoría.
  test('quita los iconos en uso', () => {
    // Una categoría propia con el icono +18.
    const propia: Categoria = { id: 'propia-1', nombre: 'Fiestas', icono: 'mi:18-up-rating', color: '#DC2626', tipo: 'gasto', propia: true };
    // Libres con esa categoría creada.
    const libres = iconosLibres([...CATEGORIAS, propia]);
    // El +18 ya no está libre.
    expect(libres).not.toContain('mi:18-up-rating');
    // Ningún icono libre lo usa otra categoría.
    expect(libres.every((icono) => !CATEGORIAS.some((c) => c.icono === icono))).toBe(true);
  });
  // Al editar una categoría, su propio icono sí se ofrece.
  test('ofrece el icono de la categoría que se edita', () => {
    // Categoría con el icono +18.
    const propia: Categoria = { id: 'propia-1', nombre: 'Fiestas', icono: 'mi:18-up-rating', color: '#DC2626', tipo: 'gasto', propia: true };
    // Editándola, el +18 está libre.
    expect(iconosLibres([...CATEGORIAS, propia], propia)).toContain('mi:18-up-rating');
  });
  // La galería no repite iconos.
  test('la galería no tiene iconos repetidos', () => {
    // Mismo número de iconos sin repetir.
    expect(new Set(GALERIA_ICONOS).size).toBe(GALERIA_ICONOS.length);
  });
});

// Nombres.
test('limpia el nombre y detecta repetidos', () => {
  // Espacios de más.
  expect(limpiarNombre('  Mis   fiestas ')).toBe('Mis fiestas');
  // "supermercado" ya existe como gasto.
  expect(nombreRepetido(CATEGORIAS, ' supermercado', 'gasto')).toBe(true);
  // Como ingreso no existe.
  expect(nombreRepetido(CATEGORIAS, 'Supermercado', 'ingreso')).toBe(false);
});

// Ids.
test('los ids de las categorías propias empiezan por "propia-"', () => {
  // Prefijo.
  expect(crearIdCategoria().startsWith('propia-')).toBe(true);
});
