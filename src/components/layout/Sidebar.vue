<template>
  <div>

    <Transition
      enter-active-class="transition-opacity ease-linear duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity ease-linear duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpenMobile"
        class="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs lg:hidden"
        aria-hidden="true"
        @click="$emit('closeMobile')"
      />
    </Transition>

    <aside
      :class="[

        'fixed top-0 bottom-0 left-0 z-50 flex flex-col',
        'bg-[#111B2E] text-slate-300 border-r border-[#1E293B] select-none',
        'transition-all duration-200 ease-in-out',

        isCollapsed ? 'lg:w-16' : 'lg:w-56',
        'w-56',

        isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
      aria-label="Barra Lateral de Navegação"
    >

      <div
        class="flex items-center justify-between h-14 px-3 border-b border-[#1E293B] shrink-0"
        :class="{ 'lg:justify-center': isCollapsed }"
      >
        <RouterLink
          to="/"
          class="flex items-center gap-2 group focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm p-1"
          @click="handleNavClick"
        >
          <SidebarLogo :collapsed="isCollapsed" />
        </RouterLink>

        <button
          type="button"
          class="p-1.5 text-slate-400 rounded-sm lg:hidden hover:text-white hover:bg-white/10 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          aria-label="Fechar menu"
          @click="$emit('closeMobile')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <nav class="flex-1 px-2 py-3 space-y-1 overflow-y-auto overflow-x-hidden">
        <div v-if="!isCollapsed" class="px-2 pb-1 text-[10px] font-mono font-semibold tracking-wider text-slate-400 uppercase">
          Menu Principal
        </div>

        <RouterLink
          v-for="item in menuItems"
          :key="item.to"
          :to="item.to"
          v-slot="{ isActive, isExactActive, navigate }"
          custom
        >
          <button
            type="button"
            :id="`nav-link-${item.name}`"
            :class="[
              'group relative flex items-center w-full rounded-sm transition-all duration-150 text-left font-mono uppercase tracking-wider font-semibold text-xs',
              isCollapsed ? 'justify-center px-0 py-2.5' : 'px-2.5 py-2 gap-2.5',
              isItemActive(item, isActive, isExactActive)
                ? 'bg-white/10 text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            ]"
            :aria-current="isItemActive(item, isActive, isExactActive) ? 'page' : undefined"
            @click="(e) => { navigate(e); handleNavClick(); }"
          >

            <span
              v-if="isItemActive(item, isActive, isExactActive)"
              class="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0B4FB3]"
              aria-hidden="true"
            />

            <component
              :is="item.icon"
              :class="[
                'w-4 h-4 shrink-0 transition-transform duration-150',
                isItemActive(item, isActive, isExactActive)
                  ? 'text-blue-400'
                  : 'text-slate-400 group-hover:text-slate-200'
              ]"
            />

            <span
              v-if="!isCollapsed"
              class="truncate flex-1 tracking-wider"
            >
              {{ item.label }}
            </span>

            <span
              v-if="!isCollapsed && item.badge"
              class="px-1.5 py-0.2 text-[10px] font-mono font-semibold rounded-sm bg-blue-500/20 text-blue-300 border border-blue-500/30"
            >
              {{ item.badge }}
            </span>

            <div
              v-if="isCollapsed"
              class="absolute left-full ml-2 px-2 py-1 bg-[#18212E] text-white text-xs font-mono uppercase tracking-wider rounded-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 border border-[#2A3647] hidden lg:block"
            >
              {{ item.label }}
            </div>
          </button>
        </RouterLink>
      </nav>

      <div class="hidden lg:flex px-2 py-1.5 border-t border-[#1E293B]">
        <button
          type="button"
          id="btn-toggle-sidebar"
          class="flex items-center w-full gap-2.5 px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-slate-400 rounded-sm hover:text-white hover:bg-white/5 transition-colors"
          :class="{ 'justify-center': isCollapsed }"
          :title="isCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'"
          @click="$emit('update:isCollapsed', !isCollapsed)"
        >
          <ChevronRight v-if="isCollapsed" class="w-4 h-4 text-slate-300" />
          <ChevronLeft v-else class="w-4 h-4 text-slate-300" />
          <span v-if="!isCollapsed">Recolher menu</span>
        </button>
      </div>

      <div class="p-2 border-t border-[#1E293B] bg-[#111B2E] shrink-0">

        <div
          class="flex items-center gap-2 p-1.5 rounded-sm mb-1 bg-white/5 border border-[#1E293B] hover:bg-white/10 transition-colors"
          :class="{ 'justify-center': isCollapsed }"
        >

          <div class="relative flex items-center justify-center w-7 h-7 rounded-sm bg-[#0B4FB3] text-white font-mono font-bold text-xs shrink-0">
            <span>{{ userInitials }}</span>
            <span class="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-[#111B2E]"></span>
          </div>

          <div v-if="!isCollapsed" class="flex flex-col min-w-0 flex-1">
            <span class="text-xs font-semibold text-white truncate font-sans">
              {{ userName }}
            </span>
            <span class="text-[10px] text-slate-400 truncate font-mono">
              {{ userRole }}
            </span>
          </div>
        </div>

        <button
          type="button"
          id="btn-sidebar-logout"
          class="group relative flex items-center w-full rounded-sm transition-all duration-150 text-left font-mono uppercase tracking-wider font-semibold text-xs text-slate-400 hover:text-red-400 hover:bg-white/5"
          :class="isCollapsed ? 'justify-center p-2' : 'px-2.5 py-1.5 gap-2.5'"
          title="Encerrar sessão"
          @click="handleLogout"
        >
          <LogOut class="w-4 h-4 shrink-0 transition-transform duration-150" />
          <span v-if="!isCollapsed" class="font-semibold tracking-wider">
            Sair
          </span>

          <div
            v-if="isCollapsed"
            class="absolute left-full ml-2 px-2 py-1 bg-[#18212E] text-red-300 text-xs font-mono uppercase tracking-wider rounded-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 border border-red-500/30 hidden lg:block"
          >
            Sair
          </div>
        </button>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Factory,
  User,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-vue-next'
