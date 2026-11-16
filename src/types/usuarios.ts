/** Papel de acesso padronizado em minúsculas */
export type UserRole = 'admin' | 'user'

export type UserStatus = 'Online' | 'Offline'

export interface UserAccount {
  PK?: string
  /** Identificador único (UUID v4) */
  id: string
  /** Nome de exibição */
  name: string
  /** Nome completo do usuário */
  nome?: string
  /** Endereço de e-mail em minúsculas */
  email: string
  /** Perfil de acesso: 'admin' | 'user' */
  role: UserRole
  status?: UserStatus
  ativo?: boolean
  cargo?: string
  departamento?: string
  localizacao?: string
  telefone?: string
  idFuncionario?: string
  password?: string
  /** Instante de criação (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt?: string
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt?: string
}

export interface NewUserPayload {
  name: string
  nome?: string
  email: string
  role: UserRole
  password?: string
  status?: UserStatus
  cargo?: string
  departamento?: string
  localizacao?: string
  telefone?: string
  ativo?: boolean
}

export type UpdateUserPayload = Partial<Omit<UserAccount, 'id'>>
