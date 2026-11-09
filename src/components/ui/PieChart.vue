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

    <div v-if="loading" class="flex items-center justify-center py-6">
      <div class="flex items-center gap-6 w-full max-w-sm justify-center">
        <SkeletonBlock class="w-36 h-36 rounded-full" />
        <div class="space-y-2.5 flex-1">
          <SkeletonBlock class="h-4 w-24 rounded-sm" />
          <SkeletonBlock class="h-4 w-20 rounded-sm" />
          <SkeletonBlock class="h-4 w-16 rounded-sm" />
        </div>
      </div>
    </div>

    <div v-else-if="error" class="py-4">
      <ErrorState :message="error" @retry="$emit('retry')" />
    </div>

    <div v-else-if="!computedSlices || computedSlices.length === 0" class="py-4">
      <EmptyState title="Nenhum registro encontrado" />
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 py-1">

      <div class="flex items-center justify-center">
        <svg viewBox="0 0 200 200" class="w-40 h-40 select-none">

          <circle
            v-if="!computedSlices.length"
            cx="100"
            cy="100"
            r="80"
            fill="#1E293B"
          />

          <circle
            v-else-if="computedSlices.length === 1"
            cx="100"
            cy="100"
            r="80"
            :fill="computedSlices[0].color"
            class="transition-opacity hover:opacity-90"
          />

          <g v-else>
            <path
              v-for="slice in computedSlices"
              :key="slice.label"
              :d="slice.path"
              :fill="slice.color"
              class="transition-all duration-200 hover:opacity-90 cursor-pointer"
            >
              <title>{{ slice.label }}: {{ slice.value.toLocaleString('pt-BR') }} ({{ slice.percentage }}%)</title>
            </path>
          </g>

          <!-- Rosca Donut: Centro com Total -->
          <circle
            cx="100"
            cy="100"
            r="48"
            fill="#18212E"
            stroke="#2A3647"
            stroke-width="1"
          />
          <text
            x="100"
            y="96"
            text-anchor="middle"
            fill="#E6EBF2"
            font-size="12"
            font-weight="700"
            font-family="'IBM Plex Mono', monospace"
          >
            {{ totalCount.toLocaleString('pt-BR') }}
          </text>
          <text
            x="100"
            y="110"
            text-anchor="middle"
            fill="#94A3B8"
            font-size="8"
            font-weight="600"
            font-family="'IBM Plex Mono', monospace"
            letter-spacing="1"
          >
            TOTAL
          </text>
        </svg>
      </div>

      <div class="space-y-2">
        <div
          v-for="item in computedSlices"
          :key="item.label"
          class="flex items-center gap-2 text-xs text-slate-300"
        >
          <span
            class="w-2 h-2 rounded-none shrink-0"
            :style="{ backgroundColor: item.color }"
          />
          <span class="font-normal text-xs text-slate-300 truncate font-sans">
            {{ item.label }}
            <span class="text-slate-400 font-mono tabular-nums text-[11px]">({{ item.percentage }}%)</span>
          </span>
        </div>
      </div>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppCard from './AppCard.vue'
import SkeletonBlock from './SkeletonBlock.vue'
import EmptyState from './EmptyState.vue'
import ErrorState from './ErrorState.vue'

export interface PieChartItem {
  label: string
  value: number
  color?: string
}

const DEFAULT_CHART_COLORS = [
  '#0B4FB3',
  '#3B82F6',
  '#60A5FA',
  '#93C5FD',
  '#4A6DB5'
]

const props = withDefaults(
  defineProps<{
    data: PieChartItem[]
    title?: string
    subtitle?: string
    loading?: boolean
    error?: string | null
  }>(),
  {
    title: 'Categoria',
    subtitle: '',
    loading: false,
    error: null
  }
)

defineEmits<{
  (e: 'retry'): void
}>()

const totalCount = computed(() => {
  return props.data.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0)
})

interface ComputedSlice {
  label: string
  value: number
  color: string
  percentage: string
  path: string
}

const computedSlices = computed<ComputedSlice[]>(() => {
  const total = totalCount.value
  if (total <= 0) return []

  const cx = 100
  const cy = 100
  const r = 80
  let currentAngle = -Math.PI / 2

  return props.data.map((item, index) => {
    const val = Number(item.value) || 0
    const sliceAngle = (val / total) * (2 * Math.PI)
    const endAngle = currentAngle + sliceAngle

    const x1 = cx + r * Math.cos(currentAngle)
    const y1 = cy + r * Math.sin(currentAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)

    const largeArcFlag = sliceAngle > Math.PI ? 1 : 0

    const path = `M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`

    currentAngle = endAngle

    const color = item.color || DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]
    const percentage = ((val / total) * 100).toFixed(1)

    return {
      label: item.label,
      value: val,
      color,
      percentage,
      path
    }
  })
})
</script>
