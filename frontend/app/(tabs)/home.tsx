import React, { useEffect, useState, useMemo } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/context/AuthContext'
import { useColors } from '@/hooks/useColors'
import { Colors } from '@/constants/theme'
import { getProfile, getAppointments } from '@/services/api'
import { Appointment } from '@/types'

// Home screen — gestational summary, next appointment, quick actions, health tip __Lizz
export default function HomeScreen() {
  const { mother, updateMother } = useAuth()
  const router = useRouter()
  const [nextAppt, setNextAppt] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const c = useColors()
  const S = useMemo(() => makeStyles(c), [c])

  // Fetch fresh profile and find the next scheduled appointment __Lizz
  const fetchData = async () => {
    try {
      const [profile, appointments] = await Promise.all([getProfile(), getAppointments()])
      updateMother({ gestationalWeeks: profile.gestationalWeeks })
      const upcoming = appointments.find(
        a => a.status === 'Scheduled' && new Date(a.scheduledDate) >= new Date(),
      )
      setNextAppt(upcoming || null)
    } catch {
      // silently fail — cached data still shows
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const daysUntil = (date: string) => {
    const diff = new Date(date).getTime() - Date.now()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const gestWeeks = mother?.gestationalWeeks ?? 0

  // Determine trimester label from gestational weeks __Lizz
  const trimester =
    gestWeeks <= 12 ? '1st Trimester' : gestWeeks <= 26 ? '2nd Trimester' : '3rd Trimester'

  return (
    <SafeAreaView style={S.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={S.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchData() }}
            tintColor={c.brand}
          />
        }
      >
        {/* Greeting banner — solid brand background __Lizz */}
        <View style={S.greeting}>
          <Text style={S.greetingText}>
            Hello, <Text style={S.name}>{mother?.name?.split(' ')[0] ?? 'Mama'}</Text>{' '}
            <Ionicons name='hand-right-outline' size={20} color='#ffffff' />
          </Text>
          {loading ? (
            <ActivityIndicator size='small' color='#ffffff' style={{ marginTop: 8 }} />
          ) : (
            <View style={S.gestBadge}>
              <Text style={S.gestText}>Week {gestWeeks} · {trimester}</Text>
            </View>
          )}
          <Text style={S.eddText}>
            Due Date: {mother?.edd ? new Date(mother.edd).toDateString() : '—'}
          </Text>
        </View>

        {/* Next ANC visit card __Lizz */}
        <View style={S.apptCard}>
          <View style={S.apptCardHeader}>
            <Ionicons name='calendar' size={20} color={c.brand} />
            <Text style={S.apptCardTitle}>Next ANC Visit</Text>
          </View>
          {loading ? (
            <ActivityIndicator color={c.brand} />
          ) : nextAppt ? (
            <>
              <Text style={S.apptVisit}>Visit #{nextAppt.visitNumber}</Text>
              <Text style={S.apptDate}>{new Date(nextAppt.scheduledDate).toDateString()}</Text>
              <View style={S.countdownBadge}>
                <Text style={S.countdownText}>
                  {daysUntil(nextAppt.scheduledDate) === 0
                    ? 'Today!'
                    : `${daysUntil(nextAppt.scheduledDate)} days away`}
                </Text>
              </View>
            </>
          ) : (
            <Text style={S.noAppt}>No upcoming appointments scheduled.</Text>
          )}
        </View>

        {/* Quick action buttons navigating to other tabs __Lizz */}
        <Text style={S.sectionTitle}>Quick Actions</Text>
        <View style={S.actionsRow}>
          <QuickAction S={S} c={c} icon='calendar-outline' label='ANC Schedule' onPress={() => router.push('/(tabs)/schedule')} />
          <QuickAction S={S} c={c} icon='person-outline' label='My Profile' onPress={() => router.push('/(tabs)/profile')} />
        </View>

        {/* Trimester-specific health tip — amber card __Lizz */}
        <View style={S.tipsCard}>
          <Text style={S.tipsTitle}>Health Tip</Text>
          <Text style={S.tipsText}>
            {gestWeeks < 12
              ? 'Take folic acid daily to support your baby\'s neural development in the first trimester.'
              : gestWeeks < 27
              ? 'Stay hydrated and eat iron-rich foods like beans and leafy greens to prevent anaemia.'
              : 'Practice light walking daily and attend all remaining ANC visits to monitor baby\'s position.'}
          </Text>
        </View>

        {/* Patient ID strip __Lizz */}
        <View style={S.idCard}>
          <Text style={S.idLabel}>Patient ID</Text>
          <Text style={S.idValue}>{mother?.patientId ?? '—'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

// Tappable quick-action button with icon and label __Lizz
function QuickAction({
  S,
  c,
  icon,
  label,
  onPress,
}: {
  S: ReturnType<typeof makeStyles>
  c: Colors
  icon: React.ComponentProps<typeof Ionicons>['name']
  label: string
  onPress: () => void
}) {
  return (
    <TouchableOpacity style={S.actionBtn} onPress={onPress}>
      <Ionicons name={icon} size={28} color={c.brand} />
      <Text style={S.actionLabel}>{label}</Text>
    </TouchableOpacity>
  )
}

// Dynamic stylesheet — regenerated when colour scheme changes __Lizz
const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scroll: { padding: 20 },
    greeting: {
      backgroundColor: c.brand,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    greetingText: { fontSize: 20, color: '#ffffff', fontWeight: '600' },
    name: { fontWeight: '800' },
    gestBadge: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      alignSelf: 'flex-start',
      marginTop: 8,
    },
    gestText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
    eddText: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 8 },
    apptCard: {
      backgroundColor: c.surface,
      borderRadius: 14,
      padding: 18,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    apptCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    apptCardTitle: { fontSize: 15, fontWeight: '700', color: c.text },
    apptVisit: { fontSize: 22, fontWeight: '800', color: c.brand },
    apptDate: { fontSize: 14, color: c.textSub, marginTop: 4 },
    countdownBadge: {
      backgroundColor: c.brandLight,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      alignSelf: 'flex-start',
      marginTop: 8,
    },
    countdownText: { color: c.brand, fontSize: 13, fontWeight: '600' },
    noAppt: { color: c.textMuted, fontSize: 14 },
    sectionTitle: { fontSize: 15, fontWeight: '700', color: c.text, marginBottom: 10 },
    actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    actionBtn: {
      flex: 1,
      backgroundColor: c.surface,
      borderRadius: 12,
      padding: 18,
      alignItems: 'center',
      gap: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 2,
    },
    actionLabel: { fontSize: 13, fontWeight: '600', color: c.text },
    // Amber health-tip card — intentionally keeps warm amber tone in both modes __Lizz
    tipsCard: {
      backgroundColor: c.amberBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderLeftWidth: 4,
      borderLeftColor: c.amber,
    },
    tipsTitle: { fontSize: 13, fontWeight: '700', color: c.amberText, marginBottom: 6 },
    tipsText: { fontSize: 13, color: c.amberTextStrong, lineHeight: 20 },
    idCard: {
      backgroundColor: c.surfaceAlt,
      borderRadius: 10,
      padding: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    idLabel: { fontSize: 12, color: c.textMuted, fontWeight: '600' },
    idValue: { fontSize: 13, color: c.text, fontWeight: '700' },
  })
