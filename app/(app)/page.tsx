import Link from 'next/link';
import { AlertTriangle, BellRing, Plus, SlidersHorizontal, UserPlus, Users } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { MedicamentoCard } from '@/components/MedicamentoCard';
import { BotaoCompartilhar } from '@/components/BotaoCompartilhar';
import { mensagemListaFalta, plural } from '@/lib/format';
import type { MedicamentoStatus, StatusAlerta } from '@/types';

const ORDEM: Record<StatusAlerta, number> = { critico: 0, vermelho: 1, amarelo: 2, verde: 3 };

export default async function PainelPage() {
  const { supabase, isAdmin } = await getSessao();
  const { data } = await supabase.from('medicamentos_status').select('*').order('nome');
  const meds = (data ?? []) as MedicamentoStatus[];

  const ativos = meds
    .filter((m) => m.ativo)
    .sort((a, b) => ORDEM[a.status_alerta] - ORDEM[b.status_alerta] || a.dias_restantes - b.dias_restantes);
  const inativos = meds.filter((m) => !m.ativo);
  const atencao = ativos.filter((m) => m.status_alerta !== 'verde');
  const temCritico = atencao.some((m) => m.status_alerta === 'critico' || m.status_alerta === 'vermelho');

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Meus medicamentos</h1>
          <p className="mt-1 text-base text-on-surface-variant">Acompanhe seu estoque diário e suas reposições.</p>
        </div>
        {isAdmin && (
          <Link href="/medicamentos/novo" className="btn-primario hidden sm:inline-flex lg:hidden">
            <Plus className="h-5 w-5" aria-hidden /> Novo medicamento
          </Link>
        )}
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
                  <strong>{m.nome}{m.dosagem ? ` ${m.dosagem}` : ''}</strong>:{' '}
                  {m.status_alerta === 'critico'
                    ? 'o estoque acabou.'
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

      {isAdmin && (
        <section className="cartao mt-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light/60 text-primary-dark">
            <BellRing className="h-5 w-5" aria-hidden />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold">Configuração de lembretes</h2>
            <p className="text-sm text-on-surface-variant">Avisos automáticos por WhatsApp para estoque baixo e receitas.</p>
          </div>
          <Link href="/lembretes" className="btn-secundario">
            <SlidersHorizontal className="h-5 w-5" aria-hidden /> Ajustar alertas
          </Link>
        </section>
      )}

      {isAdmin && (
        <section className="cartao mt-3 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
            <Users className="h-5 w-5" aria-hidden />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold">Pessoas com acesso</h2>
            <p className="text-sm text-on-surface-variant">Crie logins para familiares acompanharem seus medicamentos.</p>
          </div>
          <Link href="/usuarios#nova-pessoa" className="btn-secundario">
            <UserPlus className="h-5 w-5" aria-hidden /> Adicionar pessoa
          </Link>
        </section>
      )}

      <section className="mt-6 space-y-4" aria-label="Medicamentos ativos">
        {ativos.length === 0 && (
          <div className="cartao p-8 text-center">
            <p className="text-lg font-semibold">Nenhum medicamento cadastrado.</p>
            {isAdmin && (
              <Link href="/medicamentos/novo" className="btn-primario mt-4">
                <Plus className="h-5 w-5" aria-hidden /> Cadastrar o primeiro
              </Link>
            )}
          </div>
        )}
        {ativos.map((m) => (
          <MedicamentoCard key={m.id} med={m} isAdmin={isAdmin} />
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
    </>
  );
}
