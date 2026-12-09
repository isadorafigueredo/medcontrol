-- O limite de envio só olha as últimas 24 h: apaga diariamente os registros mais antigos,
-- para não guardar e-mails (inclusive de quem nunca criou conta) além do necessário.
select cron.schedule(
  'medcontrol-limpa-envios-email',
  '30 9 * * *',
  $job$ delete from public.envios_email where enviado_em < now() - interval '1 day' $job$
);
