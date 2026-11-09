<template>
  <div class="p-3.5 sm:p-4 flex flex-col justify-between transition-colors">

    <div class="flex items-center gap-2">
      <span
        v-if="statusMarkerClass"
        class="w-2 h-2 shrink-0 rounded-none"
        :class="statusMarkerClass"
      />
      <span class="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
        {{ label }}
      </span>
    </div>

    <div v-if="loading" class="mt-2 flex items-baseline gap-2">
      <SkeletonBlock class="h-8 w-24 rounded-sm" />
    </div>

    <div v-else-if="error" class="mt-2 flex items-center justify-between gap-2">
      <span class="text-xs text-red-400 font-mono">Erro ao carregar</span>
      <button
        type="button"
        @click="$emit('retry')"
        class="text-xs text-blue-400 font-mono hover:underline cursor-pointer"
      >
        Tentar novamente
      </button>
    </div>

    <div v-else class="mt-2 flex items-baseline gap-2 flex-wrap">
      <span
        class="text-2xl sm:text-3xl font-mono font-bold tabular-nums tracking-tight"
        :class="valueColorClass"
      >
        {{ formattedValue }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import SkeletonBlock from './SkeletonBlock.vue'

export type AccentType = 'blue' | 'red' | 'green' | 'dark'

const props = withDefaults(
  defineProps<{
    label: string
    value: string | number
    delta?: string
    icon?: Component
    accent?: AccentType
    loading?: boolean
    error?: string | null
  }>(),
  {
    delta: '',
    accent: 'blue',
    loading: false,
    error: null
  }
)

defineEmits<{
  (e: 'retry'): void
}>()

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString('pt-BR')
  }
  const str = String(props.value ?? '').trim()
  if (/^\d+$/.test(str)) {
    return Number(str).toLocaleString('pt-BR')
  }
  return str
})

const isStatusCard = computed(() => {
  const lbl = props.label.toLowerCase()
  if (lbl.includes('baixo') || lbl.includes('alerta') || props.accent === 'red') return 'baixo'
  if (lbl.includes('ativa') || lbl.includes('oper') || props.accent === 'green') return 'operacional'
  return null
})

const statusMarkerClass = computed(() => {
  switch (isStatusCard.value) {
    case 'baixo':
      return 'bg-amber-400'
    case 'operacional':
      return 'bg-emerald-400'
    default:
      return null
  }
})

const valueColorClass = computed(() => {
  switch (isStatusCard.value) {
    case 'baixo':
      return 'text-amber-400'
    case 'operacional':
      return 'text-emerald-400'
    default:
      return 'text-[#E6EBF2]'
  }
})
</script>
