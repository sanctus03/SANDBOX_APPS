# Objetivos de ahorro

Metas con **nombre, cantidad y fecha** («Viaje a Japón: 3.000 € para julio»). La app calcula **cuánto apartar cada mes**, lo compara con lo que tu **reparto** dedica a ahorrar y **celebra** cuando llegas al 25, 50, 75 y 100 %. Llega en la **1.7**.

## Cómo se usa

- **Crear**: botón «+» → «Objetivo», el bloque «Objetivos de ahorro» de Inicio o la pantalla de objetivos.
- **Dónde está el dinero**:
  - **En una cuenta** (por ejemplo, tu cuenta de ahorro): su saldo cuenta como ahorrado. Si varias metas comparten cuenta, el saldo se reparte empezando por la de **fecha más cercana**, y cada una se queda como mucho con su meta.
  - **A mano**: apuntas lo que ya tienes y luego usas «Añadir» y «Retirar».
- **Con fecha**: «Aparta 150 € al mes · 8 meses». **Sin prisa**: solo cuánto llevas y cuánto falta.
- **¿Te llega con tu reparto?**: suma lo que piden todas las metas con fecha y lo compara con la parte del reparto para ahorrar de este mes.
- Borrar un objetivo **no toca tu dinero**: sigue en su cuenta o donde lo tengas.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Tipo `Objetivo`, hitos, iconos, colores y límites (nombre de 60 letras, meta de hasta mil millones). |
| `calculos.ts` | Orden, dinero de cada objetivo, meses que quedan, aporte mensual, hitos y comparación con el reparto. Sin pantallas: se prueba solo. |
| `PantallaObjetivos.tsx` | Pantalla `/objetivos`: celebración, comparación con el reparto, lista y la hoja de añadir o retirar. |
| `formulario.ts` | Reglas del formulario: nombre limpio, errores de cada campo y el objetivo listo para guardar (conserva id, hitos y creación al editar). Sin pantallas: se prueba solo. |
| `FormularioObjetivo.tsx` | Formulario `/objetivo/nuevo` o `/objetivo/<id>`: guarda lo escrito y lo dibuja (las reglas están en `formulario.ts`). |
| `FilaObjetivo.tsx` | Icono, nombre, porcentaje, barra de progreso y «qué toca» (se usa en la pantalla y en Inicio). |
| `TarjetaObjetivosInicio.tsx` | Bloque de Inicio con las 3 metas más cercanas. |
| `calculos.test.ts` | Pruebas de los cálculos. |
| `formulario.test.ts` | Pruebas de las reglas del formulario. |

## Datos

Los objetivos se guardan con el resto de los datos (`objetivos` en `src/datos/almacen.ts`, cifrados en el dispositivo) y van dentro de la copia de seguridad. Al leer una copia, cada objetivo se limpia (`limpiarObjetivo` en `copia-seguridad/copia.ts`): icono solo de la galería, color `#RRGGBB`, hito 0/25/50/75/100 y meta entre 0 y mil millones. Si se borra una cuenta, sus objetivos pasan a «a mano».
