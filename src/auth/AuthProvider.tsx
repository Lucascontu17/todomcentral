import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { api, isMockMode, type AdminUser } from '@/api'
import { setToken } from './token'
import { createMockToken, generateMockClerkId } from './mock'

export type CentralRole = 'admin' | 'partner' | 'economi'

interface AuthContextValue {
  user: AdminUser | null
  isAdmin: boolean
  isPartner: boolean
  isEconomi: boolean
  signIn: (role: CentralRole) => Promise<AdminUser>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const MOCK_NAMES: Record<CentralRole, { email: string; fullName: string }> = {
  admin: { email: 'admin@todomovil.com', fullName: 'Admin Central' },
  partner: { email: 'socio@todomovil.com', fullName: 'Socio 1' },
  economi: { email: 'economi@todomovil.com', fullName: 'Economía' },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)

  const signIn = useCallback(async (role: CentralRole) => {
    const clerkId = generateMockClerkId()
    const meta = MOCK_NAMES[role]
    const token = createMockToken({ clerkId, email: meta.email, firstName: meta.fullName, lastName: '' })
    setToken(token)

    if (isMockMode) {
      const mockUser: AdminUser = { id: clerkId, email: meta.email, fullName: meta.fullName, role }
      setUser(mockUser)
      return mockUser
    }

    const me = await api.getMe()
    setUser(me)
    return me
  }, [])

  const signOut = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: !!user && user.role === 'admin',
        isPartner: !!user && user.role === 'partner',
        isEconomi: !!user && user.role === 'economi',
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
