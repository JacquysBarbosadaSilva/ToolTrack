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
      @filter="handleFilter"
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

      <div>
        <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
          Data
        </label>
        <div class="relative">
          <input
            v-model="filters.data"
            type="text"
            placeholder="dd/mm/aaaa"
            class="w-full px-3 py-2 pr-8 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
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

    <!-- Tabela Estoque com Ações de Exportação Integradas no Cabeçalho -->
    <DataTable
      title="ESTOQUE"
      :columns="tableColumns"
      :items="filteredInventory"
      :loading="isLoading || isTableLoading"
      :error="tableError || error"
      @retry="fetchDashboardData"
    >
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

      <template #cell-dataCadastro="{ value }">
        <span class="font-mono tabular-nums text-slate-400">{{ value || '-' }}</span>
      </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import {
  FileSpreadsheet,
  FileText,
  Printer
} from 'lucide-vue-next'
import { useDashboardStore } from '@/stores/dashboardStore'
import { useAuthStore } from '@/stores/authStore'
import {
  StatCard,
  FilterBar,
  BaseSelect,
  PieChart,
  BarChart,
  DataTable,
  ShiftBadge,
  StatusBadge,
  type ColumnDefinition
} from '@/components/ui'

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
  categoryChartData,
  shiftChartData,
  filteredInventory,
  availableSectors,
  availableTurnos,
  availableCategories
} = storeToRefs(dashboardStore)

const { fetchDashboardData, applyFilters } = dashboardStore

const exportingPdf = ref<boolean>(false)
const exportingExcel = ref<boolean>(false)
const printing = ref<boolean>(false)

const tableColumns: ColumnDefinition[] = [
  { key: 'sku', label: 'SKU', align: 'left' },
  { key: 'categoria', label: 'Categoria', align: 'left' },
  { key: 'turno', label: 'Turno', align: 'center' },
  { key: 'quantidade', label: 'Quantidade', align: 'right' },
  { key: 'status', label: 'Status', align: 'center' },
  { key: 'dataCadastro', label: 'Data Cadastro', align: 'right' }
]

const kpiItems = computed(() => {
  const findCard = (title: string) => metrics.value.find((m) => m.title === title)
  const total = findCard('TOTAL INVENTORY ITEMS')
  const low = findCard('LOW STOCK ALERTS')
  const machines = findCard('ACTIVE MACHINES')
  const maint = findCard('MAINTENANCE TASKS')

  return {
    totalInventory: {
      value: total?.value ?? '0',
      delta: total?.change ?? ''
    },
    lowStock: {
      value: low?.value ?? '0',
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
  return categoryChartData.value.map(item => ({
    label: item.name,
    value: item.percentage,
    color: item.color
  }))
})

const barData = computed(() => {
  return shiftChartData.value.map(item => ({
    label: item.shift,
    value: item.count,
    color: item.color
  }))
})

async function handleFilter() {
  await applyFilters()
}

async function handleExportPdf() {
  exportingPdf.value = true
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
  const token = authStore.token || localStorage.getItem('token')
  try {
    const query = new URLSearchParams()
    if (filters.value.setor) query.append('setor', filters.value.setor)
    if (filters.value.turno) query.append('turno', filters.value.turno)
    if (filters.value.categoria) query.append('categoria', filters.value.categoria)
    if (filters.value.search) query.append('search', filters.value.search)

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
    const query = new URLSearchParams()
    if (filters.value.setor) query.append('setor', filters.value.setor)
    if (filters.value.turno) query.append('turno', filters.value.turno)
    if (filters.value.categoria) query.append('categoria', filters.value.categoria)
    if (filters.value.search) query.append('search', filters.value.search)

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
