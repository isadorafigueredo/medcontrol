import Link from 'next/link';
import { Pill, Package, Clock } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { BotaoCompartilhar } from './BotaoCompartilhar';
import { STATUS_INFO, dosagemBR, mensagemFalta, numeroBR, plural } from '@/lib/format';
import type { MedicamentoStatus } from '@/types';

export function MedicamentoCard({ med, podeEditar, dono }: { med: MedicamentoStatus; podeEditar: boolean; dono?: string }) {
  const info = STATUS_INFO[med.status_alerta];
  const urgente = med.status_alerta === 'critico' || med.status_alerta === 'vermelho';

  return (
    <article className="cartao flex flex-col gap-4 p-5 transition-shadow hover:shadow-floating sm:flex-row sm:items-center sm:p-6">
      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${info.icone}`}>
        <Pill className="h-7 w-7" aria-hidden />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold text-primary-darker">
            {med.nome}
            {med.dosagem && <span className="ml-1.5 font-semibold text-on-surface-variant">{dosagemBR(med.dosagem)}</span>}
          </h2>
          <StatusBadge status={med.status_alerta} dias={med.dias_restantes} />
        </div>
        <p className="mt-1 text-base text-on-surface-variant">
          Tomar {numeroBR(Number(med.consumo_diario))} por dia{med.horario_tomar ? ` • ${med.horario_tomar}` : ''}
        </p>
        <div className={`mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium ${info.texto}`}>
          <span className="inline-flex items-center gap-1.5">
            <Package className="h-4 w-4" aria-hidden />
            {plural(med.estoque_comprimidos, 'comprimido restante', 'comprimidos restantes')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" aria-hidden />
            {plural(med.dias_restantes, 'dia restante', 'dias restantes')}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        {med.status_alerta !== 'verde' && (
          <BotaoCompartilhar texto={mensagemFalta(med, dono)} className="btn-secundario w-full sm:w-auto" />
        )}
        {podeEditar && urgente ? (
          <Link
            href={`/medicamentos/${med.id}?acao=reposicao`}
            className={med.status_alerta === 'critico' ? 'btn-perigo w-full sm:w-auto' : 'btn-primario w-full sm:w-auto'}
          >
            Repor estoque
          </Link>
        ) : (
          <Link href={`/medicamentos/${med.id}`} className="btn-neutro w-full sm:w-auto">
            Ver detalhes
          </Link>
        )}
      </div>
    </article>
  );
}
