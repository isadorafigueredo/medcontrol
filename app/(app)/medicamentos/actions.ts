'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessao } from '@/lib/auth';
import { hojeSaoPaulo } from '@/lib/format';
import type { FormState } from '@/types';

const ESTOQUE_MAXIMO = 1_000_000;
const ERRO_MAXIMO = 'O estoque pode ter no máximo 1.000.000 de comprimidos.';

function inteiro(v: FormDataEntryValue | null): number {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

// O campo já mostra "mg"; se a pessoa digitar "50mg" ou "50 mg", guarda só "50"
function normalizarDosagem(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? '').trim().replace(/\s*mg\.?$/i, '').trim();
  return s === '' ? null : s;
}

function textoOuNulo(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? '').trim();
  return s === '' ? null : s;
}

/** Aceita "21:30", "21h30", "21h", "21", "2130", "9:05" e devolve "HH:MM". */
function normalizarHorario(v: FormDataEntryValue | null): string | null | undefined {
  const s = String(v ?? '').trim().toLowerCase().replace(/\s+/g, '');
  if (s === '') return null;
  const m = s.match(/^(\d{1,2})(?:[:h.]?(\d{2}))?(?:h|min)?$/) ?? s.match(/^(\d{1,2})h$/);
  if (!m) return undefined;
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export async function salvarMedicamento(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await getSessao();
  const id = textoOuNulo(formData.get('id'));

  const nome = String(formData.get('nome') ?? '').trim();
  const comprimidosPorCartela = inteiro(formData.get('comprimidos_por_cartela'));
  const consumoDiario = inteiro(formData.get('consumo_diario'));
  const dataReceita = textoOuNulo(formData.get('data_receita'));
  const validadeReceita = textoOuNulo(formData.get('validade_receita'));

  if (!nome) return { erro: 'Informe o nome do medicamento.' };
  if (!Number.isInteger(comprimidosPorCartela) || comprimidosPorCartela <= 0 || comprimidosPorCartela > 1000)
    return { erro: 'Comprimidos por cartela deve ser um número inteiro de 1 a 1000.' };
  if (!(consumoDiario > 0)) return { erro: 'O consumo por dia deve ser maior que zero.' };
  const horario = normalizarHorario(formData.get('horario_tomar'));
  if (horario === undefined) return { erro: 'Horário inválido. Use o formato 21:30 (de 00:00 a 23:59).' };
  if (dataReceita && validadeReceita && validadeReceita < dataReceita)
    return { erro: 'A validade da receita não pode ser anterior à data da receita.' };

  const campos = {
    nome,
    dosagem: normalizarDosagem(formData.get('dosagem')),
    comprimidos_por_cartela: comprimidosPorCartela,
    consumo_diario: consumoDiario,
    horario_tomar: horario,
    data_receita: dataReceita,
    validade_receita: validadeReceita,
    atualizado_em: new Date().toISOString(),
  };

  let destino: string;
  if (id) {
    const { error } = await supabase.from('medicamentos').update(campos).eq('id', id);
    if (error) return { erro: 'Não foi possível salvar as alterações.' };
    destino = id;
  } else {
    const cartelas = inteiro(formData.get('cartelas'));
    if (!Number.isInteger(cartelas) || cartelas < 0)
      return { erro: 'A quantidade de cartelas deve ser um número inteiro (0 ou mais).' };
    if (cartelas * comprimidosPorCartela > ESTOQUE_MAXIMO) return { erro: ERRO_MAXIMO };
    const { data, error } = await supabase
      .from('medicamentos')
      .insert({ ...campos, estoque_comprimidos: cartelas * comprimidosPorCartela })
      .select('id')
      .single();
    if (error || !data) return { erro: 'Não foi possível cadastrar o medicamento.' };
    destino = data.id;
  }

  revalidatePath('/', 'layout');
  redirect(`/medicamentos/${destino}`);
}

export async function movimentarEstoque(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await getSessao();
  const id = String(formData.get('id'));
  const tipo = String(formData.get('tipo'));
  const observacao = textoOuNulo(formData.get('observacao'));

  let valor: number;
  if (tipo === 'reposicao') {
    const cartelas = inteiro(formData.get('cartelas'));
    const avulsos = inteiro(formData.get('avulsos') || '0');
    const porCartela = inteiro(formData.get('comprimidos_por_cartela'));
    if (!Number.isInteger(cartelas) || cartelas < 0 || !Number.isInteger(avulsos) || avulsos < 0)
      return { erro: 'Use números inteiros (0 ou mais).' };
    valor = cartelas * porCartela + avulsos;
    if (valor <= 0) return { erro: 'Informe ao menos uma cartela ou comprimido.' };
    if (valor > ESTOQUE_MAXIMO) return { erro: ERRO_MAXIMO };
  } else if (tipo === 'ajuste_manual') {
    valor = inteiro(formData.get('novo_estoque'));
    if (!Number.isInteger(valor) || valor < 0) return { erro: 'Informe a quantidade contada (0 ou mais).' };
    if (valor > ESTOQUE_MAXIMO) return { erro: ERRO_MAXIMO };
    // Sem mudança não vira linha "0 comprimidos" no histórico
    if (valor === inteiro(formData.get('estoque_atual')))
      return { erro: `O estoque já está com ${valor} comprimido(s). Nada foi alterado.` };
  } else {
    return { erro: 'Ação inválida.' };
  }

  const { error } = await supabase.rpc('movimentar_estoque', {
    p_medicamento_id: id,
    p_tipo: tipo,
    p_valor: valor,
    p_observacao: observacao,
  });
  // P0001 = mensagem escrita por nós na função do banco (já em português); 23514/22003 = passou do máximo
  if (error)
    return {
      erro: error.code === 'P0001' ? error.message : ['23514', '22003'].includes(error.code) ? ERRO_MAXIMO : 'Não foi possível salvar. Tente novamente.',
    };

  revalidatePath('/', 'layout');
  return { ok: tipo === 'reposicao' ? 'Reposição registrada.' : 'Estoque ajustado.' };
}

export async function alternarAtivo(formData: FormData) {
  const { supabase } = await getSessao();
  const id = String(formData.get('id'));
  const ativo = formData.get('ativo') === 'true';
  const { error } = await supabase
    .from('medicamentos')
    .update({
      ativo: !ativo,
      atualizado_em: new Date().toISOString(),
      // Ao reativar, recomeça a contagem: os dias desativado não são descontados
      ...(!ativo && { ultimo_desconto_em: hojeSaoPaulo() }),
    })
    .eq('id', id);
  if (error) throw new Error('Não foi possível desativar ou reativar o medicamento.');
  revalidatePath('/', 'layout');
}

export async function excluirMedicamento(formData: FormData) {
  const { supabase } = await getSessao();
  const { error } = await supabase.from('medicamentos').delete().eq('id', String(formData.get('id')));
  if (error) throw new Error('Não foi possível excluir o medicamento.');
  revalidatePath('/', 'layout');
  redirect('/');
}
