# Resumen y capacidad de gasto

Es el "cerebro" de la app: calcula cuánto puedes gastar cada mes.

Arriba del todo se elige el **periodo** con las ruedas estilo iPhone: un mes concreto o un rango de meses (ver [`src/features/periodo`](../periodo/README.md)). **Todas** las tarjetas dependen de ese periodo:

1. **Balance**: lo que entró, lo que salió y lo que sobró. Con un mes, gráfico de ingresos y gastos acumulados día a día; con varios meses, gráfico y tabla mes a mes (tocar un mes lo abre solo).
2. **Capacidad de gasto**: solo cuando se ve un mes (es una cuenta mensual).
3. **Tu reparto**: el dinero de cada sección en el periodo (sumando los meses).
4. **¿En qué se va tu dinero?**: gráfico circular con los gastos del periodo por categoría.
5. **Ahorro e inversión**: lo que ganan tus ahorros e inversiones en el periodo (cobrado en los meses pasados y previsto en el actual y los siguientes), por cuenta, y tu objetivo de ahorro + inversión frente a lo que sobró.

Las tarjetas de varios meses y sus cálculos están en [`src/features/analisis`](../analisis/README.md) y usan este mismo cálculo para cada mes.

Desde la **1.7**, con un solo mes elegido, después de «¿En qué se va tu dinero?» aparece **Presupuestos** (si tienes alguno): una barra por categoría con lo gastado frente a su límite (ver [`../presupuestos`](../presupuestos/README.md)).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `capacidad.ts` | **Cálculo principal**: ingresos, fijos, objetivos del reparto, capacidad, disponible, gasto diario, proyección y estado del mes. |
| `capacidad.test.ts` | Pruebas automáticas del cálculo con ejemplos concretos. |
| `PantallaResumen.tsx` | Pestaña **Resumen**: el selector de periodo y todas las tarjetas. |
| `TarjetaCapacidad.tsx` | Tarjeta principal: lo que te queda, barra de progreso y consejos. Exporta `aspectoEstado`, que también usa la página de Inicio. |
| `TarjetasResumen.tsx` | Tarjeta del reparto (con todas las secciones, también las propias) para un mes o varios. |
| `PrimerosPasos.tsx` | Guía de bienvenida mientras no hay ingresos configurados. |

## Estados del mes

| Estado | Cuándo |
| --- | --- |
| Vas bien | Has gastado menos del 85 % y, a tu ritmo, no te pasarás. |
| Vas justo | Has gastado el 85 % o más, o a este ritmo te pasarás (se estima a partir del día 7). |
| Te has pasado | Ya has gastado más de tu capacidad, o los gastos fijos no dejan nada para el día a día. |
| Sin datos | Aún no hay ingresos: se muestra la guía de primeros pasos. |
