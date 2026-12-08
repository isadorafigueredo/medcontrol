'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { adicionarPessoa } from '@/app/(app)/usuarios/actions';
import { BotaoEnviar } from './BotaoEnviar';

export function NovoUsuarioForm() {
  const [estado, acao] = useFormState(adicionarPessoa, undefined);
  const [verSenha, setVerSenha] = useState(false);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);

  return (
    <form ref={ref} action={acao} id="nova-pessoa" className="cartao mt-6 grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
      <div className="sm:col-span-2">
        <h2 className="text-xl font-semibold">Adicionar pessoa</h2>
        <p className="mt-1 text-base text-on-surface-variant">
          Se a pessoa já tem conta no MedControl, basta o e-mail. Se não tem, informe também nome e senha para criar a conta dela.
        </p>
      </div>

      <div>
        <label htmlFor="nome" className="rotulo">Nome</label>
        <input id="nome" name="nome" placeholder="Ex.: Maria" className="campo" />
      </div>
      <div>
        <label htmlFor="email" className="rotulo">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="off" placeholder="pessoa@email.com" className="campo" />
      </div>
      <div>
        <label htmlFor="senha" className="rotulo">Senha</label>
        <div className="relative">
          <input
            id="senha"
            name="senha"
            type={verSenha ? 'text' : 'password'}
            minLength={6}
            autoComplete="new-password"
            className="campo pr-14"
          />
          <button
            type="button"
            onClick={() => setVerSenha((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-on-surface-variant"
            aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'}
          >
            {verSenha ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </div>
        <p className="mt-1 text-sm text-on-surface-variant">Só para quem ainda não tem conta. Pelo menos 6 caracteres.</p>
      </div>

      {estado?.erro && (
        <p role="alert" className="flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 font-semibold text-status-vermelho-texto sm:col-span-2">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> {estado.erro}
        </p>
      )}
      {estado?.ok && (
        <p role="status" className="flex items-center gap-2 rounded-md bg-status-verde-fundo px-4 py-3 font-semibold text-status-verde-texto sm:col-span-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> {estado.ok}
        </p>
      )}

      <div className="flex justify-end sm:col-span-2">
        <BotaoEnviar pendente="Adicionando...">Adicionar pessoa</BotaoEnviar>
      </div>
    </form>
  );
}
