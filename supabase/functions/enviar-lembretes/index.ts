// Edge Function: verifica lembretes do dia e envia e-mail a todas as pessoas com conta, via Resend.
// Chamada diariamente pelo pg_cron com o cabeçalho x-cron-secret.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

type Medicamento = {
  id: string;
  nome: string;
  dosagem: string | null;
  ativo: boolean;
  estoque_comprimidos: number;
  dias_restantes: number;
  data_prevista_termino: string;
  validade_receita: string | null;
};

type Config = {
  id: string;
  medicamento_id: string | null;
  tipo: 'estoque' | 'receita';
  dias_antes: number;
};

type Lembrete = {
  config_id: string | null;
  medicamento_id: string;
  tipo: string;
  dias_antes: number;
  referencia: string;
  assunto: string;
  mensagem: string;
};

const SITE = 'https://medicamentocontrol.com.br';

function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86_400_000);
}

function dataBR(iso: string): string {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function escapar(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

type Pessoa = { email: string; nome: string };

function saudacao(nome: string): string {
  const primeiro = nome.trim().split(/\s+/)[0];
  return primeiro ? `Olá, ${primeiro}!` : 'Olá!';
}

function texto(nome: string, mensagem: string): string {
  return `${saudacao(nome)}\n\n${mensagem}\n\nPara ver todos os detalhes, acesse: ${SITE}\n\nUm abraço,\nMedControl`;
}

function html(nome: string, mensagem: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#191c1e;font-size:16px;line-height:1.6">
  <p>${escapar(saudacao(nome))}</p>
  <p>${escapar(mensagem)}</p>
  <p>Para ver todos os detalhes, <a href="${SITE}" style="color:#005c55;font-weight:bold">acesse o MedControl</a>.</p>
  <p>Um abraço,<br>MedControl</p>
  <p style="font-size:13px;color:#6e7977;margin-top:28px">Você recebe este aviso porque tem acesso ao MedControl.</p>
</div>`;
}

async function enviarEmail(para: Pessoa[], assunto: string, mensagem: string): Promise<boolean> {
  if (para.length === 0) return false;
  // Um e-mail separado por pessoa: ninguém vê o endereço dos outros
  const resultados = await Promise.all(para.map((p) => enviarUm(p, assunto, mensagem)));
  return resultados.some(Boolean);
}

async function enviarUm(para: Pessoa, assunto: string, mensagem: string): Promise<boolean> {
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
      to: [para.email],
      subject: assunto,
      text: texto(para.nome, mensagem),
      html: html(para.nome, mensagem),
    }),
  });
  if (!resp.ok) console.error('Falha no e-mail para', para.email, resp.status, await resp.text());
  return resp.ok;
}

Deno.serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  );

  // O segredo fica no Vault do banco; só o service role consegue conferi-lo
  const { data: autorizado } = await supabase.rpc('verificar_cron_secret', {
    p_segredo: req.headers.get('x-cron-secret') ?? '',
  });
  if (autorizado !== true) {
    return new Response('Não autorizado', { status: 401 });
  }
  const hoje = hojeSaoPaulo();
  const corpo = await req.json().catch(() => ({}));

  const [{ data: meds, error: e1 }, { data: configs, error: e2 }] = await Promise.all([
    supabase.from('medicamentos_status').select('*').eq('ativo', true),
    supabase.from('lembretes_config').select('*').eq('ativo', true),
  ]);
  if (e1 || e2) {
    return Response.json({ erro: (e1 ?? e2)!.message }, { status: 500 });
  }

  // Todas as pessoas com conta no MedControl recebem os lembretes, com o próprio nome
  const [{ data: lista }, { data: perfis }] = await Promise.all([
    supabase.auth.admin.listUsers({ perPage: 200 }),
    supabase.from('profiles').select('id, nome'),
  ]);
  const nomes = new Map((perfis ?? []).map((p) => [p.id, p.nome as string]));
  const emails: Pessoa[] = (lista?.users ?? [])
    .filter((u) => u.email)
    .map((u) => ({ email: u.email!, nome: nomes.get(u.id) ?? '' }));

  // Modo de teste: só confirma que o envio de e-mail funciona
  if (corpo?.teste === true) {
    const ok = await enviarEmail(
      emails,
      'Teste do MedControl',
      'Este é só um teste: os lembretes por e-mail estão funcionando. A partir de agora você recebe aqui os avisos quando algum medicamento estiver acabando ou quando uma receita estiver perto de vencer.',
    );
    return Response.json({ teste: true, ok, destinatarios: emails.length });
  }

  // Data da última entrada de estoque, para não repetir o aviso de estoque zerado todo dia
  const { data: entradas } = await supabase
    .from('ajustes_estoque')
    .select('medicamento_id, criado_em')
    .neq('tipo', 'desconto_automatico')
    .gt('quantidade', 0)
    .order('criado_em', { ascending: false });
  const ultimaEntrada = new Map<string, string>();
  for (const e of entradas ?? []) {
    if (!ultimaEntrada.has(e.medicamento_id)) ultimaEntrada.set(e.medicamento_id, e.criado_em.slice(0, 10));
  }

  const candidatos: Lembrete[] = [];
  for (const med of (meds ?? []) as Medicamento[]) {
    const nome = med.dosagem ? `${med.nome} ${med.dosagem}` : med.nome;
    const aplicaveis = ((configs ?? []) as Config[]).filter(
      (c) => c.medicamento_id === null || c.medicamento_id === med.id,
    );

    if (med.estoque_comprimidos <= 0) {
      candidatos.push({
        config_id: null,
        medicamento_id: med.id,
        tipo: 'estoque_zerado',
        dias_antes: 0,
        referencia: ultimaEntrada.get(med.id) ?? hoje,
        assunto: `O estoque de ${nome} acabou`,
        mensagem: `O estoque de ${nome} acabou. Vale providenciar a reposição o quanto antes para não interromper o tratamento.`,
      });
    }

    for (const c of aplicaveis) {
      if (c.tipo === 'estoque' && med.estoque_comprimidos > 0 && med.dias_restantes === c.dias_antes) {
        candidatos.push({
          config_id: c.id,
          medicamento_id: med.id,
          tipo: 'estoque',
          dias_antes: c.dias_antes,
          referencia: med.data_prevista_termino,
          assunto: `${nome} acaba em ${c.dias_antes === 1 ? '1 dia' : `${c.dias_antes} dias`}`,
          mensagem:
            `Passando para avisar que ${nome} acaba em ${c.dias_antes === 1 ? '1 dia' : `${c.dias_antes} dias`}, ` +
            `por volta de ${dataBR(med.data_prevista_termino)}. Ainda restam ${med.estoque_comprimidos} comprimido(s). ` +
            `Que tal já programar a compra?`,
        });
      }
      if (c.tipo === 'receita' && med.validade_receita && diasEntre(hoje, med.validade_receita) === c.dias_antes) {
        candidatos.push({
          config_id: c.id,
          medicamento_id: med.id,
          tipo: 'receita',
          dias_antes: c.dias_antes,
          referencia: med.validade_receita,
          assunto: `A receita de ${nome} vence em ${c.dias_antes === 1 ? '1 dia' : `${c.dias_antes} dias`}`,
          mensagem:
            `A receita de ${nome} vence em ${dataBR(med.validade_receita)}. ` +
            `Lembre de marcar a consulta para renovar ou de comprar o medicamento antes dessa data.`,
        });
      }
    }
  }

  // Remove duplicados (configuração geral e específica com os mesmos dias)
  const unicos = new Map<string, Lembrete>();
  for (const l of candidatos) unicos.set(`${l.medicamento_id}|${l.tipo}|${l.dias_antes}|${l.referencia}`, l);

  const resultado = { enviados: 0, falhas: 0, ignorados: 0 };
  for (const l of unicos.values()) {
    const { data: existente } = await supabase
      .from('lembretes_enviados')
      .select('status')
      .eq('medicamento_id', l.medicamento_id)
      .eq('tipo', l.tipo)
      .eq('dias_antes', l.dias_antes)
      .eq('referencia', l.referencia)
      .maybeSingle();
    if (existente?.status === 'enviado') {
      resultado.ignorados++;
      continue;
    }

    if (emails.length === 0) console.error('Nenhuma pessoa com e-mail');
    const ok = emails.length > 0 && (await enviarEmail(emails, l.assunto, l.mensagem));

    await supabase.from('lembretes_enviados').upsert(
      {
        config_id: l.config_id,
        medicamento_id: l.medicamento_id,
        tipo: l.tipo,
        dias_antes: l.dias_antes,
        referencia: l.referencia,
        status: ok ? 'enviado' : 'falhou',
        enviado_em: new Date().toISOString(),
      },
      { onConflict: 'medicamento_id,tipo,dias_antes,referencia' },
    );
    if (ok) resultado.enviados++;
    else resultado.falhas++;
  }

  return Response.json({ data: hoje, ...resultado });
});
