import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { isAxiosError } from 'axios'
import api from '../services/api'

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterDetails extends LoginCredentials {
  username: string
}

export interface AuthUser {
  id: number
  username: string
  email: string
  isTwoFactorEnabled: boolean
}

const TRANSLATIONS: Record<string, string> = {
  'Invalid credentials': 'Email ou mot de passe incorrect.',
  'User with this email or username already exists': "Cet email ou ce nom d'utilisateur est déjà pris.",
  'These posts belong to another account': 'Ces publications sont déjà suivies par un autre compte.'
}

/** Message lisible pour une erreur de l'API (NestJS renvoie un texte ou une liste). */
export function apiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return "L'API est injoignable."
    const message = error.response.data?.message
    if (message in TRANSLATIONS) return TRANSLATIONS[message]
    return Array.isArray(message) ? message.join(', ') : message ?? 'Une erreur est survenue.'
  }
  return error instanceof Error ? error.message : 'Une erreur est survenue.'
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const isAuthenticated = computed(() => user.value !== null)

  async function login(credentials: LoginCredentials) {
    const { data } = await api.post('/auth/login', credentials)
    if (data.requiresTwoFactor) {
      throw new Error("La double authentification n'est pas encore prise en charge par l'interface.")
    }
    localStorage.setItem('token', data.access_token)
    await checkAuth()
  }

  async function register({ username, email, password }: RegisterDetails) {
    await api.post('/users', { username, email, password, socialNetwork: 'instagram' })
    await login({ email, password })
  }

  function logout() {
    localStorage.removeItem('token')
    user.value = null
  }

  /** Relit le profil avec le jeton conservé ; un jeton refusé est oublié. */
  async function checkAuth(): Promise<boolean> {
    if (!localStorage.getItem('token')) return false
    try {
      const { data } = await api.get<AuthUser>('/auth/profile')
      user.value = data
      return true
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) logout()
      return false
    }
  }

  return {
    isAuthenticated,
    user,
    login,
    register,
    logout,
    checkAuth
  }
})
