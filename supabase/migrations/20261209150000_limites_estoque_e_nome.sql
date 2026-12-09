-- Limites que protegem a conta da pessoa e a rotina diária de todos:
-- um estoque gigante fazia "dias restantes" estourar o tipo int na view medicamentos_status,
-- o que derrubava o painel e o envio de lembretes de todas as contas.
alter table public.medicamentos
  add constraint medicamentos_estoque_maximo check (estoque_comprimidos <= 1000000),
  add constraint medicamentos_cartela_maxima check (comprimidos_por_cartela <= 1000);

-- Nome com até 80 letras também para quem altera direto pela API (o app já limita)
alter table public.profiles
  add constraint profiles_nome_tamanho check (char_length(nome) <= 80) not valid;
