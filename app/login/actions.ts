'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function sair() {
  const supabase = createClient();
  // Só este aparelho: os outros continuam conectados
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login');
}
