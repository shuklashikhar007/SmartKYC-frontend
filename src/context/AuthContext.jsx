import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('kyc_user') || 'null') }
    catch { return null }
  })
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem('kyc_token')
    localStorage.removeItem('kyc_user')
    setUser(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('kyc_token')
    if (!token) { setLoading(false); return }
    authAPI.me()
      .then((r) => setUser(r.data))
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [logout])

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials)
    localStorage.setItem('kyc_token', data.token)
    localStorage.setItem('kyc_user',  JSON.stringify(data))
    setUser(data)
    return data
  }

  const register = async (payload) => {
    const { data } = await authAPI.register(payload)
    localStorage.setItem('kyc_token', data.token)
    localStorage.setItem('kyc_user',  JSON.stringify(data))
    setUser(data)
    return data
  }

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, logout,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}