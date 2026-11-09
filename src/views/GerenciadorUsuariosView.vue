<template>
  <div class="space-y-4 pb-10 anim-fade-up">

    <header class="pb-3 border-b border-[#2A3647]">
      <h1 class="text-xl sm:text-2xl font-bold font-mono uppercase tracking-wider text-[#E6EBF2]">
        Gerenciar Usuários
      </h1>
      <p class="text-xs text-slate-400 mt-0.5 font-sans">
        Gerencie o acesso e as funções do sistema.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">

      <div class="lg:col-span-5 xl:col-span-4">
        <AppCard padding-class="p-4 sm:p-5">

          <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 pb-2.5 border-b border-[#2A3647] mb-4">
            Adicionar novo usuário
          </h2>

          <form @submit.prevent="handleCreateUser" class="space-y-3.5">

            <div>
              <label for="new-user-name" class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Nome completo
              </label>
              <div class="relative">
                <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="new-user-name"
                  v-model="newUserForm.name"
                  type="text"
                  required
                  placeholder="Ex: Nome do Usuário"
                  class="w-full pl-10 pr-3.5 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label for="new-user-email" class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Email
              </label>
              <div class="relative">
                <Mail class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="new-user-email"
                  v-model="newUserForm.email"
                  type="email"
                  required
                  placeholder="exemplo@email.com"
                  class="w-full pl-10 pr-3.5 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label for="new-user-role" class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Cargo
              </label>
              <div class="relative">
                <IdCard class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="new-user-role"
                  v-model="newUserForm.role"
                  class="w-full pl-10 pr-8 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer font-sans"
                >
                  <option value="USER" class="bg-[#18212E] text-slate-200">Funcionário</option>
                  <option value="ADMIN" class="bg-[#18212E] text-slate-200">Admin</option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label for="new-user-password" class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Senha
              </label>
              <div class="relative">
                <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="new-user-password"
                  v-model="newUserForm.password"
                  type="password"
                  required
                  minlength="6"
                  placeholder="••••••••"
                  class="w-full pl-10 pr-3.5 py-2 text-xs font-mono text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
                />
              </div>
            </div>

            <div class="pt-1.5">
              <BaseButton
                type="submit"
                id="btn-save-user"
                :loading="isSaving"
                :disabled="isSaving"
                :icon="UserPlus"
                button-class="w-full"
              >
                Salvar Usuário
              </BaseButton>
            </div>
          </form>
        </AppCard>
      </div>

      <div class="lg:col-span-7 xl:col-span-8">
        <AppCard :no-padding="true" card-class="overflow-hidden">

          <div class="p-3 sm:p-4 border-b border-[#2A3647] flex items-center justify-between gap-3">
            <h2 class="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Usuários Cadastrados
            </h2>

            <div class="relative w-52 sm:w-64">
              <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="search-users-input"
                v-model="searchQuery"
                type="text"
                placeholder="Buscar usuários..."
                class="w-full pl-8 pr-3 py-1.5 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500 font-sans"
              />
            </div>
          </div>

          <div v-if="isLoading" class="p-4 space-y-3">
            <div v-for="n in 3" :key="`sk-user-${n}`" class="flex items-center justify-between py-2 border-b border-[#2A3647] last:border-0">
              <div class="flex items-center gap-3">
                <SkeletonBlock class="w-7 h-7 rounded-sm" />
                <div class="space-y-1.5">
                  <SkeletonBlock class="h-3.5 w-32 rounded-sm" />
                  <SkeletonBlock class="h-3 w-40 rounded-sm" />
                </div>
              </div>
              <SkeletonBlock class="h-4 w-16 rounded-sm" />
              <SkeletonBlock class="h-4 w-12 rounded-sm" />
              <div class="flex items-center gap-2">
                <SkeletonBlock class="h-5 w-12 rounded-sm" />
                <SkeletonBlock class="h-5 w-5 rounded-sm" />
              </div>
            </div>
          </div>

          <div v-else-if="error" class="p-4">
            <ErrorState :message="error" @retry="fetchUsers" />
          </div>

          <div v-else-if="filteredUsers.length === 0" class="p-4">
            <EmptyState title="Nenhum registro encontrado" />
          </div>

          <div v-else class="overflow-x-auto min-h-[220px]">
            <table class="w-full text-left select-text">
              <thead class="sticky top-0 bg-[#1C2636] border-b border-[#2A3647]">
                <tr class="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">
                  <th scope="col" class="py-2.5 px-4 text-left border-r border-[#2A3647]/40">USUÁRIO</th>
                  <th scope="col" class="py-2.5 px-3 text-center border-r border-[#2A3647]/40">Cargo</th>
                  <th scope="col" class="py-2.5 px-3 text-center border-r border-[#2A3647]/40">Status</th>
                  <th scope="col" class="py-2.5 px-4 text-center">Ações</th>
                </tr>
              </thead>

              <tbody class="divide-y divide-[#2A3647]">
                <tr
                  v-for="user in filteredUsers"
                  :key="user.id"
                  class="h-11 even:bg-[#151D28] odd:bg-[#18212E] hover:bg-[#1F2B3D] transition-colors"
                >

                  <td class="py-2.5 px-4 border-r border-[#2A3647]/30">
                    <div class="flex items-center gap-2.5">
                      <div
                        class="w-7 h-7 rounded-sm flex items-center justify-center font-bold text-xs select-none shrink-0 font-mono"
                        :class="user.role === 'ADMIN' || user.role === 'admin' ? 'bg-[#0B4FB3] text-white' : 'bg-slate-700 text-slate-200'"
                      >
                        {{ ((user.name || user.nome || 'U')[0]).toUpperCase() }}
                      </div>
                      <div class="min-w-0">
                        <p class="font-semibold text-xs text-[#E6EBF2] truncate font-sans">
                          {{ user.name || user.nome }}
                        </p>
                        <p class="text-[11px] font-mono text-slate-400 truncate">
                          {{ user.email }}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td class="py-2.5 px-3 text-center border-r border-[#2A3647]/30">
                    <span
                      class="inline-flex items-center justify-center px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold tracking-wider border"
                      :class="user.role === 'ADMIN' || user.role === 'admin' ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300' : 'bg-slate-700/20 border-slate-600/40 text-slate-300'"
                    >
                      {{ user.role.toUpperCase() }}
                    </span>
                  </td>

                  <td class="py-2.5 px-3 text-center border-r border-[#2A3647]/30">
                    <span class="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider" :class="user.status === 'Online' || user.ativo !== false ? 'text-emerald-400' : 'text-slate-400'">
                      <span
                        class="w-2 h-2 rounded-none shrink-0"
                        :class="user.status === 'Online' || user.ativo !== false ? 'bg-emerald-400' : 'bg-slate-400'"
                      ></span>
                      <span>{{ user.status || (user.ativo !== false ? 'Online' : 'Offline') }}</span>
                    </span>
                  </td>

                  <td class="py-2.5 px-4 text-center">
                    <div class="inline-flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        @click="openEditModal(user)"
                        class="w-7 h-7 rounded-sm border border-[#2A3647] bg-[#131B26] hover:bg-[#222E3F] text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                        title="Editar"
                        aria-label="Editar"
                      >
                        <Pencil class="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        @click="confirmDeleteUser(user)"
                        class="w-7 h-7 rounded-sm border border-[#2A3647] bg-[#131B26] hover:bg-red-950/40 hover:border-red-500/40 text-slate-400 hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                        title="Excluir"
                        aria-label="Excluir"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="py-2.5 border-t border-[#2A3647] text-center text-xs font-mono text-slate-400">
            Mostrando {{ filteredUsers.length }} de {{ users.length }} usuário(s)
          </div>
        </AppCard>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isEditModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
        @click.self="isEditModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm max-w-md w-full border border-[#2A3647] overflow-hidden">
          <div class="px-4 py-3 border-b border-[#2A3647] flex items-center justify-between">
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Editar Usuário
            </h3>
            <button
              type="button"
              @click="isEditModalOpen = false"
              class="w-7 h-7 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#222E3F] transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="handleSaveEditUser" class="p-4 space-y-3">

            <div>
              <label for="edit-user-name" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Nome completo *
              </label>
              <input
                id="edit-user-name"
                v-model="editForm.name"
                type="text"
                required
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div>
              <label for="edit-user-email" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Email *
              </label>
              <input
                id="edit-user-email"
                v-model="editForm.email"
                type="email"
                required
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div>
              <label for="edit-user-role" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Cargo *
              </label>
              <select
                id="edit-user-role"
                v-model="editForm.role"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all font-sans"
              >
                <option value="USER">Funcionário (USER)</option>
                <option value="ADMIN">Admin (ADMIN)</option>
              </select>
            </div>

            <div>
              <label for="edit-user-status" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Status *
              </label>
              <select
                id="edit-user-status"
                v-model="editForm.status"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all font-sans"
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div>
              <label for="edit-user-password" class="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Nova Senha (opcional)
              </label>
              <input
                id="edit-user-password"
                v-model="editForm.password"
                type="password"
                minlength="6"
                placeholder="Deixe em branco para não alterar"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-[#0B4FB3] focus:ring-1 focus:ring-[#0B4FB3] outline-none transition-all placeholder:text-slate-500"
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

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isDeleteModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
        @click.self="isDeleteModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm max-w-md w-full border border-[#2A3647] p-5 text-left anim-scale-in text-[#E6EBF2]">
          <div class="flex items-center gap-2 pb-2.5 border-b border-[#2A3647]">
            <AlertTriangle class="w-4 h-4 text-slate-300 shrink-0" />
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Excluir Usuário
            </h3>
          </div>

          <div class="py-4 space-y-2">
            <p class="text-xs text-slate-300 font-sans leading-relaxed">
              O usuário <strong class="text-[#E6EBF2] font-mono">{{ userToDelete?.name || userToDelete?.nome }}</strong> ({{ userToDelete?.email }}) e seus dados de acesso serão removidos permanentemente.
            </p>
            <p class="text-[11px] text-slate-400 font-mono">
              Esta ação não pode ser desfeita.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A3647]">
            <button
              type="button"
              @click="isDeleteModalOpen = false"
              class="h-11 px-4 text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white bg-[#131B26] hover:bg-[#1E293B] border border-[#2A3647] rounded-sm transition-colors cursor-pointer flex items-center justify-center"
            >
              Cancelar
            </button>

            <button
              type="button"
              :disabled="isDeleting"
              @click="handleExecuteDelete"
              class="h-11 px-4 text-xs font-mono uppercase tracking-wider font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-sm transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span v-if="isDeleting" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span v-else>Excluir</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  User,
  Mail,
  IdCard,
  ChevronDown,
  Lock,
  UserPlus,
  Search,
  X,
  AlertTriangle,
  Pencil,
  Trash2
} from 'lucide-vue-next'
import { AppCard, BaseButton, SkeletonBlock, ErrorState, EmptyState } from '@/components/ui'
import { useUsuariosStore } from '@/stores/usuariosStore'
import { showToast } from '@/services/toast'
import type { UserAccount, NewUserPayload, UpdateUserPayload } from '@/types/usuarios'

