import { notFound } from 'next/navigation';
import { Archive } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { MedicamentoForm } from '@/components/MedicamentoForm';
import type { Medicamento } from '@/types';

export default async function EditarMedicamentoPage({ params }: { params: { id: string } }) {
  const { supabase, user } = await getSessao();
  const { data: med } = await supabase.from('medicamentos').select('*').eq('id', params.id).eq('dono_id', user.id).maybeSingle<Medicamento>();
  if (!med) notFound();

  return (
    <>
      <p className="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
        <Archive className="h-4 w-4" aria-hidden /> Gerenciamento de estoque
      </p>
      <h1 className="mt-2 text-3xl font-bold text-primary-darker sm:text-4xl">Editar medicamento</h1>
      <p className="mt-1 text-base text-on-surface-variant">Atualize os dados de {med.nome}.</p>
      <MedicamentoForm med={med} />
    </>
  );
}
