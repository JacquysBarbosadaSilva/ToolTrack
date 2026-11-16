<template>
  <div class="bg-[#18212E] rounded-none p-3 sm:p-4 border border-[#2A3647]">

    <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-2.5">
      {{ title }}
    </h2>

    <form
      @submit.prevent="$emit('filter')"
      class="grid gap-3 items-end"
      :class="gridClass"
    >
      <slot />

      <div v-if="!hideSubmit" class="w-full flex items-center gap-2">
        <button
          type="submit"
          :disabled="loading"
          class="flex-1 h-[34px] px-4 py-1.5 bg-[#0B4FB3] hover:bg-[#093F8F] active:bg-[#073275] border border-blue-500/60 text-white font-mono uppercase tracking-wider font-semibold text-xs rounded-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ loading ? 'Filtrando...' : submitLabel }}</span>
        </button>

        <button
          v-if="showReset"
          type="button"
          :disabled="loading"
          @click="$emit('reset')"
          class="h-[34px] px-3 py-1.5 bg-[#131B26] hover:bg-[#1E293B] border border-[#2A3647] text-slate-300 hover:text-white font-mono uppercase tracking-wider font-semibold text-xs rounded-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ resetLabel }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    loading?: boolean
    submitLabel?: string
    hideSubmit?: boolean
    showReset?: boolean
    resetLabel?: string
    gridClass?: string
  }>(),
  {
    title: 'Filtros do Relatório',
    loading: false,
    submitLabel: 'Filtrar',
    hideSubmit: false,
    showReset: false,
    resetLabel: 'Limpar',
    gridClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
  }
)

defineEmits<{
  (e: 'filter'): void
  (e: 'reset'): void
}>()
</script>
