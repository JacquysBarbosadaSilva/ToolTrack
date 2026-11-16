/** Tipo de movimentação de estoque */
export type MovementType = 'ENTRADA' | 'SAIDA' | 'AJUSTE'

/**
 * Contrato de uma Movimentação de Estoque (RF03 / RN12 / RN13).
 */
export interface Movement {
  /** Identificador único da movimentação (UUID v4) */
  id: string
  /** Código SKU do produto movimentado */
  sku: string
  /** Chave de ordenação composta "${criadoEm}#${id}" */
  dataHoraId: string
  /** Nome/descrição do produto movimentado */
  produtoNome: string
  /** Tipo de movimentação: 'ENTRADA' | 'SAIDA' | 'AJUSTE' */
  tipo: MovementType
  /** Quantidade movimentada (> 0) */
  quantidade: number
  /** Saldo do produto imediatamente antes da movimentação (>= 0) */
  saldoAnterior: number
  /** Saldo do produto imediatamente após a movimentação (>= 0) */
  saldoPosterior: number
  /** Identificador do usuário responsável */
  usuarioId: string
  /** Nome do usuário responsável */
  usuarioNome: string
  /** Fornecedor vinculado (opcional) */
  fornecedor?: string
  /** Fabricante da ferramenta/pastilha (opcional) */
  fabricante?: string
  /** Motivo ou justificativa da movimentação (opcional) */
  motivo?: string
  /** Descrição complementar (opcional) */
  descricao?: string
  /** Data da movimentação sem hora (ISO date YYYY-MM-DD) */
  data: string
  /** Instante exato da movimentação (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  criadoEm: string
}

export interface MovementFilters {
  /** Busca por SKU ou nome do produto */
  produto: string
  /** Data inicial no formato brasileiro dd/mm/aaaa */
  dataInicio: string
  /** Data final no formato brasileiro dd/mm/aaaa */
  dataFim: string
  /** Tipo de movimentação ('', 'ENTRADA', 'SAIDA', 'AJUSTE') */
  tipo: MovementType | ''
}

export interface ListMovementsParams {
  sku?: string
  search?: string
  tipo?: MovementType
  usuarioId?: string
  fornecedor?: string
  fabricante?: string
  /** Data inicial ISO YYYY-MM-DD */
  dataInicio?: string
  /** Data final ISO YYYY-MM-DD */
  dataFim?: string
  limit?: number
  cursor?: string
}

export interface ListMovementsResponse {
  items: Movement[]
  nextCursor: string | null
}
