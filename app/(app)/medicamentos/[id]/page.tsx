import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ClipboardCheck, MinusCircle, Pill, SlidersHorizontal, Power, Trash2 } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { StatusBadge } from '@/components/StatusBadge';
import { AcoesEstoque } from '@/components/AcoesEstoque';
import { BotaoConfirmar } from '@/components/BotaoConfirmar';
import { alternarAtivo, excluirMedicamento } from '../actions';
import { BotaoCompartilhar } from '@/components/BotaoCompartilhar';
import { STATUS_INFO, TIPO_AJUSTE, dataBR, dosagemBR, dataHoraBR, diasAte, mensagemFalta, numeroBR, plural } from '@/lib/format';
import type { AjusteEstoque, MedicamentoStatus, TipoAjuste } from '@/types';

const ICONE_AJUSTE: Record<TipoAjuste, { icone: typeof Pill; classe: string; cor: string }> = {
  desconto_automatico: { icone: MinusCircle, classe: 'bg-primary-soft text-primary-dark', cor: 'text-status-vermelho-texto' },
  ajuste_manual: { icone: SlidersHorizontal, classe: 'bg-secondary-soft text-secondary', cor: 'text-secondary' },
  reposicao: { icone: ClipboardCheck, classe: 'bg-status-verde-fundo text-status-verde-texto', cor: 'text-status-verde-texto' },
};

