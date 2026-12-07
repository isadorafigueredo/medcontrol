import type { StatusAlerta, TipoAjuste } from '@/types';

/** 'AAAA-MM-DD' -> 'DD/MM/AAAA' sem conversão de fuso */
export function dataBR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

export function dataHoraBR(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export function diasAte(iso: string): number {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${hojeSaoPaulo()}T00:00:00Z`)) / 86_400_000);
}

export function plural(n: number, um: string, varios: string): string {
  return `${n} ${Math.abs(n) === 1 ? um : varios}`;
}

export function numeroBR(n: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(n);
}

export const STATUS_INFO: Record<
  StatusAlerta,
  { rotulo: (dias: number) => string; badge: string; borda: string; icone: string; texto: string }
> = {
  critico: {
    rotulo: () => 'Estoque acabou',
    badge: 'bg-status-critico text-white',
    borda: 'border-l-status-critico',
    icone: 'bg-status-critico-fundo text-status-critico',
    texto: 'text-status-critico',
  },
  vermelho: {
    rotulo: (d) => (d <= 0 ? 'Acaba hoje' : `Acaba em ${plural(d, 'dia', 'dias')}`),
    badge: 'bg-status-vermelho-fundo text-status-vermelho-texto ring-1 ring-status-vermelho/40',
    borda: 'border-l-status-vermelho',
    icone: 'bg-status-vermelho-fundo text-status-vermelho',
    texto: 'text-status-vermelho-texto',
  },
  amarelo: {
    rotulo: (d) => `Acaba em ${plural(d, 'dia', 'dias')}`,
    badge: 'bg-status-amarelo-fundo text-status-amarelo-texto ring-1 ring-status-amarelo/50',
    borda: 'border-l-status-amarelo',
    icone: 'bg-status-amarelo-fundo text-status-amarelo-texto',
    texto: 'text-status-amarelo-texto',
  },
  verde: {
    rotulo: () => 'Estoque suficiente',
    badge: 'bg-status-verde-fundo text-status-verde-texto ring-1 ring-status-verde/40',
    borda: 'border-l-status-verde',
    icone: 'bg-status-verde-fundo text-status-verde',
    texto: 'text-status-verde-texto',
  },
};

export const TIPO_AJUSTE: Record<TipoAjuste, string> = {
  desconto_automatico: 'Desconto automático',
  ajuste_manual: 'Ajuste manual de estoque',
  reposicao: 'Reposição registrada',
};
