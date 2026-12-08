import { Archive } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { MedicamentoForm } from '@/components/MedicamentoForm';

export default async function NovoMedicamentoPage() {
  await getSessao();
  return (
    <>
      <p className="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
        <Archive className="h-4 w-4" aria-hidden /> Gerenciamento de estoque
      </p>
      <h1 className="mt-2 text-3xl font-bold text-primary-darker sm:text-4xl">Cadastro de medicamento</h1>
      <p className="mt-1 text-base text-on-surface-variant">
        Preencha os dados abaixo para começar o controle e os alertas de reposição.
      </p>
      <MedicamentoForm />
    </>
  );
}
