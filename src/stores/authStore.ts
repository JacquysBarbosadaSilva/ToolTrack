import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import type { User, LoginCredentials, UserRole } from '@/types/auth'
import { authService } from '@/services/auth.service'

function normalizeUserRole(raw?: string | null): UserRole {
  return String(raw || 'user').toLowerCase().trim() === 'admin' ? 'admin' : 'user'
}

function normalizeStoredUser(raw: string | null): User | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed) return null
    return {
      ...parsed,
      role: normalizeUserRole(parsed.role)
    }
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const storedToken = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')

  const token = ref<string | null>(storedToken)
  const user = ref<User | null>(normalizeStoredUser(storedUser))
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const credentials = reactive<LoginCredentials>({
    email: '',
    password: '',
    name: ''
  })

  const isAuthenticated = computed<boolean>(() => !!token.value)
  const isAdmin = computed<boolean>(() => user.value?.role === 'admin')

  async function login(payload: Partial<LoginCredentials> = credentials): Promise<void> {
    isLoading.value = true
    error.value = null

    try {
      const response = await authService.login({
        email: payload.email || '',
        password: payload.password || ''
      })

      const normalizedUser: User = {
        ...response.user,
        role: normalizeUserRole(response.user.role)
      }

      token.value = response.token
      user.value = normalizedUser

      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(normalizedUser))
    } catch (err: any) {
      error.value = err?.message || 'Erro ao realizar login'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchMe(): Promise<void> {
    if (!token.value) return
    try {
      const response = await authService.getMe()
      const normalizedUser: User = {
        ...response.user,
        role: normalizeUserRole(response.user.role)
      }
      user.value = normalizedUser
      localStorage.setItem('user', JSON.stringify(normalizedUser))
    } catch (_err) {
      logout()
    }
  }

  function logout(): void {
    user.value = null
    token.value = null
    error.value = null
    credentials.email = ''
    credentials.password = ''
    credentials.name = ''
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function clearError(): void {
    error.value = null
  }

  return {
    user,
    token,
    isLoading,
    error,
    credentials,
    isAuthenticated,
    isAdmin,
    login,
    fetchMe,
    logout,
    clearError
  }
})
