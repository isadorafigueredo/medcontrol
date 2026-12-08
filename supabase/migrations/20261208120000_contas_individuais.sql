-- Cada pessoa tem os próprios medicamentos. Quem é dono pode dar acesso
-- somente leitura a outras pessoas (tabela acessos).

-- 1) Dono dos medicamentos e dos lembretes (dados atuais ficam com o admin atual)
alter table public.medicamentos add column dono_id uuid references auth.users(id) on delete cascade;
alter table public.lembretes_config add column dono_id uuid references auth.users(id) on delete cascade;

update public.medicamentos
   set dono_id = (select id from public.profiles where papel = 'admin' order by criado_em limit 1)
 where dono_id is null;
update public.lembretes_config
   set dono_id = (select id from public.profiles where papel = 'admin' order by criado_em limit 1)
 where dono_id is null;

alter table public.medicamentos alter column dono_id set not null, alter column dono_id set default auth.uid();
alter table public.lembretes_config alter column dono_id set not null, alter column dono_id set default auth.uid();

create index medicamentos_dono_idx on public.medicamentos (dono_id);
create index lembretes_config_dono_idx on public.lembretes_config (dono_id);

-- A view ganha dono_id no fim (permite "create or replace")
create or replace view public.medicamentos_status with (security_invoker = true) as
select m.id, m.nome, m.comprimidos_por_cartela, m.estoque_comprimidos, m.consumo_diario,
  m.horario_tomar, m.data_receita, m.validade_receita, m.ultimo_desconto_em, m.ativo,
  m.criado_em, m.atualizado_em,
  floor(m.estoque_comprimidos / m.consumo_diario)::int as dias_restantes,
  ((now() at time zone 'America/Sao_Paulo')::date
    + floor(m.estoque_comprimidos / m.consumo_diario)::int) as data_prevista_termino,
  case
    when m.estoque_comprimidos <= 0 then 'critico'
    when floor(m.estoque_comprimidos / m.consumo_diario) <= 3 then 'vermelho'
    when floor(m.estoque_comprimidos / m.consumo_diario) <= 10 then 'amarelo'
    else 'verde'
  end as status_alerta,
  m.dosagem,
  m.dono_id
from public.medicamentos m;

-- 2) Quem acompanha os medicamentos de quem (somente leitura)
create table public.acessos (
  dono_id uuid not null references auth.users(id) on delete cascade,
  visualizador_id uuid not null references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (dono_id, visualizador_id),
  check (dono_id <> visualizador_id)
);
create index acessos_visualizador_idx on public.acessos (visualizador_id);

-- Familiares que já existiam continuam acompanhando o admin atual
insert into public.acessos (dono_id, visualizador_id)
select a.id, v.id
  from public.profiles a, public.profiles v
 where a.papel = 'admin' and v.papel = 'visualizador'
   and a.id = (select id from public.profiles where papel = 'admin' order by criado_em limit 1)
on conflict do nothing;

alter table public.acessos enable row level security;

-- 3) Regra central: eu vejo o que é meu ou o que alguém compartilhou comigo
create or replace function public.pode_ver(p_dono uuid) returns boolean
language sql stable security invoker set search_path = '' as $$
  select p_dono = (select auth.uid())
      or exists (select 1 from public.acessos
                  where dono_id = p_dono and visualizador_id = (select auth.uid()))
$$;
revoke execute on function public.pode_ver(uuid) from public, anon;
grant execute on function public.pode_ver(uuid) to authenticated;

-- 4) Políticas: as antigas (modelo de admin único) são alteradas no lugar
alter policy "leitura" on public.medicamentos to authenticated
  using ((select public.pode_ver(dono_id)));
alter policy "admin insere" on public.medicamentos to authenticated
  with check (dono_id = (select auth.uid()));
alter policy "admin atualiza" on public.medicamentos to authenticated
  using (dono_id = (select auth.uid())) with check (dono_id = (select auth.uid()));
