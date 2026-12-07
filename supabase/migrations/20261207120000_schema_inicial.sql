-- MedControl: esquema inicial

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  papel text not null default 'visualizador' check (papel in ('admin','visualizador')),
  whatsapp text,
  criado_em timestamptz not null default now()
);

create table public.medicamentos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  comprimidos_por_cartela int not null check (comprimidos_por_cartela > 0),
  estoque_comprimidos int not null default 0 check (estoque_comprimidos >= 0),
  consumo_diario numeric(6,2) not null check (consumo_diario > 0),
  horario_tomar text,
  data_receita date,
  validade_receita date,
  ultimo_desconto_em date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.ajustes_estoque (
  id uuid primary key default gen_random_uuid(),
  medicamento_id uuid not null references public.medicamentos(id) on delete cascade,
  tipo text not null check (tipo in ('desconto_automatico','ajuste_manual','reposicao')),
  quantidade int not null,
  estoque_apos int not null,
  observacao text,
  criado_por uuid references auth.users(id),
  criado_em timestamptz not null default now()
);

create table public.lembretes_config (
  id uuid primary key default gen_random_uuid(),
  medicamento_id uuid references public.medicamentos(id) on delete cascade,
  tipo text not null check (tipo in ('estoque','receita')),
  dias_antes int not null check (dias_antes >= 0),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.lembretes_enviados (
  id uuid primary key default gen_random_uuid(),
  config_id uuid references public.lembretes_config(id) on delete set null,
  medicamento_id uuid not null references public.medicamentos(id) on delete cascade,
  tipo text not null,
  dias_antes int not null,
  referencia date not null,
  status text not null default 'enviado' check (status in ('enviado','falhou')),
  enviado_em timestamptz not null default now(),
  unique (medicamento_id, tipo, dias_antes, referencia)
);

-- Índices para chaves estrangeiras e histórico
create index ajustes_estoque_medicamento_idx on public.ajustes_estoque (medicamento_id, criado_em desc);
create index ajustes_estoque_criado_por_idx on public.ajustes_estoque (criado_por);
create index lembretes_config_medicamento_idx on public.lembretes_config (medicamento_id);
create index lembretes_enviados_config_idx on public.lembretes_enviados (config_id);

create view public.medicamentos_status with (security_invoker = true) as
select m.*,
  floor(m.estoque_comprimidos / m.consumo_diario)::int as dias_restantes,
  ((now() at time zone 'America/Sao_Paulo')::date
    + floor(m.estoque_comprimidos / m.consumo_diario)::int) as data_prevista_termino,
  case
    when m.estoque_comprimidos <= 0 then 'critico'
    when floor(m.estoque_comprimidos / m.consumo_diario) <= 3 then 'vermelho'
    when floor(m.estoque_comprimidos / m.consumo_diario) <= 10 then 'amarelo'
    else 'verde'
  end as status_alerta
from public.medicamentos m;

-- Lembretes iniciais (editáveis na tela de configuração)
insert into public.lembretes_config (tipo, dias_antes) values
  ('estoque', 15), ('estoque', 7), ('estoque', 3), ('receita', 15);

-- Papel do usuário logado
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and papel = 'admin')
$$;