import SidebarLogo from './SidebarLogo.vue'
import { useAuthStore } from '@/stores/authStore'
import type { NavigationItem } from '@/types/navigation'

const props = defineProps<{
  isCollapsed: boolean
  isOpenMobile: boolean
}>()

const emit = defineEmits<{
  (e: 'update:isCollapsed', value: boolean): void
  (e: 'update:isOpenMobile', value: boolean): void
  (e: 'closeMobile'): void
}>()

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const menuItems: NavigationItem[] = [
  {
    name: 'dashboard',
    label: 'Dashboard',
    to: '/',
    icon: LayoutDashboard,
    exact: true
  },
  {
    name: 'movimentacoes',
    label: 'Movimentações',
    to: '/movimentacoes',
    icon: ArrowLeftRight
  },
  {
    name: 'producao',
    label: 'Produção',
    to: '/producao',
    icon: Factory
  },
  {
    name: 'perfil',
    label: 'Perfil',
    to: '/perfil',
    icon: User
  },
  {
    name: 'usuarios',
    label: 'Gerenciador de Usuários',
    to: '/usuarios',
    icon: Users
  }
]

function isItemActive(item: NavigationItem, isActive: boolean, isExactActive: boolean): boolean {
  if (item.exact || item.to === '/') {
    return route.path === '/' || route.path === '/dashboard'
  }
  return route.path.startsWith(item.to)
}

function handleNavClick() {
  emit('closeMobile')
}

const userName = computed(() => {
  return authStore.user?.nome || authStore.user?.name || authStore.credentials?.name || 'Administrador'
})

const userRole = computed(() => {
  const role = authStore.user?.role
  if (!role) return 'Administrador'
  return role === 'admin' ? 'Administrador' : 'Operador'
})

const userInitials = computed(() => {
  const name = userName.value.trim()
  if (!name) return 'TT'
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
})

function handleLogout() {
  emit('closeMobile')
  authStore.logout()
  router.push('/login')
}
</script>
