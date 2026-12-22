// Pruebas automáticas de la traducción de la app.

// Diccionario español → inglés.
import { en } from './en';
// Función de traducción y cambio de idioma.
import { fijarIdioma, t } from './traducir';

// Funciones de Node para leer archivos y unir rutas (la app no incluye los tipos de Node, así que los describimos aquí).
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Solo en esta prueba: lee el código con Node.
const { readdirSync, readFileSync, statSync } = require('fs') as {
  readdirSync: (carpeta: string) => string[]; // Nombres dentro de una carpeta.
  readFileSync: (archivo: string, codificacion: 'utf8') => string; // Contenido de un archivo.
  statSync: (ruta: string) => { isDirectory: () => boolean }; // ¿Es una carpeta?
};
// Unir trozos de ruta.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Solo en esta prueba.
const { join } = require('path') as { join: (...partes: string[]) => string };

// Carpeta src/ de la app (las pruebas se ejecutan desde la carpeta del proyecto).
const RAIZ = join(process.cwd(), 'src');

// Devuelve todos los archivos .ts y .tsx de una carpeta (sin las pruebas).
function archivosDe(carpeta: string): string[] {
  // Recorremos la carpeta.
  return readdirSync(carpeta).flatMap((nombre) => {
    // Ruta completa.
    const ruta = join(carpeta, nombre);
    // Si es una carpeta, entramos en ella.
    if (statSync(ruta).isDirectory()) return archivosDe(ruta);
    // Si es código de la app (y no una prueba), lo devolvemos.
    return /\.tsx?$/.test(nombre) && !/\.test\./.test(nombre) ? [ruta] : [];
  });
}

// Todos los textos que la app pasa a t('...') (con su archivo, para los avisos).
function textosDeLaApp(): { texto: string; archivo: string }[] {
  // Expresión que encuentra t('...') con comillas simples (y comillas escapadas dentro).
  const patron = /\bt\('((?:[^'\\]|\\.)*)'/g;
  // Recorremos los archivos y sacamos los textos.
  return archivosDe(RAIZ).flatMap((archivo) =>
    [...readFileSync(archivo, 'utf8').matchAll(patron)].map((m) => ({ texto: m[1].replace(/\\(.)/g, '$1'), archivo: archivo.slice(RAIZ.length + 1) })),
  );
}

// Huecos {0}, {1}... de un texto, ordenados.
const huecos = (texto: string) => (texto.match(/\{\d+\}/g) ?? []).sort().join(',');

// Pruebas de t().
describe('t', () => {
  // Al terminar, la app vuelve a español (para no afectar a otras pruebas).
  afterEach(() => fijarIdioma('es'));

  // En español devuelve el texto tal cual y rellena los huecos.
  it('en español devuelve el original con los valores', () => {
    // Idioma español.
    fijarIdioma('es');
    // Texto con huecos.
    expect(t('Saldo de {0}', 'Ahorro')).toBe('Saldo de Ahorro');
  });

  // En inglés traduce y rellena los huecos en el orden del inglés.
  it('en inglés traduce y coloca los valores', () => {
    // Idioma inglés.
    fijarIdioma('en');
    // Traducción con el hueco movido de sitio.
    expect(t('Saldo de {0}', 'Ahorro')).toBe('Ahorro balance');
    // Un texto sin traducción se queda en español (nunca sale vacío).
    expect(t('Texto que no existe')).toBe('Texto que no existe');
  });
});

// Pruebas del diccionario.
describe('diccionario inglés', () => {
  // Textos que usa la app.
  const textos = textosDeLaApp();

  // La revisión encuentra los textos (si no encontrara ninguno, la prueba no serviría de nada).
  it('encuentra los textos de la app', () => {
    // Hay cientos de textos.
    expect(textos.length).toBeGreaterThan(500);
  });

  // Todos los textos tienen traducción.
  it('tiene traducción para todos los textos de la app', () => {
    // Textos sin traducción (con su archivo, para encontrarlos rápido).
    const sinTraducir = textos.filter(({ texto }) => !(texto in en)).map(({ texto, archivo }) => `${archivo}: ${texto}`);
    // No debe faltar ninguno.
    expect(sinTraducir).toEqual([]);
  });

  // Cada traducción tiene los mismos huecos {0}, {1}... que el original.
  it('conserva los huecos de cada texto', () => {
    // Traducciones con huecos distintos.
    const distintas = Object.entries(en).filter(([es, ingles]) => huecos(es) !== huecos(ingles)).map(([es]) => es);
    // No debe haber ninguna.
    expect(distintas).toEqual([]);
  });
});
