<template>
  <div class="space-y-4 pb-10 anim-fade-up">

    <PageHeader
      title="Histórico de Movimentações"
      subtitle="Rastreabilidade completa de entradas, saídas e ajustes de estoque (RN12 / RN13)."
    />

    <FilterBar
      title="Filtros do Histórico"
      :loading="isFiltering"
      :show-reset="true"
      reset-label="Limpar"
      grid-class="grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"
      @filter="handleFilter"
      @reset="handleReset"
    >
      <div>
        <label
          for="filter-produto"
          class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1"
        >
          Produto (SKU ou Nome)
        </label>
        <input
          id="filter-produto"
          v-model="filters.produto"
          type="text"
          placeholder="Ex: ABC-001 ou Pastilha"
          class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
        />
      </div>

      <div>
        <label
          for="filter-data-inicio"
          class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1"
        >
          Data Inicial
        </label>
        <input
          id="filter-data-inicio"
          :value="filters.dataInicio"
          type="text"
          inputmode="numeric"
          maxlength="10"
          placeholder="dd/mm/aaaa"
          class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
          @input="onDateInput('dataInicio', $event)"
        />
      </div>

      <div>
        <label
          for="filter-data-fim"
          class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1"
        >
          Data Final
        </label>
        <input
          id="filter-data-fim"
          :value="filters.dataFim"
          type="text"
          inputmode="numeric"
          maxlength="10"
          placeholder="dd/mm/aaaa"
          class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
          @input="onDateInput('dataFim', $event)"
        />
      </div>

      <BaseSelect
        id="filter-tipo"
        label="Tipo de Movimentação"
        v-model="filters.tipo"
        placeholder="Todos"
        :options="movementTypeOptions"
      />
    </FilterBar>

    <ExportBar
      title="Exportar Movimentações Filtradas"
      :show-csv="true"
      :hide-excel="true"
      :hide-print="true"
      :loading-csv="exportingCsv"
      :loading-pdf="exportingPdf"
      @export-csv="handleExportCsv"
      @export-pdf="handleExportPdf"
    />

    <DataTable
      title="REGISTROS DE MOVIMENTAÇÃO"
      subtitle="Clique em uma linha para abrir a ficha detalhada da movimentação."
      :columns="tableColumns"
      :items="movements"
      :loading="isLoading"
      :error="error"
      :row-clickable="true"
      row-id-field="id"
      empty-message="Nenhuma movimentação encontrada"
      @retry="fetchMovements(true)"
      @row-click="handleRowClick"
    >
      <template #empty>
        <EmptyState title="Nenhuma movimentação encontrada" />
      </template>

      <template #cell-criadoEm="{ item }">
        <span class="font-mono tabular-nums text-slate-300">
          {{ formatDateTime(item.criadoEm) }}
        </span>
      </template>

      <template #cell-sku="{ value }">
        <span class="font-mono tabular-nums text-blue-400 font-semibold">
          {{ value }}
        </span>
      </template>

      <template #cell-produtoNome="{ value }">
        <span class="text-slate-200 font-sans font-medium">
          {{ value }}
        </span>
      </template>

      <template #cell-tipo="{ value }">
        <span
          class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold uppercase tracking-wider border"
          :class="getTypeBadgeClass(value)"
        >
          <span class="w-1.5 h-1.5 rounded-none shrink-0" :class="getTypeDotClass(value)" />
          <span>{{ formatMovementTypeLabel(value) }}</span>
        </span>
      </template>

      <template #cell-quantidade="{ item }">
        <span
          class="font-mono tabular-nums font-semibold"
          :class="getQuantityColorClass(item)"
        >
          {{ formatSignedQuantity(item) }}
        </span>
      </template>

      <template #cell-saldo="{ item }">
        <span class="font-mono tabular-nums text-slate-300">
          {{ Number(item.saldoAnterior ?? 0).toLocaleString('pt-BR') }}
          <span class="text-slate-500 mx-1">→</span>
          <strong class="text-[#E6EBF2]">{{ Number(item.saldoPosterior ?? 0).toLocaleString('pt-BR') }}</strong>
        </span>
      </template>

      <template #cell-usuarioNome="{ value }">
        <span class="text-slate-300 font-sans">{{ value || '-' }}</span>
      </template>

      <template #footer v-if="movements.length > 0">
        <div class="p-3 border-t border-[#2A3647] flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#151D28]">
          <span class="text-xs font-mono text-slate-400">
            Exibindo {{ movements.length }} movimentação(ões)
          </span>

          <BaseButton
            v-if="hasMore"
            variant="outline-blue"
            size="sm"
            :loading="isLoadingMore"
            :disabled="isLoadingMore"
            @click="loadMore"
          >
            Carregar mais
          </BaseButton>
        </div>
      </template>
    </DataTable>

    <!-- Modal de Ficha Detalhada da Movimentação (Somente Leitura - RN12 / RN13) -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="selectedMovement"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 overflow-y-auto"
          @click.self="closeMovementDetail"
        >
          <div
            class="bg-[#18212E] rounded-sm border border-[#2A3647] max-w-xl w-full p-4 sm:p-5 space-y-4 text-[#E6EBF2] my-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-movement-title"
          >
            <div class="flex items-center justify-between pb-3 border-b border-[#2A3647]">
              <div>
                <h3
                  id="modal-movement-title"
                  class="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-[#E6EBF2]"
                >
                  Ficha Detalhada da Movimentação
                </h3>
                <p class="text-[11px] font-mono text-slate-400 mt-0.5">
                  Registro imutável de auditoria de estoque (RN12 / RN13)
                </p>
              </div>
              <button
                type="button"
                @click="closeMovementDetail"
                class="w-7 h-7 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Fechar ficha detalhada"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#131B26] p-3.5 border border-[#2A3647] rounded-sm">
              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  ID da Movimentação
                </span>
                <span class="text-xs font-mono text-slate-200 break-all">
                  {{ selectedMovement.id }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Tipo de Operação
                </span>
                <div class="mt-0.5">
                  <span
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold uppercase tracking-wider border"
                    :class="getTypeBadgeClass(selectedMovement.tipo)"
                  >
                    <span class="w-1.5 h-1.5 rounded-none shrink-0" :class="getTypeDotClass(selectedMovement.tipo)" />
                    <span>{{ formatMovementTypeLabel(selectedMovement.tipo) }}</span>
                  </span>
                </div>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Data e Hora (Instante)
                </span>
                <span class="text-xs font-mono tabular-nums text-[#E6EBF2] font-semibold">
                  {{ formatDateTime(selectedMovement.criadoEm) }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Data de Referência
                </span>
                <span class="text-xs font-mono tabular-nums text-slate-200">
                  {{ formatDate(selectedMovement.data) }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Código SKU
                </span>
                <span class="text-xs font-mono font-bold text-blue-400">
                  {{ selectedMovement.sku }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Produto / Pastilha
                </span>
                <span class="text-xs font-sans font-medium text-[#E6EBF2]">
                  {{ selectedMovement.produtoNome }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Quantidade Movimentada
                </span>
                <span
                  class="text-xs font-mono tabular-nums font-bold"
                  :class="getQuantityColorClass(selectedMovement)"
                >
                  {{ formatSignedQuantity(selectedMovement) }} un
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Saldo (Anterior → Posterior)
                </span>
                <span class="text-xs font-mono tabular-nums text-slate-200">
                  {{ Number(selectedMovement.saldoAnterior).toLocaleString('pt-BR') }} un
                  <span class="text-slate-500 mx-1">→</span>
                  <strong class="text-white">{{ Number(selectedMovement.saldoPosterior).toLocaleString('pt-BR') }} un</strong>
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Usuário Responsável
                </span>
                <span class="text-xs font-sans text-slate-200">
                  {{ selectedMovement.usuarioNome }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  ID do Usuário
                </span>
                <span class="text-xs font-mono text-slate-400 break-all">
                  {{ selectedMovement.usuarioId }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Fornecedor
                </span>
                <span class="text-xs font-sans text-slate-200">
                  {{ selectedMovement.fornecedor || 'Não informado' }}
                </span>
              </div>

              <div>
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Fabricante
                </span>
                <span class="text-xs font-sans text-slate-200">
                  {{ selectedMovement.fabricante || 'Não informado' }}
                </span>
              </div>

              <div class="sm:col-span-2">
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Motivo / Descrição
                </span>
                <p class="text-xs font-sans text-slate-200 mt-0.5 bg-[#18212E] p-2.5 rounded-sm border border-[#2A3647]">
                  {{ selectedMovement.motivo || selectedMovement.descricao || 'Sem observações adicionais.' }}
                </p>
              </div>
            </div>

            <div class="flex items-center justify-end pt-2 border-t border-[#2A3647]">
              <BaseButton
                variant="outline-gray"
                size="sm"
                @click="closeMovementDetail"
              >
                Fechar
              </BaseButton>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import { X } from 'lucide-vue-next'
import { useMovimentosStore } from '@/stores/movimentosStore'
import {
  PageHeader,
  FilterBar,
  BaseSelect,
  BaseButton,
  DataTable,
  ExportBar,
  EmptyState,
  type ColumnDefinition,
  type SelectOption
} from '@/components/ui'
import { formatDate, formatDateTime, maskBrDate } from '@/utils/date'
import { showToast } from '@/services/toast'
import type { Movement, MovementType } from '@/types/movements'

const movimentosStore = useMovimentosStore()
const {
  isLoading,
  isLoadingMore,
  isFiltering,
  error,
  movements,
  selectedMovement,
  filters,
  hasMore
} = storeToRefs(movimentosStore)

const {
  fetchMovements,
  loadMore,
  applyFilters,
  resetFilters,
  openMovementDetail,
  closeMovementDetail,
  exportMovements
} = movimentosStore

const exportingCsv = ref(false)
const exportingPdf = ref(false)

const movementTypeOptions: SelectOption[] = [
  { value: 'ENTRADA', label: 'Entrada' },
  { value: 'SAIDA', label: 'Saída' },
  { value: 'AJUSTE', label: 'Ajuste' }
]

const tableColumns: ColumnDefinition[] = [
  { key: 'criadoEm', label: 'Data/Hora', align: 'left' },
  { key: 'sku', label: 'SKU', align: 'left' },
  { key: 'produtoNome', label: 'Produto', align: 'left' },
  { key: 'tipo', label: 'Tipo', align: 'center' },
  { key: 'quantidade', label: 'Quantidade', align: 'right' },
  { key: 'saldo', label: 'Saldo Anterior → Posterior', align: 'center' },
  { key: 'usuarioNome', label: 'Usuário', align: 'left' }
]

function onDateInput(field: 'dataInicio' | 'dataFim', event: Event) {
  const input = event.target as HTMLInputElement
  const masked = maskBrDate(input.value)
  filters.value[field] = masked
  input.value = masked
}

function formatMovementTypeLabel(tipo: MovementType | string): string {
  switch (tipo) {
    case 'ENTRADA':
      return 'Entrada'
    case 'SAIDA':
      return 'Saída'
    case 'AJUSTE':
      return 'Ajuste'
    default:
      return tipo
  }
}

function getTypeBadgeClass(tipo: MovementType | string): string {
  switch (tipo) {
    case 'ENTRADA':
      return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
    case 'SAIDA':
      return 'bg-red-500/15 border-red-500/40 text-red-400'
    case 'AJUSTE':
      return 'bg-amber-500/15 border-amber-500/40 text-amber-400'
    default:
      return 'bg-slate-700/30 border-slate-600 text-slate-300'
  }
}

function getTypeDotClass(tipo: MovementType | string): string {
  switch (tipo) {
    case 'ENTRADA':
      return 'bg-emerald-400'
    case 'SAIDA':
      return 'bg-red-400'
    case 'AJUSTE':
      return 'bg-amber-400'
    default:
      return 'bg-slate-400'
  }
}

function getQuantityColorClass(item: Movement | Record<string, any>): string {
  if (item.tipo === 'ENTRADA') return 'text-emerald-400'
  if (item.tipo === 'SAIDA') return 'text-red-400'
  return 'text-amber-400'
}

function formatSignedQuantity(item: Movement | Record<string, any>): string {
  const qtd = Number(item.quantidade || 0).toLocaleString('pt-BR')
  if (item.tipo === 'ENTRADA') return `+${qtd}`
  if (item.tipo === 'SAIDA') return `-${qtd}`
  const diff = Number(item.saldoPosterior ?? 0) - Number(item.saldoAnterior ?? 0)
  return diff >= 0 ? `+${qtd}` : `-${qtd}`
}

function handleRowClick(item: Record<string, any>) {
  openMovementDetail(item as Movement)
}

async function handleFilter() {
  await applyFilters()
}

async function handleReset() {
  await resetFilters()
}

async function handleExportCsv() {
  exportingCsv.value = true
  try {
    await exportMovements('csv')
    showToast('Arquivo CSV exportado com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao exportar CSV.', 'error')
  } finally {
    exportingCsv.value = false
  }
}

async function handleExportPdf() {
  exportingPdf.value = true
  try {
    await exportMovements('pdf')
    showToast('Relatório PDF exportado com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao exportar PDF.', 'error')
  } finally {
    exportingPdf.value = false
  }
}

let pollInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fetchMovements(true)
  pollInterval = setInterval(() => {
    if (
      document.visibilityState === 'visible' &&
      !isFiltering.value &&
      !isLoadingMore.value &&
      !selectedMovement.value &&
      movements.value.length <= 20
    ) {
      fetchMovements(true, true)
    }
  }, 5000)
})

onUnmounted(() => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
})

onBeforeRouteLeave(() => {
  closeMovementDetail()
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
