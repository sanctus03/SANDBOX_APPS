# Modo privado

Con el modo privado encendido, **todas las cifras de dinero se ven como «•••• €»**: el total, las cuentas, los movimientos, el plan, el resumen, las casillas del calendario, los ejes de los gráficos y las respuestas del asistente. Sirve para enseñar la app a alguien o usarla en público sin que se vean tus saldos. Llega en la **1.7**.

## Cómo se usa

- **El ojo de la cabecera de Inicio**: un toque oculta las cifras; otro las vuelve a mostrar.
- **Ajustes → Seguridad y privacidad → Modo privado**:
  - «Ocultar las cifras»: lo mismo que el ojo.
  - «Ocultar las cifras al abrir la app»: la app empieza siempre con las cifras ocultas, también al volver a ella o al desbloquearla.

## Cómo funciona

- Las cifras **no se borran ni se cambian**: solo se dejan de mostrar. El interruptor `modoPrivado` vive en el almacén (`src/datos/almacen.ts`) y **no se guarda**: al abrir la app vale lo que diga `privadoAlAbrir`, que sí se guarda (cifrado, con el resto de los datos).
- Todas las pantallas muestran el dinero con `useMoneda()` (y los ejes con `useMonedaCompacta()`), en `src/datos/useMoneda.ts`. Con el modo privado, esas funciones devuelven `ocultarImporte(moneda)` en lugar de la cifra. Así no hace falta tocar cada pantalla.
- El **asistente** recibe esa misma función, así que sus respuestas tampoco dicen cifras. Si el modo privado se enciende con el chat abierto (por ejemplo, al bloquearse la app), la conversación se borra.
- Los **campos de los formularios** (cuando escribes un importe) sí se ven: estás editándolos tú.
- Los porcentajes (por ejemplo, «el 30 % de tu sueldo») se siguen viendo: no dicen cuánto dinero tienes.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `privacidad.ts` | `CIFRA_OCULTA`, `ocultarImporte`, `usePrivado` y la vigilancia de «al salir de la app» (`iniciarModoPrivadoAlSalir`). |
| `BotonModoPrivado.tsx` | El ojo de la cabecera de Inicio. |
| `TarjetaPrivacidad.tsx` | La tarjeta de Ajustes con los dos interruptores. |
| `privacidad.test.ts` | Pruebas: cifra oculta, «al abrir», al salir y al bloquearse. |
