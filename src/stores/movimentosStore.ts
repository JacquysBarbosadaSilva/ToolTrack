import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import type {
  Movement,
  MovementFilters,
  ListMovementsParams
} from '@/types/movements'
import { movementsService } from '@/services/movements.service'
import { parseBrDateToIso, isValidDateInput } from '@/utils/date'

export const useMovimentosStore = defineStore('movimentos', () => {
  const isLoading = ref<boolean>(false)
  const isLoadingMore = ref<boolean>(false)
  const isFiltering = ref<boolean>(false)
  const isDetailLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const movements = ref<Movement[]>([])
  const nextCursor = ref<string | null>(null)
  const selectedMovement = ref<Movement | null>(null)

  const filters = reactive<MovementFilters>({
    produto: '',
    dataInicio: '',
    dataFim: '',
    tipo: ''
  })

  const hasMore = computed<boolean>(() => Boolean(nextCursor.value))

  function buildApiParams(cursor?: string): ListMovementsParams {
    const dataInicio = parseBrDateToIso(filters.dataInicio)
    const dataFim = parseBrDateToIso(filters.dataFim)
    const produto = filters.produto.trim()

    return {
      sku: produto || undefined,
      tipo: filters.tipo || undefined,
      dataInicio,
      dataFim,
      limit: 20,
      cursor
    }
  }

  function validateDates(): string | null {
    if (filters.dataInicio && !isValidDateInput(filters.dataInicio)) {
      return 'Data inicial inválida. Use o formato dd/mm/aaaa.'
    }
    if (filters.dataFim && !isValidDateInput(filters.dataFim)) {
      return 'Data final inválida. Use o formato dd/mm/aaaa.'
    }
    const isoStart = parseBrDateToIso(filters.dataInicio)
    const isoEnd = parseBrDateToIso(filters.dataFim)
    if (isoStart && isoEnd && isoStart > isoEnd) {
      return 'A data inicial não pode ser maior que a data final.'
    }
    return null
  }

  async function fetchMovements(reset: boolean = true, silent: boolean = false): Promise<void> {
    const validationErr = validateDates()
    if (validationErr) {
      error.value = validationErr
      return
    }

    if (reset) {
      if (!silent) {
        isLoading.value = true
      }
      error.value = null
    } else {
      if (!nextCursor.value || isLoadingMore.value) return
      isLoadingMore.value = true
      error.value = null
    }

    try {
      const cursor = reset ? undefined : nextCursor.value || undefined
      const response = await movementsService.listMovements(buildApiParams(cursor))

      if (reset) {
        movements.value = response.items || []
      } else {
        movements.value = [...movements.value, ...(response.items || [])]
      }
      nextCursor.value = response.nextCursor || null
    } catch (err: any) {
      if (!silent) {
        error.value = err?.message || 'Erro ao carregar histórico de movimentações.'
      }
    } finally {
      if (reset) {
        if (!silent) {
          isLoading.value = false
        }
      } else {
        isLoadingMore.value = false
      }
    }
  }

  async function loadMore(): Promise<void> {
    await fetchMovements(false)
  }

  async function applyFilters(): Promise<void> {
    isFiltering.value = true
    try {
      await fetchMovements(true)
    } finally {
      isFiltering.value = false
    }
  }

  async function resetFilters(): Promise<void> {
    filters.produto = ''
    filters.dataInicio = ''
    filters.dataFim = ''
    filters.tipo = ''
    error.value = null
    await fetchMovements(true)
  }

  async function openMovementDetail(movement: Movement): Promise<void> {
    selectedMovement.value = movement
    isDetailLoading.value = true
    try {
      const detailed = await movementsService.getMovementById(movement.id)
      if (selectedMovement.value?.id === movement.id) {
        selectedMovement.value = detailed
      }
    } catch {
      // Mantém os dados já carregados na linha caso ocorra falha pontual
    } finally {
      isDetailLoading.value = false
    }
  }

  function closeMovementDetail(): void {
    selectedMovement.value = null
  }

  async function exportMovements(format: 'csv' | 'pdf'): Promise<void> {
    const validationErr = validateDates()
    if (validationErr) {
      throw new Error(validationErr)
    }
    const { limit: _l, cursor: _c, ...exportParams } = buildApiParams()
    await movementsService.downloadExport(format, exportParams)
  }

  return {
    isLoading,
    isLoadingMore,
    isFiltering,
    isDetailLoading,
    error,
    movements,
    nextCursor,
    selectedMovement,
    filters,
    hasMore,
    fetchMovements,
    loadMore,
    applyFilters,
    resetFilters,
    openMovementDetail,
    closeMovementDetail,
    exportMovements
  }
})
