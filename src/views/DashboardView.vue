<template>
  <div class="space-y-4 pb-10 anim-fade-up">

    <div>
      <h1 class="text-xl sm:text-2xl font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
        Painel de Controle
      </h1>
    </div>

    <!-- Faixa contínua de 4 KPIs -->
    <div class="bg-[#18212E] border border-[#2A3647] rounded-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2A3647]">
      <StatCard
        label="Armazenamento Total"
        :value="kpiItems.totalInventory.value"
        accent="blue"
        :loading="isLoading"
        :error="error"
        @retry="fetchDashboardData"
      />

      <StatCard
        label="Alerta de baixo estoque"
        :value="kpiItems.lowStock.value"
        accent="red"
        :loading="isLoading"
        :error="error"
        @retry="fetchDashboardData"
      />

      <StatCard
        label="Máquinas ativas"
        :value="kpiItems.activeMachines.value"
        accent="green"
        :loading="isLoading"
        :error="error"
        @retry="fetchDashboardData"
      />

      <StatCard
        label="Tarefas de manutenção"
        :value="kpiItems.maintenanceTasks.value"
        accent="dark"
        :loading="isLoading"
        :error="error"
        @retry="fetchDashboardData"
      />
    </div>

    <FilterBar
      title="Filtros do Relatório"
      :loading="isFiltering"
      :show-reset="hasActiveFilters"
      reset-label="Limpar"
      grid-class="grid-cols-1 sm:grid-cols-2 lg:grid-cols-6"
      @filter="handleFilter"
      @reset="handleResetFilters"
    >
      <BaseSelect
        label="Setor"
        v-model="filters.setor"
        placeholder="Todos"
        :options="availableSectors"
      />

      <BaseSelect
        label="Turno"
        v-model="filters.turno"
        placeholder="Todos"
        :options="availableTurnos"
      />

      <BaseSelect
        label="Categoria"
        v-model="filters.categoria"
        placeholder="Todas"
        :options="availableCategories"
      />

      <BaseSelect
        id="filter-situacao"
        label="Situação"
        v-model="filters.status"
        placeholder="Todas"
        :options="statusFilterOptions"
      />

      <div>
        <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
          Data
        </label>
        <div class="relative">
          <input
            :value="filters.data"
            type="text"
            inputmode="numeric"
            maxlength="10"
            placeholder="dd/mm/aaaa"
            class="w-full px-3 py-2 pr-8 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
            @input="onDateInput"
          />
          <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
            </svg>
          </div>
        </div>
      </div>
    </FilterBar>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
      <BarChart
        title="Turno"
        :data="barData"
        :loading="isLoading"
        :error="error"
        class="lg:col-span-2"
        @retry="fetchDashboardData"
      />

      <PieChart
        title="Categoria"
        :data="pieData"
        :loading="isLoading"
        :error="error"
        class="lg:col-span-1"
        @retry="fetchDashboardData"
      />
    </div>

    <!-- Bloco de Alertas de Estoque por Produto (RF08 / RN03) -->
    <AppCard :no-padding="true">
      <template #header>
        <div class="flex items-center gap-2.5">
          <AlertTriangle
            class="w-4 h-4 shrink-0"
            :class="stockAlerts.length > 0 ? 'text-red-400' : 'text-emerald-400'"
          />
          <div>
            <h2 class="text-sm sm:text-base font-bold font-mono uppercase tracking-wider text-[#E6EBF2]">
              Alertas de estoque
            </h2>
            <p class="text-[11px] font-mono text-slate-400">
              Produtos abaixo do nível mínimo ordenados por criticidade. Clique em um item para destacá-lo na tabela.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <span
            v-if="highlightedSku"
            class="inline-flex items-center gap-1.5"
          >
            <button
              type="button"
              class="px-2 py-1 text-[11px] font-mono uppercase tracking-wider text-blue-300 bg-blue-950/50 border border-blue-500/40 rounded-sm hover:bg-blue-900/50 transition-colors cursor-pointer"
              @click="clearHighlightedProduct"
            >
              Limpar seleção ({{ highlightedSku }})
            </button>
          </span>

          <span
            class="px-2.5 py-0.5 text-xs font-mono font-bold rounded-sm border"
            :class="
              stockAlerts.length > 0
                ? 'bg-red-500/15 border-red-500/40 text-red-400'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
            "
          >
            {{ stockAlerts.length }} {{ stockAlerts.length === 1 ? 'alerta' : 'alertas' }}
          </span>
        </div>
      </template>

      <div v-if="isLoading" class="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <SkeletonBlock v-for="n in 3" :key="`sk-alert-${n}`" class="h-16 w-full rounded-sm" />
      </div>

      <div
        v-else-if="stockAlerts.length === 0"
        class="p-4 flex items-center justify-center text-xs font-mono uppercase tracking-wider text-slate-400"
      >
        Nenhum item abaixo do nível mínimo
      </div>

      <div v-else class="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <button
          v-for="item in stockAlerts"
          :key="`alert-${item.sku}`"
          type="button"
          class="text-left p-3 rounded-sm border transition-all cursor-pointer flex items-center justify-between gap-3 group"
          :class="[
            item.status === 'Crítico'
              ? 'bg-red-950/20 border-red-500/40 hover:bg-red-950/40 hover:border-red-400'
              : 'bg-amber-950/15 border-amber-500/40 hover:bg-amber-950/30 hover:border-amber-400',
            highlightedSku === item.sku ? 'ring-2 ring-blue-500' : ''
          ]"
          @click="handleAlertClick(item)"
        >
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-blue-400 group-hover:text-blue-300">
                {{ item.sku }}
              </span>
              <StatusBadge :status="item.status" />
            </div>
            <p class="text-xs font-sans font-medium text-[#E6EBF2] truncate">
              {{ item.nome }}
            </p>
          </div>

          <div class="text-right shrink-0 font-mono">
            <div class="text-xs font-bold tabular-nums text-[#E6EBF2]">
              Saldo:
              <span :class="item.status === 'Crítico' ? 'text-red-400' : 'text-amber-400'">
                {{ Number(item.quantidade).toLocaleString('pt-BR') }}
              </span>
            </div>
            <div class="text-[11px] tabular-nums text-slate-400">
              Mín: {{ Number(item.estoqueMinimo).toLocaleString('pt-BR') }} {{ item.unidade || 'un' }}
            </div>
          </div>
        </button>
      </div>
    </AppCard>

    <!-- Tabela Estoque com Ações de Exportação Integradas no Cabeçalho -->
    <div ref="tableContainerRef">
      <DataTable
        title="ESTOQUE"
        :columns="tableColumns"
        :items="displayedInventory"
        :loading="isLoading || isTableLoading"
        :error="tableError || error"
        row-id-prefix="row-sku-"
        row-id-field="sku"
        :highlighted-key="highlightedSku"
        :empty-message="emptyStateMessage"
        @retry="fetchDashboardData"
      >
        <template #empty>
          <EmptyState :title="emptyStateMessage" />
        </template>

        <template #actions>
          <div class="flex items-center gap-2 no-print">
            <button
              type="button"
              :disabled="exportingExcel"
              @click="handleExportExcel"
              class="px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold rounded-sm bg-[#0B4FB3] hover:bg-[#093F8F] text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Exportar dados para Excel (.xlsx)"
            >
              <FileSpreadsheet class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Exportar Excel</span>
            </button>

            <button
              type="button"
              :disabled="exportingPdf"
              @click="handleExportPdf"
              class="px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold rounded-sm bg-[#131B26] hover:bg-[#222E3F] text-slate-300 hover:text-white border border-[#2A3647] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Exportar relatório para PDF (.pdf)"
            >
              <FileText class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Exportar PDF</span>
            </button>

            <button
              type="button"
              :disabled="printing"
              @click="handlePrint"
              class="px-2 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold rounded-sm text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Imprimir relatório"
            >
              <Printer class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Imprimir</span>
            </button>
          </div>
        </template>

        <template #cell-sku="{ value }">
          <span class="font-mono tabular-nums text-blue-400 font-semibold">{{ value }}</span>
        </template>

        <template #cell-nome="{ value }">
          <span class="text-[#E6EBF2] font-sans font-medium">{{ value }}</span>
        </template>

        <template #cell-categoria="{ value }">
          <span class="text-slate-200 font-sans">{{ value }}</span>
        </template>

        <template #cell-turno="{ value }">
          <ShiftBadge :shift="value" />
        </template>

        <template #cell-status="{ value }">
          <StatusBadge :status="value" />
        </template>

        <template #cell-quantidade="{ value }">
          <span class="font-mono tabular-nums font-semibold">{{ Number(value || 0).toLocaleString('pt-BR') }}</span>
        </template>

        <template #cell-estoqueMinimo="{ value }">
          <span class="font-mono tabular-nums text-slate-300">{{ Number(value || 0).toLocaleString('pt-BR') }}</span>
        </template>

        <template #cell-dataCadastro="{ value }">
          <span class="font-mono tabular-nums text-slate-400">{{ value || '-' }}</span>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import {
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Printer
} from 'lucide-vue-next'
import { useDashboardStore } from '@/stores/dashboardStore'
import { useAuthStore } from '@/stores/authStore'
import {
  AppCard,
  StatCard,
  FilterBar,
  BaseSelect,
  PieChart,
  BarChart,
  DataTable,
  ShiftBadge,
  StatusBadge,
  EmptyState,
  SkeletonBlock,
  type ColumnDefinition,
  type SelectOption
} from '@/components/ui'
import { maskBrDate } from '@/utils/date'
import type { InventoryItem } from '@/types/dashboard'

