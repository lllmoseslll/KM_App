import { Stack } from 'expo-router'
import { useColors } from '@/hooks/useColors'

// Auth stack navigator — header and background adapt to system theme __Lizz
export default function AuthLayout() {
  const c = useColors()
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: c.header },
        headerTintColor: c.brand,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: c.background },
      }}
    />
  )
}
