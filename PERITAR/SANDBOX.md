# PERITAR SANDBOX (versión de pruebas)

Sirve para probar la sincronización por internet entre la web y el programa de Windows **sin tocar la app real**. Lleva una franja morada «SANDBOX · pruebas». La app real vive en el repositorio PERITACIONES; esta, en `SANDBOX_APPS/PERITAR`.

- Web: <https://sanctus03.github.io/SANDBOX_APPS/PERITAR/>
- Windows: Release [`peritar-sandbox`](https://github.com/sanctus03/SANDBOX_APPS/releases/tag/peritar-sandbox) (se instala aparte, como «PERITAR SANDBOX»).

## Los datos van aparte

Empieza vacía y no lee ni cambia los coches de la app real. Para probar con datos, recupera en ella una copia de seguridad (**Datos → Copia de seguridad**). Ojo: «borrar los datos del sitio» en el navegador borra los de todas las apps de `sanctus03.github.io` (la real, esta y las demás), porque comparten dominio.

## Sincronizar (no hay que configurar nada)

La dirección y la clave pública de Supabase ya van dentro de la app: es el mismo proyecto que usa la app real, pero la sandbox guarda sus datos en **otra tabla** (`peritar_datos`), así que no ve ni cambia los de la real.

1. En **Datos → Internet** escribe tu correo y una contraseña y pulsa **Crear cuenta** (una sola vez).
2. En los demás equipos pulsa **Entrar** con la misma cuenta.

La tabla se define en [`supabase/esquema.sql`](supabase/esquema.sql) (solo hay que ejecutarlo en el **SQL Editor** de Supabase si hubiera que rehacerla). Como el proyecto es compartido, las cuentas y sus ajustes en Supabase (confirmación de correo, altas nuevas…) valen para las dos apps: no los cambies solo por probar.

## Cómo sincroniza

- Todo se guarda primero en el equipo. Sin conexión queda «pendiente» y se sube después.
- Antes de sincronizar por primera vez se guarda una copia de lo que hay en el equipo: se descarga como `coches-para-cerrar-sandbox-copia-antes-de-sincronizar-….json` y se puede recuperar desde **Datos → Internet**.
- La primera vez, si hay datos distintos en el equipo y en internet, pregunta si juntarlos o usar los de internet. Al juntar, los talleres se unen por nombre y los coches por matrícula, para que no salgan repetidos.
- Si dos equipos cambian el mismo coche a la vez, queda el cambio del último en sincronizar.
- Los **archivos de los documentos** (carátulas, rehúses, peritaciones…) también se sincronizan, después de los datos. Se guardan en Supabase Storage, en el almacén **privado** `peritar-sandbox-documentos`, en una carpeta por cuenta (hasta 25 MB por archivo): contienen datos personales y solo se ven entrando con esa cuenta.
- Al quitar un documento, su archivo se borra de internet cuando hace más de 7 días que se subió (si se subió antes, en la siguiente sincronización). Del equipo no borra nada la sincronización.
- Si se abre un documento que aún no se ha bajado, se trae en ese momento.
- El botón **Novedades** cuenta la sincronización y enlaza con el programa de Windows de pruebas.
