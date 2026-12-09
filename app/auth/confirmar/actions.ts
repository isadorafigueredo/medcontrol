'use server';

import { redirect } from 'next/navigation';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

const TIPOS: EmailOtpType[] = ['signup', 'magiclink', 'email', 'invite', 'recovery'];

export async function confirmarEmail(formData: FormData) {
  const tokenHash = String(formData.get('token_hash') ?? '');
  const tipo = String(formData.get('type') ?? '') as EmailOtpType;
  const supabase = createClient();
  // Sai de qualquer conta já aberta neste aparelho: o link nunca pode cair na sessão de outra pessoa
  await supabase.auth.signOut({ scope: 'local' });
  if (tokenHash && TIPOS.includes(tipo)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    // Convite e recuperação levam a criar a senha; cadastro vai direto ao painel
    if (!error) redirect(tipo === 'invite' || tipo === 'recovery' ? '/definir-senha' : '/');
  }
  // O tipo diz à tela de login como pedir um link novo
  redirect(`/login?confirmacao=falhou&tipo=${tipo === 'invite' || tipo === 'recovery' ? 'senha' : 'cadastro'}`);
}
