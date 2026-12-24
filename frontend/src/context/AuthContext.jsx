import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi } from '../api'
import { tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)       // the logged-in user, or null
  const [loading, setLoading] = useState(true) // true while we check an old login

  // when the page opens: if tokens are saved, ask the backend who we are
  useEffect(() => {
    if (!tokenStore.get()) {
      setLoading(false)
      return
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [])

  // the axios client announces this when the refresh token has expired
  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('nb:logout', onLogout)
    return () => window.removeEventListener('nb:logout', onLogout)
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await authApi.login({ email, password })
    tokenStore.set(result.tokens)
    setUser(result.user)
    return result.user
  }, [])

  const signup = useCallback((body) => authApi.signup(body), [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // even if the server says no, we still log out here
    }
    tokenStore.clear()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
