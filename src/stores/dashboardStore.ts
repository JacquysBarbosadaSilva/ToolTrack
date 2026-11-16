import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import type {
  MetricCard,
  RecentAccessedItem,
  CategoryChartSlice,
  ShiftChartItem,
  InventoryItem,
  DashboardFilters,
  ShiftType,
  InventoryStatus
} from '@/types/dashboard'
import type { Product } from '@/types/products'
import { dashboardService } from '@/services/dashboard.service'
import { productsService } from '@/services/products.service'
import { lookupsService } from '@/services/lookups.service'
import { formatDate, parseBrDateToIso } from '@/utils/date'

function mapProductToInventoryItem(p: Product): InventoryItem {
  const min = Number(p.estoqueMinimo || 0)
  const qtd = Number(p.quantidade || 0)
  let status: InventoryStatus = p.status || 'Normal'
  if (qtd <= min * 0.25) {
    status = 'Crítico'
  } else if (qtd < min) {
    status = 'Baixo'
  } else {
    status = 'Normal'
  }

  return {
    id: `ITEM#${p.sku}`,
    sku: p.sku,
    nome: p.nome,
    categoria: p.categoria,
    setor: p.setor,
    turno: p.turno as ShiftType,
    quantidade: qtd,
    estoqueMinimo: min,
    unidade: p.unidade || 'un',
    status,
    dataCadastro: formatDate(p.dataCadastro),
    dataCadastroIso: p.dataCadastro
  }
}

function sortAlertsList(items: InventoryItem[]): InventoryItem[] {
  return [...items].sort((a, b) => {
    const aCrit = a.status === 'Crítico' ? 0 : 1
    const bCrit = b.status === 'Crítico' ? 0 : 1
    if (aCrit !== bCrit) return aCrit - bCrit

    const aRatio = a.estoqueMinimo > 0 ? a.quantidade / a.estoqueMinimo : a.quantidade
    const bRatio = b.estoqueMinimo > 0 ? b.quantidade / b.estoqueMinimo : b.quantidade
    if (aRatio !== bRatio) return aRatio - bRatio

    if (a.quantidade !== b.quantidade) return a.quantidade - b.quantidade
    return a.sku.localeCompare(b.sku, 'pt-BR')
  })
}

