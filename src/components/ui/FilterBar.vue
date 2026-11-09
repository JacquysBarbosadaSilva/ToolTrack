<template>
  <div class="bg-[#18212E] rounded-none p-3 sm:p-4 border border-[#2A3647]">

    <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-2.5">
      {{ title }}
    </h2>

    <form @submit.prevent="$emit('filter')" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
      <slot />

      <div v-if="!hideSubmit" class="w-full">
        <button
          type="submit"
          :disabled="loading"
          class="w-full h-8 px-4 py-1.5 bg-[#0B4FB3] hover:bg-[#093F8F] active:bg-[#073275] border border-blue-500/60 text-white font-mono uppercase tracking-wider font-semibold text-xs rounded-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ loading ? 'Filtrando...' : submitLabel }}</span>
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
  }>(),
  {
    title: 'Filtros do Relatório',
    loading: false,
    submitLabel: 'Filtrar',
    hideSubmit: false
  }
)

defineEmits<{
  (e: 'filter'): void
}>()
</script>
