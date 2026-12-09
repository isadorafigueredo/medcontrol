'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, CheckCircle2, Pencil, PlusSquare, SlidersHorizontal } from 'lucide-react';
import { movimentarEstoque } from '@/app/(app)/medicamentos/actions';
import { BotaoEnviar } from './BotaoEnviar';
import type { Medicamento } from '@/types';

type Painel = 'ajuste_manual' | 'reposicao' | null;

export function AcoesEstoque({ med, inicial }: { med: Medicamento; inicial: Painel }) {
  const [painel, setPainel] = useState<Painel>(inicial);
  const [estado, acao] = useFormState(movimentarEstoque, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) {
      formRef.current?.reset();
      setPainel(null);
    }
  }, [estado]);

  const alternar = (p: Painel) => setPainel((atual) => (atual === p ? null : p));

  return (
    <section className="cartao mt-5 p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Ações de gerenciamento</h2>

      {estado?.ok && !painel && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-md bg-status-verde-fundo px-4 py-3 font-semibold text-status-verde-texto">
          <CheckCircle2 className="h-5 w-5" aria-hidden /> {estado.ok}
        </p>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Link href={`/medicamentos/${med.id}/editar`} className="btn-neutro">
          <Pencil className="h-5 w-5" aria-hidden /> Editar
        </Link>
        <button
          type="button"
          onClick={() => alternar('ajuste_manual')}
          aria-expanded={painel === 'ajuste_manual'}
          className={painel === 'ajuste_manual' ? 'btn-secundario ring-2 ring-primary' : 'btn-neutro'}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden /> Ajustar estoque
        </button>
        <button
          type="button"
          onClick={() => alternar('reposicao')}
          aria-expanded={painel === 'reposicao'}
          className="btn-primario"
        >
          <PlusSquare className="h-5 w-5" aria-hidden /> Registrar reposição
        </button>
      </div>

      {painel && (
        <form ref={formRef} action={acao} className="mt-5 grid gap-4 rounded-md border border-outline-variant bg-surface p-5 sm:grid-cols-2">
          <input type="hidden" name="id" value={med.id} />
          <input type="hidden" name="tipo" value={painel} />
          <input type="hidden" name="comprimidos_por_cartela" value={med.comprimidos_por_cartela} />
          <input type="hidden" name="estoque_atual" value={med.estoque_comprimidos} />

          {painel === 'reposicao' ? (
            <>
              <h3 className="text-lg font-semibold sm:col-span-2">Nova compra</h3>
              <div>
                <label htmlFor="cartelas" className="rotulo">Cartelas compradas</label>
                <input id="cartelas" name="cartelas" type="number" inputMode="numeric" min={0} step={1} defaultValue={1} required className="campo bg-white" />
                <p className="mt-1 text-sm text-on-surface-variant">{med.comprimidos_por_cartela} comprimidos por cartela</p>
              </div>
              <div>
                <label htmlFor="avulsos" className="rotulo">Comprimidos avulsos (opcional)</label>
                <input id="avulsos" name="avulsos" type="number" inputMode="numeric" min={0} step={1} defaultValue={0} className="campo bg-white" />
              </div>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold sm:col-span-2">Conferência do estoque</h3>
              <div className="sm:col-span-2">
                <label htmlFor="novo_estoque" className="rotulo">Quantos comprimidos você tem agora?</label>
                <input
                  id="novo_estoque"
                  name="novo_estoque"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  defaultValue={med.estoque_comprimidos}
                  required
                  className="campo bg-white"
                />
                <p className="mt-1 text-sm text-on-surface-variant">Hoje o sistema registra {med.estoque_comprimidos} comprimidos.</p>
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label htmlFor="observacao" className="rotulo">Observação (opcional)</label>
            <input id="observacao" name="observacao" placeholder="Ex.: conferência física" className="campo bg-white" />
          </div>

          {estado?.erro && (
            <p role="alert" className="flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 font-semibold text-status-vermelho-texto sm:col-span-2">
              <AlertTriangle className="h-5 w-5" aria-hidden /> {estado.erro}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setPainel(null)} className="btn-secundario">Cancelar</button>
            <BotaoEnviar pendente="Salvando...">{painel === 'reposicao' ? 'Registrar reposição' : 'Salvar ajuste'}</BotaoEnviar>
          </div>
        </form>
      )}
    </section>
  );
}
