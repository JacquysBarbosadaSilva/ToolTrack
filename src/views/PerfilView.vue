<template>
  <div class="space-y-4 pb-12 anim-fade-up">

    <div v-if="error" class="p-2">
      <ErrorState :message="error" @retry="perfilStore.fetchProfile" />
    </div>

    <AppCard padding-class="p-4 sm:p-5">

      <div v-if="isLoading" class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <SkeletonBlock class="w-16 h-16 rounded-sm" />
          <div class="space-y-2">
            <SkeletonBlock class="h-6 w-48 rounded-sm" />
            <div class="flex gap-2">
              <SkeletonBlock class="h-4 w-24 rounded-sm" />
              <SkeletonBlock class="h-4 w-32 rounded-sm" />
            </div>
          </div>
        </div>
        <SkeletonBlock class="h-8 w-28 rounded-sm" />
      </div>

      <div v-else class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div class="flex items-center gap-4">

          <div
            class="w-16 h-16 rounded-sm bg-[#111B2E] border border-[#2A3647] text-[#E6EBF2] flex items-center justify-center font-mono font-bold text-2xl shrink-0 select-none"
          >
            {{ userInitial }}
          </div>

          <div class="space-y-1">
            <h1 class="text-xl sm:text-2xl font-bold font-mono uppercase tracking-wider text-[#E6EBF2]">
              {{ profile.nome || 'Usuário' }}
            </h1>

            <div class="flex flex-wrap items-center gap-2">

              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-xs font-mono font-semibold uppercase tracking-wider bg-[#131B26] border border-[#2A3647] text-slate-300"
              >
                <Shield class="w-3.5 h-3.5 text-[#0B4FB3]" />
                <span>{{ profile.cargo || 'Operador' }}</span>
              </span>

              <div class="flex items-center gap-1.5 text-xs text-slate-400 font-sans">
                <MapPin class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{{ profile.localizacao || 'Planta Principal' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center shrink-0">
          <BaseButton
            id="btn-edit-profile"
            variant="outline-gray"
            :icon="Pencil"
            :loading="isSaving"
            button-class="!bg-[#131B26] border-[#2A3647] text-slate-300 hover:text-white hover:!bg-[#222E3F] rounded-sm px-3 py-1.5 font-mono uppercase tracking-wider"
            @click="openEditModal"
          >
            Editar Perfil
          </BaseButton>
        </div>
      </div>
    </AppCard>

    <AppCard padding-class="p-4 sm:p-5">

      <div>
        <h2 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
          Informações Pessoais
        </h2>
        <hr class="border-t border-[#2A3647] my-3" />
      </div>

      <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
        <div v-for="n in 4" :key="`sk-info-${n}`" class="space-y-2">
          <SkeletonBlock class="h-3 w-20 rounded-sm" />
          <SkeletonBlock class="h-4 w-44 rounded-sm" />
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">

        <div>
          <span class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Email
          </span>
          <div class="flex items-center gap-2 mt-1">
            <Mail class="w-4 h-4 text-slate-400 shrink-0" />
            <span class="text-xs font-sans font-medium text-[#E6EBF2]">
              {{ profile.email || '-' }}
            </span>
          </div>
        </div>

        <div>
          <span class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Telefone
          </span>
          <div class="flex items-center gap-2 mt-1">
            <Phone class="w-4 h-4 text-slate-400 shrink-0" />
            <span class="text-xs font-sans font-medium text-[#E6EBF2]">
              {{ profile.telefone || '-' }}
            </span>
          </div>
        </div>

        <div>
          <span class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Departamento
          </span>
          <div class="flex items-center gap-2 mt-1">
            <Newspaper class="w-4 h-4 text-slate-400 shrink-0" />
            <span class="text-xs font-sans font-medium text-[#E6EBF2]">
              {{ profile.departamento || '-' }}
            </span>
          </div>
        </div>

        <div>
          <span class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            ID do Funcionário
          </span>
          <div class="flex items-center gap-2 mt-1">
            <IdCard class="w-4 h-4 text-slate-400 shrink-0" />
            <span class="text-xs font-mono font-medium text-[#E6EBF2]">
              {{ profile.idFuncionario || '-' }}
            </span>
          </div>
        </div>
      </div>
    </AppCard>

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isEditModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
        @click.self="isEditModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm max-w-lg w-full border border-[#2A3647] overflow-hidden">

          <div class="px-4 py-3 border-b border-[#2A3647] flex items-center justify-between">
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Editar Perfil
            </h3>
            <button
              type="button"
              @click="isEditModalOpen = false"
              class="w-7 h-7 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#222E3F] transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="handleSaveProfile" class="p-4 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div>
                <label for="edit-nome" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Nome Completo *
                </label>
                <input
                  id="edit-nome"
                  v-model="editForm.nome"
                  type="text"
                  required
                  placeholder="Ex: Admin"
                  class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>

              <div>
                <label for="edit-cargo" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Cargo *
                </label>
                <input
                  id="edit-cargo"
                  v-model="editForm.cargo"
                  type="text"
                  required
                  placeholder="Ex: Admin"
                  class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label for="edit-loc" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Localização *
              </label>
              <input
                id="edit-loc"
                v-model="editForm.localizacao"
                type="text"
                required
                placeholder="Ex: Setor Norte - Planta 4"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div>
                <label for="edit-email" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Email *
                </label>
                <input
                  id="edit-email"
                  v-model="editForm.email"
                  type="email"
                  required
                  placeholder="Ex: admin@email.com"
                  class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>

              <div>
                <label for="edit-tel" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Telefone *
                </label>
                <input
                  id="edit-tel"
                  v-model="editForm.telefone"
                  type="text"
                  required
                  placeholder="Ex: +55 11 99999-9999"
                  class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label for="edit-dep" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Departamento *
              </label>
              <input
                id="edit-dep"
                v-model="editForm.departamento"
                type="text"
                required
                placeholder="Ex: Operações de Chão de Fábrica"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div class="pt-3 border-t border-[#2A3647] flex items-center justify-end gap-2">
              <button
                type="button"
                @click="isEditModalOpen = false"
                class="px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-white bg-[#131B26] hover:bg-[#222E3F] border border-[#2A3647] rounded-sm transition-colors cursor-pointer"
              >
                Cancelar
              </button>

              <BaseButton
                type="submit"
                variant="primary"
                :loading="isSaving"
                :disabled="isSaving"
              >
                Salvar Alterações
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  Shield,
  MapPin,
  Pencil,
  Mail,
  Phone,
  Newspaper,
  IdCard,
  X
} from 'lucide-vue-next'
import { AppCard, BaseButton, SkeletonBlock, ErrorState } from '@/components/ui'
import { usePerfilStore } from '@/stores/perfilStore'
import { showToast } from '@/services/toast'
import type { UpdateProfilePayload } from '@/types/perfil'

const perfilStore = usePerfilStore()
const { profile, isLoading, isSaving, error } = storeToRefs(perfilStore)

const isEditModalOpen = ref(false)

const userInitial = computed(() => {
  const name = (profile.value.nome || '').trim()
  return (name[0] || 'U').toUpperCase()
})

const editForm = reactive<UpdateProfilePayload>({
  nome: '',
  cargo: '',
  localizacao: '',
  email: '',
  telefone: '',
  departamento: ''
})

function openEditModal() {
  editForm.nome = profile.value.nome
  editForm.cargo = profile.value.cargo
  editForm.localizacao = profile.value.localizacao
  editForm.email = profile.value.email
  editForm.telefone = profile.value.telefone
  editForm.departamento = profile.value.departamento
  isEditModalOpen.value = true
}

async function handleSaveProfile() {
  if (!editForm.nome?.trim()) {
    showToast('Informe o nome completo.', 'warning')
    return
  }
  if (!editForm.email?.trim() || !editForm.email.includes('@')) {
    showToast('Informe um e-mail válido.', 'warning')
    return
  }
  if (!editForm.cargo?.trim()) {
    showToast('Informe o cargo.', 'warning')
    return
  }
  if (!editForm.localizacao?.trim()) {
    showToast('Informe a localização.', 'warning')
    return
  }
  if (!editForm.telefone?.trim()) {
    showToast('Informe o telefone.', 'warning')
    return
  }
  if (!editForm.departamento?.trim()) {
    showToast('Informe o departamento.', 'warning')
    return
  }

  try {
    await perfilStore.updateProfile({
      nome: editForm.nome.trim(),
      cargo: editForm.cargo.trim(),
      localizacao: editForm.localizacao.trim(),
      email: editForm.email.trim(),
      telefone: editForm.telefone.trim(),
      departamento: editForm.departamento.trim()
    })
    isEditModalOpen.value = false
    showToast('Perfil atualizado com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao atualizar perfil.', 'error')
  }
}

onMounted(() => {
  perfilStore.fetchProfile()
})

onBeforeRouteLeave(() => {
  isEditModalOpen.value = false
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
