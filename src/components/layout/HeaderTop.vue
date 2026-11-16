<template>
  <header class="sticky top-0 z-30 flex items-center justify-between h-11 px-3 sm:px-4 bg-[#111B2E] border-b border-[#1E293B] text-[#E6EBF2]">

    <div class="flex items-center gap-3">

      <button
        type="button"
        id="btn-mobile-menu"
        class="p-1.5 text-slate-400 rounded-sm lg:hidden hover:text-white hover:bg-white/10 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        aria-label="Abrir menu de navegação"
        @click="$emit('toggleMobile')"
      >
        <Menu class="w-5 h-5" />
      </button>

      <div class="flex items-center gap-3">
        <h1 class="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
          {{ pageTitle }}
        </h1>
        <span class="hidden sm:inline text-slate-600">|</span>
        <p class="hidden sm:block text-[10px] font-mono text-slate-400 uppercase tracking-wide">
          ToolTrack • SCADA/MES
        </p>
      </div>
    </div>

    <div class="flex items-center gap-2 sm:gap-3">

      <div class="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 rounded-sm border border-emerald-500/30">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
        <span>Sistema Online</span>
      </div>

      <RouterLink
        to="/perfil"
        class="flex items-center gap-2 p-1 sm:px-2 sm:py-1 rounded-sm hover:bg-white/5 border border-transparent hover:border-[#1E293B] transition-colors"
        title="Ver meu perfil"
      >
        <div class="w-6 h-6 rounded-sm bg-[#0B4FB3] text-white flex items-center justify-center text-xs font-mono font-bold">
          {{ userInitials }}
        </div>
        <span class="hidden md:inline-block text-xs font-medium text-slate-300">
          {{ userName }}
        </span>
      </RouterLink>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Menu } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/authStore'

defineEmits<{
  (e: 'toggleMobile'): void
}>()

const route = useRoute()
const authStore = useAuthStore()

const pageTitle = computed(() => {
  switch (route.path) {
    case '/':
    case '/dashboard':
      return 'Dashboard Geral'
    case '/movimentacoes':
      return 'Histórico de Movimentações'
    case '/producao':
      return 'Controle de Produção'
    case '/perfil':
      return 'Perfil do Usuário'
    case '/usuarios':
      return 'Gerenciador de Usuários'
    default:
      return 'ToolTrack'
  }
})

const userName = computed(() => authStore.user?.nome || authStore.user?.name || authStore.credentials?.name || 'Administrador')
const userInitials = computed(() => {
  const name = userName.value.trim()
  if (!name) return 'AD'
  const parts = name.split(' ')
  return (parts[0][0] + (parts[1]?.[0] || parts[0][1] || '')).toUpperCase()
})
</script>