const authStore = useAuthStore()
const dashboardStore = useDashboardStore()
const {
  isLoading,
  isTableLoading,
  isFiltering,
  error,
  tableError,
  metrics,
  filters,
  totalProdutosCadastrados,
  stockAlerts,
  highlightedSku,
  hasActiveFilters,
  categoryChartData,
  shiftChartData,
  filteredInventory,
  availableSectors,
  availableTurnos,
  availableCategories
} = storeToRefs(dashboardStore)

const { fetchDashboardData, applyFilters, resetFilters } = dashboardStore

const exportingPdf = ref<boolean>(false)
const exportingExcel = ref<boolean>(false)
const printing = ref<boolean>(false)
const tableContainerRef = ref<HTMLElement | null>(null)

const statusFilterOptions: SelectOption[] = [
  { value: 'Normal', label: 'Normal' },
  { value: 'Baixo', label: 'Baixo' },
  { value: 'Crítico', label: 'Crítico' },
  { value: 'ABAIXO_MINIMO', label: 'Somente abaixo do nível mínimo' }
]

const tableColumns: ColumnDefinition[] = [
  { key: 'sku', label: 'SKU', align: 'left' },
  { key: 'nome', label: 'Produto', align: 'left' },
  { key: 'categoria', label: 'Categoria', align: 'left' },
  { key: 'turno', label: 'Turno', align: 'center' },
  { key: 'quantidade', label: 'Quantidade', align: 'right' },
  { key: 'estoqueMinimo', label: 'Estoque Mín.', align: 'right' },
  { key: 'status', label: 'Status', align: 'center' },
  { key: 'dataCadastro', label: 'Data Cadastro', align: 'right' }
]

