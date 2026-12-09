-- Nome e avatar de outra pessoa só ficam visíveis depois que o convite é aceito.
-- Antes, bastava convidar um e-mail para ler o perfil de quem tinha conta.
alter policy "perfis ligados por acesso" on public.profiles to authenticated
  using (exists (select 1 from public.acessos a
                  where a.aceito
                    and ((a.dono_id = id and a.visualizador_id = (select auth.uid()))
                      or (a.visualizador_id = id and a.dono_id = (select auth.uid())))));
