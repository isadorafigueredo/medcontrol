import { Archive, FileText, Mail, Plus, Trash2 } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { alternarLembrete, removerLembrete } from './actions';
import { NovoLembreteForm } from '@/components/LembretesForms';
import { BotaoConfirmar } from '@/components/BotaoConfirmar';
import { plural } from '@/lib/format';
import type { LembreteConfig, TipoLembrete } from '@/types';

const DESCRICAO_ESTOQUE = (dias: number) =>
  dias <= 3 ? 'Alerta crítico de estoque baixo.' : dias <= 7 ? 'Aviso moderado para evitar falta.' : 'Alerta antecipado para reposição.';

function Interruptor({ lembrete }: { lembrete: LembreteConfig }) {
  return (
    <form action={alternarLembrete}>
      <input type="hidden" name="id" value={lembrete.id} />
      <input type="hidden" name="ativo" value={String(lembrete.ativo)} />
      <button
        type="submit"
        role="switch"
        aria-checked={lembrete.ativo}
        className="flex min-h-[48px] items-center gap-3 rounded-md px-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
      >
        <span className="w-16 text-right text-sm font-semibold text-on-surface-variant">{lembrete.ativo ? 'Ligado' : 'Desligado'}</span>
        <span className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${lembrete.ativo ? 'bg-primary-dark' : 'bg-outline-variant'}`}>
          <span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${lembrete.ativo ? 'translate-x-7' : 'translate-x-1'}`} />
        </span>
      </button>
    </form>
  );
}

function ListaLembretes({
  tipo,
  lembretes,
  nomes,
}: {
  tipo: TipoLembrete;
  lembretes: LembreteConfig[];
  nomes: Map<string, string>;
}) {
  if (lembretes.length === 0)
    return <p className="mt-4 text-base text-on-surface-variant">Nenhum lembrete deste tipo. Adicione um abaixo.</p>;

  return (
    <ul className="mt-4 space-y-3">
      {lembretes.map((l) => (
        <li key={l.id} className={`flex flex-col gap-3 rounded-md bg-surface-low p-4 sm:flex-row sm:items-center ${l.ativo ? '' : 'opacity-70'}`}>
          <div className="flex flex-1 items-center gap-4">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold ${
                tipo === 'estoque' && l.dias_antes <= 3 ? 'bg-status-vermelho-fundo text-status-vermelho-texto' : 'bg-primary-soft text-primary-dark'
              }`}
            >
              {l.dias_antes}
            </span>
            <div>
              <p className="font-semibold">
                Avisar {plural(l.dias_antes, 'dia', 'dias')} antes{tipo === 'receita' ? ' da validade' : ''}
              </p>
              <p className="text-sm text-on-surface-variant">
                {tipo === 'estoque' ? DESCRICAO_ESTOQUE(l.dias_antes) : 'Lembrar de renovar a receita ou comprar o medicamento.'}{' '}
                <strong>{l.medicamento_id ? `Só para ${nomes.get(l.medicamento_id) ?? 'medicamento'}` : 'Todos os medicamentos'}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Interruptor lembrete={l} />
            <form action={removerLembrete}>
              <input type="hidden" name="id" value={l.id} />
              <BotaoConfirmar
                mensagem="Remover este lembrete?"
                className="flex h-12 w-12 items-center justify-center rounded-md text-on-surface-variant hover:bg-status-vermelho-fundo hover:text-status-vermelho-texto"
              >
                <Trash2 className="h-5 w-5" aria-label="Remover lembrete" />
              </BotaoConfirmar>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function LembretesPage() {
  const { supabase, user } = await getSessao();
  const [{ data: configs }, { data: meds }] = await Promise.all([
    supabase.from('lembretes_config').select('*').order('dias_antes', { ascending: false }),
    // Todos os nomes (lembrete de remédio desativado também mostra o nome); na escolha, só os ativos
    supabase.from('medicamentos').select('id, nome, ativo').eq('dono_id', user.id).order('nome'),
  ]);
  const lista = (configs ?? []) as LembreteConfig[];
  const nomes = new Map((meds ?? []).map((m) => [m.id, m.nome]));

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-darker sm:text-4xl">Configuração de lembretes</h1>
          <p className="mt-1 text-base text-on-surface-variant">Gerencie os alertas automáticos de estoque e de receitas.</p>
        </div>
        <a href="#novo-lembrete" className="btn-primario shrink-0 self-start whitespace-nowrap sm:self-center">
          <Plus className="h-5 w-5" aria-hidden /> Adicionar lembrete
        </a>
      </header>

      <section className="mt-6 rounded-lg border border-primary/20 bg-primary-soft p-5">
        <div className="flex gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <Mail className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Os lembretes chegam no seu e-mail.</h2>
            <p className="mt-1 text-base text-on-surface-variant">
              As pessoas que acompanham você em <strong>Pessoas</strong> também recebem os avisos. A verificação roda
              todo dia às 6h. Se não encontrar os e-mails, olhe também a caixa de spam.
            </p>
          </div>
        </div>
      </section>

      <section className="cartao mt-5 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-surface-high pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary-dark"><Archive className="h-5 w-5" aria-hidden /></div>
            <h2 className="text-xl font-semibold">Lembretes de estoque</h2>
          </div>
          <span className="rounded-full bg-surface-high px-3 py-1 text-sm font-semibold">Automático</span>
        </div>
        <ListaLembretes tipo="estoque" lembretes={lista.filter((l) => l.tipo === 'estoque')} nomes={nomes} />
      </section>

      <section className="cartao mt-5 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-surface-high pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary-dark"><FileText className="h-5 w-5" aria-hidden /></div>
            <h2 className="text-xl font-semibold">Receita</h2>
          </div>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary-dark">Validade</span>
        </div>
        <ListaLembretes tipo="receita" lembretes={lista.filter((l) => l.tipo === 'receita')} nomes={nomes} />
      </section>

      <NovoLembreteForm medicamentos={(meds ?? []).filter((m) => m.ativo)} />
    </>
  );
}
