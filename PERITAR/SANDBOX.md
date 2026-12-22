# PERITAR SANDBOX (versión de pruebas)

Sirve para probar la sincronización por internet entre la web y el programa de Windows **sin tocar la app real**. Lleva una franja morada «SANDBOX · pruebas». La app real vive en el repositorio PERITACIONES; esta, en `SANDBOX_APPS/PERITAR`.

- Web: <https://sanctus03.github.io/SANDBOX_APPS/PERITAR/>
- Windows: Release [`peritar-sandbox`](https://github.com/sanctus03/SANDBOX_APPS/releases/tag/peritar-sandbox) (se instala aparte, como «PERITAR SANDBOX»).

## Los datos van aparte

Empieza vacía y no lee ni cambia los coches de la app real. Para probar con datos, recupera en ella una copia de seguridad (**Datos → Copia de seguridad**). Ojo: «borrar los datos del sitio» en el navegador borra los de todas las apps de `sanctus03.github.io` (la real, esta y las demás), porque comparten dominio.

## Crear el proyecto de Supabase (una sola vez)

1. Crea una cuenta en <https://supabase.com> y pulsa **New project** (el plan gratuito vale). Apunta la contraseña de la base de datos en un sitio seguro; la app no la usa.
2. En el proyecto, abre **SQL Editor**, pega todo [`supabase/esquema.sql`](supabase/esquema.sql) y pulsa **Run**.
3. Copia la **Project URL** y la **publishable key** (botón **Connect**, o **Project Settings → API Keys**). Nunca uses la clave «secret» ni «service_role».
4. En la app: **Datos → Internet**, pega las dos y pulsa **Guardar URL y clave**. Hay que hacerlo en cada equipo.
5. Si no quieres el correo de confirmación: **Authentication → Sign In / Providers → Email**, desactiva **Confirm email**.
6. Pulsa **Crear cuenta** en un equipo y **Entrar** con la misma en los demás. Cuando estén todas creadas, puedes desactivar **Allow new users to sign up** para que nadie más cree cuentas en tu proyecto.

## Cómo sincroniza

- Todo se guarda primero en el equipo. Sin conexión queda «pendiente» y se sube después.
- La primera vez, si hay datos en el equipo y en internet, pregunta si juntarlos o usar los de internet. Al juntar, lo apuntado por separado en los dos sitios sale repetido.
- Si dos equipos cambian el mismo coche a la vez, queda el cambio del último en sincronizar.
- Los **archivos adjuntos no se suben**: cada equipo tiene los suyos.