const displayedInventory = computed<InventoryItem[]>(() => {
  if (!highlightedSku.value) return filteredInventory.value
  const match = filteredInventory.value.filter((i) => i.sku === highlightedSku.value)
  return match.length > 0 ? match : filteredInventory.value
})

const emptyStateMessage = computed<string>(() => {
  if (totalProdutosCadastrados.value === 0 && !hasActiveFilters.value) {
    return 'Nenhum produto cadastrado. Cadastre um tipo de pastilha para começar'
  }
  if (totalProdutosCadastrados.value === 0) {
    return 'Nenhum produto cadastrado. Cadastre um tipo de pastilha para começar'
  }
  return 'Nenhum produto encontrado para os filtros selecionados'
})

const kpiItems = computed(() => {
  const findCard = (title: string) => metrics.value.find((m) => m.title === title)
  const total = findCard('TOTAL INVENTORY ITEMS')
  const low = findCard('LOW STOCK ALERTS')
  const machines = findCard('ACTIVE MACHINES')
  const maint = findCard('MAINTENANCE TASKS')

  const lowStockCount = !isLoading.value ? String(stockAlerts.value.length) : (low?.value ?? '0')

  return {
    totalInventory: {
      value: total?.value ?? '0',
      delta: total?.change ?? ''
    },
    lowStock: {
      value: lowStockCount,
      delta: low?.change ?? ''
    },
    activeMachines: {
      value: machines?.value ?? '0/0',
      delta: machines?.change ?? ''
    },
    maintenanceTasks: {
      value: maint?.value ?? '0',
      delta: maint?.change ?? ''
    }
  }
})

