// =============================================================================
// MEZCLA A TRES BANDAS (SANDBOX: sincronización por internet)
// -----------------------------------------------------------------------------
// Funciones PURAS (no leen ni escriben nada). Para saber quién ha cambiado qué
// se comparan tres fotos de los datos:
//   - base:   lo último que este equipo y internet tenían igual;
//   - local:  lo que hay ahora en este equipo;
//   - remoto: lo que hay ahora en internet.
// Se mezcla ficha a ficha (por su id) en talleres, coches y cerrados.
// =============================================================================

// Tipos.
import type { Coche, Datos, Taller } from '@/datos/tipos';

// Texto de un valor con las claves ordenadas: dos fichas iguales dan el mismo texto aunque internet
// (jsonb) devuelva sus campos en otro orden. Los campos sin valor (undefined) no cuentan.
export function textoCanonico(valor: unknown): string {
  if (Array.isArray(valor)) return `[${valor.map(textoCanonico).join(',')}]`;
  if (valor && typeof valor === 'object') {
    const objeto = valor as Record<string, unknown>;
    const claves = Object.keys(objeto)
      .filter((clave) => objeto[clave] !== undefined)
      .sort();
    return `{${claves.map((clave) => `${JSON.stringify(clave)}:${textoCanonico(objeto[clave])}`).join(',')}}`;
  }
  return JSON.stringify(valor) ?? 'null';
}

// Fichas por id.
function porId<T extends { id: string }>(lista: T[]): Map<string, T> {
  return new Map(lista.map((ficha) => [ficha.id, ficha]));
}

// Mezcla una lista de fichas.
function mezclarLista<T extends { id: string }>(base: T[], local: T[], remoto: T[]): T[] {
  const deBase = porId(base);
  const deLocal = porId(local);
  const deRemoto = porId(remoto);
  const resultado: T[] = [];
  // Primero las de este equipo, en su orden.
  for (const [id, mia] of deLocal) {
    const antes = deBase.get(id);
    const suya = deRemoto.get(id);
    const sinTocar = antes !== undefined && textoCanonico(mia) === textoCanonico(antes);
    if (suya !== undefined) {
      // Está en los dos lados: si aquí no se ha tocado, gana internet; si se ha tocado, gana este equipo.
      resultado.push(sinTocar ? suya : mia);
    } else if (!sinTocar) {
      // No está en internet: es nueva de aquí, o allí se borró pero aquí se ha cambiado. Se conserva.
      // (Si aquí no se había tocado, es un borrado hecho en otro equipo y desaparece.)
      resultado.push(mia);
    }
  }
  // Después las que solo están en internet.
  for (const [id, suya] of deRemoto) {
    if (deLocal.has(id)) continue;
    const antes = deBase.get(id);
    // Nueva de internet, o borrada aquí pero cambiada allí: se añade. Si allí no se ha tocado, se queda borrada.
    if (antes === undefined || textoCanonico(suya) !== textoCanonico(antes)) resultado.push(suya);
  }
  return resultado;
}

// Mezcla los tres juegos de datos. Con base null (primera vez) es la unión por id: si chocan, gana local.
export function mezclar(base: Datos | null, local: Datos, remoto: Datos): Datos {
  const talleres = mezclarLista<Taller>(base?.talleres ?? [], local.talleres, remoto.talleres);
  const cerrados = mezclarLista<Coche>(base?.cerrados ?? [], local.cerrados ?? [], remoto.cerrados ?? []);
  // Un coche no puede estar a la vez en la lista y en «Cerrados»: se queda en «Cerrados».
  const yaCerrados = new Set(cerrados.map((c) => c.id));
  const coches = mezclarLista<Coche>(base?.coches ?? [], local.coches, remoto.coches).filter((c) => !yaCerrados.has(c.id));
  // Si en un equipo se borró un taller y en otro se le apuntó un coche, el taller vuelve: un coche
  // de la lista siempre tiene que tener taller (si no, no se vería).
  const idsTaller = new Set(talleres.map((t) => t.id));
  const conocidos = porId<Taller>([...(base?.talleres ?? []), ...remoto.talleres, ...local.talleres]);
  for (const coche of coches) {
    const taller = conocidos.get(coche.tallerId);
    if (taller && !idsTaller.has(taller.id)) {
      talleres.push(taller);
      idsTaller.add(taller.id);
    }
  }
  return { talleres, coches, cerrados };
}

// ¿Tienen las dos listas las mismas fichas? El ORDEN no cuenta: cada equipo conserva el suyo y, si
// contara, dos equipos con distinto orden se estarían subiendo cambios el uno al otro sin parar.
function mismasFichas(a: { id: string }[], b: { id: string }[]): boolean {
  if (a.length !== b.length) return false;
  const deB = porId(b);
  return a.every((ficha) => deB.has(ficha.id) && textoCanonico(ficha) === textoCanonico(deB.get(ficha.id)));
}

// ¿Son los mismos datos?
export function mismosDatos(a: Datos, b: Datos): boolean {
  return mismasFichas(a.talleres, b.talleres) && mismasFichas(a.coches, b.coches) && mismasFichas(a.cerrados ?? [], b.cerrados ?? []);
}

// ¿No hay nada apuntado?
export function sinDatos(datos: Datos): boolean {
  return datos.talleres.length + datos.coches.length + (datos.cerrados?.length ?? 0) === 0;
}
