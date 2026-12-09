'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { FormState } from '@/types';

// Entra pelo navegador: o limite de tentativas do Supabase vale para cada pessoa (o IP dela),
// e não para o servidor do app inteiro, como acontecia quando o login passava pelo servidor.
async function entrar(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim();
  const senha = String(formData.get('senha') ?? '');
  if (!email || !senha) return { erro: 'Informe e-mail e senha.' };
  const { error } = await createClient().auth.signInWithPassword({ email, password: senha });
  if (error?.code === 'email_not_confirmed')
    return { erro: 'Confirme seu e-mail pelo link que enviamos. Não achou? Cadastre-se de novo com o mesmo e-mail para receber outro link.' };
  if (error?.status === 429 || error?.code === 'over_request_rate_limit')
    return { erro: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.' };
  if (error) return { erro: 'E-mail ou senha incorretos.' };
  window.location.assign('/');
  return undefined;
}
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

export default function LoginPage() {
  const [estado, acao] = useFormState(entrar, undefined);
  const [contaExcluida, setContaExcluida] = useState(false);
  const [linkInvalido, setLinkInvalido] = useState<'senha' | 'cadastro' | null>(null);
  useEffect(() => {
    const busca = new URLSearchParams(window.location.search);
    setContaExcluida(busca.get('conta') === 'excluida');
    if (busca.get('confirmacao') === 'falhou') setLinkInvalido(busca.get('tipo') === 'senha' ? 'senha' : 'cadastro');
  }, []);

  return (
    <TelaEntrada>
        <div className="cartao p-6 sm:p-9">
          <h2 className="text-3xl font-bold text-primary-darker">Entrar</h2>
          <p className="mt-1 text-base text-on-surface-variant">Acesse seus medicamentos e reposições.</p>

          {contaExcluida && !estado?.erro && (
            <div role="status" className="mt-5 rounded-md bg-primary-soft px-4 py-3 font-semibold text-primary-darker">
              Sua conta e seus dados foram excluídos.
            </div>
          )}

          {linkInvalido && !estado?.erro && (
            <div role="alert" className="mt-5 rounded-md bg-status-vermelho-fundo px-4 py-3 font-semibold text-status-vermelho-texto">
              {linkInvalido === 'senha'
                ? 'Este link expirou ou já foi usado. Clique em "Esqueci minha senha" para receber um novo.'
                : 'Este link de confirmação expirou ou já foi usado. Tente entrar; se não der, cadastre-se de novo para receber outro link.'}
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
            <div>
              <label htmlFor="senha" className="rotulo">Senha</label>
              <input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo" />
              <Link href="/recuperar-senha" className="mt-2 inline-block text-sm font-semibold text-primary-dark underline underline-offset-2">
                Esqueci minha senha
              </Link>
            </div>
            <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Entrando...">Entrar</BotaoEnviar>
          </form>
        </div>
        <div className="mt-6 text-center">
          <p className="text-base text-on-surface-variant">Ainda não tem conta?</p>
          <Link href="/cadastro" className="btn-seta mt-3 w-full justify-between">
            Criar minha conta grátis
            <span className="btn-seta-icone">
              <ArrowRight className="h-5 w-5" aria-hidden />
            </span>
          </Link>
          <Link href="/privacidade" className="mt-5 inline-block text-sm text-on-surface-variant underline underline-offset-2">
            Política de Privacidade
          </Link>
        </div>
    </TelaEntrada>
  );
}
