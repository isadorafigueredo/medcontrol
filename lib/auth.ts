import { cache } from 'react';
import { createClient as criarClienteAvulso } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types';

// Cada conta é dona dos próprios medicamentos; o banco (RLS) garante que
// ninguém altera o que não é seu.
export const getSessao = cache(async () => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single<Profile>();
  return { supabase, user, profile };
});

// Confere a senha sem mexer na sessão do navegador; a sessão de teste é encerrada em seguida.
// Devolve a mensagem de erro para mostrar, ou null se a senha confere.
export async function senhaConfere(email: string, senha: string): Promise<string | null> {
  if (!email || !senha) return 'Informe a sua senha.';
  const avulso = criarClienteAvulso(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await avulso.auth.signInWithPassword({ email, password: senha });
  if (error?.status === 429 || error?.code === 'over_request_rate_limit')
    return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.';
  if (error) return 'A senha está incorreta.';
  await avulso.auth.signOut({ scope: 'local' });
  return null;
}
