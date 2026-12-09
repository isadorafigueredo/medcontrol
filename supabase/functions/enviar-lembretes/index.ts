// Edge Function: verifica lembretes do dia e envia e-mail ao dono de cada medicamento
// e a quem o acompanha, via Resend.
// Chamada diariamente pelo pg_cron com o cabeçalho x-cron-secret.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

type Medicamento = {
  id: string;
  nome: string;
  dosagem: string | null;
  ativo: boolean;
  dono_id: string;
  estoque_comprimidos: number;
  dias_restantes: number;
  data_prevista_termino: string;
  validade_receita: string | null;
  criado_em: string;
};

type Config = {
  id: string;
  dono_id: string;
  medicamento_id: string | null;
  tipo: 'estoque' | 'receita';
  dias_antes: number;
};

type Lembrete = {
  dono_id: string;
  config_id: string | null;
  medicamento_id: string;
  tipo: string;
  dias_antes: number;
  referencia: string;
  assunto: string;
  mensagem: string;
};

const SITE = 'https://medicamentocontrol.com.br';

// O Supabase devolve no máximo 1000 linhas por consulta: busca tudo em páginas
type Pagina<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;
async function todas<T>(pagina: (de: number, ate: number) => Pagina<T>): Promise<T[]> {
  const tudo: T[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await pagina(de, de + 999);
    if (error) throw new Error(error.message);
    tudo.push(...(data ?? []));
    if ((data ?? []).length < 1000) return tudo;
  }
}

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

