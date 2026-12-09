'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/types';

export async function entrar(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim();
  const senha = String(formData.get('senha') ?? '');
  if (!email || !senha) return { erro: 'Informe e-mail e senha.' };

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error?.code === 'email_not_confirmed')
    return { erro: 'Confirme seu e-mail pelo link que enviamos. Não achou? Cadastre-se de novo com o mesmo e-mail para receber outro link.' };
  if (error) return { erro: 'E-mail ou senha incorretos.' };

  redirect('/');
}

export async function sair() {
  const supabase = createClient();
  // Só este aparelho: os outros continuam conectados
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login');
}
