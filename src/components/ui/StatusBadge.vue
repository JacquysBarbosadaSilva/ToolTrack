<template>
  <span
    class="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider select-text"
    :class="textColorClass"
  >
    <span class="w-2 h-2 shrink-0 rounded-none" :class="markerColorClass" />
    <span>{{ displayLabel }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    status: string
    label?: string
    showDot?: boolean
  }>(),
  {
    label: '',
    showDot: false
  }
)

const displayLabel = computed(() => props.label || props.status)

const normalizedStatus = computed(() => {
  const s = (props.status || '').toLowerCase().trim()
  if (s.includes('norm') || s.includes('ativ') || s.includes('ok') || s.includes('oper')) return 'normal'
  if (s.includes('baix') || s.includes('low') || s.includes('alert') || s.includes('aten') || s.includes('manut')) return 'baixo'
  if (s.includes('crít') || s.includes('crit') || s.includes('urg') || s.includes('danger') || s.includes('parad')) return 'critico'
  return 'default'
})

const textColorClass = computed(() => {
  switch (normalizedStatus.value) {
    case 'normal':
      return 'text-emerald-400'
    case 'baixo':
      return 'text-amber-400'
    case 'critico':
      return 'text-red-400'
    default:
      return 'text-slate-300'
  }
})

const markerColorClass = computed(() => {
  switch (normalizedStatus.value) {
    case 'normal':
      return 'bg-emerald-400'
    case 'baixo':
      return 'bg-amber-400'
    case 'critico':
      return 'bg-red-400'
    default:
      return 'bg-slate-400'
  }
})
</script>