alter policy "admin exclui" on public.medicamentos to authenticated
  using (dono_id = (select auth.uid()));
alter policy "leitura" on public.medicamentos rename to "ver meus ou compartilhados";
alter policy "admin insere" on public.medicamentos rename to "dono insere";
alter policy "admin atualiza" on public.medicamentos rename to "dono atualiza";
alter policy "admin exclui" on public.medicamentos rename to "dono exclui";

alter policy "leitura" on public.ajustes_estoque to authenticated
  using (exists (select 1 from public.medicamentos m
                  where m.id = medicamento_id and (select public.pode_ver(m.dono_id))));
alter policy "admin insere" on public.ajustes_estoque to authenticated
  with check (exists (select 1 from public.medicamentos m
                       where m.id = medicamento_id and m.dono_id = (select auth.uid())));
alter policy "admin atualiza" on public.ajustes_estoque to authenticated
  using (exists (select 1 from public.medicamentos m
                  where m.id = medicamento_id and m.dono_id = (select auth.uid())))
  with check (exists (select 1 from public.medicamentos m
                       where m.id = medicamento_id and m.dono_id = (select auth.uid())));
alter policy "admin exclui" on public.ajustes_estoque to authenticated
  using (exists (select 1 from public.medicamentos m
                  where m.id = medicamento_id and m.dono_id = (select auth.uid())));
alter policy "leitura" on public.ajustes_estoque rename to "ver meus ou compartilhados";
alter policy "admin insere" on public.ajustes_estoque rename to "dono insere";
alter policy "admin atualiza" on public.ajustes_estoque rename to "dono atualiza";
alter policy "admin exclui" on public.ajustes_estoque rename to "dono exclui";

alter policy "leitura" on public.lembretes_config to authenticated
  using (dono_id = (select auth.uid()));
alter policy "admin insere" on public.lembretes_config to authenticated
  with check (dono_id = (select auth.uid()));
alter policy "admin atualiza" on public.lembretes_config to authenticated
  using (dono_id = (select auth.uid())) with check (dono_id = (select auth.uid()));
alter policy "admin exclui" on public.lembretes_config to authenticated
  using (dono_id = (select auth.uid()));
alter policy "leitura" on public.lembretes_config rename to "dono le";
alter policy "admin insere" on public.lembretes_config rename to "dono insere";
alter policy "admin atualiza" on public.lembretes_config rename to "dono atualiza";
alter policy "admin exclui" on public.lembretes_config rename to "dono exclui";

create policy "ver meus acessos" on public.acessos for select to authenticated
  using (dono_id = (select auth.uid()) or visualizador_id = (select auth.uid()));
create policy "dono ou visualizador remove" on public.acessos for delete to authenticated
  using (dono_id = (select auth.uid()) or visualizador_id = (select auth.uid()));

-- Nomes de quem compartilha comigo e de quem me acompanha
create policy "perfis ligados por acesso" on public.profiles for select to authenticated
  using (exists (select 1 from public.acessos a
                  where (a.dono_id = id and a.visualizador_id = (select auth.uid()))
                     or (a.visualizador_id = id and a.dono_id = (select auth.uid()))));

-- 5) Movimentar estoque: só o dono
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
  select estoque_comprimidos into atual
    from public.medicamentos
   where id = p_medicamento_id and dono_id = (select auth.uid())
   for update;
  if not found then
    raise exception 'Medicamento não encontrado ou sem permissão';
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

-- 6) Conta nova já nasce com os lembretes padrão
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome, papel)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nome', ''), split_part(new.email, '@', 1)), 'admin');
  insert into public.lembretes_config (dono_id, tipo, dias_antes) values
    (new.id, 'estoque', 15), (new.id, 'estoque', 7), (new.id, 'estoque', 3), (new.id, 'receita', 15);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 7) Permissões
revoke all on public.acessos from anon;
grant select, delete on public.acessos to authenticated;
grant select, insert, delete on public.acessos to service_role;
