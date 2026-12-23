import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { api, type AdminUser } from '@/api'
import { setToken } from './token'
import { createMockToken, generateMockClerkId } from './mock'

const isMock = import.meta.env.VITE_API_MODE === 'mock'

interface AuthContextValue {
  user: AdminUser | null
  isAdmin: boolean
  signIn: () => Promise<AdminUser>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)

  const signIn = useCallback(async () => {
    const clerkId = generateMockClerkId()
    const token = createMockToken({ clerkId, email: 'admin@todomovil.com', firstName: 'Admin', lastName: 'Central' })
    setToken(token)

    if (isMock) {
      const admin: AdminUser = { id: clerkId, email: 'admin@todomovil.com', fullName: 'Admin Central', role: 'admin' }
      setUser(admin)
      return admin
    }

    const me = await api.getMe()
    if (me.role !== 'admin') throw new Error('No tenés permisos de administrador')
    setUser(me)
    return me
  }, [])

  const signOut = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAdmin: !!user && user.role === 'admin', signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
