'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { adicionarLembrete } from '@/app/(app)/lembretes/actions';
import { BotaoEnviar } from './BotaoEnviar';
import type { FormState } from '@/types';

function Mensagem({ estado }: { estado: FormState }) {
  if (estado?.erro)
    return (
      <p role="alert" className="flex items-center gap-2 font-semibold text-status-vermelho-texto">
        <AlertTriangle className="h-5 w-5" aria-hidden /> {estado.erro}
      </p>
    );
  if (estado?.ok)
    return (
      <p role="status" className="flex items-center gap-2 font-semibold text-status-verde-texto">
        <CheckCircle2 className="h-5 w-5" aria-hidden /> {estado.ok}
      </p>
    );
  return null;
}

export function NovoLembreteForm({ medicamentos }: { medicamentos: { id: string; nome: string }[] }) {
  const [estado, acao] = useFormState(adicionarLembrete, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);

  return (
    <form ref={ref} action={acao} id="novo-lembrete" className="cartao mt-5 grid gap-4 p-5 sm:grid-cols-3 sm:items-end sm:p-7">
      <h2 className="text-xl font-semibold sm:col-span-3">Adicionar lembrete</h2>
      <div>
        <label htmlFor="tipo" className="rotulo">Tipo</label>
        <select id="tipo" name="tipo" className="campo" defaultValue="estoque">
          <option value="estoque">Estoque acabando</option>
          <option value="receita">Validade da receita</option>
        </select>
      </div>
      <div>
        <label htmlFor="dias_antes" className="rotulo">Avisar quantos dias antes</label>
        <input id="dias_antes" name="dias_antes" type="number" inputMode="numeric" min={0} max={365} required className="campo" />
      </div>
      <div>
        <label htmlFor="medicamento_id" className="rotulo">Medicamento</label>
        <select id="medicamento_id" name="medicamento_id" className="campo" defaultValue="">
          <option value="">Todos (geral)</option>
          {medicamentos.map((m) => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center sm:justify-between">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-primario sm:ml-auto" pendente="Adicionando...">Adicionar lembrete</BotaoEnviar>
      </div>
    </form>
  );
}
