// Edge Function: cadastro público de contas e gestão de quem acompanha cada conta.
// A chave service role só existe aqui, nunca no navegador.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.120.0';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Corpo = { acao?: string; email?: string; senha?: string; nome?: string; id?: string };

const SITE = Deno.env.get('SITE_URL') ?? 'https://medicamentocontrol.com.br';

function escapar(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

// Freia abuso: no máximo 1 e-mail por minuto e 5 por dia para o mesmo endereço, e 200 por hora no total
async function limiteEnvio(admin: SupabaseClient, email: string): Promise<string | null> {
  const umDia = new Date(Date.now() - 86_400_000).toISOString();
  const umaHora = new Date(Date.now() - 3_600_000).toISOString();
  const [{ data: recentes, error: e1 }, { count: naHora, error: e2 }] = await Promise.all([
    admin.from('envios_email').select('enviado_em').eq('email', email).gt('enviado_em', umDia).order('enviado_em', { ascending: false }),
    admin.from('envios_email').select('id', { count: 'exact', head: true }).gt('enviado_em', umaHora),
  ]);
  if (e1 || e2) {
    console.error('limiteEnvio', (e1 ?? e2)!.message);
    return 'Não foi possível enviar o e-mail agora. Tente novamente.';
  }
  if ((recentes ?? []).length >= 5) return 'Muitos e-mails enviados para este endereço hoje. Tente de novo amanhã.';
  if (recentes?.[0] && Date.now() - Date.parse(recentes[0].enviado_em) < 60_000)
    return 'Aguarde um minuto antes de pedir outro e-mail.';
  if ((naHora ?? 0) >= 200) return 'Muitos pedidos agora. Tente de novo em alguns minutos.';
  return null;
}

async function enviarEmail(admin: SupabaseClient, para: string, assunto: string, mensagem: string, botao: { texto: string; url: string }) {
  const chave = Deno.env.get('RESEND_API_KEY');
  if (!chave) {
    console.error('RESEND_API_KEY não configurada');
    return false;
  }
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
    body: JSON.stringify({
      from: Deno.env.get('EMAIL_REMETENTE') ?? 'MedControl <onboarding@resend.dev>',
      to: [para],
      subject: assunto,
      text: `${mensagem}\n\n${botao.texto}: ${botao.url}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#191c1e">
  <h2 style="color:#005c55;margin-bottom:8px">${escapar(assunto)}</h2>
  <p style="font-size:17px;line-height:1.5">${escapar(mensagem)}</p>
  <p style="margin-top:24px"><a href="${escapar(botao.url)}" style="background:#005c55;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">${escapar(botao.texto)}</a></p>
  <p style="font-size:13px;color:#6e7977;margin-top:24px">Se você não esperava este e-mail, pode ignorá-lo.</p>
</div>`,
    }),
  });
  if (!resp.ok) console.error('Falha no e-mail', resp.status, await resp.text());
  else await admin.from('envios_email').insert({ email: para });
  return resp.ok;
}

// Cria a conta sem confirmar o e-mail e manda o link de confirmação. Só quem abre o link
// (o dono do endereço) consegue entrar. Se a conta existe mas nunca foi confirmada,
// troca a senha e reenvia o link: assim ninguém "segura" o e-mail de outra pessoa.
async function criarConta(admin: SupabaseClient, nome: string, email: string, senha: string) {
  if (!nome) return { erro: 'Informe o nome.' };
  if (!EMAIL_VALIDO.test(email)) return { erro: 'E-mail inválido.' };
  if (senha.length < 6) return { erro: 'A senha precisa ter pelo menos 6 caracteres.' };
  const bloqueio = await limiteEnvio(admin, email);
  if (bloqueio) return { erro: bloqueio };

  let id: string;
  let link: string;
  const novo = await admin.auth.admin.generateLink({ type: 'signup', email, password: senha, options: { data: { nome } } });
  if (!novo.error) {
    id = novo.data.user.id;
    link = `${SITE}/auth/confirmar?token_hash=${novo.data.properties.hashed_token}&type=signup`;
  } else {
    if (!/already|registered|exists/i.test(novo.error.message)) {
      console.error('generateLink signup', novo.error.message);
      return { erro: 'Não foi possível criar a conta. Tente novamente.' };
    }
    const existente = await buscarPorEmail(admin, email);
    if (!existente || existente.email_confirmed_at) return { erro: 'Já existe uma conta com este e-mail.' };
    const { error: e1 } = await admin.auth.admin.updateUserById(existente.id, { password: senha, user_metadata: { nome } });
    const magico = await admin.auth.admin.generateLink({ type: 'magiclink', email });
    if (e1 || magico.error) {
      console.error('reenviar confirmação', e1?.message ?? magico.error?.message);
      return { erro: 'Não foi possível criar a conta. Tente novamente.' };
    }
    id = existente.id;
    link = `${SITE}/auth/confirmar?token_hash=${magico.data.properties.hashed_token}&type=magiclink`;
  }

  const ok = await enviarEmail(
    admin,
    email,
    'Confirme seu e-mail no MedControl',
    `Olá, ${nome}! Falta só confirmar seu e-mail para começar a usar o MedControl.`,
    { texto: 'Confirmar e-mail', url: link },
  );
  if (!ok) return { erro: 'Não foi possível enviar o e-mail de confirmação. Tente novamente.' };
  return { id };
}

