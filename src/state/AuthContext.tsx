import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { refreshSession, setAccessToken, setSessionExpiredHandler, setSessionHint } from '../services/api'
import { authService } from '../services/services'
import type { AuthResponse, User } from '../types'

interface AuthState { user: User | null; loading: boolean; login: (body: { email: string; password: string }) => Promise<User>; googleLogin: (credential: string) => Promise<User>; verifyEmail: (body: { email: string; code: string }) => Promise<User>; register: (body: Record<string, unknown>) => Promise<void>; logout: () => Promise<void>; refreshUser: () => Promise<void> }
const Context = createContext<AuthState | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true)
  const apply = useCallback((data: AuthResponse) => { setAccessToken(data.accessToken); setSessionHint(true); setUser(data.user); return data.user }, [])
  const clear = useCallback(() => { setAccessToken(null); setSessionHint(false); setUser(null) }, [])
  useEffect(() => {
    setSessionExpiredHandler(clear)
    const onRefresh = (event: Event) => apply((event as CustomEvent<AuthResponse>).detail)
    window.addEventListener('session-refreshed', onRefresh)
    refreshSession().then(data => { if (data) apply(data) }).finally(() => setLoading(false))
    return () => { setSessionExpiredHandler(null); window.removeEventListener('session-refreshed', onRefresh) }
  }, [apply, clear])
  const value = useMemo<AuthState>(() => ({ user, loading,
    login: async body => apply(await authService.login(body)),
    googleLogin: async credential => apply(await authService.googleLogin(credential)),
    verifyEmail: async body => apply(await authService.verifyEmail(body)),
    register: async body => { await authService.register(body) },
    logout: async () => { try { await authService.logout() } finally { clear() } },
    refreshUser: async () => { const data = await authService.me(); setUser(data) },
  }), [user, loading, apply, clear])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useAuth() { const value = useContext(Context); if (!value) throw new Error('useAuth deve ser utilizado dentro de AuthProvider'); return value }
