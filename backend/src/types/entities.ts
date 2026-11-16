/**
 * Contratos e tipos das entidades persistidas no Amazon DynamoDB.
 *
 * Padrão de datas em todo o projeto:
 * - IsoDateString: data sem hora no formato "YYYY-MM-DD" (ISO 8601 date).
 * - IsoDateTimeString: instante completo em UTC no formato "YYYY-MM-DDTHH:mm:ss.sssZ" (new Date().toISOString()).
 */

/** Data sem hora no formato ISO 8601: "YYYY-MM-DD" (ex.: "2026-02-08") */
export type IsoDateString = string;

/** Instante completo em UTC no formato ISO 8601: "YYYY-MM-DDTHH:mm:ss.sssZ" */
export type IsoDateTimeString = string;

/** Papel de acesso do usuário no sistema (sempre em minúsculas) */
export type UserRole = "admin" | "user";

/** Status de suprimento do produto em estoque */
export type ProductStatus = "Normal" | "Baixo" | "Crítico";

/** Filtro de situação de estoque (inclui opção combinada abaixo do mínimo) */
export type ProductStatusFilter = ProductStatus | "ABAIXO_MINIMO";

/** Turno fabril padrão */
export type ShiftType = "Manhã" | "Tarde" | "Noite";

/** Unidade de medida padrão do produto */
export type ProductUnit = "un" | "cx" | "kg" | "pc" | string;

/** Status operacional persistido da máquina no banco */
export type MachineOperationalStatus =
  | "ativa"
  | "inativa"
  | "manutencao"
  | "parada"
  | "setup"
  | "Operacional"
  | "Parada"
  | "Manutenção"
  | "Setup";

/** Status da ordem de manutenção */
export type MaintenanceStatus = "pendente" | "concluida";

/** Tipos de domínio da tabela de lookups */
export type LookupType = "SETOR" | "CATEGORIA" | "TURNO";

/** Métricas históricas salvas na tabela de snapshots */
export type SnapshotMetric =
  | "TOTAL_INVENTORY"
  | "LOW_STOCK"
  | "ACTIVE_MACHINES"
  | "MAINTENANCE_TASKS";

/** Tipo de movimentação de estoque */
export type MovementType = "ENTRADA" | "SAIDA" | "AJUSTE";

/**
 * Entidade de Usuário persistida na tabela `tooltrack-users`.
 * PK: `id` (S) | GSI `email-index`: PK `email` (S)
 */
