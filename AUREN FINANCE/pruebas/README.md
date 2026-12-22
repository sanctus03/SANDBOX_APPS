# Prueba con dos dispositivos

`dos-dispositivos.mjs` abre la web app en dos navegadores a la vez (A = móvil, B = ordenador), la usa como una persona y comprueba lo que se ve en el otro. Cada línea sale con ✓ o ✗ y su tiempo; termina con código 1 si algo falla. Usa solo datos inventados.

Necesita Playwright (vale el instalado de forma global).

## Contra un Supabase local

```bash
export EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
export EXPO_PUBLIC_SUPABASE_CLAVE=<clave pública (sb_publishable_…)>
npx expo export -p web --clear --output-dir dist-local
node web-app/preparar-web-app.mjs dist-local   # con las mismas variables exportadas
BD_LOCAL=postgresql://postgres:postgres@127.0.0.1:54322/postgres \
node pruebas/dos-dispositivos.mjs              # sirve dist-local él solo
```

Crear una cuenta exige una invitación: la prueba crea una en `BD_LOCAL` para cada usuario nuevo (necesita `psql` y las dos migraciones aplicadas). El grupo 12 recorre las invitaciones como una persona: el dueño crea el enlace en Ajustes, otra persona se registra con él, el enlace usado o cancelado no vale y sin código no se puede.

## Contra una app ya publicada

```bash
URL_APP=https://…/SANDBOX_APPS/AUREN-FINANCE/ CORREO=… CONTRASENA=… node pruebas/dos-dispositivos.mjs
# o varias cuentas (con 13 se ejecutan a la vez): CUENTAS="correo:clave,correo:clave"
```

**Borra todos los datos de las cuentas que le des.** Usa cuentas de prueba, nunca la tuya. Con cuentas dadas se omite la recuperación por correo y, si solo hay una, también «otra cuenta en el mismo dispositivo».

## Opciones

| Variable | Para qué |
| --- | --- |
| `CARPETA_DIST` | App exportada (por defecto `dist-local`). |
| `CAPTURAS` | Dónde guardar las fotos (por defecto `/tmp/capturas-e2e`). |
| `CAPTURAS_INV` | Fotos de las pantallas de invitación (por defecto `/tmp/capturas-inv`). |
| `GRUPOS` | Repetir solo algunos: `GRUPOS=2,3`. |
| `BD_LOCAL` | `postgres://…` del Supabase local: crear invitaciones, contar filas y fotos y cerrar sesiones en el servidor. Obligatoria si no se dan cuentas ya creadas; sin ella el resto de esos pasos salen como omitidos. |
| `MAILPIT` | Buzón de correos del Supabase local. |
| `PROXY` | Proxy del navegador para llegar a internet (por defecto, conexión directa). |

Las animaciones van desactivadas («reducir movimiento»), así que no se prueban. «Sin conexión» es la del navegador de Playwright (y, en la recarga, el servidor apagado), no el modo avión de un teléfono real.
