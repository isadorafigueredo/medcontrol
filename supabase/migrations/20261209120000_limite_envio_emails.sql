-- Registro dos e-mails de confirmação e de convite enviados pela Edge Function gerenciar-usuarios,
-- para limitar abuso: no máximo 1 por minuto e 5 por dia para o mesmo endereço, e 200 por hora no total.
create table public.envios_email (
  id bigint generated always as identity primary key,
  email text not null,
  enviado_em timestamptz not null default now()
);
create index envios_email_email_idx on public.envios_email (email, enviado_em desc);
create index envios_email_enviado_idx on public.envios_email (enviado_em);

-- Só a Edge Function (service role) usa esta tabela
alter table public.envios_email enable row level security;
revoke all on public.envios_email from anon, authenticated;
grant select, insert on public.envios_email to service_role;
