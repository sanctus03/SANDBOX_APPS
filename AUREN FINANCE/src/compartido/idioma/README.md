# Idioma

Traducción de la app al inglés (versión 1.6). El idioma se elige en **Ajustes → Apariencia → Idioma**. La primera vez se usa el del móvil (inglés si el móvil está en inglés; si no, español). Quien ya usaba la app sigue en español.

## Cómo funciona

El código está escrito en español, y cada texto que se ve en pantalla pasa por `t(...)`:

```tsx
// En español se muestra tal cual; en inglés, su traducción del diccionario.
<Text>{t('Dinero total')}</Text>
// Con huecos {0}, {1}... para los valores que cambian.
t('Demasiados intentos. Vuelve a probar en {0}.', espera)
```

- Si el idioma es español, `t` devuelve el mismo texto (rellenando los huecos).
- Si es inglés, busca el texto en `en.ts` y devuelve la traducción. Si faltara alguna, se ve en español (nunca un hueco vacío).
- Los textos que se calculan una sola vez al cargar la app (por ejemplo, los nombres de las categorías básicas) se escriben como `get nombre() { return t('Ocio'); }`, para que cambien al cambiar de idioma.
- Las fechas (nombres de meses y días) también cambian: ver `src/compartido/fechas.ts`.
- Las categorías y secciones que crea el usuario **no se traducen**: se ven tal como las escribió.

Al cambiar de idioma, el almacén avisa a `fijarIdioma` y las pantallas se vuelven a dibujar (`useTema` y `useIdioma` escuchan el idioma).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `idiomas.ts` | Idiomas disponibles (español e inglés) y cuál se usa la primera vez. |
| `traducir.ts` | `t(texto, ...valores)`, `fijarIdioma` e `idiomaDeLaApp`. |
| `en.ts` | Diccionario español → inglés. |
| `useIdioma.ts` | Hook para que un componente se vuelva a dibujar al cambiar de idioma. |
| `idioma.test.ts` | Prueba que **todos** los textos con `t('...')` del código tienen traducción y que los huecos `{0}`, `{1}`... coinciden. |

## Añadir un texto nuevo

1. Escríbelo con `t('Texto en español')`.
2. Añade a `en.ts` la línea `'Texto en español': 'English text',`.
3. `npm test` avisa si se te olvida.

## Añadir otro idioma

Crea un diccionario como `en.ts` (por ejemplo, `fr.ts`), añádelo a `IDIOMAS` en `idiomas.ts` y a la búsqueda de `traducir.ts`, y amplía `Idioma` con su código.
