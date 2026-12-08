// Edge Function: cadastro público de contas e gestão de quem acompanha cada conta.
// A chave service role só existe aqui, nunca no navegador.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.120.0';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Corpo = { acao?: string; email?: string; senha?: string; nome?: string; id?: string };

async function criarConta(admin: SupabaseClient, nome: string, email: string, senha: string) {
  if (!nome) return { erro: 'Informe o nome.' };
  if (!EMAIL_VALIDO.test(email)) return { erro: 'E-mail inválido.' };
  if (senha.length < 6) return { erro: 'A senha precisa ter pelo menos 6 caracteres.' };
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome },
  });
  if (error) {
    const jaExiste = /already|registered|exists/i.test(error.message);
    return { erro: jaExiste ? 'Já existe uma conta com este e-mail.' : error.message };
  }
  return { id: data.user.id };
}

async function buscarPorEmail(admin: SupabaseClient, email: string) {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return null;
    const achado = data.users.find((u) => u.email?.toLowerCase() === email);
    if (achado) return achado;
    if (data.users.length < 1000) return null;
  }
  return null;
}

async function emailsPorId(admin: SupabaseClient, ids: string[]) {
  const mapa = new Map<string, string>();
  await Promise.all(
    ids.map(async (id) => {
      const { data } = await admin.auth.admin.getUserById(id);
      mapa.set(id, data?.user?.email ?? '');
    }),
  );
  return mapa;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ erro: 'Método não permitido' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  let corpo: Corpo;
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: 'Requisição inválida' }, 400);
  }
  const email = String(corpo.email ?? '').trim().toLowerCase();
  const senha = String(corpo.senha ?? '');
  const nome = String(corpo.nome ?? '').trim();

  // Qualquer pessoa pode criar a própria conta
  if (corpo.acao === 'cadastrar') {
    const r = await criarConta(admin, nome, email, senha);
    return r.erro ? json({ erro: r.erro }, 400) : json({ ok: true });
  }

  // As demais ações exigem login
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: quem } = await admin.auth.getUser(token);
  if (!quem?.user) return json({ erro: 'Não autenticado' }, 401);
  const eu = quem.user.id;

  if (corpo.acao === 'listar') {
    const { data: acessos, error } = await admin
      .from('acessos')
      .select('dono_id, visualizador_id, criado_em')
      .or(`dono_id.eq.${eu},visualizador_id.eq.${eu}`)
      .order('criado_em');
    if (error) return json({ erro: error.message }, 500);
    const ids = Array.from(new Set((acessos ?? []).flatMap((a) => [a.dono_id, a.visualizador_id]).filter((id) => id !== eu)));
    const [{ data: perfis }, emails] = await Promise.all([
      ids.length ? admin.from('profiles').select('id, nome, avatar').in('id', ids) : Promise.resolve({ data: [] }),
      emailsPorId(admin, ids),
    ]);
    type Perfil = { id: string; nome: string; avatar: string | null };
    const perfisPorId = new Map((perfis ?? []).map((p: Perfil) => [p.id, p]));
    const pessoa = (id: string) => ({
      id,
      nome: perfisPorId.get(id)?.nome ?? '',
      email: emails.get(id) ?? '',
      avatar: perfisPorId.get(id)?.avatar ?? null,
    });
    return json({
      seguidores: (acessos ?? []).filter((a) => a.dono_id === eu).map((a) => pessoa(a.visualizador_id)),
      acompanho: (acessos ?? []).filter((a) => a.visualizador_id === eu).map((a) => pessoa(a.dono_id)),
    });
  }

  // Dá acesso de leitura a alguém; cria a conta da pessoa se ainda não existir
  if (corpo.acao === 'adicionar') {
    if (!EMAIL_VALIDO.test(email)) return json({ erro: 'E-mail inválido.' }, 400);
    if (email === quem.user.email?.toLowerCase()) return json({ erro: 'Este é o seu próprio e-mail.' }, 400);
    let id = (await buscarPorEmail(admin, email))?.id;
    let criada = false;
    if (!id) {
      if (!senha) {
        return json({ erro: 'Essa pessoa ainda não tem conta. Informe uma senha para criar a conta dela.' }, 400);
      }
      const r = await criarConta(admin, nome, email, senha);
      if (r.erro) return json({ erro: r.erro }, 400);
      id = r.id;
      criada = true;
    }
    const { error } = await admin.from('acessos').insert({ dono_id: eu, visualizador_id: id });
    if (error && error.code !== '23505') return json({ erro: error.message }, 500);
    return json({ ok: true, criada });
  }

  // Tira o acesso de quem me acompanha
  if (corpo.acao === 'remover') {
    if (!corpo.id) return json({ erro: 'Pessoa não informada.' }, 400);
    const { error } = await admin.from('acessos').delete().eq('dono_id', eu).eq('visualizador_id', corpo.id);
    if (error) return json({ erro: error.message }, 500);
    return json({ ok: true });
  }

  // Paro de acompanhar alguém
  if (corpo.acao === 'deixar') {
    if (!corpo.id) return json({ erro: 'Pessoa não informada.' }, 400);
    const { error } = await admin.from('acessos').delete().eq('dono_id', corpo.id).eq('visualizador_id', eu);
    if (error) return json({ erro: error.message }, 500);
    return json({ ok: true });
  }

  // A própria pessoa exclui a conta: apaga perfil, medicamentos, histórico, lembretes e acessos (em cascata)
  if (corpo.acao === 'excluir_conta') {
    const { error } = await admin.auth.admin.deleteUser(eu);
    if (error) return json({ erro: 'Não foi possível excluir a conta. Tente novamente.' }, 500);
    return json({ ok: true });
  }

  return json({ erro: 'Ação inválida' }, 400);
});