-- Desconto diário automático (executado só pelo pg_cron)
create or replace function public.descontar_consumo_diario() returns void
language plpgsql security definer set search_path = '' as $$
declare hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  with calc as (
    select id, estoque_comprimidos as antes,
      greatest(estoque_comprimidos - round(consumo_diario * (hoje - ultimo_desconto_em))::int, 0) as depois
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

-- Perfil criado automaticamente para cada novo usuário
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nome', ''), split_part(new.email, '@', 1)));
  return new;
end $$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Registra o estoque inicial no histórico ao cadastrar um medicamento
create or replace function public.registrar_estoque_inicial() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.estoque_comprimidos > 0 then
    insert into public.ajustes_estoque (medicamento_id, tipo, quantidade, estoque_apos, observacao, criado_por)
    values (new.id, 'reposicao', new.estoque_comprimidos, new.estoque_comprimidos, 'Estoque inicial', (select auth.uid()));
  end if;
  return new;
end $$;

create trigger medicamentos_estoque_inicial
  after insert on public.medicamentos
  for each row execute function public.registrar_estoque_inicial();

-- Ajuste manual (define o novo total) e reposição (soma ao estoque), atômicos
create or replace function public.movimentar_estoque(
  p_medicamento_id uuid,
  p_tipo text,
  p_valor int,
  p_observacao text default null
) returns int
language plpgsql security invoker set search_path = '' as $$
declare
  atual int;
  novo int;
begin
  if not public.is_admin() then
    raise exception 'Apenas o administrador pode alterar o estoque';
  end if;

  select estoque_comprimidos into atual
    from public.medicamentos where id = p_medicamento_id for update;
  if not found then
    raise exception 'Medicamento não encontrado';
  end if;

  if p_tipo = 'ajuste_manual' then
    if p_valor < 0 then raise exception 'O estoque não pode ser negativo'; end if;
    novo := p_valor;
  elsif p_tipo = 'reposicao' then
    if p_valor <= 0 then raise exception 'A reposição deve ser maior que zero'; end if;
    novo := atual + p_valor;
  else
    raise exception 'Tipo de movimentação inválido';
  end if;

  update public.medicamentos
     set estoque_comprimidos = novo, atualizado_em = now()
   where id = p_medicamento_id;

  insert into public.ajustes_estoque (medicamento_id, tipo, quantidade, estoque_apos, observacao, criado_por)
  values (p_medicamento_id, p_tipo, novo - atual, novo, nullif(trim(p_observacao), ''), (select auth.uid()));

  return novo;
end $$;

revoke execute on function public.movimentar_estoque(uuid, text, int, text) from public, anon;
grant execute on function public.movimentar_estoque(uuid, text, int, text) to authenticated;

-- RLS
alter table public.profiles enable row level security;
alter table public.medicamentos enable row level security;
alter table public.ajustes_estoque enable row level security;
alter table public.lembretes_config enable row level security;
alter table public.lembretes_enviados enable row level security;

create policy "perfil proprio" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "atualiza proprio perfil" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "leitura" on public.medicamentos for select to authenticated using (true);
create policy "admin insere" on public.medicamentos for insert to authenticated with check ((select public.is_admin()));
create policy "admin atualiza" on public.medicamentos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin exclui" on public.medicamentos for delete to authenticated using ((select public.is_admin()));

create policy "leitura" on public.ajustes_estoque for select to authenticated using (true);
create policy "admin insere" on public.ajustes_estoque for insert to authenticated with check ((select public.is_admin()));
create policy "admin atualiza" on public.ajustes_estoque for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin exclui" on public.ajustes_estoque for delete to authenticated using ((select public.is_admin()));

create policy "leitura" on public.lembretes_config for select to authenticated using (true);
create policy "admin insere" on public.lembretes_config for insert to authenticated with check ((select public.is_admin()));
create policy "admin atualiza" on public.lembretes_config for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin exclui" on public.lembretes_config for delete to authenticated using ((select public.is_admin()));
-- lembretes_enviados: sem policies (acesso só via service role na Edge Function)

-- Permissões da Data API: nada para anônimos; familiares só leem
revoke all on public.profiles, public.medicamentos, public.ajustes_estoque,
  public.lembretes_config, public.lembretes_enviados, public.medicamentos_status from anon;
revoke all on public.lembretes_enviados from authenticated;

grant select on public.profiles to authenticated;
revoke insert, update, delete on public.profiles from authenticated;
-- O usuário só pode mudar o próprio nome e WhatsApp, nunca o papel
grant update (nome, whatsapp) on public.profiles to authenticated;

grant select, insert, update, delete on public.medicamentos, public.ajustes_estoque, public.lembretes_config to authenticated;
grant select on public.medicamentos_status to authenticated;
