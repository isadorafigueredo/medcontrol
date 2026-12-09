import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) {
    const faltando = [!url && 'NEXT_PUBLIC_SUPABASE_URL', !chave && 'NEXT_PUBLIC_SUPABASE_ANON_KEY'].filter(Boolean);
    return new NextResponse(
      `Configuração incompleta: falta ${faltando.join(' e ')}. Cadastre na Vercel (Environment Variables) e faça Redeploy.`,
      { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } },
    );
  }

  const supabase = createServerClient(
    url,
    chave,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const caminho = request.nextUrl.pathname;
  // Páginas abertas a todos, com ou sem login
  if (caminho.startsWith('/privacidade') || caminho.startsWith('/auth/')) return response;
  const naLogin = caminho.startsWith('/login') || caminho.startsWith('/cadastro') || caminho.startsWith('/recuperar-senha');
  if (!user && !naLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  if (user && naLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return response;
}
