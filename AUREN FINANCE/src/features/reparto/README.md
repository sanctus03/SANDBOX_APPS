# Reparto de ingresos (gasto, ahorro, inversión y secciones propias)

El usuario decide qué parte de sus ingresos va a cada destino. El reparto está formado por **secciones**:

- Tres **básicas**, que siempre están: **Gasto** (para vivir: gastos fijos + día a día), **Ahorro** (colchón, fondo de emergencia...) e **Inversión** (fondos, acciones, plan de pensiones...).
- Las **secciones propias** que quiera añadir el usuario (por ejemplo «Viajes» o «Caprichos»). Cada una pertenece a uno de los tres grupos (gasto, ahorro o inversión) y suma a ese grupo en los cálculos de capacidad.

Cada sección se puede ajustar **en porcentaje o en euros**: al escribir una cantidad en euros, la app calcula qué porcentaje supone sobre la base del reparto del mes actual. Los porcentajes de todas las secciones deben sumar **100 %** (se admiten decimales). Mientras no sumen 100 %, el editor indica lo que queda **sin asignar** (o lo que sobra) en porcentaje y también en euros.

El reparto se edita en **Ajustes → Tu dinero → Plantillas del reparto**, en una sola tarjeta desplegable: cerrada muestra el reparto actual; abierta ofrece las plantillas rápidas y la **Personalizada** (que despliega el editor de porcentajes) y, más abajo, la base del reparto y la vista previa del mes.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define las secciones, los tres grupos, los colores y las plantillas rápidas (Equilibrado, Ahorrador, Inversor, 50/30/20). |
| `calculos.ts` | Comprobar que suma 100, pasar de euros a porcentaje, repartir el dinero por secciones y grupos, calcular los euros que quedan sin asignar, completar con el gasto, aplicar plantillas, crear secciones y leer repartos guardados con el formato antiguo. |
| `calculos.test.ts` | Pruebas automáticas de los cálculos. |
| `aspecto.ts` | Color con el que se dibuja cada sección (se adapta al modo claro u oscuro). |
| `RejillaPlantillas.tsx` | Rejilla de plantillas: las rápidas (se aplican y guardan con un toque) y la «Personalizada», que despliega el editor. |
| `FilaSeccion.tsx` | Una sección: nombre, grupo, porcentaje (con botones − y +) y cantidad en euros. |
| `ConfiguracionReparto.tsx` | La tarjeta desplegable de Ajustes → Tu dinero: plantillas, personalización, base del reparto y vista previa del mes. |

## Base del reparto

- **Todos mis ingresos**: los porcentajes se aplican sobre todo lo que ganas; los gastos fijos se pagan con la parte de *Gasto*.
- **Lo que queda tras los gastos fijos**: primero se apartan los fijos y los porcentajes se aplican al resto.

## Datos antiguos

Antes, el reparto se guardaba como `{ gasto, ahorro, inversion }`. Al abrir la app (y al recuperar una copia de seguridad antigua) se convierte solo al formato nuevo de secciones (`src/datos/migraciones.ts`).
