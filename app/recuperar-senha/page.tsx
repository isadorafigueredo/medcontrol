'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AlertTriangle, MailCheck } from 'lucide-react';
import { pedirNovaSenha } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

export default function RecuperarSenhaPage() {
  const [estado, acao] = useFormState(pedirNovaSenha, undefined);
  return (
    <TelaEntrada>
      <div className="cartao p-6 sm:p-9">
        <h2 className="text-3xl font-bold text-primary-darker">Esqueci minha senha</h2>
        <p className="mt-1 text-base text-on-surface-variant">Informe seu e-mail e enviaremos um link para criar uma nova senha.</p>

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
            <label htmlFor="email" className="rotulo">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
          </div>
          <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Enviando...">Enviar link</BotaoEnviar>
        </form>
      </div>
      <p className="mt-6 text-center text-base text-on-surface-variant">
        Lembrou?{' '}
        <Link href="/login" className="font-semibold text-primary-dark underline underline-offset-2">Entrar</Link>
      </p>
    </TelaEntrada>
  );
}
