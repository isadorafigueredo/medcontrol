'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessao, senhaConfere } from '@/lib/auth';
import type { FormState } from '@/types';

export async function salvarNome(_prev: FormState, formData: FormData): Promise<FormState> {
  const nome = String(formData.get('nome') ?? '').trim();
  if (!nome) return { erro: 'Informe o seu nome.' };
  if (nome.length > 80) return { erro: 'Nome muito longo.' };
  if (/https?:|www\.|@|\.(com|net|org|br|io|ly|me|xyz|info|app|site)\b/i.test(nome)) return { erro: 'O nome não pode ter links nem e-mails.' };
  const { supabase, user } = await getSessao();
  const { error } = await supabase.from('profiles').update({ nome }).eq('id', user.id);
  if (error) return { erro: 'Não foi possível salvar. Tente novamente.' };
  revalidatePath('/', 'layout');
  return { ok: 'Nome atualizado.' };
}

export async function trocarSenha(_prev: FormState, formData: FormData): Promise<FormState> {
  const senha = String(formData.get('senha') ?? '');
  const confirmar = String(formData.get('confirmar') ?? '');
  if (senha.length < 6) return { erro: 'A nova senha precisa ter pelo menos 6 caracteres.' };
  if (senha !== confirmar) return { erro: 'As senhas não são iguais.' };
  const { supabase, user } = await getSessao();
  const erroSenha = await senhaConfere(user.email ?? '', String(formData.get('atual') ?? ''));
  if (erroSenha) return { erro: erroSenha === 'A senha está incorreta.' ? 'A senha atual está incorreta.' : erroSenha };
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    const igual = /different|same/i.test(error.message);
    return { erro: igual ? 'A nova senha precisa ser diferente da atual.' : 'Não foi possível trocar a senha. Tente novamente.' };
  }
  // Senha nova derruba os outros aparelhos (se alguém sabia a senha antiga, perde o acesso); este continua
  await supabase.auth.signOut({ scope: 'others' });
  return { ok: 'Senha trocada. Os outros aparelhos foram desconectados.' };
}

export async function salvarAvatar(avatar: string | null): Promise<FormState> {
  const { AVATARES } = await import('@/components/Avatares');
  if (avatar !== null && !AVATARES.some((a) => a.id === avatar)) return { erro: 'Avatar inválido.' };
  const { supabase, user } = await getSessao();
  const { error } = await supabase.from('profiles').update({ avatar }).eq('id', user.id);
  if (error) return { erro: 'Não foi possível salvar o avatar. Tente novamente.' };
  revalidatePath('/', 'layout');
  return { ok: 'Avatar atualizado.' };
}

export async function excluirConta(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get('confirmacao') ?? '').trim().toUpperCase() !== 'EXCLUIR')
    return { erro: 'Digite EXCLUIR para confirmar.' };
  const { supabase, user } = await getSessao();
  const erroSenha = await senhaConfere(user.email ?? '', String(formData.get('senha') ?? ''));
  if (erroSenha) return { erro: erroSenha };
  const { error } = await supabase.functions.invoke('gerenciar-usuarios', { body: { acao: 'excluir_conta' } });
  if (error) return { erro: 'Não foi possível excluir a conta. Tente novamente.' };
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login?conta=excluida');
}