const pieData = computed(() => {
  return categoryChartData.value.map((item) => ({
    label: item.name,
    value: item.percentage,
    color: item.color
  }))
})

const barData = computed(() => {
  return shiftChartData.value.map((item) => ({
    label: item.shift,
    value: item.count,
    color: item.color
  }))
})

function onDateInput(event: Event) {
  const input = event.target as HTMLInputElement
  const masked = maskBrDate(input.value)
  filters.value.data = masked
  input.value = masked
}

async function handleFilter() {
  highlightedSku.value = null
  await applyFilters()
}

async function handleResetFilters() {
  await resetFilters()
}

async function handleAlertClick(item: InventoryItem) {
  if (highlightedSku.value === item.sku) {
    highlightedSku.value = null
    return
  }
  highlightedSku.value = item.sku
  await nextTick()
  const rowEl = document.getElementById(`row-sku-${item.sku}`)
  if (rowEl) {
    rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
  } else if (tableContainerRef.value) {
    tableContainerRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function clearHighlightedProduct() {
  highlightedSku.value = null
}

function buildExportQuery(): URLSearchParams {
  const query = new URLSearchParams()
  if (filters.value.setor) query.append('setor', filters.value.setor)
  if (filters.value.turno) query.append('turno', filters.value.turno)
  if (filters.value.categoria) query.append('categoria', filters.value.categoria)
  if (filters.value.status) query.append('status', filters.value.status)
  if (filters.value.search) query.append('search', filters.value.search)
  return query
}

async function handleExportPdf() {
  exportingPdf.value = true
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
  const token = authStore.token || localStorage.getItem('token')
  try {
    const query = buildExportQuery()
    const res = await fetch(`${apiUrl}/export/products.pdf?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'produtos.pdf'
    a.click()
    window.URL.revokeObjectURL(url)
  } catch (err) {
    console.error('Falha ao exportar PDF:', err)
  } finally {
    exportingPdf.value = false
  }
}

async function handleExportExcel() {
  exportingExcel.value = true
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
  const token = authStore.token || localStorage.getItem('token')
  try {
    const query = buildExportQuery()
    const res = await fetch(`${apiUrl}/export/products.xlsx?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'produtos.xlsx'
    a.click()
    window.URL.revokeObjectURL(url)
  } catch (err) {
    console.error('Falha ao exportar Excel:', err)
  } finally {
    exportingExcel.value = false
  }
}

function handlePrint() {
  window.print()
}

let pollInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fetchDashboardData()
  pollInterval = setInterval(() => {
    if (document.visibilityState === 'visible' && !isFiltering.value) {
      dashboardStore.fetchDashboardData(true)
    }
  }, 3000)
})

onUnmounted(() => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
})
</script>
