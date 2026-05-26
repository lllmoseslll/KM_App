import React, { useEffect, useState, useMemo } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/hooks/useColors'
import { Colors } from '@/constants/theme'
import { getAppointments } from '@/services/api'
import { Appointment } from '@/types'

// WHO-recommended ANC visit schedule labels by visit number __Lizz
const VISIT_LABELS: Record<number, string> = {
  1: 'First Visit (Week 12)',
  2: 'Second Visit (Week 20)',
  3: 'Third Visit (Week 26)',
  4: 'Fourth Visit (Week 30)',
  5: 'Fifth Visit (Week 34)',
  6: 'Sixth Visit (Week 36)',
  7: 'Seventh Visit (Week 38)',
  8: 'Eighth Visit (Week 40)',
}

// ANC schedule screen — shows all 8 generated appointments with live status __Lizz
export default function ScheduleScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const c = useColors()
  const S = useMemo(() => makeStyles(c), [c])

  const fetchAppointments = async () => {
    try {
      const data = await getAppointments()
      setAppointments(data)
    } catch {
      // silently fail
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  // Aggregate counts for the summary chips __Lizz
  const attended = appointments.filter(a => a.status === 'Attended').length
  const missed = appointments.filter(a => a.status === 'Missed').length
  const upcoming = appointments.filter(a => a.status === 'Scheduled').length

  return (
    <SafeAreaView style={S.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={S.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchAppointments() }}
            tintColor={c.brand}
          />
        }
      >
        {/* Summary chips — attended / upcoming / missed counts __Lizz */}
        <View style={S.statsRow}>
          <StatChip label='Attended' count={attended} textColor={c.green} bg={c.greenBg} />
          <StatChip label='Upcoming' count={upcoming} textColor={c.blue} bg={c.blueBg} />
          <StatChip label='Missed' count={missed} textColor={c.red} bg={c.redBg} />
        </View>

        {loading ? (
          <ActivityIndicator size='large' color={c.brand} style={{ marginTop: 40 }} />
        ) : (
          appointments.map(appt => (
            <AppointmentCard key={appt._id} appointment={appt} S={S} c={c} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

// Coloured summary chip for a single status category __Lizz
function StatChip({
  label,
  count,
  textColor,
  bg,
}: {
  label: string
  count: number
  textColor: string
  bg: string
}) {
  return (
    <View style={[baseChip.chip, { backgroundColor: bg }]}>
      <Text style={[baseChip.count, { color: textColor }]}>{count}</Text>
      <Text style={[baseChip.label, { color: textColor }]}>{label}</Text>
    </View>
  )
}

const baseChip = StyleSheet.create({
  chip: { flex: 1, borderRadius: 10, padding: 12, alignItems: 'center' },
  count: { fontSize: 22, fontWeight: '800' },
  label: { fontSize: 11, fontWeight: '600', marginTop: 2 },
})

// Individual appointment card — derives icon and colours from status __Lizz
function AppointmentCard({
  appointment,
  S,
  c,
}: {
  appointment: Appointment
  S: ReturnType<typeof makeStyles>
  c: Colors
}) {
  const { status, visitNumber, scheduledDate, notes } = appointment
  const isPast = new Date(scheduledDate) < new Date()

  const scheduledIcon: 'alert-circle' | 'time-outline' = isPast ? 'alert-circle' : 'time-outline'
  const statusConfig = {
    Attended: { icon: 'checkmark-circle' as const, color: c.green, bg: c.greenBg, label: 'Attended' },
    Missed: { icon: 'close-circle' as const, color: c.red, bg: c.redBg, label: 'Missed' },
    Scheduled: {
      icon: scheduledIcon,
      color: isPast ? c.amber : c.blue,
      bg: isPast ? c.amberBg : c.blueBg,
      label: isPast ? 'Overdue' : 'Upcoming',
    },
  }

  const cfg = statusConfig[status]

  return (
    <View style={[S.card, { borderLeftColor: cfg.color }]}>
      <View style={S.cardHeader}>
        <View style={S.visitInfo}>
          <Text style={S.visitNum}>Visit #{visitNumber}</Text>
          <Text style={S.visitLabel}>{VISIT_LABELS[visitNumber]}</Text>
        </View>
        <View style={[S.statusBadge, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={14} color={cfg.color} />
          <Text style={[S.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      {/* Date row — Ionicons instead of emoji __Lizz */}
      <View style={S.infoRow}>
        <Ionicons name='calendar-outline' size={13} color={c.textMuted} />
        <Text style={S.dateText}>{new Date(scheduledDate).toDateString()}</Text>
      </View>

      {/* Notes row — Ionicons instead of emoji __Lizz */}
      {notes ? (
        <View style={S.infoRow}>
          <Ionicons name='document-text-outline' size={13} color={c.textMuted} />
          <Text style={S.notesText}>{notes}</Text>
        </View>
      ) : null}
    </View>
  )
}

// Dynamic stylesheet — regenerated when colour scheme changes __Lizz
const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scroll: { padding: 16 },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    card: {
      backgroundColor: c.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 10,
      borderLeftWidth: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
    visitInfo: { flex: 1 },
    visitNum: { fontSize: 16, fontWeight: '700', color: c.text },
    visitLabel: { fontSize: 12, color: c.textMuted, marginTop: 2 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    statusText: { fontSize: 12, fontWeight: '600' },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    dateText: { fontSize: 13, color: c.textSub },
    notesText: { fontSize: 12, color: c.textMuted, fontStyle: 'italic', flex: 1 },
  })
