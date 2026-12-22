# Categorías propias

Además de las categorías que trae la app (Supermercado, Restaurantes, Nómina...), el usuario puede crear las suyas, de **gasto** o de **ingreso**, con un nombre, un icono y un color. Por ejemplo, «Fiestas» con el icono **+18**.

- Se crean y editan desde la tarjeta **Categorías** al final de la pestaña **Movimientos** (desde la versión 1.6; antes estaban en Ajustes), o con el botón **Nueva categoría** de los formularios de gasto/ingreso y de ingreso/gasto fijo (al volver, la categoría nueva queda elegida).
- La **galería de iconos** solo ofrece los que no usa ya otra categoría, para que cada una se reconozca de un vistazo.
- No puede haber dos categorías del mismo tipo con el mismo nombre.
- Al **borrar** una categoría, sus movimientos y sus ingresos/gastos fijos pasan a «Otros gastos» u «Otros ingresos».

Las categorías propias se guardan en el almacén (`categoriasPropias`, en `src/datos/almacen.ts`) y se registran en la lista de categorías de `src/features/movimientos/categorias.ts`, así todas las pantallas (gráficos, listas, extractos) las encuentran igual que las de la app. También entran en la copia de seguridad.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `galeria.ts` | Galería de iconos y colores, qué iconos quedan libres, nombre limpio, nombres repetidos e id nuevo. |
| `galeria.test.ts` | Pruebas automáticas de la galería. |
| `FormularioCategoria.tsx` | Ventana para crear, editar o borrar una categoría (ruta `/categoria/nueva` o `/categoria/<id>`). |
| `TarjetaCategorias.tsx` | Tarjeta del final de Movimientos con la lista de categorías propias y los botones para crear una nueva. |
| `useNuevaCategoria.ts` | Gancho del botón «Nueva categoría» de los formularios: abre la ventana y deja elegida la categoría creada. |
