-- MatchPatitas · 01 · Cuentas, solicitudes de adopción y pedidos de albergues.
-- Se pega entero en el SQL Editor de Supabase y se ejecuta una sola vez.
--
-- Las tablas nuevas no quedan expuestas a la API por defecto: cada una lleva
-- RLS y solo los permisos que usa la página.

create schema if not exists privado;

-- Albergues y mascotas: por ahora solo lo que la base necesita para saber a
-- qué albergue va cada solicitud. La ficha completa sigue en
-- web/src/lib/catalogo/demo.ts hasta que el panel registre mascotas.
create table public.albergues (
  id text primary key,
  nombre text not null
);

create table public.mascotas (
  id text primary key,
  albergue_id text not null references public.albergues (id),
  nombre text not null
);

insert into public.albergues (id, nombre) values
  ('barranco', 'Patitas de Barranco'),
  ('san-miguel', 'Huellitas San Miguel'),
  ('los-olivos', 'Refugio Los Olivos');

insert into public.mascotas (id, albergue_id, nombre) values
  ('fabio', 'barranco', 'Fabio'),
  ('luna', 'san-miguel', 'Luna'),
  ('rocky', 'los-olivos', 'Rocky'),
  ('canela', 'barranco', 'Canela'),
  ('toby', 'san-miguel', 'Toby'),
  ('max', 'los-olivos', 'Max'),
  ('kira', 'barranco', 'Kira'),
  ('bruno', 'san-miguel', 'Bruno'),
  ('michi', 'los-olivos', 'Michi'),
  ('nala', 'barranco', 'Nala'),
  ('simon', 'san-miguel', 'Simón'),
  ('mora', 'los-olivos', 'Mora'),
  ('pelusa', 'barranco', 'Pelusa'),
  ('copito', 'san-miguel', 'Copito'),
  ('nube', 'los-olivos', 'Nube');

-- Quién atiende cada albergue. Se llena solo desde el SQL Editor: nadie puede
-- volverse miembro de un albergue desde la página.
create table public.miembros_albergue (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  albergue_id text not null references public.albergues (id),
  primary key (usuario_id, albergue_id)
);

create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  adoptante_id uuid not null references auth.users (id) on delete cascade,
  mascota_id text not null references public.mascotas (id),
  albergue_id text not null references public.albergues (id),
  estado text not null default 'en_revision' check (estado in (
    'en_revision', 'entrevista_por_agendar', 'entrevista_agendada',
    'aprobada', 'compromiso_aceptado', 'entregada', 'no_avanzo'
  )),
  nombre text not null check (char_length(nombre) between 3 and 120),
  dni text not null check (dni ~ '^[0-9]{8}$'),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  correo text not null check (char_length(correo) between 5 and 200),
  distrito text not null check (char_length(distrito) between 1 and 60),
  -- Compatibilidad y test al momento de postular: es lo que el albergue revisa.
  porcentaje integer not null check (porcentaje between 0 and 100),
  perfil jsonb not null check (jsonb_typeof(perfil) = 'object' and pg_column_size(perfil) < 4000),
  horarios timestamptz[] not null default '{}',
  horario timestamptz,
  creada timestamptz not null default now(),
  actualizada timestamptz not null default now()
);

-- Una solicitud abierta por persona y mascota; si no avanzó, puede volver a postular.
create unique index solicitudes_una_por_mascota
  on public.solicitudes (adoptante_id, mascota_id)
  where estado <> 'no_avanzo';

create index solicitudes_albergue on public.solicitudes (albergue_id, creada desc);

-- Al postular, la solicitud siempre empieza en revisión, a nombre de quien
-- inició sesión y para el albergue de la mascota, mande lo que mande el navegador.
create function privado.preparar_solicitud() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.adoptante_id := auth.uid();
  new.albergue_id := (select m.albergue_id from public.mascotas m where m.id = new.mascota_id);
  new.estado := 'en_revision';
  new.horarios := '{}';
  new.horario := null;
  new.creada := now();
  new.actualizada := now();
  return new;
end;
$$;

-- Cada paso lo da quien corresponde y desde el estado que corresponde: la
-- persona agenda la entrevista y acepta el compromiso; el albergue
-- preselecciona, resuelve y confirma la entrega.
create function privado.validar_paso() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  es_adoptante boolean := old.adoptante_id = auth.uid();
  es_albergue boolean := exists (
    select 1 from public.miembros_albergue m
    where m.usuario_id = auth.uid() and m.albergue_id = old.albergue_id
  );
  paso text := old.estado || '>' || new.estado;
  mismos_horarios boolean := new.horarios = old.horarios and new.horario is not distinct from old.horario;
