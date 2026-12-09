'use client';

import { useFormState } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { definirSenha } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

export default function DefinirSenhaPage() {
  const [estado, acao] = useFormState(definirSenha, undefined);
  return (
    <TelaEntrada>
      <div className="cartao p-6 sm:p-9">
        <h2 className="text-3xl font-bold text-primary-darker">Crie sua senha</h2>
        <p className="mt-1 text-base text-on-surface-variant">Use pelo menos 6 caracteres. É com ela que você vai entrar no MedControl.</p>

        {estado?.erro && (
          <div role="alert" className="mt-5 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 text-status-vermelho-texto">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
            <span className="font-semibold">{estado.erro}</span>
          </div>
        )}

        <form action={acao} className="mt-6 space-y-5">
          <div>
            <label htmlFor="senha" className="rotulo">Nova senha</label>
            <input id="senha" name="senha" type="password" minLength={6} required autoComplete="new-password" className="campo" />
          </div>
          <div>
            <label htmlFor="confirmar" className="rotulo">Repita a senha</label>
            <input id="confirmar" name="confirmar" type="password" minLength={6} required autoComplete="new-password" className="campo" />
          </div>
          <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Salvando...">Salvar senha</BotaoEnviar>
        </form>
      </div>
    </TelaEntrada>
  );
}
