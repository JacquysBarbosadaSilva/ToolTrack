import type { UserRole } from './usuarios'

export interface UserProfile {
  PK: string
  id: string
  nome: string
  cargo: string
  localizacao: string
  email: string
  telefone: string
  departamento: string
  idFuncionario: string
  role?: UserRole
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt?: string
  atualizadoEm?: string
}

export type UpdateProfilePayload = Partial<
  Omit<UserProfile, 'PK' | 'id' | 'idFuncionario' | 'role'>
>
