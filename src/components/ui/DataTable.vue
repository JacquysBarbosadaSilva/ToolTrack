<template>
  <AppCard :no-padding="true">

    <template #header v-if="title || $slots.header || $slots.actions">
      <slot name="header">
        <div>
          <h2 class="text-sm sm:text-base font-bold font-mono uppercase tracking-wider text-[#E6EBF2] flex items-center gap-2">
            <Box class="w-4 h-4 text-[#0B4FB3] shrink-0" />
            <span>{{ title }}</span>
          </h2>
          <p v-if="subtitle" class="text-xs text-slate-400 mt-0.5 font-mono">
            {{ subtitle }}
          </p>
        </div>
        <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0">
          <slot name="actions" />
        </div>
      </slot>
    </template>

    <div class="overflow-x-auto">
      <table class="w-full table-auto border-collapse select-text">

        <thead class="sticky top-0 z-10 bg-[#1C2636] border-b border-[#2A3647]">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider whitespace-nowrap select-text border-r border-[#2A3647]/40 last:border-r-0"
              :class="[
                col.align === 'left' ? 'text-left' : col.align === 'right' ? 'text-right' : 'text-center',
                col.headerClass || ''
              ]"
              :style="col.width ? { width: col.width } : {}"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-[#2A3647]">

          <template v-if="loading">
            <tr v-for="n in skeletonRows" :key="`skeleton-${n}`" class="h-10">
              <td
                v-for="col in columns"
                :key="`sk-col-${col.key}`"
                class="px-3 py-2 text-center align-middle whitespace-nowrap border-r border-[#2A3647]/20 last:border-r-0"
              >
                <SkeletonBlock class="h-4 w-16 mx-auto rounded-sm" />
              </td>
            </tr>
          </template>

          <tr v-else-if="error" class="h-28">
            <td :colspan="columns.length" class="text-center py-4 px-3">
              <ErrorState :message="error" @retry="$emit('retry')" />
            </td>
          </tr>

          <tr v-else-if="!items || items.length === 0" class="h-28">
            <td :colspan="columns.length" class="text-center py-4 px-3">
              <slot name="empty">
                <EmptyState title="Nenhum registro encontrado" />
              </slot>
            </td>
          </tr>

          <template v-else>
            <tr
              v-for="(item, index) in items"
              :key="item.id || item.PK || index"
              class="h-10 even:bg-[#151D28] odd:bg-[#18212E] hover:bg-[#1F2B3D] transition-colors"
            >
              <td
                v-for="col in columns"
                :key="col.key"
                class="px-3 sm:px-4 py-2 align-middle whitespace-nowrap text-xs text-[#E6EBF2] select-text border-r border-[#2A3647]/30 last:border-r-0"
                :class="[
                  col.align === 'left' ? '!text-left' : col.align === 'right' ? '!text-right' : '!text-center',
                  col.cellClass || ''
                ]"
              >
                <slot
                  :name="`cell-${col.key}`"
                  :item="item"
                  :value="item[col.key]"
                  :index="index"
                >
                  {{ item[col.key] !== undefined && item[col.key] !== null ? item[col.key] : '-' }}
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <template #footer v-if="$slots.footer">
      <slot name="footer" />
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { Box } from 'lucide-vue-next'
import AppCard from './AppCard.vue'
import SkeletonBlock from './SkeletonBlock.vue'
import ErrorState from './ErrorState.vue'
import EmptyState from './EmptyState.vue'

export interface ColumnDefinition {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  width?: string
  headerClass?: string
  cellClass?: string
}

withDefaults(
  defineProps<{
    columns: ColumnDefinition[]
    items: Record<string, any>[]
    loading?: boolean
    error?: string | null
    title?: string
    subtitle?: string
    skeletonRows?: number
    emptyMessage?: string
  }>(),
  {
    loading: false,
    error: null,
    title: '',
    subtitle: '',
    skeletonRows: 5,
    emptyMessage: 'Nenhum item disponível no momento.'
  }
)

defineEmits<{
  (e: 'retry'): void
}>()
</script>
