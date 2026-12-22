# Sincronización entre dispositivos (versión de prueba)

Usa solo datos inventados. El diseño completo está en `docs/sincronizacion.md`.

## Qué hace

- Entras con tu correo y tu contraseña. Sin entrar no se ve ni se cambia nada.
- Cada dispositivo guarda su copia cifrada. Sin internet sigues trabajando y los cambios suben al volver la conexión.
- El servidor solo guarda datos cifrados. La contraseña no sale del dispositivo: se envía una clave derivada de ella.
- Al crear la cuenta se enseña un código de recuperación. Sin la contraseña y sin ese código no hay forma de leer los datos.
- La primera vez eliges entre unir tus datos con los de la cuenta o usar solo los de la nube. Antes se guarda una copia previa.
- Si cambias lo mismo en dos dispositivos, aparece en "por revisar" y eliges con cuál te quedas.
- Las fotos de los tickets también se sincronizan, cifradas.
- Funciona en la web (también instalada en el móvil), no en la app nativa.

## Qué no hace

- Si cierras sesión sin internet, la sesión se borra del dispositivo pero el servidor no se entera hasta que caduque.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `tipos.ts` | Las formas de los datos que comparten todas las piezas. |
| `configuracion.ts` | La dirección y la clave pública del proyecto de Supabase. |
| `cliente.ts` | La conexión con Supabase. La sesión se guarda cifrada. |
| `servidor.ts` | Las llamadas al servidor. |
| `cifradoSync.ts`, `llaves.ts` | El cifrado, las llaves y el código de recuperación. |
| `registros.ts` | Convierte los datos de la app en registros sueltos y al revés. |
| `fusion.ts` | Junta los cambios de dos dispositivos y detecta conflictos. |
| `motor.ts`, `planificador.ts` | Cuándo y cómo se sube y se baja. |
| `fotos.ts` | Sube, baja y borra las fotos de los tickets. |
| `primeraVez.ts` | La primera sincronización, sin duplicados. |
| `sesion.ts` | Crear cuenta, entrar, recuperar la contraseña y salir. |
| `controlador.ts` | Une el motor con la app (internet, avisos al momento, estado). |
| `estadoSync.ts`, `textos.ts` | El estado y las frases que se ven en pantalla. |
| `pestanaUnica.ts` | Evita que dos pestañas escriban a la vez. |
| `copiaPrevia.ts` | La copia de seguridad de antes de la primera sincronización. |
| `Pantalla*.tsx`, `MarcoSesion.tsx` | Las pantallas de entrada, código, recuperación, primera vez y conflictos. |
| `IndicadorSync.tsx`, `TarjetaSincronizacion.tsx` | El estado en la cabecera y el apartado de Ajustes. |
| `DialogoBorrado.tsx`, `BotonCopiaArchivo.tsx`, `MarcaPrueba.tsx` | Aviso de borrado masivo, guardar la copia en un archivo y la marca "Prueba". |
| `proyecto.json` | La dirección y la clave pública del proyecto real. |
| `servidorEnMemoria.ts` | Un servidor de mentira para las pruebas. |
| `*.test.ts` | Las pruebas automáticas. |
