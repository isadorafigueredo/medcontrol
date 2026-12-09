'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, MailCheck, Eye, EyeOff } from 'lucide-react';
import { cadastrar } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

export default function CadastroPage() {
  const [estado, acao] = useFormState(cadastrar, undefined);
  const [verSenha, setVerSenha] = useState(false);

  return (
    <TelaEntrada>
        <div className="cartao p-6 sm:p-9">
          <h2 className="text-3xl font-bold text-primary-darker">Criar conta</h2>
          <p className="mt-1 text-base text-on-surface-variant">
            Cadastre seus medicamentos e receba avisos antes que acabem. É grátis.
          </p>

          {estado?.ok && (
            <div role="status" className="mt-5 flex items-center gap-2 rounded-md bg-primary-soft px-4 py-3 text-primary-darker">
              <MailCheck className="h-5 w-5 shrink-0" aria-hidden />
              <span className="font-semibold">{estado.ok}</span>
            </div>
          )}

          {estado?.erro && (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 text-status-vermelho-texto">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
              <span className="font-semibold">{estado.erro}</span>
            </div>
          )}

          <form action={acao} className="mt-6 space-y-5">
            <div>
              <label htmlFor="nome" className="rotulo">Seu nome</label>
              <input id="nome" name="nome" autoComplete="name" required maxLength={80} className="campo" />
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
            <label className="flex cursor-pointer items-start gap-3 rounded-md bg-surface-low p-4 text-sm leading-relaxed">
              <input type="checkbox" name="consentimento" value="sim" required className="mt-0.5 h-5 w-5 shrink-0 accent-primary-dark" />
              <span>
                Li e concordo com a{' '}
                <Link href="/privacidade" target="_blank" className="font-semibold text-primary-dark underline">
                  Política de Privacidade
                </Link>{' '}
                e autorizo o MedControl a tratar os dados de saúde que eu cadastrar (meus medicamentos), para controlar
                meu estoque e me enviar lembretes.
              </span>
            </label>
            <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Criando conta...">Criar conta</BotaoEnviar>
          </form>
        </div>
        <p className="mt-6 text-center text-base text-on-surface-variant">
          Já tem conta?{' '}
          <Link href="/login" className="font-semibold text-primary-dark underline underline-offset-2">
            Entrar
          </Link>
        </p>
    </TelaEntrada>
  );
}
