// =============================================================================
// AJUSTES DE LA SINCRONIZACIÓN POR INTERNET (SANDBOX)
// -----------------------------------------------------------------------------
// El servicio (Supabase) va escrito aquí: así no hay que pegar nada en la app.
//
// ¿Es seguro que la dirección y la clave estén en el código? Sí: la clave
// «publishable» es PÚBLICA por diseño (cualquiera puede verla en la web). No da
// acceso a ningún dato: la protección es la RLS de la base de datos (ver
// supabase/esquema.sql), que solo deja a cada cuenta ver y cambiar SU fila.
// La clave que NUNCA debe aparecer aquí es la secreta («sb_secret_…» o
// «service_role»), que se salta esa protección.
//
// SANDBOX: las claves de localStorage de la sincronización empiezan TODAS por
// «peritar-sandbox-sincro-», porque la sandbox comparte dominio con la app real y
// no debe tocar las suyas. El proyecto de Supabase es el mismo que el de la real,
// pero la tabla es otra (ver nube.ts). NO CAMBIARLAS: se perderían la sesión, la
// base de la mezcla y la copia de antes de sincronizar.
// =============================================================================

// Dirección del proyecto y clave pública.
export const SERVICIO = {
  url: 'https://sgzaafkaioiamjqotmjk.supabase.co',
  clave: 'sb_publishable_8fBOZQyQBv9YMvC_hq3ZYQ_QdK1pfcI',
};

// Sesión de Supabase (la guarda su librería).
export const CLAVE_SESION = 'peritar-sandbox-sincro-sesion';
// Última «base» sincronizada y su versión.
export const CLAVE_SINCRO = 'peritar-sandbox-sincro-base';
// Copia de los datos del equipo hecha antes de la primera sincronización.
export const CLAVE_COPIA_PREVIA = 'peritar-sandbox-sincro-copia-previa';
// Almacén privado de Supabase Storage con los archivos de los documentos.
// SANDBOX: en la app real será otro.
export const BUCKET_DOCUMENTOS = 'peritar-sandbox-documentos';