// Conta nova para quem foi convidado: sem senha. O link do e-mail confirma o endereço
// e leva a pessoa a criar a própria senha (quem convida nunca conhece a senha).
async function convidarNovaConta(admin: SupabaseClient, nome: string, email: string, convidadoPor: string) {
  if (!nome) return { erro: 'Informe o nome da pessoa.' };
  const bloqueio = await limiteEnvio(admin, email);
  if (bloqueio) return { erro: bloqueio };
  const convite = await admin.auth.admin.generateLink({ type: 'invite', email, options: { data: { nome } } });
  if (convite.error) {
    console.error('generateLink invite', convite.error.message);
    return { erro: 'Não foi possível criar o convite. Tente novamente.' };
  }
  const ok = await enviarEmail(
    admin,
    email,
    `${convidadoPor} convidou você para o MedControl`,
    `${convidadoPor} convidou você para acompanhar, no MedControl, os medicamentos que cadastrou. Clique no botão para criar sua senha e entrar. Depois, aceite o convite em Pessoas.`,
    { texto: 'Criar minha senha', url: `${SITE}/auth/confirmar?token_hash=${convite.data.properties.hashed_token}&type=invite` },
  );
  if (!ok) return { erro: 'Não foi possível enviar o e-mail do convite. Tente novamente.' };
  return { id: convite.data.user.id };
}

