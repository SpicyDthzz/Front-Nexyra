import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Usuario {
  id: number
  nombre: string
  email: string
  roles: string[]
}

interface AuthState {
  token: string | null
  usuario: Usuario | null
  isAuthenticated: boolean
  isAdmin: boolean

  setAuth: (token: string, usuario: Usuario) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      usuario: null,
      isAuthenticated: false,
      isAdmin: false,

      setAuth: (token, usuario) =>
        set({
          token,
          usuario,
          isAuthenticated: true,
          isAdmin: usuario.roles.includes('ROLE_ADMIN'),
        }),

      logout: () =>
        set({
          token: null,
          usuario: null,
          isAuthenticated: false,
          isAdmin: false,
        }),
    }),
    {
      name: 'spicytechzz-auth', // clave en localStorage
    }
  )
)
