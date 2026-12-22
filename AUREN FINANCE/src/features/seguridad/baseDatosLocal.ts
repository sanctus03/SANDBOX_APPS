// =============================================================================
// BASE DE DATOS LOCAL (VERSIÓN EN MEMORIA)
// -----------------------------------------------------------------------------
// Misma forma que la versión web (baseDatosLocal.web.ts), pero guarda en la
// memoria. La usan las pruebas automáticas. En iOS y Android nativos el cifrado
// aún no está activo (ver plataforma.ts), así que en la práctica no guarda nada
// importante: los datos de la app nativa siguen en AsyncStorage.
// =============================================================================

// En memoria siempre "hay" base de datos.
export const BASE_DATOS_DISPONIBLE = true;

// Contenido guardado: clave → valor.
const memoria = new Map<string, unknown>();

// Funciones de la base de datos local (en memoria).
export const baseDatos = {
  // Lee el valor guardado con una clave (undefined si no existe).
  async leer<T>(clave: string): Promise<T | undefined> {
    // Devolvemos lo guardado.
    return memoria.get(clave) as T | undefined;
  },

  // Guarda varias claves y borra otras de una vez.
  async guardar(entradas: Record<string, unknown>, borrar: string[] = []): Promise<void> {
    // Guardamos cada entrada.
    for (const [clave, valor] of Object.entries(entradas)) memoria.set(clave, valor);
    // Borramos las claves indicadas.
    for (const clave of borrar) memoria.delete(clave);
  },

  // Lista las claves guardadas que empiezan por un prefijo.
  async claves(prefijo: string): Promise<string[]> {
    // Claves de la memoria que empiezan por el prefijo.
    return [...memoria.keys()].filter((clave) => clave.startsWith(prefijo));
  },

  // Borra todo el contenido.
  async borrarTodo(): Promise<void> {
    // Vaciamos la memoria.
    memoria.clear();
  },
};