export interface User {
  /** Identificador único do usuário (UUID v4 string) */
  id: string;
  /** Nome completo do usuário (string não vazia) */
  nome: string;
  /** Endereço de e-mail em minúsculas (string formato email) */
  email: string;
  /** Hash bcrypt da senha do usuário (string hash bcrypt) */
  passwordHash: string;
  /** Perfil de acesso padronizado em minúsculas: "admin" | "user" */
  role: UserRole;
  /** Indica se a conta está ativa (boolean) */
  ativo: boolean;
  /** Cargo funcional do usuário (string opcional) */
  cargo?: string;
  /** Telefone de contato (string opcional) */
  telefone?: string;
  /** Departamento de alocação (string opcional) */
  departamento?: string;
  /** Localização física / planta (string opcional) */
  localizacao?: string;
  /** Código funcional do colaborador (string opcional, ex.: "EMP-8842-A") */
  idFuncionario?: string;
  /** Instante de criação do registro (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt: IsoDateTimeString;
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt: IsoDateTimeString;
}

/** Alias de compatibilidade para User */
export type UserRecord = User;

/** Representação pública do usuário (sem passwordHash) */
export type SafeUser = Omit<User, "passwordHash"> & {
  /** Alias do nome para compatibilidade com o frontend */
  name: string;
};

/**
 * Entidade de Produto (pastilha/ferramenta) persistida na tabela `tooltrack-products`.
 * PK: `sku` (S)
 * GSIs: `categoria-index` (PK `categoria`, SK `dataCadastro`),
 *       `turno-index` (PK `turno`, SK `dataCadastro`),
 *       `status-index` (PK `status`, SK `dataCadastro`)
 */
export interface Product {
  /** Código SKU único do produto em maiúsculas (string, ex.: "ABC-001") */
  sku: string;
  /** Nome ou descrição da ferramenta/pastilha (string) */
  nome: string;
  /** Categoria de usinagem (string, ex.: "Torneamento") */
  categoria: string;
  /** Turno principal de operação: "Manhã" | "Tarde" | "Noite" */
  turno: ShiftType | string;
  /** Setor fabril de alocação (string, ex.: "Usinagem") */
  setor: string;
  /** Saldo atual disponível em estoque (number inteiro >= 0) */
  quantidade: number;
  /** Nível mínimo de segurança configurado (number inteiro >= 0) */
  estoqueMinimo: number;
  /** Unidade de medida do item (string, default "un") */
  unidade: ProductUnit;
  /** Situação calculada do estoque: "Normal" | "Baixo" | "Crítico" */
  status: ProductStatus;
  /** Data de cadastro do produto sem hora (ISO date YYYY-MM-DD) */
  dataCadastro: IsoDateString;
  /** Instante de criação do registro (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt: IsoDateTimeString;
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt: IsoDateTimeString;
}

/** Alias de compatibilidade para Product */
export type ProductRecord = Product;

/**
 * Entidade de Apontamento de Produção persistida na tabela `tooltrack-production`.
 * PK: `turno` (S) | SK: `dataId` (S)
 * GSI: `data-index` (PK `data`, SK `dataId`)
 */
export interface ProductionEntry {
  /** Identificador único do apontamento (UUID v4 string) */
  id: string;
  /** Turno em que ocorreu a produção: "Manhã" | "Tarde" | "Noite" */
  turno: ShiftType;
  /** Data de referência da produção sem hora (ISO date YYYY-MM-DD) */
  data: IsoDateString;
  /** Chave composta de ordenação no formato "${data}#${id}" (YYYY-MM-DD#uuid) */
  dataId: string;
  /** Setor fabril onde ocorreu a produção (string) */
  setor: string;
  /** Categoria de ferramenta/usinagem (string) */
  categoria: string;
  /** Quantidade de peças produzidas (number >= 0) */
  quantidade: number;
  /** Identificador da máquina associada (string opcional, ex.: "MAQ-001") */
  maquinaId?: string;
  /** Instante de criação do apontamento (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt: IsoDateTimeString;
}

/** Alias de compatibilidade para ProductionEntry */
export type ProductionRecord = ProductionEntry;

/**
 * Entidade de Máquina/Esteira persistida na tabela `tooltrack-machines`.
 * PK: `id` (S) | GSI: `status-index` (PK `status`)
 */
export interface Machine {
  /** Identificador único da máquina (string, ex.: "MAQ-001" ou "MCH-1024") */
  id: string;
  /** Nome de exibição da máquina (string) */
  nome: string;
  /** Alias opcional do nome (string opcional) */
  name?: string;
  /** Setor fabril onde a máquina opera (string opcional) */
  setor?: string;
  /** Status operacional da máquina ("ativa" | "inativa" | "manutencao" | "parada" | "setup") */
  status: MachineOperationalStatus;
  /** Taxa de produção por hora (string opcional, ex.: "1,240 unid.") */
  producaoHora?: string;
  /** Percentual de eficiência OEE (string opcional, ex.: "94%") */
  eficienciaOEE?: string;
  /** Informação complementar ou observação de manutenção (string opcional) */
  extraInfo?: string;
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt: IsoDateTimeString;
}

/** Alias de compatibilidade para Machine */
export type MachineRecord = Machine;

/**
 * Entidade de Manutenção persistida na tabela `tooltrack-maintenance`.
 * PK: `id` (S) | GSI: `status-data-index` (PK `status`, SK `dataPrevista`)
 */
export interface Maintenance {
  /** Identificador único da tarefa de manutenção (UUID v4 string) */
  id: string;
  /** Título descritivo da manutenção (string) */
  titulo: string;
  /** Identificador da máquina vinculada (string, ex.: "MAQ-001") */
  maquinaId: string;
  /** Status da tarefa de manutenção: "pendente" | "concluida" */
  status: MaintenanceStatus;
  /** Data prevista de execução sem hora (ISO date YYYY-MM-DD) */
  dataPrevista: IsoDateString;
  /** Instante de criação da tarefa (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt: IsoDateTimeString;
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ, opcional) */
  updatedAt?: IsoDateTimeString;
}

/**
 * Entidade de Domínio (Lookup) persistida na tabela `tooltrack-lookups`.
 * PK: `tipo` (S) | SK: `valor` (S)
 */
export interface Lookup {
  /** Tipo de domínio: "SETOR" | "CATEGORIA" | "TURNO" */
  tipo: LookupType;
  /** Valor nominal do item de domínio (string) */
  valor: string;
  /** Ordem numérica de exibição (number inteiro >= 0 opcional) */
  ordem?: number;
  /** Indica se o item de domínio está ativo (boolean opcional) */
  ativo?: boolean;
}

/** Alias de compatibilidade para Lookup */
export type LookupItem = Lookup;

/**
 * Entidade de Snapshot de KPI persistida na tabela `tooltrack-snapshots`.
 * PK: `metric` (S) | SK: `data` (S)
 */
export interface Snapshot {
  /** Nome da métrica monitorada: "TOTAL_INVENTORY" | "LOW_STOCK" | "ACTIVE_MACHINES" | "MAINTENANCE_TASKS" */
  metric: SnapshotMetric;
  /** Data da medição sem hora (ISO date YYYY-MM-DD) */
  data: IsoDateString;
  /** Valor numérico consolidado na data (number) */
  valor: number;
}

/**
 * Entidade de Movimentação de Estoque persistida na tabela `tooltrack-movements` (RF03 / RN12 / RN13).
 * PK: `sku` (S) | SK: `dataHoraId` (S)
 * GSIs: `data-index` (PK `data`, SK `dataHoraId`),
 *       `tipo-index` (PK `tipo`, SK `dataHoraId`)
 */
export interface Movement {
  /** Identificador único da movimentação (UUID v4 string) */
  id: string;
  /** Código SKU do produto movimentado (PK string, ex.: "ABC-001") */
  sku: string;
  /** Chave de ordenação composta no formato "${criadoEm}#${id}" (ISO datetime UTC + "#" + UUID) */
  dataHoraId: string;
  /** Nome/descrição do produto movimentado (string) */
  produtoNome: string;
  /** Tipo de movimentação: "ENTRADA" | "SAIDA" | "AJUSTE" */
  tipo: MovementType;
  /** Quantidade movimentada (number > 0) */
  quantidade: number;
  /** Saldo do produto imediatamente antes da movimentação (number >= 0) */
  saldoAnterior: number;
  /** Saldo do produto imediatamente após a movimentação (number >= 0) */
  saldoPosterior: number;
  /** Identificador do usuário responsável pela ação (string) */
  usuarioId: string;
  /** Nome do usuário responsável pela ação (string) */
  usuarioNome: string;
  /** Nome/identificação do fornecedor em entradas (string opcional) */
  fornecedor?: string;
  /** Nome do fabricante da pastilha/ferramenta (string opcional) */
  fabricante?: string;
  /** Motivo ou justificativa da movimentação (string opcional) */
  motivo?: string;
  /** Descrição ou observação detalhada da operação (string opcional) */
  descricao?: string;
  /** Data da movimentação sem hora para indexação por período (ISO date YYYY-MM-DD) */
  data: IsoDateString;
  /** Instante exato em que a movimentação foi registrada (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  criadoEm: IsoDateTimeString;
}

/** Alias de compatibilidade para Movement */
export type MovementRecord = Movement;
