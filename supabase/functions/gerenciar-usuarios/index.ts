// Edge Function: o admin lista, cria e remove usuários (familiares ou outros admins).
// A chave service role só existe aqui, nunca no navegador.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ erro: 'Método não permitido' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  // Quem está chamando precisa estar logado e ser admin
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: quem } = await admin.auth.getUser(token);
  if (!quem?.user) return json({ erro: 'Não autenticado' }, 401);
  const { data: perfil } = await admin.from('profiles').select('papel').eq('id', quem.user.id).single();
  if (perfil?.papel !== 'admin') return json({ erro: 'Apenas o administrador pode gerenciar usuários' }, 403);

  let corpo: { acao?: string; email?: string; senha?: string; nome?: string; papel?: string; id?: string };
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: 'Requisição inválida' }, 400);
  }

  if (corpo.acao === 'listar') {
    const [{ data: perfis }, { data: lista, error }] = await Promise.all([
      admin.from('profiles').select('id, nome, papel, criado_em').order('criado_em'),
      admin.auth.admin.listUsers({ perPage: 200 }),
    ]);
    if (error) return json({ erro: error.message }, 500);
    const emails = new Map(lista.users.map((u) => [u.id, u.email ?? '']));
    return json({
      usuarios: (perfis ?? []).map((p) => ({ ...p, email: emails.get(p.id) ?? '', voce: p.id === quem.user.id })),
    });
  }

  if (corpo.acao === 'criar') {
    const email = String(corpo.email ?? '').trim().toLowerCase();
    const senha = String(corpo.senha ?? '');
    const nome = String(corpo.nome ?? '').trim();
    const papel = corpo.papel === 'admin' ? 'admin' : 'visualizador';
    if (!nome) return json({ erro: 'Informe o nome.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ erro: 'E-mail inválido.' }, 400);
    if (senha.length < 6) return json({ erro: 'A senha precisa ter pelo menos 6 caracteres.' }, 400);

    const { data: criado, error } = await admin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
      user_metadata: { nome },
    });
    if (error) {
      const jaExiste = /already|registered|exists/i.test(error.message);
      return json({ erro: jaExiste ? 'Já existe um usuário com este e-mail.' : error.message }, 400);
    }
    // O trigger cria o perfil como visualizador; ajusta nome e papel
    await admin.from('profiles').update({ nome, papel }).eq('id', criado.user.id);
    return json({ ok: true });
  }

  if (corpo.acao === 'remover') {
    if (!corpo.id) return json({ erro: 'Usuário não informado.' }, 400);
    if (corpo.id === quem.user.id) return json({ erro: 'Você não pode remover a sua própria conta.' }, 400);
    const { error } = await admin.auth.admin.deleteUser(corpo.id);
    if (error) return json({ erro: error.message }, 500);
    return json({ ok: true });
  }

  return json({ erro: 'Ação inválida' }, 400);
});
