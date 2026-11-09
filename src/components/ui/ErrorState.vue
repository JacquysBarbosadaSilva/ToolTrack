<template>
  <div class="flex flex-col items-center justify-center p-5 text-center border border-red-500/30 bg-red-950/20 rounded-sm min-h-[130px]">
    <div class="w-9 h-9 rounded-sm bg-red-900/30 border border-red-500/40 flex items-center justify-center text-red-400 mb-2">
      <AlertCircle class="w-5 h-5 stroke-[2]" />
    </div>
    <h3 class="text-xs font-mono font-semibold uppercase tracking-wider text-red-300">
      {{ title || 'Ocorreu um erro ao carregar os dados' }}
    </h3>
    <p v-if="message" class="text-xs font-mono text-red-400 mt-1 max-w-sm">
      {{ message }}
    </p>
    <div v-if="retryable !== false" class="mt-3">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-white bg-red-600 hover:bg-red-700 rounded-sm transition-colors cursor-pointer"
        @click="$emit('retry')"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>{{ retryLabel || 'Tentar novamente' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, RotateCcw } from 'lucide-vue-next'

defineProps<{
  title?: string
  message?: string
  retryable?: boolean
  retryLabel?: string
}>()

defineEmits<{
  (e: 'retry'): void
}>()
</script>
