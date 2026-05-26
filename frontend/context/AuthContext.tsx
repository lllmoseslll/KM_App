import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { MotherProfile } from '@/types'
import { setAuthToken } from '@/services/api'

interface AuthContextType {
  token: string | null
  mother: MotherProfile | null
  isLoading: boolean
  login: (token: string, mother: MotherProfile) => Promise<void>
  logout: () => Promise<void>
  updateMother: (data: Partial<MotherProfile>) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// Hook to access auth state — throws if used outside AuthProvider __Lizz
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [mother, setMother] = useState<MotherProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session from AsyncStorage on app launch __Lizz
  useEffect(() => {
    const restore = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('auth_token')
        const storedMother = await AsyncStorage.getItem('mother_profile')
        if (storedToken && storedMother) {
          setToken(storedToken)
          setMother(JSON.parse(storedMother))
          setAuthToken(storedToken)
        }
      } catch {
        // ignore storage errors
      } finally {
        setIsLoading(false)
      }
    }
    restore()
  }, [])

  // Persist token and profile to AsyncStorage on login __Lizz
  const login = async (newToken: string, newMother: MotherProfile) => {
    await AsyncStorage.setItem('auth_token', newToken)
    await AsyncStorage.setItem('mother_profile', JSON.stringify(newMother))
    setAuthToken(newToken)
    setToken(newToken)
    setMother(newMother)
  }

  // Clear all persisted auth state on logout __Lizz
  const logout = async () => {
    await AsyncStorage.removeItem('auth_token')
    await AsyncStorage.removeItem('mother_profile')
    setAuthToken(null)
    setToken(null)
    setMother(null)
  }

  // Merge partial updates into the cached mother profile without re-fetching __Lizz
  const updateMother = (data: Partial<MotherProfile>) => {
    if (!mother) return
    const updated = { ...mother, ...data }
    setMother(updated)
    AsyncStorage.setItem('mother_profile', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ token, mother, isLoading, login, logout, updateMother }}>
      {children}
    </AuthContext.Provider>
  )
}
