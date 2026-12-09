'use server';

import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import type { FormState } from '@/types';

type Amr = { method: string; timestamp: number };

export async function definirSenha(_prev: FormState, formData: FormData): Promise<FormState> {
  const senha = String(formData.get('senha') ?? '');
  const confirmar = String(formData.get('confirmar') ?? '');
  if (senha.length < 6) return { erro: 'A senha precisa ter pelo menos 6 caracteres.' };
  if (senha !== confirmar) return { erro: 'As senhas não são iguais.' };

  const { supabase } = await getSessao();
  // Sem senha atual só vale para quem entrou agora por um link de convite ou de recuperação (até 30 min);
  // assim uma sessão esquecida aberta não serve para trocar a senha.
  const { data } = await supabase.auth.getClaims();
  const amr = (data?.claims.amr ?? []) as Amr[];
  const agora = Date.now() / 1000;
  // Entrada por link de e-mail: o Supabase registra como 'otp' (ou 'magiclink'), não 'recovery'/'invite'
  if (!amr.some((a) => ['otp', 'magiclink', 'recovery', 'invite'].includes(a.method) && agora - a.timestamp < 30 * 60))
    return { erro: 'Este link expirou. Peça um novo em "Esqueci minha senha".' };

  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { erro: /different|same/i.test(error.message) ? 'A nova senha precisa ser diferente da atual.' : 'Não foi possível salvar a senha. Tente novamente.' };
  // Senha nova derruba os outros aparelhos; este continua
  await supabase.auth.signOut({ scope: 'others' });
  redirect('/');
}
