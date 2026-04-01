import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        localStorage.setItem('token', token)
        set({ user, token, isAuthenticated: true })
      },

      updateUser: (user) => set({ user }),

      logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        set({ user: null, token: null, isAuthenticated: false })
      },

      hasRole: (role) => {
        const { user } = get()
        if (!user?.roles) return false
        return user.roles.some(r => r.name === role)
      },

      hasAnyRole: (roles) => {
        const { user } = get()
        if (!user?.roles) return false
        return user.roles.some(r => roles.includes(r.name))
      },

      isAdmin:    () => get().hasRole('admin'),
      isCentral:  () => get().hasAnyRole(['admin', 'central']),
      isRegional: () => get().hasAnyRole(['admin', 'central', 'regional']),
      isEntreprise: () => get().hasRole('entreprise'),
    }),
    {
      name: 'ofppt-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
