# Análisis del periodo

Cálculos y tarjetas de la pestaña **Resumen** que juntan varios meses: el periodo que se elige arriba con las ruedas (un mes concreto o un rango, ver [`src/features/periodo`](../periodo/README.md)).

## Qué muestra

| Tarjeta | Contenido |
| --- | --- |
| **Balance** | Lo que sobró (o faltó), ingresos, gastos, gastos fijos, gastos del día a día y qué parte de lo que entró sobró. Con **un mes**: gráfico de ingresos y gastos acumulados día a día. Con **varios meses**: gráfico de ingresos y gastos de cada mes, gasto medio, meses de más gasto y de más ahorro y una tabla; tocar un mes de la tabla lo abre solo. |
| **Ahorro e inversión** | Lo que ganan tus ahorros e inversiones en el periodo: en los meses pasados, los intereses y dividendos **cobrados** (categoría *Intereses y dividendos*, incluidos los intereses automáticos de las cuentas remuneradas); en el mes actual y los siguientes, lo **previsto** con la TAE o la rentabilidad de cada cuenta (tras el IRPF si está activado). Gráfico de la ganancia acumulada, barras por cuenta, tu objetivo del reparto (ahorro + inversión) frente a lo que sobró y el dinero de hoy en ahorro e inversión. |

## Cómo se calcula

- Cada mes se calcula con **el mismo cálculo que el resumen de un mes** (`calcularResumenMes`), así las cifras cuadran: los ingresos y gastos fijos que no marcaste como cobrados o pagados cuentan con su importe previsto.
- En un periodo de varios meses solo cuentan los **meses que ya han empezado y tienen algún movimiento** (apuntado o importado de un extracto). Un mes vacío es que aún no usabas la app y se deja fuera.
- En el mes actual de *Ahorro e inversión*, si ya se ha cobrado más de lo previsto, cuenta lo cobrado; si no, lo previsto.
- Los extractos importados rellenan los meses pasados: importa los PDF del banco para tener el análisis completo.
- **Un mes o varios** (`calcularVistaPeriodo`): con un mes, las cifras salen del cálculo de ese mes (aunque aún no tenga movimientos, con los fijos previstos, la capacidad y el día a día); con varios, de la suma de los meses con datos. El objetivo del reparto es siempre ahorro + inversión.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `calculos.ts` | Meses que ya han empezado, resumen del periodo, ganancias de ahorro e inversión mes a mes y por cuenta, acumulado día a día de un mes, previsión a 12 meses, saldo en ahorro e inversión y **`calcularVistaPeriodo`**: todo lo que enseña Resumen (balance, reparto, gráfico circular, día a día, guía de inicio...) decidido en un solo sitio, tanto con un mes como con varios. La pantalla solo dibuja. |
| `calculos.test.ts` | Pruebas automáticas de esos cálculos. |
| `TarjetasAnalisis.tsx` | Tarjetas **Balance** y **Ahorro e inversión**. |
