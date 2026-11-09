<template>
  <AppCard>

    <template #header>
      <div class="w-full">
        <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs text-slate-400 mt-0.5 font-sans">
          {{ subtitle }}
        </p>
      </div>
    </template>

    <div v-if="loading" class="py-6 flex items-center justify-center">
      <div class="flex items-end justify-center gap-6 w-full max-w-xs h-36">
        <SkeletonBlock class="w-10 h-24 rounded-sm" />
        <SkeletonBlock class="w-10 h-32 rounded-sm" />
        <SkeletonBlock class="w-10 h-16 rounded-sm" />
      </div>
    </div>

    <div v-else-if="error" class="py-4">
      <ErrorState :message="error" @retry="$emit('retry')" />
    </div>

    <div v-else-if="!computedBars || computedBars.length === 0 || computedBars.every(b => b.value === 0)" class="py-4">
      <EmptyState title="Nenhum registro encontrado" />
    </div>

    <div v-else class="py-1">
      <svg viewBox="0 0 380 190" class="w-full h-44 select-none">

        <g stroke="#2A3647" stroke-dasharray="3 3" stroke-width="1">
          <line x1="20" y1="30" x2="360" y2="30" />
          <line x1="20" y1="70" x2="360" y2="70" />
          <line x1="20" y1="110" x2="360" y2="110" />
          <line x1="20" y1="150" x2="360" y2="150" stroke="#334155" stroke-dasharray="0" />
        </g>

        <g v-for="bar in computedBars" :key="bar.label" class="cursor-pointer group">

          <text
            :x="bar.x + bar.width / 2"
            :y="bar.y - 8"
            text-anchor="middle"
            fill="#E6EBF2"
            font-size="10"
            font-weight="600"
            font-family="'IBM Plex Mono', monospace"
          >
            {{ bar.value.toLocaleString('pt-BR') }}
          </text>

          <rect
            :x="bar.x"
            :y="bar.y"
            :width="bar.width"
            :height="bar.height"
            rx="0"
            :fill="bar.color"
            class="transition-all duration-200 group-hover:opacity-90"
          >
            <title>{{ bar.label }}: {{ bar.value.toLocaleString('pt-BR') }}</title>
          </rect>

          <text
            :x="bar.x + bar.width / 2"
            y="170"
            text-anchor="middle"
            fill="#CBD5E1"
            font-size="10"
            font-weight="500"
            font-family="'IBM Plex Mono', monospace"
          >
            {{ bar.label }}
          </text>
        </g>
      </svg>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppCard from './AppCard.vue'
import SkeletonBlock from './SkeletonBlock.vue'
import EmptyState from './EmptyState.vue'
import ErrorState from './ErrorState.vue'

export interface BarChartItem {
  label: string
  value: number
  color?: string
}

const DEFAULT_BAR_COLORS = [
  '#0B4FB3',
  '#4A6DB5',
  '#8A9BCB'
]

const props = withDefaults(
  defineProps<{
    data: BarChartItem[]
    title?: string
    subtitle?: string
    loading?: boolean
    error?: string | null
  }>(),
  {
    title: 'Turno',
    subtitle: '',
    loading: false,
    error: null
  }
)

defineEmits<{
  (e: 'retry'): void
}>()

const maxGridValue = computed(() => {
  const max = Math.max(...props.data.map(d => Number(d.value) || 0), 0)
  return max > 0 ? max * 1.15 : 100
})

interface ComputedBar {
  label: string
  value: number
  color: string
  x: number
  y: number
  width: number
  height: number
}

const computedBars = computed<ComputedBar[]>(() => {
  const count = props.data.length
  if (count === 0) return []

  const availableWidth = 320
  const startX = 30
  const baseY = 150
  const maxH = 110

  const slotWidth = availableWidth / count
  const barWidth = Math.min(40, slotWidth * 0.45)

  return props.data.map((item, index) => {
    const val = Number(item.value) || 0
    const ratio = maxGridValue.value > 0 ? val / maxGridValue.value : 0
    const height = Math.max(4, ratio * maxH)
    const x = startX + index * slotWidth + (slotWidth - barWidth) / 2
    const y = baseY - height

    const color = item.color || DEFAULT_BAR_COLORS[index % DEFAULT_BAR_COLORS.length]

    return {
      label: item.label,
      value: val,
      color,
      x,
      y,
      width: barWidth,
      height
    }
  })
})
</script>
