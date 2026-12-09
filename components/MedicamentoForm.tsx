'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, Zap } from 'lucide-react';
import { salvarMedicamento } from '@/app/(app)/medicamentos/actions';
import { BotaoEnviar } from './BotaoEnviar';
import { numeroBR, plural } from '@/lib/format';
import type { Medicamento } from '@/types';

export function MedicamentoForm({ med }: { med?: Medicamento }) {
  const [estado, acao] = useFormState(salvarMedicamento, undefined);
  const editando = Boolean(med);

  const [cartelas, setCartelas] = useState('');
  const [porCartela, setPorCartela] = useState(med ? String(med.comprimidos_por_cartela) : '');
  const [consumo, setConsumo] = useState(med ? String(med.consumo_diario) : '1');

  const consumoNum = Number(consumo.replace(',', '.'));
  const total = editando ? med!.estoque_comprimidos : (Number(cartelas) || 0) * (Number(porCartela) || 0);
  const dias = consumoNum > 0 ? Math.floor(total / consumoNum) : 0;

  return (
    <>
      <section className="mt-6 flex flex-col gap-4 rounded-lg bg-primary p-5 text-white shadow-floating sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary-dark">
          <Zap className="h-5 w-5" aria-hidden />
        </div>
        <div className="flex-1" aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-light">
            {editando ? 'Estoque atual' : 'Resumo ao vivo'}
          </p>
          <p className="text-xl font-bold">
            Estoque total: {plural(total, 'comprimido', 'comprimidos')} • dura {plural(dias, 'dia', 'dias')}
          </p>
        </div>
      </section>

      {estado?.erro && (
        <div role="alert" className="mt-5 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 text-status-vermelho-texto">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
          <span className="font-semibold">{estado.erro}</span>
        </div>
      )}

      <form action={acao} className="cartao mt-5 grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
        {med && <input type="hidden" name="id" value={med.id} />}

        <div>
          <label htmlFor="nome" className="rotulo">Nome do medicamento</label>
          <input id="nome" name="nome" required defaultValue={med?.nome} placeholder="Ex.: Losartana" className="campo" />
        </div>

        <div>
          <label htmlFor="dosagem" className="rotulo">Dosagem</label>
          <div className="relative">
            <input
              id="dosagem"
              name="dosagem"
              defaultValue={med?.dosagem ?? ''}
              inputMode="decimal"
              placeholder="Ex.: 50"
              aria-describedby="dosagem-unidade"
              className="campo pr-14"
            />
            <span id="dosagem-unidade" className="pointer-events-none absolute inset-y-0 right-0 flex w-14 items-center justify-center font-semibold text-on-surface-variant">
              mg
            </span>
          </div>
        </div>

        {!editando && (
          <div>
            <label htmlFor="cartelas" className="rotulo">Quantidade de cartelas</label>
            <input
              id="cartelas"
              name="cartelas"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              value={cartelas}
              onChange={(e) => setCartelas(e.target.value)}
              className="campo"
            />
          </div>
        )}

        <div>
          <label htmlFor="comprimidos_por_cartela" className="rotulo">Comprimidos por cartela</label>
          <input
            id="comprimidos_por_cartela"
            name="comprimidos_por_cartela"
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            step={1}
            required
            value={porCartela}
            onChange={(e) => setPorCartela(e.target.value)}
            className="campo"
          />
        </div>

        <div>
          <label htmlFor="consumo_diario" className="rotulo">Consumo por dia (comprimidos)</label>
          <input
            id="consumo_diario"
            name="consumo_diario"
            type="number"
            inputMode="decimal"
            min={0.25}
            step={0.25}
            required
            value={consumo}
            onChange={(e) => setConsumo(e.target.value)}
            className="campo"
          />
          <p className="mt-1 text-sm text-on-surface-variant">Use 0,5 para meio comprimido por dia.</p>
        </div>

        <div>
          <label htmlFor="horario_tomar" className="rotulo">Horário de tomar</label>
          <input
            id="horario_tomar"
            name="horario_tomar"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ex.: 21:30"
            defaultValue={med?.horario_tomar ?? ''}
            className="campo"
          />
          <p className="mt-1 text-sm text-on-surface-variant">Pode escrever 21:30, 21h30 ou 21h.</p>
        </div>

        <div>
          <label htmlFor="data_receita" className="rotulo">Data da receita</label>
          <input id="data_receita" name="data_receita" type="date" defaultValue={med?.data_receita ?? ''} className="campo" />
        </div>

        <div>
          <label htmlFor="validade_receita" className="rotulo">Validade da receita</label>
          <input id="validade_receita" name="validade_receita" type="date" defaultValue={med?.validade_receita ?? ''} className="campo" />
        </div>

        {editando && (
          <p className="rounded-md bg-surface-low p-4 text-sm text-on-surface-variant sm:col-span-2">
            Para mudar a quantidade em estoque ({numeroBR(med!.estoque_comprimidos)} comprimidos), use{' '}
            <strong>Ajustar estoque</strong> ou <strong>Registrar reposição</strong> na tela de detalhes. Assim tudo fica no histórico.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <Link href={med ? `/medicamentos/${med.id}` : '/'} className="btn-secundario">Cancelar</Link>
          <BotaoEnviar pendente="Salvando...">Salvar</BotaoEnviar>
        </div>
      </form>
    </>
  );
}
