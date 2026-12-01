import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { User, AuthResponse } from '@/types'
import {
  loginUser,
  registerUser,
  logoutUser,
  getProfile,
} from '@/services/products'

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: {
    email: string
    username: string
    first_name: string
    last_name: string
    password: string
    phone?: string
  }) => Promise<void>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem('fshion_access_token')
    const savedUser = localStorage.getItem('fshion_user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem('fshion_user')
      }
      // Validate the saved session; the API interceptor refreshes expired
      // access tokens automatically or clears the session if refresh fails.
      getProfile()
        .then((response) => {
          setUser(response.data)
          localStorage.setItem('fshion_user', JSON.stringify(response.data))
        })
        .catch(() => {
          setUser(null)
          setToken(null)
          localStorage.removeItem('fshion_user')
          localStorage.removeItem('fshion_access_token')
          localStorage.removeItem('fshion_refresh_token')
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    try {
      const response = await getProfile()
      setUser(response.data)
      localStorage.setItem('fshion_user', JSON.stringify(response.data))
    } catch (error) {
      setUser(null)
      setToken(null)
      localStorage.removeItem('fshion_access_token')
      localStorage.removeItem('fshion_refresh_token')
      localStorage.removeItem('fshion_user')
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginUser({ email, password })
    const { user: userData, tokens } = response.data
    setUser(userData)
    setToken(tokens.access)
    localStorage.setItem('fshion_access_token', tokens.access)
    localStorage.setItem('fshion_refresh_token', tokens.refresh)
    localStorage.setItem('fshion_user', JSON.stringify(userData))
  }, [])

  const register = useCallback(async (data: {
    email: string
    username: string
    first_name: string
    last_name: string
    password: string
    phone?: string
  }) => {
    const response = await registerUser(data)
    const { user: userData, tokens } = response.data
    setUser(userData)
    setToken(tokens.access)
    localStorage.setItem('fshion_access_token', tokens.access)
    localStorage.setItem('fshion_refresh_token', tokens.refresh)
    localStorage.setItem('fshion_user', JSON.stringify(userData))
  }, [])

  const logout = useCallback(async () => {
    try {
      const refresh = localStorage.getItem('fshion_refresh_token')
      if (refresh) {
        await logoutUser({ refresh })
      }
    } catch {
      // ignore errors
    }
    setUser(null)
    setToken(null)
    localStorage.removeItem('fshion_access_token')
    localStorage.removeItem('fshion_refresh_token')
    localStorage.removeItem('fshion_user')
  }, [])

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      login,
      register,
      logout,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
