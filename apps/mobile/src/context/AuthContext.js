/**
 * AuthContext for React Native & Expo Mobile App.
 * Manages live authenticated session with the shared backend API.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  getToken,
  saveToken,
  removeToken,
  saveCachedUser,
} from '../api/client'
import * as authApi from '../api/endpoints'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Validate session on app start
  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const token = await getToken()
        // If no token or mock token from previous dev runs, clear it
        if (!token || token.startsWith('mock_')) {
          await removeToken()
          if (isMounted) {
            setUser(null)
            setIsLoading(false)
          }
          return
        }

        // Validate token with live backend
        const res = await authApi.getMe()
        if (res.data?.user && isMounted) {
          setUser(res.data.user)
          await saveCachedUser(res.data.user)
        } else {
          await removeToken()
          if (isMounted) setUser(null)
        }
      } catch (err) {
        // If server rejected token or unreachable, clear session
        await removeToken()
        if (isMounted) setUser(null)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    })()

    return () => {
      isMounted = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password })
    const loggedUser = res.data?.user
    const token = res.data?.token
    if (token) await saveToken(token)
    if (loggedUser) {
      await saveCachedUser(loggedUser)
      setUser(loggedUser)
    }
    return loggedUser
  }, [])

  const register = useCallback(async (data) => {
    const res = await authApi.register(data)
    const newUser = res.data?.user
    const token = res.data?.token
    if (token) await saveToken(token)
    if (newUser) {
      await saveCachedUser(newUser)
      setUser(newUser)
    }
    return newUser
  }, [])

  const logout = useCallback(async () => {
    await removeToken()
    setUser(null)
  }, [])

  const role = user?.role || 'citizen'
  const isCitizen = role === 'citizen'
  const isWorker = role === 'field_worker'
  const isStaff = role === 'staff'
  const isAdmin = role === 'admin'

  const value = {
    user,
    role,
    isCitizen,
    isWorker,
    isStaff,
    isAdmin,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export default AuthContext
