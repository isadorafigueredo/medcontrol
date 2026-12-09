-- Excluir conta falhava: ajustes_estoque.criado_por apontava para auth.users sem "on delete",
-- e todo medicamento cadastrado grava um ajuste ("Estoque inicial"), o que travava o deleteUser.
-- Os ajustes da própria conta já somem em cascata pelo medicamento; aqui só soltamos o autor.
alter table public.ajustes_estoque
  drop constraint ajustes_estoque_criado_por_fkey,
  add constraint ajustes_estoque_criado_por_fkey
    foreign key (criado_por) references auth.users(id) on delete set null;
