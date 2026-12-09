'use server';

import { revalidatePath } from 'next/cache';
import { getSessao } from '@/lib/auth';
import type { FormState } from '@/types';

export async function alternarLembrete(formData: FormData) {
  const { supabase } = await getSessao();
  const { error } = await supabase
    .from('lembretes_config')
    .update({ ativo: formData.get('ativo') !== 'true' })
    .eq('id', String(formData.get('id')));
  if (error) throw new Error('Não foi possível ligar ou desligar o lembrete.');
  revalidatePath('/lembretes');
}

export async function removerLembrete(formData: FormData) {
  const { supabase } = await getSessao();
  const { error } = await supabase.from('lembretes_config').delete().eq('id', String(formData.get('id')));
  if (error) throw new Error('Não foi possível remover o lembrete.');
  revalidatePath('/lembretes');
}

export async function adicionarLembrete(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await getSessao();
  const tipo = String(formData.get('tipo'));
  const dias = Number(formData.get('dias_antes'));
  const medicamentoId = String(formData.get('medicamento_id') ?? '') || null;

  if (tipo !== 'estoque' && tipo !== 'receita') return { erro: 'Tipo de lembrete inválido.' };
  if (!Number.isInteger(dias) || dias < 0 || dias > 365) return { erro: 'Informe os dias de antecedência (0 a 365).' };

  const { error } = await supabase
    .from('lembretes_config')
    .insert({ tipo, dias_antes: dias, medicamento_id: medicamentoId });
  if (error) return { erro: 'Não foi possível adicionar o lembrete.' };

  revalidatePath('/lembretes');
  return { ok: 'Lembrete adicionado.' };
}
