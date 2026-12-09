import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

// Link do e-mail de confirmação: valida o token, já deixa a pessoa logada e abre o painel.
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get('token_hash');
  const tipo = request.nextUrl.searchParams.get('type') as EmailOtpType | null;
  const destino = request.nextUrl.clone();
  destino.search = '';

  if (tokenHash && tipo) {
    const { error } = await createClient().auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    if (!error) {
      destino.pathname = '/';
      return NextResponse.redirect(destino);
    }
  }
  destino.pathname = '/login';
  destino.searchParams.set('confirmacao', 'falhou');
  return NextResponse.redirect(destino);
}
