# Plan mensual (ingresos mensuales y gastos fijos)

Aquí se configura lo que **se repite cada mes**:

- **Ingresos mensuales**: sueldo, pensión, alquiler que cobras, clases...
- **Gastos fijos**: alquiler o hipoteca, luz, agua, internet, gimnasio, suscripciones...

Desde la versión 1.6.5 la pestaña **Plan** empieza por **Tu mes fijo**: lo que te queda **libre tras los gastos fijos** en grande y dos barras de progreso, **Cobrados X de Y** (ingresos) y **Pagados X de Y · faltan N €** (gastos fijos). Debajo van las listas con su casilla. El botón **+** abre el menú «¿Qué quieres apuntar?» (ver `src/features/apuntar`).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define un `Recurrente`: nombre, importe mensual, categoría, cuenta y día del mes. |
| `calculos.ts` | Total del mes mezclando lo **real** (marcado) y lo **previsto** (sin marcar), creación del movimiento al marcar y **`planDelMes`**: el Plan de un mes completo (cada ingreso y fijo con su estado e importe, totales, lo libre, cobrados, pagados y lo que falta por pagar). Lo usan la pestaña Plan y el asistente, así los dos dicen lo mismo. |
| `plan.test.ts` | Pruebas automáticas del Plan de un mes. |
| `PantallaPlanMensual.tsx` | Pestaña **Plan**: resumen «Tu mes fijo» con barras de progreso y listas de ingresos y gastos fijos con su casilla de cobrado/pagado. |
| `FormularioRecurrente.tsx` | Crear, editar o eliminar un ingreso mensual o gasto fijo. |

## Previsto y real

1. Mientras no lo marques, cada ingreso o gasto fijo cuenta con su **importe previsto**.
2. Al marcar la casilla (*cobrado* / *pagado*) se crea un **movimiento real** con ese importe y se actualiza el saldo de su cuenta.
3. Si el importe real fue distinto (por ejemplo, una nómina con horas extra), edita ese movimiento en la pestaña Movimientos: el cálculo usará el importe real.
4. Si desmarcas la casilla, el movimiento se borra y el saldo se corrige.

## Novedades de la 1.7: suscripciones detectadas

Encima de «Gastos fijos» aparece, solo si hay algo, la tarjeta **«Suscripciones detectadas»**: cargos del mismo comercio que se repiten cada mes y aún no son gasto fijo («Añadir como gasto fijo» o «Ignorar»), y **subidas de precio** de tus gastos fijos («Actualizar a 13,99 €» o «Ignorar»). Un gasto fijo creado así guarda su `comercio` (el formulario lo conserva al editarlo). Ver [`../suscripciones`](../suscripciones/README.md).
