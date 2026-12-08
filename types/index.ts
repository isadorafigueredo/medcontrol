export type Papel = 'admin' | 'visualizador';
export type StatusAlerta = 'verde' | 'amarelo' | 'vermelho' | 'critico';
export type TipoAjuste = 'desconto_automatico' | 'ajuste_manual' | 'reposicao';
export type TipoLembrete = 'estoque' | 'receita';

export interface Profile {
  id: string;
  nome: string;
  papel: Papel;
  whatsapp: string | null;
  avatar: string | null;
  criado_em: string;
}

export interface Medicamento {
  id: string;
  nome: string;
  dosagem: string | null;
  comprimidos_por_cartela: number;
  estoque_comprimidos: number;
  consumo_diario: number;
  horario_tomar: string | null;
  data_receita: string | null;
  validade_receita: string | null;
  ultimo_desconto_em: string;
  ativo: boolean;
  dono_id: string;
  criado_em: string;
  atualizado_em: string;
}

export interface MedicamentoStatus extends Medicamento {
  dias_restantes: number;
  data_prevista_termino: string;
  status_alerta: StatusAlerta;
}

export interface AjusteEstoque {
  id: string;
  medicamento_id: string;
  tipo: TipoAjuste;
  quantidade: number;
  estoque_apos: number;
  observacao: string | null;
  criado_por: string | null;
  criado_em: string;
}

export interface LembreteConfig {
  id: string;
  medicamento_id: string | null;
  tipo: TipoLembrete;
  dias_antes: number;
  ativo: boolean;
  criado_em: string;
}

export type FormState = { erro?: string; ok?: string } | undefined;
