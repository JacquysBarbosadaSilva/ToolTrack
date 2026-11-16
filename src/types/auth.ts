import type { UserRole } from './usuarios'

export type { UserRole }

export interface User {
  /** Identificador único (UUID v4) */
  id: string
  name?: string
  nome?: string
  email: string
  /** Perfil de acesso padronizado em minúsculas: 'admin' | 'user' */
  role: UserRole
  ativo?: boolean
  /** Instante de criação (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt?: string
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt?: string
}

export interface LoginCredentials {
  email: string
  password?: string
  name?: string
}
