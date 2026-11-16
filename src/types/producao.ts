import type { ShiftType } from './products'

export type MachineStatus = 'Operacional' | 'Parada' | 'Manutenção' | 'Setup'

export interface Machine {
  PK?: string
  id: string
  name: string
  nome?: string
  status: MachineStatus
  producaoHora: string
  eficienciaOEE: string
  extraInfo: string
  setor?: string
  responsavel?: string
  /** Instante da última atualização (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  updatedAt?: string
  atualizadoEm?: string
}

export interface NewMachinePayload {
  id: string
  name: string
  status: MachineStatus
  producaoHora?: string
  eficienciaOEE?: string
  extraInfo: string
  setor?: string
}

export interface ProductionRecord {
  /** Identificador único (UUID v4) */
  id: string
  /** Turno: 'Manhã' | 'Tarde' | 'Noite' */
  turno: ShiftType | string
  /** Data de referência sem hora (ISO date YYYY-MM-DD) */
  data: string
  /** Chave composta "${data}#${id}" */
  dataId: string
  setor: string
  categoria: string
  quantidade: number
  maquinaId?: string
  /** Instante de criação (ISO datetime UTC: YYYY-MM-DDTHH:mm:ss.sssZ) */
  createdAt?: string
}

export interface CreateProductionPayload {
  turno: ShiftType | string
  /** Data de referência sem hora (ISO date YYYY-MM-DD) */
  data: string
  quantidade: number
  setor: string
  categoria: string
  maquinaId?: string
}
