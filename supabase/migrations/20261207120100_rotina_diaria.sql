-- Rotina diária: desconto do consumo + envio de lembretes (06:00 America/Sao_Paulo = 09:00 UTC)
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Segredo compartilhado entre o pg_cron e a Edge Function, guardado no Vault
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'medcontrol_cron_secret', 'Autoriza o pg_cron a chamar enviar-lembretes');

create or replace function public.verificar_cron_secret(p_segredo text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'medcontrol_cron_secret' and decrypted_secret = p_segredo
  )
$$;

revoke execute on function public.verificar_cron_secret(text) from public, anon, authenticated;
grant execute on function public.verificar_cron_secret(text) to service_role;

select cron.schedule(
  'medcontrol-rotina-diaria',
  '0 9 * * *',
  $job$
    select public.descontar_consumo_diario();
    select net.http_post(
      url := 'https://ypjorggplhnbosgxwqbb.supabase.co/functions/v1/enviar-lembretes',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'medcontrol_cron_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );
  $job$
);
