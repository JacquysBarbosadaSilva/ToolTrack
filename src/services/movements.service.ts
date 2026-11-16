import { api } from './api'
import type {
  Movement,
  ListMovementsParams,
  ListMovementsResponse
} from '@/types/movements'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

function buildQueryParams(params: ListMovementsParams = {}): URLSearchParams {
  const query = new URLSearchParams()
  if (params.sku) query.append('sku', params.sku)
  if (params.search) query.append('search', params.search)
  if (params.tipo) query.append('tipo', params.tipo)
  if (params.usuarioId) query.append('usuarioId', params.usuarioId)
  if (params.fornecedor) query.append('fornecedor', params.fornecedor)
  if (params.fabricante) query.append('fabricante', params.fabricante)
  if (params.dataInicio) query.append('dataInicio', params.dataInicio)
  if (params.dataFim) query.append('dataFim', params.dataFim)
  if (params.limit) query.append('limit', String(params.limit))
  if (params.cursor) query.append('cursor', params.cursor)
  return query
}

export const movementsService = {
  async listMovements(params: ListMovementsParams = {}): Promise<ListMovementsResponse> {
    const query = buildQueryParams(params)
    const qs = query.toString() ? `?${query.toString()}` : ''
    return api.get<ListMovementsResponse>(`/movements${qs}`)
  },

  async getMovementById(id: string): Promise<Movement> {
    const res = await api.get<{ movement: Movement } & Movement>(`/movements/${id}`)
    return res.movement || res
  },

  async downloadExport(
    format: 'csv' | 'pdf',
    params: Omit<ListMovementsParams, 'limit' | 'cursor'> = {}
  ): Promise<void> {
    const token = localStorage.getItem('token')
    const query = buildQueryParams(params)
    const qs = query.toString() ? `?${query.toString()}` : ''
    const url = `${BASE_URL}/export/movements.${format}${qs}`

    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })

    if (!response.ok) {
      throw new Error(`Falha ao exportar movimentações em ${format.toUpperCase()}.`)
    }

    const blob = await response.blob()
    const objectUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = `movimentacoes.${format}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(objectUrl)
  }
}