const usuariosStore = useUsuariosStore()
const { users, filteredUsers, isLoading, isSaving, isDeleting, error, searchQuery } = storeToRefs(usuariosStore)
const { fetchUsers, addUser, updateUser, deleteUser } = usuariosStore

const newUserForm = reactive<NewUserPayload>({
  name: '',
  email: '',
  role: 'USER',
  password: ''
})

const isEditModalOpen = ref(false)
const editingUserId = ref<string | null>(null)
const editForm = reactive<UpdateUserPayload>({
  name: '',
  email: '',
  role: 'USER',
  status: 'Online',
  password: ''
})

const isDeleteModalOpen = ref(false)
const userToDelete = ref<UserAccount | null>(null)

async function handleCreateUser() {
  if (!newUserForm.name || !newUserForm.email || !newUserForm.password) {
    showToast('Preencha todos os campos obrigatórios.', 'warning')
    return
  }
  if (newUserForm.password.length < 6) {
    showToast('A senha deve conter no mínimo 6 caracteres.', 'warning')
    return
  }
  try {
    await addUser({ ...newUserForm })
    newUserForm.name = ''
    newUserForm.email = ''
    newUserForm.role = 'USER'
    newUserForm.password = ''
    showToast('Usuário cadastrado com sucesso!')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao cadastrar usuário.')
  }
}

