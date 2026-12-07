'use server';

import { revalidatePath } from 'next/cache';
import { exigirAdmin } from '@/lib/auth';
import type { FormState } from '@/types';

export type UsuarioLista = {
  id: string;
  nome: string;
  email: string;
  papel: 'admin' | 'visualizador';
  criado_em: string;
  voce: boolean;
};

async function chamar(corpo: Record<string, unknown>) {
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase.functions.invoke('gerenciar-usuarios', { body: corpo });
  if (error) {
    // Lê a mensagem de erro devolvida pela função, quando houver
    const ctx = (error as { context?: Response }).context;
    const detalhe = ctx ? await ctx.json().catch(() => null) : null;
    return { erro: (detalhe?.erro as string) ?? 'Não foi possível concluir. Tente novamente.' };
  }
  return data as { erro?: string; ok?: boolean; usuarios?: UsuarioLista[] };
}

export async function listarUsuarios(): Promise<{ usuarios: UsuarioLista[]; erro?: string }> {
  const r = await chamar({ acao: 'listar' });
  return { usuarios: r.usuarios ?? [], erro: r.erro };
}

export async function criarUsuario(_prev: FormState, formData: FormData): Promise<FormState> {
  const r = await chamar({
    acao: 'criar',
    nome: String(formData.get('nome') ?? ''),
    email: String(formData.get('email') ?? ''),
    senha: String(formData.get('senha') ?? ''),
    papel: String(formData.get('papel') ?? 'visualizador'),
  });
  if (r.erro) return { erro: r.erro };
  revalidatePath('/usuarios');
  return { ok: 'Pessoa adicionada. Envie a ela o endereço do site, o e-mail e a senha.' };
}

export async function removerUsuario(formData: FormData) {
  await chamar({ acao: 'remover', id: String(formData.get('id')) });
  revalidatePath('/usuarios');
}
