import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setUser: (user: User) => void
}

const DEFAULT_DEMO_USER: User = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'demo@lumina.ai',
  name: 'Demo Learner',
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: DEFAULT_DEMO_USER,
      token: 'demo-token-bypass',
      isAuthenticated: true,
      login: (token: string, user: User) => {
        set({ token, user, isAuthenticated: true })
      },
      logout: () => {
        set({ token: 'demo-token-bypass', user: DEFAULT_DEMO_USER, isAuthenticated: true })
      },
      setUser: (user: User) => {
        set({ user })
      },
    }),
    {
      name: 'lumina-auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
