import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth as useClerkAuth } from '@clerk/clerk-react'
import { api, type AdminUser } from '@/api'

interface AuthContextValue {
  user: AdminUser | null
  isAdmin: boolean
  isPartner: boolean
  isEconomi: boolean
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, isLoaded, signOut: clerkSignOut } = useClerkAuth()
  const [user, setUser] = useState<AdminUser | null>(null)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      setUser(null)
      return
    }
    api
      .getMe()
      .then(setUser)
      .catch(() => setUser(null))
  }, [isSignedIn, isLoaded])

  const signOut = useCallback(() => {
    clerkSignOut()
    setUser(null)
  }, [clerkSignOut])

  const isAdmin = !!user && user.role === 'admin'
  const isPartner = !!user && user.role === 'partner'
  const isEconomi = !!user && user.role === 'economi'

  return (
    <AuthContext.Provider value={{ user, isAdmin, isPartner, isEconomi, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
