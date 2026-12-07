import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types';

export const getSessao = cache(async () => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single<Profile>();
  return { supabase, user, profile, isAdmin: profile?.papel === 'admin' };
});

export async function exigirAdmin() {
  const sessao = await getSessao();
  if (!sessao.isAdmin) redirect('/');
  return sessao;
}
