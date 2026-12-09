'use server';

import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/types';

export async function pedirNovaSenha(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!email) return { erro: 'Informe seu e-mail.' };
  const { error } = await createClient().functions.invoke('gerenciar-usuarios', { body: { acao: 'recuperar_senha', email } });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const detalhe = ctx ? await ctx.json().catch(() => null) : null;
    return { erro: (detalhe?.erro as string) ?? 'Não foi possível enviar o e-mail. Tente novamente.' };
  }
  return { ok: `Se existir uma conta com ${email}, enviamos um link para criar uma nova senha. Confira também o spam.` };
}
