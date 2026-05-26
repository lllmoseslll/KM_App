import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/hooks/useColors'

// Tab navigator — all chrome colours adapt to system theme __Lizz
export default function TabsLayout() {
  const c = useColors()
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.brand,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: {
          backgroundColor: c.tabBar,
          borderTopColor: c.tabBarBorder,
          height: 60,
          paddingBottom: 8,
        },
        headerStyle: { backgroundColor: c.header },
        headerTintColor: c.brand,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name='home'
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name='home-outline' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='schedule'
        options={{
          title: 'ANC Schedule',
          tabBarIcon: ({ color, size }) => <Ionicons name='calendar-outline' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='profile'
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name='person-outline' size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}
