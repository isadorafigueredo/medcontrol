-- 1) Desconto diário com consumo fracionado (0,5; 1,5; 0,25 por dia).
-- Antes: round(consumo * dias) por execução. 0,5/dia descontava 1 por dia (o dobro)
-- e 0,25/dia nunca descontava. Agora desconta o consumo acumulado até hoje menos o
-- acumulado até o último desconto, ambos arredondados para baixo a partir de uma data
-- fixa: 0,5/dia desconta 0, 1, 0, 1... e nenhuma fração se perde entre os dias.
create or replace function public.descontar_consumo_diario() returns void
language plpgsql security definer set search_path = '' as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  base constant date := date '2000-01-01';
begin
  with calc as (
    select id, estoque_comprimidos as antes,
      greatest(estoque_comprimidos
        - (floor(consumo_diario * (hoje - base)) - floor(consumo_diario * (ultimo_desconto_em - base)))::int, 0) as depois
    from public.medicamentos
    where ativo and ultimo_desconto_em < hoje
  ), log as (
    insert into public.ajustes_estoque (medicamento_id, tipo, quantidade, estoque_apos)
    select id, 'desconto_automatico', depois - antes, depois from calc where depois <> antes
  )
  update public.medicamentos m
     set estoque_comprimidos = c.depois, ultimo_desconto_em = hoje, atualizado_em = now()
    from calc c where m.id = c.id;
end $$;

revoke execute on function public.descontar_consumo_diario() from public, anon, authenticated;

-- 2) Acompanhar alguém passa a exigir aceite de quem vai acompanhar.
-- Quem já acompanhava continua aceito; os convites novos nascem pendentes.
alter table public.acessos add column aceito boolean not null default true;
alter table public.acessos alter column aceito set default false;

create or replace function public.pode_ver(p_dono uuid) returns boolean
language sql stable security invoker set search_path = '' as $$
  select p_dono = (select auth.uid())
      or exists (select 1 from public.acessos
                  where dono_id = p_dono and visualizador_id = (select auth.uid()) and aceito)
$$;

grant update (aceito) on public.acessos to service_role;
