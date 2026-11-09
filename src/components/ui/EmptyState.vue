<template>
  <div class="flex flex-col items-center justify-center p-6 text-center min-h-[140px]">
    <div class="w-10 h-10 rounded-sm bg-[#131B26] border border-[#2A3647] flex items-center justify-center text-slate-400 mb-2.5">
      <Inbox class="w-5 h-5 stroke-[1.5]" />
    </div>
    <h3 class="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
      {{ title || 'Nenhum registro encontrado' }}
    </h3>
    <p v-if="description" class="text-xs text-slate-400 mt-1 max-w-sm">
      {{ description }}
    </p>
    <div v-if="actionLabel" class="mt-3">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-blue-400 hover:text-blue-300 bg-[#131B26] border border-blue-500/50 hover:bg-blue-950/40 rounded-sm transition-colors cursor-pointer"
        @click="$emit('action')"
      >
        {{ actionLabel }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title?: string
  description?: string
  actionLabel?: string
}>()

defineEmits<{
  (e: 'action'): void
}>()
</script>
