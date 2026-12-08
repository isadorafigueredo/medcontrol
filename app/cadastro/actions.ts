'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/types';

export async function cadastrar(_prev: FormState, formData: FormData): Promise<FormState> {
  const nome = String(formData.get('nome') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const senha = String(formData.get('senha') ?? '');
  const confirmar = String(formData.get('confirmar') ?? '');
  if (!nome || !email || !senha) return { erro: 'Preencha nome, e-mail e senha.' };
  if (senha.length < 6) return { erro: 'A senha precisa ter pelo menos 6 caracteres.' };
  if (senha !== confirmar) return { erro: 'As senhas não são iguais.' };
  if (formData.get('consentimento') !== 'sim')
    return { erro: 'Para criar a conta, é preciso concordar com a Política de Privacidade.' };

  const supabase = createClient();
  const { error } = await supabase.functions.invoke('gerenciar-usuarios', {
    body: { acao: 'cadastrar', nome, email, senha },
  });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const detalhe = ctx ? await ctx.json().catch(() => null) : null;
    return { erro: (detalhe?.erro as string) ?? 'Não foi possível criar a conta. Tente novamente.' };
  }

  const { error: erroLogin } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (erroLogin) return { erro: 'Conta criada. Entre com seu e-mail e senha na tela de login.' };
  redirect('/');
}