export const useDashboardStore = defineStore('dashboard', () => {
  const isLoading = ref<boolean>(false)
  const isTableLoading = ref<boolean>(false)
  const isFiltering = ref<boolean>(false)
  const error = ref<string | null>(null)
  const tableError = ref<string | null>(null)

  const metrics = ref<MetricCard[]>([])
  const recentAccessed = ref<RecentAccessedItem[]>([])
  const totalProdutosCadastrados = ref<number>(0)
  const alertProducts = ref<InventoryItem[]>([])
  const highlightedSku = ref<string | null>(null)

  const filters = reactive<DashboardFilters>({
    search: '',
    setor: '',
    turno: '',
    categoria: '',
    status: '',
    data: ''
  })

  const categoryChartData = ref<CategoryChartSlice[]>([])
  const shiftChartData = ref<ShiftChartItem[]>([])
  const inventoryList = ref<InventoryItem[]>([])

  const availableSectors = ref<string[]>([])
  const availableCategories = ref<string[]>([])
  const availableTurnos = ref<string[]>([])

  let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

  const hasActiveFilters = computed<boolean>(() => {
    return Boolean(
      filters.search.trim() ||
        filters.setor ||
        filters.turno ||
        filters.categoria ||
        filters.status ||
        filters.data.trim()
    )
  })

  const filteredInventory = computed<InventoryItem[]>(() => {
    return inventoryList.value
  })

  const stockAlerts = computed<InventoryItem[]>(() => {
    if (alertProducts.value.length > 0) {
      return alertProducts.value
    }
    const fromInventory = inventoryList.value.filter(
      (item) =>
        item.quantidade < item.estoqueMinimo ||
        item.status === 'Baixo' ||
        item.status === 'Crítico'
    )
    return sortAlertsList(fromInventory)
  })

  async function fetchLookups(): Promise<void> {
    try {
      const data = await lookupsService.getLookups()
      availableSectors.value = data.setores || []
      availableCategories.value = data.categorias || []
      availableTurnos.value = data.turnos || []
    } catch (err: any) {
      console.error('Falha ao carregar lookups:', err)
    }
  }

  function handleSearchInput(searchTerm: string): void {
    filters.search = searchTerm
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
    }
    searchDebounceTimer = setTimeout(() => {
      searchProducts(searchTerm)
    }, 300)
  }

  async function searchProducts(searchTerm: string): Promise<void> {
    isTableLoading.value = true
    tableError.value = null

    try {
      const prodRes = await productsService.listProducts({
        setor: filters.setor || undefined,
        turno: filters.turno || undefined,
        categoria: filters.categoria || undefined,
        status: filters.status || undefined,
        search: searchTerm ? searchTerm.trim() : undefined,
        limit: 100
      })

      if (prodRes?.items) {
        inventoryList.value = prodRes.items.map(mapProductToInventoryItem)
      }
    } catch (err: any) {
      tableError.value = err?.message || 'Falha ao buscar produtos na API'
    } finally {
      isTableLoading.value = false
    }
  }

  async function fetchDashboardData(silent: boolean = false): Promise<void> {
    if (!silent) {
      isLoading.value = true
      error.value = null
      tableError.value = null
    }

    const isoDate = parseBrDateToIso(filters.data)

    try {
      const [dashRes, prodRes] = await Promise.all([
        dashboardService.getDashboard({
          setor: filters.setor || undefined,
          turno: filters.turno || undefined,
          categoria: filters.categoria || undefined,
          status: filters.status || undefined,
          data: isoDate
        }),
        productsService.listProducts({
          setor: filters.setor || undefined,
          turno: filters.turno || undefined,
          categoria: filters.categoria || undefined,
          status: filters.status || undefined,
          search: filters.search ? filters.search.trim() : undefined,
          limit: 100
        }),
        fetchLookups()
      ])

      if (dashRes.kpis?.cards) {
        metrics.value = dashRes.kpis.cards
      }

      categoryChartData.value = dashRes.categoria || []
      shiftChartData.value = dashRes.turno || []
      recentAccessed.value = dashRes.recentes || []

      if (typeof dashRes.totalProdutosCadastrados === 'number') {
        totalProdutosCadastrados.value = dashRes.totalProdutosCadastrados
      } else if (!hasActiveFilters.value && prodRes?.items) {
        totalProdutosCadastrados.value = prodRes.items.length
      }

      if (Array.isArray(dashRes.alertas)) {
        alertProducts.value = sortAlertsList(dashRes.alertas.map(mapProductToInventoryItem))
      } else if (prodRes?.items) {
        alertProducts.value = sortAlertsList(
          prodRes.items
            .map(mapProductToInventoryItem)
            .filter(
              (item) =>
                item.quantidade < item.estoqueMinimo ||
                item.status === 'Baixo' ||
                item.status === 'Crítico'
            )
        )
      }

      if (prodRes?.items) {
        inventoryList.value = prodRes.items.map(mapProductToInventoryItem)
      }
    } catch (err: any) {
      if (!silent) {
        error.value = err?.message || 'Falha ao buscar dados do Dashboard'
      } else {
        console.warn('Erro ao atualizar dados em background:', err?.message || err)
      }
    } finally {
      if (!silent) {
        isLoading.value = false
      }
    }
  }

  async function applyFilters(): Promise<void> {
    isFiltering.value = true
    try {
      await fetchDashboardData()
    } finally {
      isFiltering.value = false
    }
  }

  async function resetFilters(): Promise<void> {
    filters.search = ''
    filters.setor = ''
    filters.turno = ''
    filters.categoria = ''
    filters.status = ''
    filters.data = ''
    highlightedSku.value = null
    await fetchDashboardData()
  }

  return {
    isLoading,
    isTableLoading,
    isFiltering,
    error,
    tableError,
    metrics,
    recentAccessed,
    totalProdutosCadastrados,
    alertProducts,
    stockAlerts,
    highlightedSku,
    hasActiveFilters,
    filters,
    categoryChartData,
    shiftChartData,
    inventoryList,
    availableSectors,
    availableCategories,
    availableTurnos,
    filteredInventory,
    fetchLookups,
    fetchDashboardData,
    handleSearchInput,
    searchProducts,
    applyFilters,
    resetFilters
  }
})