begin
  if es_adoptante and paso = 'entrevista_por_agendar>entrevista_agendada'
     and new.horarios = old.horarios and new.horario = any (old.horarios) then
    null;
  elsif es_adoptante and paso = 'aprobada>compromiso_aceptado' and mismos_horarios then
    null;
  elsif es_albergue and paso = 'en_revision>entrevista_por_agendar'
     and cardinality(new.horarios) between 1 and 5 and new.horario is null then
    null;
  elsif es_albergue and mismos_horarios and paso in (
    'en_revision>no_avanzo', 'entrevista_agendada>aprobada',
    'entrevista_agendada>no_avanzo', 'compromiso_aceptado>entregada'
  ) then
    null;
  else
    raise exception 'Paso no permitido: %', paso using errcode = '42501';
  end if;
  new.actualizada := now();
  return new;
end;
$$;

create trigger preparar before insert on public.solicitudes
  for each row execute function privado.preparar_solicitud();

create trigger validar before update on public.solicitudes
  for each row execute function privado.validar_paso();

-- Pedidos de «Quiero asociarme». Se envían sin cuenta y solo se leen desde el panel de Supabase.
create table public.pedidos_albergue (
  id uuid primary key default gen_random_uuid(),
  organizacion text not null check (char_length(organizacion) between 2 and 120),
  responsable text not null check (char_length(responsable) between 3 and 120),
  correo text not null check (char_length(correo) between 5 and 200),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  distrito text not null check (char_length(distrito) between 1 and 60),
  mensaje text not null default '' check (char_length(mensaje) <= 1000),
  creado timestamptz not null default now()
);

-- RLS

alter table public.albergues enable row level security;
alter table public.mascotas enable row level security;
alter table public.miembros_albergue enable row level security;
alter table public.solicitudes enable row level security;
alter table public.pedidos_albergue enable row level security;

create policy "Cualquiera ve los albergues" on public.albergues
  for select to anon, authenticated using (true);

create policy "Cualquiera ve las mascotas" on public.mascotas
  for select to anon, authenticated using (true);

create policy "Cada quien ve sus albergues" on public.miembros_albergue
  for select to authenticated using (usuario_id = (select auth.uid()));

create policy "La ven quien postuló y su albergue" on public.solicitudes
  for select to authenticated using (
    adoptante_id = (select auth.uid())
    or albergue_id in (select m.albergue_id from public.miembros_albergue m where m.usuario_id = (select auth.uid()))
  );

create policy "Postula quien inició sesión" on public.solicitudes
  for insert to authenticated with check (adoptante_id = (select auth.uid()));

-- Qué paso puede dar cada uno lo decide privado.validar_paso().
create policy "La avanzan quien postuló y su albergue" on public.solicitudes
  for update to authenticated
  using (
    adoptante_id = (select auth.uid())
    or albergue_id in (select m.albergue_id from public.miembros_albergue m where m.usuario_id = (select auth.uid()))
  )
  with check (
    adoptante_id = (select auth.uid())
    or albergue_id in (select m.albergue_id from public.miembros_albergue m where m.usuario_id = (select auth.uid()))
  );

create policy "Cualquiera puede pedir asociarse" on public.pedidos_albergue
  for insert to anon, authenticated with check (true);

-- Permisos: se quitan los que el proyecto pudiera dar por defecto y se dan solo
-- los que usa la página. En solicitudes solo se pueden cambiar el estado y los horarios.

revoke all on public.albergues, public.mascotas, public.miembros_albergue,
  public.solicitudes, public.pedidos_albergue from anon, authenticated;

grant select on public.albergues, public.mascotas to anon, authenticated;
grant select on public.miembros_albergue to authenticated;
grant select, insert on public.solicitudes to authenticated;
grant update (estado, horarios, horario) on public.solicitudes to authenticated;
grant insert on public.pedidos_albergue to anon, authenticated;

-- Comprobación: debe mostrar 3 albergues y 15 mascotas.
select
  (select count(*) from public.albergues) as albergues,
  (select count(*) from public.mascotas) as mascotas,
  (select count(*) from pg_trigger where tgrelid = 'public.solicitudes'::regclass and not tgisinternal) as triggers;
