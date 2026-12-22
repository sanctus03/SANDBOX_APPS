# Suscripciones detectadas

La app busca en tus movimientos los **cargos del mismo comercio que se repiten cada mes** (Spotify, Netflix, el gimnasio…), te propone **apuntarlos como gasto fijo** y te **avisa cuando suben de precio**. Todo se calcula **en el dispositivo**: no se envía nada a ningún sitio. Llega en la **1.7**.

## Dónde se ve

- **Plan**, encima de «Gastos fijos» (solo si hay algo): cada suscripción con «Añadir como gasto fijo» o «Ignorar», y las subidas de tus gastos fijos con «Actualizar a 13,99 €» o «Ignorar».
- **Al importar un extracto**: si aparecen cargos repetidos, un aviso lleva a Plan para revisarlos.

## Cómo se reconoce una suscripción (`detectar.ts`)

1. Se miran solo los **gastos sueltos con nota** (no los ya enlazados a un fijo ni los que crea la app).
2. **Comercio**: las dos primeras palabras «de verdad» de la nota, sin tildes, cifras ni códigos («SPOTIFY P1A2B3 Stockholm» → `spotify stockholm`).
3. Un comercio es suscripción si se cobra **una sola vez al mes**, en **meses seguidos**, con importes parecidos (±15 %), y además: **2 meses** con el mismo importe (±2 % o 50 céntimos) o **3 meses** o más. El último cargo tiene que ser de los **últimos 62 días**.
4. No se proponen las **ignoradas** ni los comercios que **ya son un gasto fijo** (por su comercio guardado o porque el nombre del fijo comparte una palabra de 4 letras o más).

Al **añadir como gasto fijo**, sus cargos de los meses anteriores quedan **enlazados** al fijo: así esos meses cuentan como pagados y el dinero no se cuenta dos veces. El fijo guarda su `comercio` para reconocer los cargos siguientes y **avisar si suben** (`subidasDeFijos`).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `detectar.ts` | Comercio de una nota, detección de suscripciones, el gasto fijo que sale de una (`fijoDeSuscripcion`, con su clave de comercio) y subidas de precio de los fijos. Sin pantallas: se prueba solo. |
| `TarjetaSuscripciones.tsx` | La tarjeta del Plan. |
| `AvisoSuscripciones.tsx` | El aviso al terminar de importar un extracto. |
| `detectar.test.ts` | Pruebas. |

Lo ignorado se guarda en `suscripcionesIgnoradas` (como mucho las 300 últimas claves), cifrado con el resto de los datos.
