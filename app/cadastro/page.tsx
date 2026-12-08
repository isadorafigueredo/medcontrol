'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { cadastrar } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { Logo } from '@/components/Logo';

export default function CadastroPage() {
  const [estado, acao] = useFormState(cadastrar, undefined);
  const [verSenha, setVerSenha] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="cartao p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Criar conta</h1>
          <p className="mt-1 text-base text-on-surface-variant">
            Cadastre seus medicamentos e receba avisos antes que acabem. É grátis.
          </p>

          {estado?.erro && (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 text-status-vermelho-texto">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
              <span className="font-semibold">{estado.erro}</span>
            </div>
          )}

          <form action={acao} className="mt-6 space-y-5">
            <div>
              <label htmlFor="nome" className="rotulo">Seu nome</label>
              <input id="nome" name="nome" autoComplete="name" required className="campo" />
            </div>
            <div>
              <label htmlFor="email" className="rotulo">E-mail</label>
              <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
              <p className="mt-1 text-sm text-on-surface-variant">Os lembretes chegam neste e-mail.</p>
            </div>
            <div>
              <label htmlFor="senha" className="rotulo">Senha</label>
              <div className="relative">
                <input
                  id="senha"
                  name="senha"
                  type={verSenha ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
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
              <p className="mt-1 text-sm text-on-surface-variant">Pelo menos 6 caracteres.</p>
            </div>
            <div>
              <label htmlFor="confirmar" className="rotulo">Repita a senha</label>
              <input
                id="confirmar"
                name="confirmar"
                type={verSenha ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={6}
                className="campo"
              />
            </div>
            <BotaoEnviar className="btn-primario w-full" pendente="Criando conta...">Criar conta</BotaoEnviar>
          </form>
        </div>
        <p className="mt-6 text-center text-base text-on-surface-variant">
          Já tem conta?{' '}
          <Link href="/login" className="font-semibold text-primary-dark underline underline-offset-2">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
