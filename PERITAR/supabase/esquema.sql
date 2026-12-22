-- =============================================================================
-- PERITAR SANDBOX: TABLA PARA LA SINCRONIZACIÓN POR INTERNET
-- -----------------------------------------------------------------------------
-- Pegar TODO en Supabase -> SQL Editor y pulsar "Run". Se puede ejecutar varias
-- veces sin estropear nada.
-- =============================================================================

-- Una fila por usuario con todos sus datos.
create table if not exists public.peritar_datos (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  contenido jsonb not null,           -- Talleres, coches y cerrados.
  version bigint not null,            -- Sube de uno en uno: evita pisarse entre equipos.
  actualizado timestamptz default now()
);

-- Seguridad por filas (RLS): sin una política que lo permita, nadie ve ni cambia nada.
alter table public.peritar_datos enable row level security;

-- Cada usuario que ha entrado solo puede ver, crear y cambiar SU fila. No se puede borrar.
drop policy if exists "ver mi fila" on public.peritar_datos;
create policy "ver mi fila" on public.peritar_datos
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "crear mi fila" on public.peritar_datos;
create policy "crear mi fila" on public.peritar_datos
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "cambiar mi fila" on public.peritar_datos;
create policy "cambiar mi fila" on public.peritar_datos
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Permisos sobre la tabla (las políticas de arriba deciden sobre qué filas).
grant select, insert, update on public.peritar_datos to authenticated;

-- Avisar en tiempo real a los demás equipos cuando cambia la fila.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'peritar_datos') then
    alter publication supabase_realtime add table public.peritar_datos;
  end if;
end $$;
