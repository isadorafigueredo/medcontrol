'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { entrar } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { Logo } from '@/components/Logo';

export default function LoginPage() {
  const [estado, acao] = useFormState(entrar, undefined);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="cartao p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Entrar</h1>
          <p className="mt-1 text-base text-on-surface-variant">Acesse seus medicamentos e reposições.</p>

          {estado?.erro && (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 text-status-vermelho-texto">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
              <span className="font-semibold">{estado.erro}</span>
            </div>
          )}

          <form action={acao} className="mt-6 space-y-5">
            <div>
              <label htmlFor="email" className="rotulo">E-mail</label>
              <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
            </div>
            <div>
              <label htmlFor="senha" className="rotulo">Senha</label>
              <input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo" />
            </div>
            <BotaoEnviar className="btn-primario w-full" pendente="Entrando...">Entrar</BotaoEnviar>
          </form>
        </div>
        <div className="mt-6 text-center">
          <p className="text-base text-on-surface-variant">Ainda não tem conta?</p>
          <Link href="/cadastro" className="btn-secundario mt-2 w-full">
            Criar minha conta
          </Link>
        </div>
      </div>
    </main>
  );
}
