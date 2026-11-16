<template>
  <div class="bg-[#18212E] rounded-none p-3 sm:p-3.5 border border-[#2A3647] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
      {{ title }}
    </h2>

    <div class="flex flex-wrap items-center gap-2">
      <button
        v-if="showCsv"
        type="button"
        @click="$emit('export-csv')"
        :disabled="loadingCsv"
        class="px-3 py-1.5 rounded-sm bg-[#0B4FB3] hover:bg-[#093d8b] text-white font-mono uppercase tracking-wider font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ loadingCsv ? 'Exportando CSV...' : 'Exportar CSV' }}
      </button>

      <button
        v-if="!hideExcel"
        type="button"
        @click="$emit('export-excel')"
        :disabled="loadingExcel"
        class="px-3 py-1.5 rounded-sm bg-[#0B4FB3] hover:bg-[#093d8b] text-white font-mono uppercase tracking-wider font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ loadingExcel ? 'Exportando...' : 'Exportar Excel' }}
      </button>

      <button
        type="button"
        @click="$emit('export-pdf')"
        :disabled="loadingPdf"
        class="px-3 py-1.5 rounded-sm border border-[#2A3647] bg-[#131B26] text-slate-300 font-mono uppercase tracking-wider font-semibold text-xs hover:bg-[#1C2636] hover:text-white hover:border-slate-500 focus-visible:ring-1 focus-visible:ring-blue-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ loadingPdf ? 'Exportando PDF...' : 'Exportar PDF' }}
      </button>

      <button
        v-if="!hidePrint"
        type="button"
        @click="$emit('print')"
        :disabled="loadingPrint"
        class="px-3 py-1.5 rounded-sm border border-[#2A3647] bg-[#131B26] text-slate-300 font-mono uppercase tracking-wider font-semibold text-xs hover:bg-[#1C2636] hover:text-white hover:border-slate-500 focus-visible:ring-1 focus-visible:ring-blue-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Imprimir
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    loadingPdf?: boolean
    loadingExcel?: boolean
    loadingCsv?: boolean
    loadingPrint?: boolean
    showCsv?: boolean
    hideExcel?: boolean
    hidePrint?: boolean
  }>(),
  {
    title: 'Exportar Relatório',
    loadingPdf: false,
    loadingExcel: false,
    loadingCsv: false,
    loadingPrint: false,
    showCsv: false,
    hideExcel: false,
    hidePrint: false
  }
)

defineEmits<{
  (e: 'export-pdf'): void
  (e: 'export-excel'): void
  (e: 'export-csv'): void
  (e: 'print'): void
}>()
</script>
