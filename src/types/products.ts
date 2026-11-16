/** Status de suprimento do produto em estoque */
export type ProductStatus = 'Normal' | 'Baixo' | 'Crítico'

/** Filtro de situação de estoque (inclui opção combinada abaixo do mínimo) */
export type ProductStatusFilter = ProductStatus | 'ABAIXO_MINIMO'

/** Turno fabril padrão */
export type ShiftType = 'Manhã' | 'Tarde' | 'Noite'

/** Unidade de medida padrão do produto (default: 'un') */
export type ProductUnit = 'un' | 'cx' | 'kg' | 'pc' | string

export interface Product {
  /** Código SKU único do produto */
  sku: string
  /** Nome ou descrição da pastilha/ferramenta */
  nome: string
  /** Categoria de usinagem */
  categoria: string
  /** Turno principal: 'Manhã' | 'Tarde' | 'Noite' */
  turno: ShiftType | string
  /** Setor fabril */
  setor: string
  /** Saldo atual disponível (>= 0) */
  quantidade: number
  /** Nível mínimo de segurança (>= 0) */
  estoqueMinimo: number
  /** Unidade de medida (default 'un') */
  unidade: ProductUnit
  /** Situação calculada do estoque */
  status: ProductStatus
  /** Data de cadastro sem hora (ISO date YYYY-MM-DD) */
  dataCadastro: string
  /** Instante de criação (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt?: string
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt?: string
}

export interface ListProductsParams {
  setor?: string
  turno?: string
  categoria?: string
  status?: ProductStatusFilter | string
  search?: string
  limit?: number
  cursor?: string
}

export interface ListProductsResponse {
  items: Product[]
  nextCursor: string | null
}

export interface CreateProductPayload {
  sku: string
  nome: string
  categoria: string
  turno: ShiftType | string
  setor: string
  quantidade: number
  estoqueMinimo: number
  unidade?: ProductUnit
  /** Data de cadastro sem hora (ISO date YYYY-MM-DD) */
  dataCadastro?: string
}

export type UpdateProductPayload = Partial<Omit<CreateProductPayload, 'sku'>>
