-- A Edge Function (service role) lê o status e registra os lembretes enviados
grant select on public.medicamentos_status, public.medicamentos, public.profiles, public.lembretes_config, public.ajustes_estoque to service_role;
grant select, insert, update on public.lembretes_enviados to service_role;
