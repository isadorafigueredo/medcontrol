// Edge Function: verifica lembretes do dia e envia WhatsApp ao(s) admin(s).
// Chamada diariamente pelo pg_cron com o cabeçalho x-cron-secret.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

type Medicamento = {
  id: string;
  nome: string;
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
  mensagem: string;
};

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

async function enviarWhatsApp(numero: string, texto: string): Promise<boolean> {
  const url = Deno.env.get('WHATSAPP_API_URL');
  const token = Deno.env.get('WHATSAPP_API_TOKEN');
  if (!url || !token) {
    console.error('WHATSAPP_API_URL ou WHATSAPP_API_TOKEN não configurados');
    return false;
  }
  // Formato genérico; ajuste o corpo conforme o provedor escolhido.
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ number: numero.replace(/\D/g, ''), text: texto }),
  });
  if (!resp.ok) console.error('Falha no WhatsApp', resp.status, await resp.text());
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

  const [{ data: meds, error: e1 }, { data: configs, error: e2 }, { data: admins, error: e3 }] =
    await Promise.all([
      supabase.from('medicamentos_status').select('*').eq('ativo', true),
      supabase.from('lembretes_config').select('*').eq('ativo', true),
      supabase.from('profiles').select('whatsapp').eq('papel', 'admin').not('whatsapp', 'is', null),
    ]);
  if (e1 || e2 || e3) {
    return Response.json({ erro: (e1 ?? e2 ?? e3)!.message }, { status: 500 });
  }

  const numeros = (admins ?? []).map((a) => a.whatsapp as string).filter((n) => n.trim() !== '');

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
        mensagem: `🚨 MedControl: o estoque de *${med.nome}* acabou. Faça a reposição o quanto antes.`,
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
          mensagem:
            `💊 MedControl: *${med.nome}* acaba em ${c.dias_antes} dia(s) ` +
            `(previsão: ${dataBR(med.data_prevista_termino)}). Restam ${med.estoque_comprimidos} comprimido(s).`,
        });
      }
      if (c.tipo === 'receita' && med.validade_receita && diasEntre(hoje, med.validade_receita) === c.dias_antes) {
        candidatos.push({
          config_id: c.id,
          medicamento_id: med.id,
          tipo: 'receita',
          dias_antes: c.dias_antes,
          referencia: med.validade_receita,
          mensagem:
            `📄 MedControl: a receita de *${med.nome}* vence em ${c.dias_antes} dia(s) ` +
            `(${dataBR(med.validade_receita)}). Renove a receita ou compre o medicamento.`,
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

    let ok = numeros.length > 0;
    for (const n of numeros) ok = (await enviarWhatsApp(n, l.mensagem)) && ok;
    if (numeros.length === 0) console.error('Nenhum admin com WhatsApp cadastrado');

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