function openEditModal(user: UserAccount) {
  editingUserId.value = user.id
  editForm.name = user.name || user.nome || ''
  editForm.email = user.email
  editForm.role = (user.role || 'USER').toUpperCase() as any
  editForm.status = user.status || 'Online'
  editForm.password = ''
  isEditModalOpen.value = true
}

async function handleSaveEditUser() {
  if (!editingUserId.value) return
  if (!editForm.name || !editForm.email) {
    showToast('Nome e e-mail são obrigatórios.', 'warning')
    return
  }
  try {
    const payload: UpdateUserPayload = {
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
      status: editForm.status
    }
    if (editForm.password && editForm.password.trim().length >= 6) {
      payload.password = editForm.password.trim()
    }
    await updateUser(editingUserId.value, payload)
    isEditModalOpen.value = false
    editingUserId.value = null
    showToast('Usuário atualizado com sucesso!')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao atualizar usuário.')
  }
}

function confirmDeleteUser(user: UserAccount) {
  userToDelete.value = user
  isDeleteModalOpen.value = true
}

async function handleExecuteDelete() {
  if (!userToDelete.value) return
  try {
    await deleteUser(userToDelete.value.id)
    showToast(`Usuário ${userToDelete.value.name || userToDelete.value.nome} removido com sucesso!`)
    isDeleteModalOpen.value = false
    userToDelete.value = null
  } catch (err: any) {
    showToast(err?.message || 'Erro ao remover usuário.')
  }
}

onMounted(() => {
  fetchUsers()
})

onBeforeRouteLeave(() => {
  isEditModalOpen.value = false
  isDeleteModalOpen.value = false
  userToDelete.value = null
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