function html(assunto: string, mensagem: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#191c1e">
  <h2 style="color:#005c55;margin-bottom:8px">${escapar(assunto)}</h2>
  <p style="font-size:17px;line-height:1.5">${escapar(mensagem)}</p>
  <p style="margin-top:24px"><a href="${SITE}" style="background:#005c55;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Abrir o MedControl</a></p>
  <p style="font-size:13px;color:#6e7977;margin-top:24px">Você recebe este aviso porque usa ou acompanha uma conta no MedControl.</p>
</div>`;
}

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function enviarEmail(para: string[], assunto: string, mensagem: string): Promise<boolean> {
  // Um e-mail separado por pessoa (ninguém vê o endereço dos outros), um de cada vez:
  // o Resend recusa (429) mais de ~2 envios por segundo.
  // shortcut: ~0,6 s por e-mail; acima de ~200 e-mails por dia a função passa do tempo: aí usar /emails/batch
  let algum = false;
  for (const email of para) if (await enviarUm(email, assunto, mensagem)) algum = true;
  return algum;
}

async function enviarUm(para: string, assunto: string, mensagem: string): Promise<boolean> {
  const chave = Deno.env.get('RESEND_API_KEY');
  if (!chave) {
    console.error('RESEND_API_KEY não configurada');
    return false;
  }
  let resp: Response | undefined;
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    await pausa(tentativa === 0 ? 600 : 2000);
    resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        from: Deno.env.get('EMAIL_REMETENTE') ?? 'MedControl <onboarding@resend.dev>',
        to: [para],
        subject: assunto,
        text: `${mensagem}\n\n${SITE}`,
        html: html(assunto, mensagem),
      }),
    });
    if (resp.status !== 429) break;
  }
  resp = resp!;
  if (!resp.ok) console.error('Falha no e-mail para', para, resp.status, await resp.text());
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

  let meds: Medicamento[], configs: Config[], acessos: { dono_id: string; visualizador_id: string }[];
  let entradas: { medicamento_id: string; criado_em: string }[];
  try {
    [meds, configs, acessos, entradas] = await Promise.all([
      todas<Medicamento>((de, ate) => supabase.from('medicamentos_status').select('*').eq('ativo', true).order('id').range(de, ate)),
      todas<Config>((de, ate) => supabase.from('lembretes_config').select('*').eq('ativo', true).order('id').range(de, ate)),
      todas((de, ate) =>
        supabase.from('acessos').select('dono_id, visualizador_id').eq('aceito', true).order('dono_id').order('visualizador_id').range(de, ate),
      ),
      // Data da última entrada de estoque, para não repetir avisos dentro do mesmo ciclo
      todas((de, ate) =>
        supabase
          .from('ajustes_estoque')
          .select('medicamento_id, criado_em')
          .neq('tipo', 'desconto_automatico')
          .gt('quantidade', 0)
          .order('criado_em', { ascending: false })
          .order('id')
          .range(de, ate),
      ),
    ]);
  } catch (e) {
    console.error('Falha ao carregar dados', (e as Error).message);
    return Response.json({ erro: (e as Error).message }, { status: 500 });
  }

  // Modo de teste: envia só para o e-mail informado
  if (corpo?.teste === true) {
    const para = typeof corpo.para === 'string' ? corpo.para.trim() : '';
    if (!para) return Response.json({ erro: 'Informe "para" com o e-mail de teste.' }, { status: 400 });
    const ok = await enviarEmail(
      [para],
      '✅ Teste do MedControl',
      'Os lembretes por e-mail estão funcionando. A partir de agora você recebe aqui os avisos de estoque e de receita.',
    );
    return Response.json({ teste: true, ok });
  }

  // Quem recebe os avisos de cada dono: o próprio dono e quem o acompanha
  const destinatariosIds = new Map<string, Set<string>>();
  for (const dono of new Set(meds.map((m) => m.dono_id))) {
    destinatariosIds.set(dono, new Set([dono]));
  }
  for (const a of acessos) destinatariosIds.get(a.dono_id)?.add(a.visualizador_id);
  const emailDe = new Map<string, string>();
  await Promise.all(
    Array.from(new Set(Array.from(destinatariosIds.values()).flatMap((s) => Array.from(s)))).map(async (id) => {
      const { data } = await supabase.auth.admin.getUserById(id);
      // Só e-mail confirmado: ninguém recebe aviso num endereço que não provou ser seu
      if (data?.user?.email && data.user.email_confirmed_at) emailDe.set(id, data.user.email);
    }),
  );
  const emailsDoDono = (dono: string) =>
    Array.from(destinatariosIds.get(dono) ?? []).map((id) => emailDe.get(id)).filter((e): e is string => !!e);

  const ultimaEntrada = new Map<string, string>();
  for (const e of entradas) {
    if (!ultimaEntrada.has(e.medicamento_id)) ultimaEntrada.set(e.medicamento_id, e.criado_em.slice(0, 10));
  }

  const candidatos: Lembrete[] = [];
  for (const med of meds) {
    const dose = (med.dosagem ?? '').trim();
    const nome = dose ? `${med.nome} ${/^\d+([.,]\d+)?$/.test(dose) ? `${dose} mg` : dose}` : med.nome;
    const aplicaveis = configs.filter(
      (c) => c.dono_id === med.dono_id && (c.medicamento_id === null || c.medicamento_id === med.id),
    );

    if (med.estoque_comprimidos <= 0) {
      candidatos.push({
        dono_id: med.dono_id,
        config_id: null,
        medicamento_id: med.id,
        tipo: 'estoque_zerado',
        dias_antes: 0,
        // Sem entrada (cadastrado com 0 cartelas): usa a data de cadastro, para não repetir todo dia
        referencia: ultimaEntrada.get(med.id) ?? med.criado_em.slice(0, 10),
        assunto: `🚨 ${nome}: estoque acabou`,
        mensagem: `O estoque de ${nome} acabou. Faça a reposição o quanto antes.`,
      });
    }

    // Avisa quando os dias chegam ao limite ou passam dele (<=), uma vez por ciclo: assim o aviso
    // chega mesmo se a rotina falhar um dia ou se os dias pularem (ex.: 0,5 comprimido por dia).
    // Vários limites cruzados de uma vez: só o menor, o mais urgente.
    const menorLimite = (tipo: Config['tipo'], dias: number) =>
      aplicaveis.filter((c) => c.tipo === tipo && dias <= c.dias_antes).sort((a, b) => a.dias_antes - b.dias_antes)[0];

    const cEstoque = med.estoque_comprimidos > 0 ? menorLimite('estoque', med.dias_restantes) : undefined;
    if (cEstoque) {
      candidatos.push({
        dono_id: med.dono_id,
        config_id: cEstoque.id,
        medicamento_id: med.id,
        tipo: 'estoque',
        dias_antes: cEstoque.dias_antes,
        // Ciclo = desde a última entrada de estoque; uma reposição reabre os avisos
        referencia: ultimaEntrada.get(med.id) ?? med.criado_em.slice(0, 10),
        assunto: med.dias_restantes <= 0 ? `💊 ${nome} acaba hoje` : `💊 ${nome} acaba em ${med.dias_restantes} dia(s)`,
        mensagem:
          (med.dias_restantes <= 0 ? `${nome} acaba hoje` : `${nome} acaba em ${med.dias_restantes} dia(s)`) +
          `, com previsão de término em ` +
          `${dataBR(med.data_prevista_termino)}. Restam ${med.estoque_comprimidos} comprimido(s).`,
      });
    }

    const diasReceita = med.validade_receita ? diasEntre(hoje, med.validade_receita) : -1;
    const cReceita = diasReceita >= 0 ? menorLimite('receita', diasReceita) : undefined;
    if (cReceita && med.validade_receita) {
      candidatos.push({
        dono_id: med.dono_id,
        config_id: cReceita.id,
        medicamento_id: med.id,
        tipo: 'receita',
        dias_antes: cReceita.dias_antes,
        referencia: med.validade_receita,
        assunto: `📄 Receita de ${nome} vence em ${diasReceita} dia(s)`,
        mensagem:
          `A receita de ${nome} vence em ${diasReceita} dia(s) (${dataBR(med.validade_receita)}). ` +
          `Renove a receita ou compre o medicamento.`,
      });
    }

    // Receita venceu: um aviso por validade, se a pessoa tem algum lembrete de receita ligado.
    // Só até 7 dias depois do vencimento, para não disparar avisos de receitas vencidas há meses.
    if (med.validade_receita && diasReceita < 0 && diasReceita >= -7 && aplicaveis.some((c) => c.tipo === 'receita')) {
      candidatos.push({
        dono_id: med.dono_id,
        config_id: null,
        medicamento_id: med.id,
        tipo: 'receita_vencida',
        dias_antes: 0,
        referencia: med.validade_receita,
        assunto: `📄 Receita de ${nome} venceu`,
        mensagem:
          `A receita de ${nome} venceu em ${dataBR(med.validade_receita)}. ` +
          `Renove a receita e atualize a nova validade no MedControl.`,
      });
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

    const emails = emailsDoDono(l.dono_id);
    if (emails.length === 0) console.error('Nenhum e-mail para o dono', l.dono_id);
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