export default async function DetalhesPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { acao?: string };
}) {
  const { supabase, user } = await getSessao();
  const [{ data: med }, { data: historico }] = await Promise.all([
    supabase.from('medicamentos_status').select('*').eq('id', params.id).maybeSingle<MedicamentoStatus>(),
    supabase
      .from('ajustes_estoque')
      .select('*')
      .eq('medicamento_id', params.id)
      .order('criado_em', { ascending: false })
      .limit(30),
  ]);
  if (!med) notFound();
  const podeEditar = med.dono_id === user.id;
  const { data: dono } = podeEditar
    ? { data: null }
    : await supabase.from('profiles').select('nome').eq('id', med.dono_id).maybeSingle<{ nome: string }>();

  const info = STATUS_INFO[med.status_alerta];
  const cartelas = Math.floor(med.estoque_comprimidos / med.comprimidos_por_cartela);
  const receitaDias = med.validade_receita ? diasAte(med.validade_receita) : null;
  const urgente = med.status_alerta === 'critico' || med.status_alerta === 'vermelho';

  return (
    <>
      <nav className="text-sm">
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 font-medium text-on-surface-variant hover:text-on-surface">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar ao painel
        </Link>
      </nav>

      {!podeEditar && (
        <p className="mt-2 rounded-md bg-secondary-soft px-4 py-3 text-base text-secondary">
          Medicamento de <strong>{dono?.nome ?? 'outra pessoa'}</strong>. Você acompanha, mas só a pessoa pode alterar.
        </p>
      )}

      <section className="cartao mt-2 p-5 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${info.icone}`}>
            <Pill className="h-7 w-7" aria-hidden />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-primary-darker">
                {med.nome}
                {med.dosagem && <span className="ml-2 text-on-surface-variant">{dosagemBR(med.dosagem)}</span>}
              </h1>
              <StatusBadge status={med.status_alerta} dias={med.dias_restantes} />
              {!med.ativo && (
                <span className="rounded-full bg-surface-highest px-3 py-1 text-sm font-semibold">Desativado</span>
              )}
            </div>
            <p className="mt-1 text-base text-on-surface-variant">
              Tomar {numeroBR(Number(med.consumo_diario))} comprimido(s) por dia
            </p>
          </div>
          {med.status_alerta !== 'verde' && (
            <BotaoCompartilhar texto={mensagemFalta(med, podeEditar ? undefined : dono?.nome ?? 'Uma pessoa')} rotulo="Pedir ajuda" className="btn-secundario shrink-0" />
          )}
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-surface-high pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md bg-surface-low p-4">
            <dt className="text-sm text-on-surface-variant">Quantidade restante</dt>
            <dd className="mt-1 text-2xl font-bold text-primary-dark">{plural(med.estoque_comprimidos, 'comprimido', 'comprimidos')}</dd>
            <dd className="text-sm text-on-surface-variant">
              {plural(cartelas, 'cartela completa', 'cartelas completas')} ({med.comprimidos_por_cartela} por cartela)
            </dd>
          </div>
          <div className={`rounded-md p-4 ${urgente ? 'bg-status-vermelho-fundo ring-1 ring-status-vermelho/30' : med.status_alerta === 'amarelo' ? 'bg-status-amarelo-fundo' : 'bg-surface-low'}`}>
            <dt className={`text-sm ${urgente || med.status_alerta === 'amarelo' ? info.texto : 'text-on-surface-variant'}`}>Dias para acabar</dt>
            <dd className={`mt-1 text-2xl font-bold ${info.texto}`}>{plural(med.dias_restantes, 'dia', 'dias')}</dd>
            <dd className={`text-sm ${info.texto}`}>Término previsto em {dataBR(med.data_prevista_termino)}</dd>
          </div>
          <div className="rounded-md bg-surface-low p-4">
            <dt className="text-sm text-on-surface-variant">Horário de tomar</dt>
            <dd className="mt-1 text-2xl font-bold">{med.horario_tomar ?? '—'}</dd>
          </div>
          <div className="rounded-md bg-surface-low p-4">
            <dt className="text-sm text-on-surface-variant">Data da receita</dt>
            <dd className="mt-1 text-2xl font-bold">{dataBR(med.data_receita)}</dd>
            {med.validade_receita && (
              <dd className={`text-sm ${receitaDias !== null && receitaDias < 0 ? 'font-semibold text-status-vermelho-texto' : 'text-on-surface-variant'}`}>
                {receitaDias !== null && receitaDias < 0 ? 'Vencida em ' : 'Válida até '}
                {dataBR(med.validade_receita)}
              </dd>
            )}
          </div>
        </dl>
      </section>

      {podeEditar && (
        <AcoesEstoque
          med={med}
          inicial={searchParams.acao === 'reposicao' ? 'reposicao' : searchParams.acao === 'ajuste' ? 'ajuste_manual' : null}
        />
      )}

      <section className="cartao mt-5 p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Histórico de movimentações</h2>
        {(historico ?? []).length === 0 ? (
          <p className="mt-4 text-base text-on-surface-variant">Nenhuma movimentação registrada ainda.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {(historico as AjusteEstoque[]).map((h) => {
              const { icone: Icone, classe, cor } = ICONE_AJUSTE[h.tipo];
              return (
                <li key={h.id} className="flex items-center gap-4 rounded-md bg-surface-low p-4">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${classe}`}>
                    <Icone className="h-5 w-5" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{TIPO_AJUSTE[h.tipo]}</p>
                    <p className="text-sm text-on-surface-variant">
                      {h.observacao ?? (h.tipo === 'desconto_automatico' ? 'Consumo diário' : '—')} • ficou com {h.estoque_apos}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${h.quantidade < 0 && h.tipo !== 'ajuste_manual' ? 'text-status-vermelho-texto' : cor}`}>
                      {h.quantidade > 0 ? '+' : ''}
                      {plural(h.quantidade, 'comprimido', 'comprimidos')}
                    </p>
                    <p className="text-sm text-on-surface-variant">{dataHoraBR(h.criado_em)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {podeEditar && (
        <section className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <form action={alternarAtivo}>
            <input type="hidden" name="id" value={med.id} />
            <input type="hidden" name="ativo" value={String(med.ativo)} />
            <button type="submit" className="btn-secundario w-full">
              <Power className="h-5 w-5" aria-hidden /> {med.ativo ? 'Desativar' : 'Reativar'}
            </button>
          </form>
          <form action={excluirMedicamento}>
            <input type="hidden" name="id" value={med.id} />
            <BotaoConfirmar
              mensagem={`Excluir ${med.nome}? O histórico também será apagado. Esta ação não pode ser desfeita.`}
              className="btn w-full border border-status-vermelho text-status-vermelho-texto hover:bg-status-vermelho-fundo"
            >
              <Trash2 className="h-5 w-5" aria-hidden /> Excluir
            </BotaoConfirmar>
          </form>
        </section>
      )}
    </>
  );
}
