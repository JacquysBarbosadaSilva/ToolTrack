import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserAccount, NewUserPayload, UpdateUserPayload, UserRole } from '@/types/usuarios'
import { usersService } from '@/services/users.service'

function normalizeRole(role?: string): UserRole {
  return String(role || 'user').toLowerCase().trim() === 'admin' ? 'admin' : 'user'
}

export const useUsuariosStore = defineStore('usuarios', () => {
  const isLoading = ref<boolean>(false)
  const isSaving = ref<boolean>(false)
  const isDeleting = ref<boolean>(false)
  const error = ref<string | null>(null)
  const searchQuery = ref<string>('')
  const users = ref<UserAccount[]>([])

  const filteredUsers = computed<UserAccount[]>(() => {
    if (!searchQuery.value) return users.value
    const q = searchQuery.value.toLowerCase().trim()
    return users.value.filter((u) => {
      const matchName = (u.nome || u.name || '').toLowerCase().includes(q)
      const matchEmail = (u.email || '').toLowerCase().includes(q)
      const matchRole = (u.role || '').toLowerCase().includes(q)
      const matchCargo = (u.cargo || '').toLowerCase().includes(q)
      return matchName || matchEmail || matchRole || matchCargo
    })
  })

  async function fetchUsers(): Promise<void> {
    isLoading.value = true
    error.value = null
    try {
      const list = await usersService.listUsers()
      users.value = list.map((u) => ({
        ...u,
        role: normalizeRole(u.role)
      }))
    } catch (err: any) {
      error.value = err?.message || 'Falha ao buscar usuários no DynamoDB'
    } finally {
      isLoading.value = false
    }
  }

  async function addUser(payload: NewUserPayload): Promise<void> {
    isSaving.value = true
    error.value = null
    try {
      const userName = (payload.name || payload.nome || '').trim()
      const created = await usersService.createUser({
        name: userName,
        nome: userName,
        email: payload.email,
        password: payload.password,
        role: normalizeRole(payload.role),
        cargo: payload.cargo,
        departamento: payload.departamento,
        localizacao: payload.localizacao
      })
      users.value.unshift({
        ...created,
        role: normalizeRole(created.role)
      })
    } catch (err: any) {
      error.value = err?.message || 'Erro ao cadastrar usuário no DynamoDB'
      throw err
    } finally {
      isSaving.value = false
    }
  }

  async function updateUser(id: string, payload: UpdateUserPayload): Promise<void> {
    isSaving.value = true
    error.value = null
    try {
      const normalizedPayload: UpdateUserPayload = {
        ...payload,
        ...(payload.role ? { role: normalizeRole(payload.role) } : {})
      }
      const updated = await usersService.updateUser(id, normalizedPayload)
      const index = users.value.findIndex((u) => u.id === id)
      if (index !== -1) {
        users.value[index] = {
          ...users.value[index],
          ...updated,
          role: normalizeRole(updated.role || users.value[index].role)
        }
      }
    } catch (err: any) {
      error.value = err?.message || 'Erro ao atualizar usuário no DynamoDB'
      throw err
    } finally {
      isSaving.value = false
    }
  }

  async function deleteUser(id: string): Promise<void> {
    isDeleting.value = true
    error.value = null
    try {
      await usersService.deleteUser(id)
      users.value = users.value.filter((u) => u.id !== id)
    } catch (err: any) {
      error.value = err?.message || 'Erro ao remover usuário no DynamoDB'
      throw err
    } finally {
      isDeleting.value = false
    }
  }

  return {
    isLoading,
    isSaving,
    isDeleting,
    error,
    searchQuery,
    users,
    filteredUsers,
    fetchUsers,
    addUser,
    updateUser,
    deleteUser
  }
})
