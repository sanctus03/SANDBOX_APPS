// Pruebas de la mezcla a tres bandas de la sincronización.
import { mezclar, mismosDatos, sinDatos } from './mezcla';
import type { Coche, Datos, Taller } from '@/datos/tipos';

// Fichas mínimas.
const taller = (id: string, nombre = id): Taller => ({ id, nombre, telefono: '' });
const coche = (id: string, modelo = 'A', tallerId = 't'): Coche => ({ id, tallerId, siniestros: [], modelo, matricula: id, taxiDiaLibre: '', fechaEntrada: '', fechaCita: '', estado: '', observaciones: '', creado: '' });
const datos = (coches: Coche[] = [], cerrados: Coche[] = [], talleres: Taller[] = [taller('t')]): Datos => ({ talleres, coches, cerrados });
const modelos = (d: Datos) => d.coches.map((c) => `${c.id}:${c.modelo}`);

describe('fichas que están en los tres', () => {
  const base = datos([coche('1')]);
  it('si aquí no se ha tocado, gana internet', () => {
    expect(modelos(mezclar(base, base, datos([coche('1', 'B')])))).toEqual(['1:B']);
  });
  it('si internet no ha cambiado, gana lo de aquí', () => {
    expect(modelos(mezclar(base, datos([coche('1', 'B')]), base))).toEqual(['1:B']);
  });
  it('si han cambiado los dos, gana lo de aquí', () => {
    expect(modelos(mezclar(base, datos([coche('1', 'B')]), datos([coche('1', 'C')])))).toEqual(['1:B']);
  });
});

describe('fichas nuevas', () => {
  it('en los dos lados y no en la base: gana lo de aquí', () => {
    expect(modelos(mezclar(datos(), datos([coche('1', 'B')]), datos([coche('1', 'C')])))).toEqual(['1:B']);
  });
  it('solo en un lado: se añade; primero el orden de aquí y luego lo de internet', () => {
    expect(modelos(mezclar(datos(), datos([coche('2'), coche('1')]), datos([coche('3'), coche('1')])))).toEqual(['2:A', '1:A', '3:A']);
  });
  it('sin base es la unión por id (lo de aquí gana si chocan)', () => {
    expect(modelos(mezclar(null, datos([coche('1', 'B')]), datos([coche('1', 'C'), coche('2')])))).toEqual(['1:B', '2:A']);
  });
});

describe('borrados', () => {
  const base = datos([coche('1')]);
  it('borrado en internet y sin tocar aquí: se borra', () => {
    expect(mezclar(base, base, datos()).coches).toEqual([]);
  });
  it('borrado en internet pero cambiado aquí: se conserva', () => {
    expect(modelos(mezclar(base, datos([coche('1', 'B')]), datos()))).toEqual(['1:B']);
  });
  it('borrado aquí y sin tocar en internet: se borra', () => {
    expect(mezclar(base, datos(), base).coches).toEqual([]);
  });
  it('borrado aquí pero cambiado en internet: se conserva', () => {
    expect(modelos(mezclar(base, datos(), datos([coche('1', 'C')])))).toEqual(['1:C']);
  });
  it('borrado en los dos: se borra', () => {
    expect(mezclar(base, datos(), datos()).coches).toEqual([]);
  });
});

describe('reglas entre listas', () => {
  it('cerrado en un equipo y cambiado en otro: se queda en cerrados', () => {
    const base = datos([coche('1')]);
    const r = mezclar(base, datos([coche('1', 'B')]), datos([], [coche('1')]));
    expect(r.coches).toEqual([]);
    expect(r.cerrados?.map((c) => c.id)).toEqual(['1']);
  });
  it('reabrir un coche se respeta', () => {
    const base = datos([], [coche('1')]);
    const r = mezclar(base, datos([coche('1')]), base);
    expect(r.coches).toHaveLength(1);
    expect(r.cerrados).toEqual([]);
  });
  it('los talleres se mezclan igual', () => {
    const base = datos([], [], [taller('t'), taller('v')]);
    const r = mezclar(base, datos([], [], [taller('t', 'NUEVO'), taller('v')]), datos([], [], [taller('t'), taller('w')]));
    expect(r.talleres.map((t) => t.nombre)).toEqual(['NUEVO', 'w']);
  });
  it('un taller borrado en un equipo vuelve si en otro se le ha apuntado un coche', () => {
    const base = datos();
    const r = mezclar(base, datos([], [], []), datos([coche('1')]));
    expect(r.coches).toHaveLength(1);
    expect(r.talleres.map((t) => t.id)).toEqual(['t']);
  });
});

describe('comparar', () => {
  it('no cuenta el orden de las fichas ni el de sus campos', () => {
    const { id, ...resto } = coche('1');
    expect(mismosDatos(datos([coche('1'), coche('2')]), datos([coche('2'), { ...resto, id }]))).toBe(true);
    expect(mismosDatos(datos([coche('1')]), datos([coche('1', 'B')]))).toBe(false);
  });
  it('sabe si no hay nada', () => {
    expect(sinDatos({ talleres: [], coches: [] })).toBe(true);
    expect(sinDatos(datos())).toBe(false);
  });
});
