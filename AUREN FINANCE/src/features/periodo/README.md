# Periodo (un mes o varios meses)

Las pestañas **Resumen**, **Movimientos** y **Plan** enseñan un *periodo* que se elige arriba del todo. El periodo se comparte entre las tres pestañas.

- **Un mes concreto**: por ejemplo, diciembre de 2026.
- **Varios meses** (solo Resumen y Movimientos): por ejemplo, de octubre a diciembre de 2026.

## Cómo se elige

Al tocar la barra del periodo se abre una ventana desde abajo con las **ruedas del iPhone** (`Rueda`, `RuedasFecha` y `HojaInferior` en `src/compartido/componentes`):

- **Un mes**: ruedas *Mes · Año*.
- **Varios meses**: se toca *Desde* o *Hasta* y se mueve su rueda. También hay atajos: últimos 3, 6 y 12 meses, este año y el año pasado.
- Si no se está viendo el mes actual, al lado de la barra aparece **Este mes** para volver a él.

En **Plan** solo se elige un mes (`<SelectorPeriodo soloMes />`).

## Dónde se guarda

En el almacén (`src/datos/almacen.ts`): `mesSeleccionado` (el mes, o el último mes del rango) y `rango` (`{ desde, hasta }` en meses `AAAA-MM`, o `null` si es un solo mes). No se guarda al cerrar la app: al abrirla se ve el mes actual.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `periodo.ts` | Funciones del periodo: periodo actual, ordenar un rango, meses que incluye, si una fecha cae dentro, sus movimientos, su nombre ("Oct – Dic 2026"), en una frase ("de octubre a diciembre"), atajos y meses entre dos meses. |
| `periodo.test.ts` | Pruebas automáticas de esas funciones. |
| `SelectorPeriodo.tsx` | La barra de arriba y la ventana con las ruedas. |
