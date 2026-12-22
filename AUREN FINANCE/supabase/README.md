# Supabase · base de datos de la sincronización

## Qué hay

| Archivo | Para qué |
| --- | --- |
| `migrations/20261222170000_sincronizacion.sql` | Tablas `llaves`, `registros` y `avisos` con seguridad por filas, la función `subir_cambios`, los avisos en tiempo real y el cubo privado `tickets`. Se ejecuta una vez (con la CLI o pegándolo en el *SQL Editor*). |
| `pruebas/rls.mjs` | Pruebas de seguridad con dos usuarios, con peticiones de verdad. |

El diseño completo está en `docs/sincronizacion.md`.

## Cómo se prueba

Desde la carpeta de la app, con un Supabase local en marcha (`supabase start`) y la migración aplicada:

```bash
SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_CLAVE_PUBLICA=<clave pública local> node supabase/pruebas/rls.mjs
```

En local crea dos usuarios al azar. Contra un proyecto en internet hay que dar además `CORREO_A`, `CLAVE_A`, `CORREO_B` y `CLAVE_B` de **dos usuarios de prueba** (deja datos falsos que no se pueden borrar desde la app; el script se para si un usuario ya tiene otros datos).

Cada línea sale con ✓ o ✗ y, si algo falla, termina con código 1.

## Cosas a saber

- La clave **pública** puede estar en el repositorio; la `service_role` y las contraseñas, nunca.
- Cuando tu usuario ya exista, conviene cerrar los registros nuevos (*Authentication → Sign In / Providers → Allow new users to sign up*).
- Quien escuche el tiempo real sin sesión recibe un «401 Unauthorized» vacío cuando cambia algún aviso: sabe que ha habido actividad, pero no de quién ni qué.
