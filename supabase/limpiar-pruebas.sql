-- MatchPatitas · Borra lo que crean las pruebas automáticas. Correrlo antes de
-- la exposición para que el panel empiece vacío. Las solicitudes de esas
-- cuentas se borran con ellas.

delete from public.pedidos_albergue where correo = 'prueba@matchpatitas.pe';
delete from auth.users where email like 'prueba.%@matchpatitas.pe';

-- Comprobación: ambas en 0.
select
  (select count(*) from auth.users where email like 'prueba.%@matchpatitas.pe') as cuentas_de_prueba,
  (select count(*) from public.solicitudes s
     join auth.users u on u.id = s.adoptante_id
     where u.email like 'prueba.%@matchpatitas.pe') as solicitudes_de_prueba;