// shortcut: percorre todas as contas, 1000 por vez; com dezenas de milhares de contas fica lento: aí trocar por uma função SQL
async function buscarPorEmail(admin: SupabaseClient, email: string) {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return null;
    const achado = data.users.find((u) => u.email?.toLowerCase() === email);
    if (achado) return achado;
    if (data.users.length < 1000) return null;
  }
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
    return r.erro ? json({ erro: r.erro }, 400) : json({ ok: true, confirmar: true });
  }

  // Esqueci minha senha: responde igual exista ou não a conta, para não revelar quem é cliente
  if (corpo.acao === 'recuperar_senha') {
    if (!EMAIL_VALIDO.test(email)) return json({ erro: 'E-mail inválido.' }, 400);
    const bloqueio = await limiteEnvio(admin, email);
    if (bloqueio) return json({ erro: bloqueio }, 429);
    if (await buscarPorEmail(admin, email)) {
      const rec = await admin.auth.admin.generateLink({ type: 'recovery', email });
      if (rec.error) console.error('generateLink recovery', rec.error.message);
      else
        await enviarEmail(
          admin,
          email,
          'Crie uma nova senha no MedControl',
          'Recebemos um pedido para trocar a senha da sua conta. Se não foi você, ignore este e-mail: sua senha continua a mesma.',
          { texto: 'Criar nova senha', url: `${SITE}/auth/confirmar?token_hash=${rec.data.properties.hashed_token}&type=recovery` },
        );
    }
    return json({ ok: true });
  }

  // As demais ações exigem login
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: quem } = await admin.auth.getUser(token);
  if (!quem?.user) return json({ erro: 'Não autenticado' }, 401);
  const eu = quem.user.id;

  if (corpo.acao === 'listar') {
    const { data: acessos, error } = await admin
      .from('acessos')
      .select('dono_id, visualizador_id, aceito, criado_em')
      .or(`dono_id.eq.${eu},visualizador_id.eq.${eu}`)
      .order('criado_em');
    if (error) {
      console.error('listar', error.message);
      return json({ erro: 'Não foi possível carregar as pessoas.' }, 500);
    }
    const ids = Array.from(new Set((acessos ?? []).flatMap((a) => [a.dono_id, a.visualizador_id]).filter((id) => id !== eu)));
    const [{ data: perfis }, emails] = await Promise.all([
      ids.length ? admin.from('profiles').select('id, nome, avatar').in('id', ids) : Promise.resolve({ data: [] }),
      emailsPorId(admin, ids),
    ]);
    type Perfil = { id: string; nome: string; avatar: string | null };
    const perfisPorId = new Map((perfis ?? []).map((p: Perfil) => [p.id, p]));
    const pessoa = (id: string, aceito: boolean) => ({
      id,
      pendente: !aceito,
      nome: perfisPorId.get(id)?.nome ?? '',
      email: emails.get(id) ?? '',
      avatar: perfisPorId.get(id)?.avatar ?? null,
    });
    return json({
      seguidores: (acessos ?? []).filter((a) => a.dono_id === eu).map((a) => pessoa(a.visualizador_id, a.aceito)),
      acompanho: (acessos ?? []).filter((a) => a.visualizador_id === eu).map((a) => pessoa(a.dono_id, a.aceito)),
    });
  }

  // Convida alguém para acompanhar (só leitura). O acesso nasce pendente: a pessoa
  // precisa aceitar em Pessoas. Cria a conta dela se ainda não existir.
  if (corpo.acao === 'adicionar') {
    if (!EMAIL_VALIDO.test(email)) return json({ erro: 'E-mail inválido.' }, 400);
    if (email === quem.user.email?.toLowerCase()) return json({ erro: 'Este é o seu próprio e-mail.' }, 400);
    const { data: meuPerfil } = await admin.from('profiles').select('nome').eq('id', eu).single();
    const meuNome = meuPerfil?.nome || quem.user.email || 'Uma pessoa';
    const existente = await buscarPorEmail(admin, email);
    let id = existente?.id;
    let criada = false;
    if (!id) {
      const r = await convidarNovaConta(admin, nome, email, meuNome);
      if (r.erro) return json({ erro: r.erro }, 400);
      id = r.id;
      criada = true;
    }
    const { error } = await admin.from('acessos').insert({ dono_id: eu, visualizador_id: id, aceito: false });
    if (error && error.code !== '23505') {
      console.error('adicionar', error.message);
      return json({ erro: 'Não foi possível enviar o convite. Tente novamente.' }, 500);
    }
    if (!criada && !error && !(await limiteEnvio(admin, email))) {
      await enviarEmail(
        admin,
        email,
        `${meuNome} quer compartilhar os medicamentos com você`,
        `${meuNome} convidou você para acompanhar, no MedControl, os medicamentos que cadastrou. Para aceitar, entre e abra Pessoas.`,
        { texto: 'Abrir o MedControl', url: `${SITE}/usuarios` },
      );
    }
    return json({ ok: true, criada });
  }

  // Aceito o convite de alguém para acompanhar
  if (corpo.acao === 'aceitar') {
    if (!corpo.id) return json({ erro: 'Pessoa não informada.' }, 400);
    const { error } = await admin.from('acessos').update({ aceito: true }).eq('dono_id', corpo.id).eq('visualizador_id', eu);
    if (error) {
      console.error('aceitar', error.message);
      return json({ erro: 'Não foi possível aceitar o convite.' }, 500);
    }
    return json({ ok: true });
  }

  // Tira o acesso de quem me acompanha
  if (corpo.acao === 'remover') {
    if (!corpo.id) return json({ erro: 'Pessoa não informada.' }, 400);
    const { error } = await admin.from('acessos').delete().eq('dono_id', eu).eq('visualizador_id', corpo.id);
    if (error) {
      console.error('remover', error.message);
      return json({ erro: 'Não foi possível tirar o acesso.' }, 500);
    }
    return json({ ok: true });
  }

  // Paro de acompanhar alguém (ou recuso o convite)
  if (corpo.acao === 'deixar') {
    if (!corpo.id) return json({ erro: 'Pessoa não informada.' }, 400);
    const { error } = await admin.from('acessos').delete().eq('dono_id', corpo.id).eq('visualizador_id', eu);
    if (error) {
      console.error('deixar', error.message);
      return json({ erro: 'Não foi possível concluir.' }, 500);
    }
    return json({ ok: true });
  }

  // A própria pessoa exclui a conta: apaga perfil, medicamentos, histórico, lembretes e acessos (em cascata)
  if (corpo.acao === 'excluir_conta') {
    const { error } = await admin.auth.admin.deleteUser(eu);
    if (error) console.error('excluir_conta', error.message);
    if (error) return json({ erro: 'Não foi possível excluir a conta. Tente novamente.' }, 500);
    return json({ ok: true });
  }

  return json({ erro: 'Ação inválida' }, 400);
});
