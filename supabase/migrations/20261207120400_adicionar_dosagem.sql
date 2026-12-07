-- Dosagem do medicamento (ex.: 50mg, 2000UI)
alter table public.medicamentos add column dosagem text;

-- Nova coluna entra no fim da view para permitir "create or replace"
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
  m.dosagem
from public.medicamentos m;
