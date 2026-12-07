import { AlertOctagon, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { STATUS_INFO } from '@/lib/format';
import type { StatusAlerta } from '@/types';

const ICONES = { critico: AlertOctagon, vermelho: AlertTriangle, amarelo: Clock, verde: CheckCircle2 };

export function StatusBadge({ status, dias }: { status: StatusAlerta; dias: number }) {
  const info = STATUS_INFO[status];
  const Icone = ICONES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${info.badge}`}>
      <Icone className="h-4 w-4" aria-hidden />
      {info.rotulo(dias)}
    </span>
  );
}
