<template>
  <div
    class="rounded-sm p-3.5 flex flex-col justify-between transition-all"
    :class="[cardStatusClass]"
  >
    <div>
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-xs font-mono text-slate-400">
            #{{ machine.id }}
          </span>

          <div class="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider" :class="statusTextColorClass">
            <span class="w-2 h-2 rounded-none shrink-0" :class="statusMarkerClass" />
            <span>{{ machine.status }}</span>
          </div>
        </div>

        <!-- Menu discreto de ações (...) -->
        <div class="relative" ref="dropdownRef">
          <button
            ref="triggerRef"
            type="button"
            @click.stop="toggleMenu"
            class="w-9 h-9 -mr-1.5 -mt-1.5 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-haspopup="menu"
            :aria-expanded="isMenuOpen"
            title="Mais opções"
            aria-label="Mais opções da máquina"
          >
            <MoreHorizontal class="w-4 h-4" />
          </button>

          <div
            v-if="isMenuOpen"
            role="menu"
            class="absolute right-0 top-full mt-1 w-32 bg-[#1C2636] border border-[#2A3647] rounded-sm py-1 shadow-xl z-20"
          >
            <button
              role="menuitem"
              type="button"
              @click="handleEdit"
              class="w-full px-3 py-2 text-xs font-mono uppercase tracking-wider text-left text-slate-200 hover:bg-[#2A3647] hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Pencil class="w-3.5 h-3.5 text-slate-400" />
              <span>Editar</span>
            </button>
            <button
              role="menuitem"
              type="button"
              @click="handleDelete"
              class="w-full px-3 py-2 text-xs font-mono uppercase tracking-wider text-left text-slate-200 hover:bg-red-950/50 hover:text-red-400 flex items-center gap-2 transition-colors cursor-pointer group"
            >
              <Trash2 class="w-3.5 h-3.5 text-slate-400 group-hover:text-red-400" />
              <span>Excluir</span>
            </button>
          </div>
        </div>
      </div>

      <h3 class="text-sm font-bold text-[#E6EBF2] font-sans mt-2 tracking-tight min-h-[2.25rem] flex items-center">
        {{ machine.name }}
      </h3>

      <div class="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#2A3647]/40">
        <div>
          <p class="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Produção/h
          </p>
          <p class="text-xs sm:text-sm font-mono font-bold tabular-nums text-[#E6EBF2] mt-0.5">
            {{ machine.producaoHora || '--' }}
          </p>
        </div>

        <div>
          <p class="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Eficiência
          </p>
          <p class="text-xs sm:text-sm font-mono font-bold tabular-nums text-[#E6EBF2] mt-0.5">
            {{ machine.eficienciaOEE || '--' }}
          </p>
        </div>
      </div>
    </div>

    <div class="border-t border-[#2A3647] pt-2 mt-2.5 flex items-center gap-1.5 text-xs text-slate-400">
      <component
        :is="footerIcon"
        class="w-3.5 h-3.5 shrink-0 text-slate-400"
      />
      <span class="truncate font-mono text-[11px]">{{ machine.extraInfo || 'Status operacional' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, type Component } from 'vue'
import {
  Clock,
  AlertTriangle,
  Wrench,
  RefreshCw,
  Pencil,
  Trash2,
  MoreHorizontal
} from 'lucide-vue-next'
import type { Machine } from '@/types/producao'

const props = defineProps<{
  machine: Machine
}>()

const emit = defineEmits<{
  (e: 'action', machine: Machine): void
  (e: 'edit', machine: Machine): void
  (e: 'delete', machine: Machine): void
}>()

const isMenuOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function handleEdit() {
  isMenuOpen.value = false
  emit('edit', props.machine)
}

function handleDelete() {
  isMenuOpen.value = false
  emit('delete', props.machine)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isMenuOpen.value) {
    isMenuOpen.value = false
    triggerRef.value?.focus()
  }
}

function handleClickOutside(e: MouseEvent) {
  if (
    isMenuOpen.value &&
    dropdownRef.value &&
    !dropdownRef.value.contains(e.target as Node)
  ) {
    isMenuOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleKeydown)
})

const cardStatusClass = computed(() => {
  switch (props.machine.status) {
    case 'Parada':
      return 'border-2 border-red-500 bg-red-950/25'
    case 'Manutenção':
    case 'Setup':
      return 'border-2 border-amber-500 bg-amber-950/25'
    case 'Operacional':
    default:
      return 'border border-[#2A3647] bg-[#18212E]'
  }
})

const statusTextColorClass = computed(() => {
  switch (props.machine.status) {
    case 'Operacional':
      return 'text-emerald-400'
    case 'Parada':
      return 'text-red-400'
    case 'Manutenção':
    case 'Setup':
      return 'text-amber-400'
    default:
      return 'text-slate-400'
  }
})

const statusMarkerClass = computed(() => {
  switch (props.machine.status) {
    case 'Operacional':
      return 'bg-emerald-400'
    case 'Parada':
      return 'bg-red-400'
    case 'Manutenção':
    case 'Setup':
      return 'bg-amber-400'
    default:
      return 'bg-slate-400'
  }
})

const footerIcon = computed<Component>(() => {
  switch (props.machine.status) {
    case 'Parada':
      return AlertTriangle
    case 'Manutenção':
      return Wrench
    case 'Setup':
      return RefreshCw
    case 'Operacional':
    default:
      return Clock
  }
})
</script>
