# Auren Prueba · sincronización entre dispositivos

Es una **copia de prueba** de Auren Finance para probar que los datos se sincronizan entre web, móvil y ordenador.

- **No comparte datos con la app real.** Tiene su propio almacenamiento en el navegador, su propio proyecto de Supabase (la base de datos en internet) y su propio icono, con la banda «PRUEBA».
- **Usa solo datos inventados.**
- La app real no se ha cambiado.

## Abrirla en el ordenador

Necesitas [Node.js](https://nodejs.org). Desde esta carpeta:

```bash
npm install
npm run web
```

Se abre en el navegador. Crea una cuenta de prueba y guarda el código de recuperación. Para probar la sincronización, entra con la misma cuenta en otro navegador o dispositivo.

Se conecta al proyecto de Supabase indicado en `src/features/sincronizacion/proyecto.json` (o en las variables `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_CLAVE`). La base de datos tiene que estar creada con `supabase/migrations` (ver `supabase/README.md`).

## Pasar las pruebas

```bash
npm test            # pruebas automáticas
npm run typecheck   # tipos
npm run lint        # estilo del código
```

Las pruebas de seguridad de la base de datos (cada usuario solo ve lo suyo, y sin invitación no hay cuenta) necesitan un Supabase en marcha:

```bash
SUPABASE_URL=... SUPABASE_CLAVE_PUBLICA=... BD_LOCAL=postgres://... node supabase/pruebas/rls.mjs
```

Con un proyecto que no sea local hacen falta además dos usuarios de prueba (ver el principio de `rls.mjs`).

## Estructura

| Carpeta | Qué hay |
| --- | --- |
| `src/features/sincronizacion/` | La sincronización: cuenta, cifrado, motor, fotos y pantallas. |
| `src/features/tickets/` | Las fotos de los tickets. |
| `src/` (resto) | La app, casi igual que la real. |
| `supabase/` | La base de datos y sus pruebas de seguridad. |
| `web-app/` | Lo que la convierte en web app (iconos, funcionamiento sin conexión). |
| `docs/sincronizacion.md` | El diseño completo y los límites conocidos. |

## Qué habría que llevar a la app real

No se pasa nada hasta que des el visto bueno. Cuando lo des:

**Nuevo, se copia**

- `src/features/sincronizacion/` (sin `MarcaPrueba.tsx`; con un `proyecto.json` de un proyecto de Supabase propio de la app real).
- `src/app/conflictos.tsx`.
- `supabase/`.
- `docs/sincronizacion.md`.

**Cambiado, hay que juntar los cambios a mano**

- `src/app/_layout.tsx`, `src/datos/almacen.ts`, `src/datos/datosEjemplo.ts`.
- `src/features/seguridad/boveda.ts`.
- `src/features/tickets/` (`almacenTickets.ts`, `sincronizar.ts`, `useFotoTicket.ts`, `VisorTicket.tsx`, `TarjetaTickets.tsx`).
- `src/features/configuracion/`, `src/features/cuentas/FormularioCuenta.tsx`, `src/features/copia-seguridad/`.
- `src/compartido/` (`CampoTexto.tsx`, `Pantalla.tsx`, `CabeceraCristal.tsx`, `idioma/en.ts`).
- `web-app/preparar-web-app.mjs` (la política de seguridad que permite conectar con Supabase).
- `package.json` (añade `@supabase/supabase-js`; la entrada `main` pasa a `index.js`).

**Nuevo en la raíz, se copia**

- `index.js` (recoge la invitación del enlace antes de que arranque la navegación).

**Propio de la prueba, no se copia**

- El nombre «Auren Prueba», los iconos marcados (`web-app/marcar-iconos-prueba.py`, `web-app/iconos-originales/`) y las claves de almacenamiento que empiezan por `auren-prueba`.
- La copia en Dropbox apagada (`copiaAutomatica.ts`). En la app real habría que decidir si se mantiene y volver a permitirla en la política de seguridad.
