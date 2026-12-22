# Impuestos (IRPF del ahorro y del sueldo)

En España, lo que ganas con tu dinero (intereses de una cuenta remunerada, dividendos o la ganancia al vender una inversión) paga IRPF en la **base del ahorro**, por tramos:

| Ganancia | Tipo |
| --- | --- |
| Hasta 6.000 € | 19 % |
| De 6.000 a 50.000 € | 21 % |
| De 50.000 a 200.000 € | 23 % |
| De 200.000 a 300.000 € | 27 % |
| Más de 300.000 € | 30 % (desde 2025) |

Cada tramo solo se aplica a la parte de la ganancia que cae dentro de él. Por ejemplo, con 10.000 € de ganancia: 6.000 € × 19 % + 4.000 € × 21 % = 1.980 €.

## Cómo se usa en la app

- En el formulario de una cuenta remunerada o de inversión (y en su tarjeta de **Previsión**) hay un interruptor **«Descontar IRPF»**.
- Si está activado, la previsión a 3, 6 y 12 meses y el gráfico muestran el saldo **después de impuestos**, y la pantalla de la cuenta enseña la tarjeta **«Impuestos a pagar (IRPF)»** con el desglose por tramos.
- No cambia el saldo real de la cuenta: es solo una estimación.

## IRPF de un sueldo (asistente)

El asistente estima el IRPF de un **sueldo bruto** con las reglas de la renta 2025: resta la Seguridad Social del trabajador (6,48 %, con la base máxima de 58.914 € al año), 2.000 € de «otros gastos» y, si el sueldo es bajo, la reducción por rendimientos del trabajo (hasta 7.302 €). A esa base le aplica la escala general (estatal + autonómica: 19 %, 24 %, 30 %, 37 %, 45 % y 47 %) y descuenta el mínimo personal (5.550 €). Supone una persona sin hijos ni otras rentas y una escala autonómica igual a la estatal, así que es aproximado.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `irpf.ts` | Tramos del IRPF del ahorro y cálculo del impuesto tramo a tramo. |
| `irpf.test.ts` | Pruebas automáticas del cálculo. |
| `irpfSueldo.ts` | Escala general, Seguridad Social, reducción del trabajo y estimación del IRPF y el neto de un sueldo. |
| `irpfSueldo.test.ts` | Pruebas de la escala y de la estimación (por ejemplo, 30.000 € brutos → 4.927,80 € de IRPF). |
| `TarjetaImpuestos.tsx` | Tarjeta con el IRPF estimado a 12 meses y la tabla de tramos. |
