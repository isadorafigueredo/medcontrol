import Link from 'next/link';
import { AlertTriangle, BellRing, Plus, SlidersHorizontal, UserPlus, Users } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { MedicamentoCard } from '@/components/MedicamentoCard';
import { BotaoCompartilhar } from '@/components/BotaoCompartilhar';
import { Frasco } from '@/components/Frasco';
import { Avatar } from '@/components/Avatar';
import { dosagemBR, mensagemListaFalta, plural } from '@/lib/format';
import type { MedicamentoStatus, StatusAlerta } from '@/types';

const ORDEM: Record<StatusAlerta, number> = { critico: 0, vermelho: 1, amarelo: 2, verde: 3 };

export default async function PainelPage() {
  const { supabase, user, profile } = await getSessao();
  const primeiroNome = (profile?.nome ?? user.email ?? '').split(/[\s@]/)[0];
  const { data } = await supabase.from('medicamentos_status').select('*').order('nome');
  const todos = (data ?? []) as MedicamentoStatus[];
  const meds = todos.filter((m) => m.dono_id === user.id);

  // Medicamentos de quem compartilha comigo, agrupados por pessoa
  const outros = todos.filter((m) => m.dono_id !== user.id && m.ativo);
  const donos = Array.from(new Set(outros.map((m) => m.dono_id)));
  const { data: perfis } = donos.length
    ? await supabase.from('profiles').select('id, nome, avatar').in('id', donos)
    : { data: [] as { id: string; nome: string; avatar: string | null }[] };
  const perfilDono = new Map((perfis ?? []).map((p) => [p.id, p]));
  const compartilhados = donos
    .map((id) => ({
      id,
      nome: perfilDono.get(id)?.nome ?? 'Outra pessoa',
      avatar: perfilDono.get(id)?.avatar ?? null,
      meds: outros
        .filter((m) => m.dono_id === id)
        .sort((a, b) => ORDEM[a.status_alerta] - ORDEM[b.status_alerta] || a.dias_restantes - b.dias_restantes),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  const ativos = meds
    .filter((m) => m.ativo)
    .sort((a, b) => ORDEM[a.status_alerta] - ORDEM[b.status_alerta] || a.dias_restantes - b.dias_restantes);
  const inativos = meds.filter((m) => !m.ativo);
  const atencao = ativos.filter((m) => m.status_alerta !== 'verde');
  const proximoFim = ativos.length ? Math.max(0, Math.min(...ativos.map((m) => m.dias_restantes))) : null;
  const temCritico = atencao.some((m) => m.status_alerta === 'critico' || m.status_alerta === 'vermelho');

  return (
    <>
      <header className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#3e5a1e_0%,#557a2b_60%,#6f9440_100%)] p-6 text-white shadow-floating sm:p-9">
        <Frasco tom="claro" className="absolute -right-8 -top-10 -z-10 w-32 -rotate-[140deg] opacity-40 sm:w-40" />
        <Frasco tom="claro" className="absolute -bottom-16 right-24 -z-10 hidden w-36 rotate-[25deg] opacity-30 sm:block" />
        <p className="text-base font-medium text-primary-light">Olá, {primeiroNome}</p>
        <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-4xl">
          Meus <span className="text-primary-light">medicamentos</span>
        </h1>
        <p className="mt-2 max-w-md text-base text-white/80">Acompanhe seu estoque diário e suas reposições.</p>

        <dl className="mt-6 flex flex-wrap gap-6 sm:gap-10">
          <div className="selo">
            <dd className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold text-primary-darker ring-4 ring-white/25">
              {ativos.length}
            </dd>
            <dt className="text-sm font-semibold text-white/90">Em uso</dt>
          </div>
          <div className="selo">
            <dd
              className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold ring-4 ring-white/25 ${
                atencao.length > 0 ? 'bg-status-amarelo-fundo text-status-amarelo-texto' : 'bg-white text-primary-darker'
              }`}
            >
              {atencao.length}
            </dd>
            <dt className="text-sm font-semibold text-white/90">Precisam de atenção</dt>
          </div>
          <div className="selo">
            <dd className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold text-primary-darker ring-4 ring-white/25">
              {proximoFim ?? '—'}
            </dd>
            <dt className="text-sm font-semibold text-white/90">Dias até o próximo acabar</dt>
          </div>
        </dl>

        <Link href="/medicamentos/novo" className="btn mt-7 bg-white text-primary-darker hover:bg-primary-light lg:hidden">
          <Plus className="h-5 w-5" aria-hidden /> Novo medicamento
        </Link>
      </header>

      {atencao.length > 0 && (
        <section
          role="alert"
          className={`mt-6 flex gap-3 rounded-lg border p-5 ${
            temCritico
              ? 'border-status-vermelho/30 bg-status-vermelho-fundo text-status-vermelho-texto'
              : 'border-status-amarelo/40 bg-status-amarelo-fundo text-status-amarelo-texto'
          }`}
        >
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden />
          <div>
            <h2 className="text-lg font-bold">
              {plural(atencao.length, 'medicamento precisa', 'medicamentos precisam')} de atenção
            </h2>
            <ul className="mt-1 space-y-0.5 text-base">
              {atencao.map((m) => (
                <li key={m.id}>
                  <strong>{m.nome}{m.dosagem ? ` ${dosagemBR(m.dosagem)}` : ''}</strong>:{' '}
                  {m.status_alerta === 'critico'
                    ? 'o estoque acabou.'
                    : m.dias_restantes <= 0
                      ? 'acaba hoje.'
                      : `acaba em ${plural(m.dias_restantes, 'dia', 'dias')}.`}
                </li>
              ))}
            </ul>
            <BotaoCompartilhar
              texto={mensagemListaFalta(atencao)}
              rotulo={atencao.length > 1 ? 'Pedir ajuda aos amigos' : 'Pedir ajuda'}
              className="btn mt-4 border border-current bg-white/70 hover:bg-white"
            />
          </div>
        </section>
      )}

      <section className="cartao mt-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light/60 text-primary-dark">
          <BellRing className="h-5 w-5" aria-hidden />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold">Configuração de lembretes</h2>
          <p className="text-sm text-on-surface-variant">Avisos automáticos por e-mail para estoque baixo e receitas.</p>
        </div>
        <Link href="/lembretes" className="btn-secundario">
          <SlidersHorizontal className="h-5 w-5" aria-hidden /> Ajustar alertas
        </Link>
      </section>

      <section className="cartao mt-3 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
          <Users className="h-5 w-5" aria-hidden />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold">Quem acompanha você</h2>
          <p className="text-sm text-on-surface-variant">Deixe familiares verem seus medicamentos e receberem os lembretes.</p>
        </div>
        <Link href="/usuarios#nova-pessoa" className="btn-secundario">
          <UserPlus className="h-5 w-5" aria-hidden /> Adicionar pessoa
        </Link>
      </section>

      <section className="mt-6 space-y-4" aria-label="Medicamentos ativos">
        {ativos.length === 0 && (
          <div className="cartao p-8 text-center">
            <p className="text-lg font-semibold">Nenhum medicamento cadastrado.</p>
            <Link href="/medicamentos/novo" className="btn-primario mt-4">
              <Plus className="h-5 w-5" aria-hidden /> Cadastrar o primeiro
            </Link>
          </div>
        )}
        {ativos.map((m) => (
          <MedicamentoCard key={m.id} med={m} podeEditar />
        ))}
      </section>

      {inativos.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-base font-semibold text-on-surface-variant">
            {plural(inativos.length, 'medicamento desativado', 'medicamentos desativados')}
          </summary>
          <ul className="mt-3 space-y-2">
            {inativos.map((m) => (
              <li key={m.id}>
                <Link href={`/medicamentos/${m.id}`} className="cartao flex min-h-[52px] items-center justify-between px-5 text-base hover:bg-surface-low">
                  <span>{m.nome}</span>
                  <span className="text-sm text-on-surface-variant">Desativado</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}

      {compartilhados.map((grupo) => (
        <section key={grupo.id} className="mt-10" aria-label={`Medicamentos de ${grupo.nome}`}>
          <h2 className="flex items-center gap-3 text-2xl font-bold text-primary-darker">
            <Avatar nome={grupo.nome} avatar={grupo.avatar} className="h-11 w-11 text-lg" /> Medicamentos de {grupo.nome}
          </h2>
          <p className="mt-1 text-base text-on-surface-variant">Você acompanha, mas só {grupo.nome} pode alterar.</p>
          <div className="mt-4 space-y-4">
            {grupo.meds.map((m) => (
              <MedicamentoCard key={m.id} med={m} podeEditar={false} dono={grupo.nome} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
