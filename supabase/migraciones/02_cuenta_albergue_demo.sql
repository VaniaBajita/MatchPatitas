-- MatchPatitas · 02 · Cuentas del panel de albergues.
-- Antes, en Authentication → Users → Add user → Create new user, con «Auto
-- Confirm User» marcado, crea:
--   panel@matchpatitas.pe            la del stand, con la contraseña que quieras
--   prueba.albergue@matchpatitas.pe  solo para las pruebas automáticas
-- Las dos atienden a los tres albergues de la demo.

insert into public.miembros_albergue (usuario_id, albergue_id)
select u.id, a.id
from auth.users u
cross join public.albergues a
where u.email in ('panel@matchpatitas.pe', 'prueba.albergue@matchpatitas.pe')
on conflict do nothing;

-- Comprobación: debe mostrar 6 filas, tres por cuenta.
select u.email, m.albergue_id
from public.miembros_albergue m
join auth.users u on u.id = m.usuario_id
order by u.email, m.albergue_id;
