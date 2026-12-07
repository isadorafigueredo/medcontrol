'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { adicionarLembrete, salvarWhatsapp } from '@/app/(app)/lembretes/actions';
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

/** Formata enquanto digita: +55 (47) 99123-4567 */
function formatarTelefone(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 13);
  if (d.length === 0) return '';
  let s = `+${d.slice(0, 2)}`;
  if (d.length > 2) s += ` (${d.slice(2, 4)}`;
  if (d.length > 4) s += `) ${d.slice(4, d.length === 13 ? 9 : 8)}`;
  if (d.length > (d.length === 13 ? 9 : 8)) s += `-${d.slice(d.length === 13 ? 9 : 8)}`;
  return s;
}

export function WhatsappForm({ atual }: { atual: string | null }) {
  const [estado, acao] = useFormState(salvarWhatsapp, undefined);
  const [numero, setNumero] = useState(formatarTelefone(atual ?? ''));

  return (
    <form action={acao} className="mt-6 border-t border-primary/15 pt-5">
      <label htmlFor="whatsapp" className="rotulo text-base">Seu número de WhatsApp</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+55 (47) 99123-4567"
          value={numero}
          onChange={(e) => setNumero(formatarTelefone(e.target.value))}
          className="campo min-w-0 flex-1 bg-white text-xl tracking-wide sm:max-w-md"
        />
        <BotaoEnviar className="btn-primario whitespace-nowrap" pendente="Salvando...">Salvar número</BotaoEnviar>
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">Comece com 55 (Brasil), depois o DDD e o número.</p>
      <div className="mt-2"><Mensagem estado={estado} /></div>
    </form>
  );
}

export function NovoLembreteForm({ medicamentos }: { medicamentos: { id: string; nome: string }[] }) {
  const [estado, acao] = useFormState(adicionarLembrete, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);

  return (
    <form ref={ref} action={acao} id="novo-lembrete" className="cartao mt-5 grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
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
