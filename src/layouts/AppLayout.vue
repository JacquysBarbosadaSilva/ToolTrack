<template>

  <div class="flex h-screen w-full overflow-hidden bg-[#0F1620] font-sans text-[#E6EBF2]">

    <Transition
      enter-active-class="transition-opacity ease-out duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity ease-in duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-40 bg-slate-950/80 lg:hidden"
        aria-hidden="true"
        @click="isMobileMenuOpen = false"
      />
    </Transition>

    <aside
      :class="[
        'fixed lg:static inset-y-0 left-0 z-50 w-60 shrink-0 h-screen flex flex-col',
        'bg-[#111B2E] text-slate-300 border-r border-[#1E293B] select-none',
        'transition-transform duration-200 ease-in-out',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
      aria-label="Barra Lateral de Navegação"
    >

      <div class="h-14 px-4 flex items-center justify-between border-b border-[#1E293B] shrink-0">
        <router-link to="/" class="flex items-center gap-2.5 group focus:outline-hidden" title="ToolTrack Dashboard">
          <div class="relative flex items-center justify-center shrink-0">
            <img
              :src="logoImg"
              alt="ToolTrack Logo"
              class="w-10 h-10 object-contain select-none pointer-events-none"
            />
          </div>
          <div class="flex items-center min-w-0">
            <span class="font-mono font-bold text-base tracking-wider text-[#E6EBF2] uppercase">
              ToolTrack
            </span>
          </div>
        </router-link>

        <button
          type="button"
          class="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-sm transition-colors cursor-pointer"
          aria-label="Fechar menu"
          @click="isMobileMenuOpen = false"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <nav class="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">

        <router-link
          to="/"
          class="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white hover:bg-white/5 border-l-[3px] border-l-transparent transition-all"
          exact-active-class="!bg-white/10 !text-white !border-l-[#0B4FB3]"
          @click="isMobileMenuOpen = false"
        >
          <LayoutDashboard class="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </router-link>

        <router-link
          to="/producao"
          class="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white hover:bg-white/5 border-l-[3px] border-l-transparent transition-all"
          active-class="!bg-white/10 !text-white !border-l-[#0B4FB3]"
          @click="isMobileMenuOpen = false"
        >
          <Factory class="w-4 h-4 shrink-0" />
          <span>Produção</span>
        </router-link>

        <router-link
          to="/perfil"
          class="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white hover:bg-white/5 border-l-[3px] border-l-transparent transition-all"
          active-class="!bg-white/10 !text-white !border-l-[#0B4FB3]"
          @click="isMobileMenuOpen = false"
        >
          <User class="w-4 h-4 shrink-0" />
          <span>Perfil</span>
        </router-link>

        <router-link
          v-if="authStore.isAdmin"
          to="/usuarios"
          class="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white hover:bg-white/5 border-l-[3px] border-l-transparent transition-all"
          active-class="!bg-white/10 !text-white !border-l-[#0B4FB3]"
          @click="isMobileMenuOpen = false"
        >
          <Users class="w-4 h-4 shrink-0" />
          <span>Gerenciador de Usuários</span>
        </router-link>
      </nav>

      <div class="p-2.5 border-t border-[#1E293B] mt-auto shrink-0">
        <div v-if="authStore.user" class="px-2.5 py-1.5 mb-2 flex items-center gap-2 rounded-sm bg-white/5 border border-[#1E293B] text-xs text-slate-300">
          <div class="w-6 h-6 rounded-sm bg-[#0B4FB3] text-white flex items-center justify-center font-bold text-xs shrink-0 font-mono">
            {{ (authStore.user.nome || authStore.user.name || 'U').slice(0, 1).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-white font-semibold truncate text-xs">{{ authStore.user.nome || authStore.user.name }}</p>
            <p class="text-[10px] text-slate-400 truncate font-mono">{{ authStore.user.email }}</p>
          </div>
        </div>

        <button
          type="button"
          id="btn-logout"
          @click="handleLogout"
          class="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-slate-400 hover:text-white hover:bg-white/5 text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer"
        >
          <LogOut class="w-4 h-4 shrink-0" />
          <span>Sair</span>
        </button>
      </div>
    </aside>

    <main class="flex-1 min-w-0 h-screen overflow-y-auto flex flex-col">

      <header class="lg:hidden flex items-center justify-between h-12 px-4 bg-[#111B2E] text-white border-b border-[#1E293B] shrink-0 no-print">
        <div class="flex items-center gap-3">
          <button
            type="button"
            id="btn-mobile-menu"
            class="p-1.5 -ml-1 text-slate-300 hover:text-white rounded-sm hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Abrir menu de navegação"
            @click="isMobileMenuOpen = true"
          >
            <Menu class="w-5 h-5" />
          </button>
          <router-link to="/" class="flex items-center gap-2">
            <div class="relative flex items-center justify-center shrink-0">
              <img
                :src="logoImg"
                alt="ToolTrack Logo"
                class="w-8 h-8 object-contain select-none pointer-events-none"
              />
            </div>
            <span class="font-mono font-bold text-sm tracking-wider text-[#E6EBF2] uppercase">
              ToolTrack
            </span>
          </router-link>
        </div>

        <div v-if="authStore.user" class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-sm bg-[#0B4FB3] text-white flex items-center justify-center font-bold text-xs shrink-0 font-mono">
            {{ (authStore.user.nome || authStore.user.name || 'U').slice(0, 1).toUpperCase() }}
          </div>
        </div>
      </header>

      <div class="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-5 lg:p-6 space-y-4">

        <div v-if="$route.path === '/'" class="w-full no-print">
          <div class="relative w-full">
            <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              :value="dashboardStore.filters.search"
              @input="dashboardStore.handleSearchInput(($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Buscar no inventário..."
              class="w-full pl-10 pr-4 py-2 text-xs rounded-sm border border-[#2A3647] bg-[#131B26] text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500 font-sans"
            />
          </div>
        </div>

        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  Factory,
  User,
  Users,
  LogOut,
  Search,
  Menu,
  X
} from 'lucide-vue-next'
import logoImg from '@/assets/logo-borda-branca.png'
import { useAuthStore } from '@/stores/authStore'
import { useDashboardStore } from '@/stores/dashboardStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const dashboardStore = useDashboardStore()

const isMobileMenuOpen = ref(false)

watch(
  () => route.path,
  () => {
    isMobileMenuOpen.value = false
  }
)

onMounted(() => {
  if (authStore.isAuthenticated) {
    authStore.fetchMe()
  }
})

function handleLogout() {
  isMobileMenuOpen.value = false
  authStore.logout()
  router.push('/login')
}
</script>
