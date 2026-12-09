'use server';

import { revalidatePath } from 'next/cache';
import { getSessao } from '@/lib/auth';
import type { FormState } from '@/types';

export type Pessoa = { id: string; nome: string; email: string; avatar: string | null; pendente: boolean };

type Resposta = { erro?: string; ok?: boolean; criada?: boolean; seguidores?: Pessoa[]; acompanho?: Pessoa[] };

async function chamar(corpo: Record<string, unknown>): Promise<Resposta> {
  const { supabase } = await getSessao();
  const { data, error } = await supabase.functions.invoke('gerenciar-usuarios', { body: corpo });
  if (error) {
    // Lê a mensagem de erro devolvida pela função, quando houver
    const ctx = (error as { context?: Response }).context;
    const detalhe = ctx ? await ctx.json().catch(() => null) : null;
    return { erro: (detalhe?.erro as string) ?? 'Não foi possível concluir. Tente novamente.' };
  }
  return data as Resposta;
}

export async function listarPessoas(): Promise<{ seguidores: Pessoa[]; acompanho: Pessoa[]; erro?: string }> {
  const r = await chamar({ acao: 'listar' });
  return { seguidores: r.seguidores ?? [], acompanho: r.acompanho ?? [], erro: r.erro };
}

export async function adicionarPessoa(_prev: FormState, formData: FormData): Promise<FormState> {
  const r = await chamar({
    acao: 'adicionar',
    nome: String(formData.get('nome') ?? ''),
    email: String(formData.get('email') ?? ''),
  });
  if (r.erro) return { erro: r.erro };
  revalidatePath('/usuarios');
  return {
    ok: r.criada
      ? 'Convite enviado. A pessoa recebe um e-mail para criar a própria senha e, depois, aceita o convite em Pessoas.'
      : 'Convite enviado. Quando a pessoa aceitar em Pessoas, ela passa a ver seus medicamentos.',
  };
}

export async function removerPessoa(formData: FormData) {
  const r = await chamar({ acao: 'remover', id: String(formData.get('id')) });
  if (r.erro) throw new Error(r.erro);
  revalidatePath('/usuarios');
  revalidatePath('/');
}

export async function aceitarConvite(formData: FormData) {
  const r = await chamar({ acao: 'aceitar', id: String(formData.get('id')) });
  if (r.erro) throw new Error(r.erro);
  revalidatePath('/usuarios');
  revalidatePath('/');
}

export async function deixarDeAcompanhar(formData: FormData) {
  const r = await chamar({ acao: 'deixar', id: String(formData.get('id')) });
  if (r.erro) throw new Error(r.erro);
  revalidatePath('/usuarios');
  revalidatePath('/');
}
