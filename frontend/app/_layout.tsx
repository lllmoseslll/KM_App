import { useEffect } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { useColors } from '@/hooks/useColors'

// Redirect to login or home based on stored auth token __Lizz
function AuthGate() {
  const { token, isLoading } = useAuth()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    const inAuth = segments[0] === '(auth)'
    if (!token && !inAuth) {
      router.replace('/(auth)/login')
    } else if (token && inAuth) {
      router.replace('/(tabs)/home')
    }
  }, [token, isLoading, segments])

  return <Slot />
}

// Root layout — wraps app in auth context and sets status bar style __Lizz
export default function RootLayout() {
  const c = useColors()
  return (
    <AuthProvider>
      <StatusBar style={c.statusBar} />
      <AuthGate />
    </AuthProvider>
  )
}
