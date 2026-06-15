import { createContext, useContext, useState, type ReactNode } from 'react'
import type { AuthUser } from '@/types'
import { login as mockLogin } from '@/mock/auth'
import { useMockStore } from '@/context/mock-store-context'

interface AuthContextType {
  user: AuthUser | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

function AuthProviderInner({ children }: { children: ReactNode }) {
  const { recordLogin } = useMockStore()
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('pupurrs_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = (username: string, password: string) => {
    const result = mockLogin(username, password)
    if (result) {
      setUser(result)
      localStorage.setItem('pupurrs_user', JSON.stringify(result))
      recordLogin(result.name, result.username)
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('pupurrs_user')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthProviderInner>{children}</AuthProviderInner>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
