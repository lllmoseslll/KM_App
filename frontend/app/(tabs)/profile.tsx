import React, { useState, useMemo } from 'react'
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  View,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/context/AuthContext'
import { useColors } from '@/hooks/useColors'
import { Colors } from '@/constants/theme'
import { updateProfile } from '@/services/api'

// Profile screen — view/edit personal details and read-only pregnancy info __Lizz
export default function ProfileScreen() {
  const { mother, logout, updateMother } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const c = useColors()
  const S = useMemo(() => makeStyles(c), [c])

  const [form, setForm] = useState({
    name: mother?.name ?? '',
    phoneNumber: mother?.phoneNumber ?? '',
    village: mother?.village ?? '',
    emergencyContact: mother?.emergencyContact ?? '',
    languagePreference: (mother?.languagePreference ?? 'English') as 'English' | 'Luganda',
  })

  // Save editable profile fields and update auth context __Lizz
  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await updateProfile(form)
      updateMother(updated)
      setEditing(false)
      Alert.alert('Saved', 'Your profile has been updated.')
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  // Confirm before clearing auth state and returning to login __Lizz
  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ])
  }

  return (
    <SafeAreaView style={S.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={S.scroll}>
        {/* Avatar and identity header __Lizz */}
        <View style={S.profileHeader}>
          <View style={S.avatar}>
            <Text style={S.avatarText}>
              {mother?.name?.charAt(0).toUpperCase() ?? 'M'}
            </Text>
          </View>
          <Text style={S.nameText}>{mother?.name}</Text>
          <Text style={S.patientId}>{mother?.patientId}</Text>
          <View style={S.riskBadge}>
            <Text style={S.riskText}>{mother?.currentRiskLevel ?? 'Low'} Risk</Text>
          </View>
        </View>

        {/* Read-only pregnancy info section __Lizz */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>Pregnancy Info</Text>
          <InfoRow S={S} c={c} icon='calendar-outline' label='LMP' value={mother?.lmp ? new Date(mother.lmp).toDateString() : '—'} />
          <InfoRow S={S} c={c} icon='heart-outline' label='Expected Due Date' value={mother?.edd ? new Date(mother.edd).toDateString() : '—'} />
          <InfoRow S={S} c={c} icon='fitness-outline' label='Gestational Week' value={`Week ${mother?.gestationalWeeks ?? 0}`} />
          <InfoRow S={S} c={c} icon='people-outline' label='Previous Pregnancies' value={String(mother?.previousPregnancies ?? 0)} />
        </View>

        {/* Editable personal details — toggled by pencil icon __Lizz */}
        <View style={S.section}>
          <View style={S.sectionHeaderRow}>
            <Text style={S.sectionTitle}>Personal Details</Text>
            {!editing && (
              <TouchableOpacity onPress={() => setEditing(true)}>
                <Ionicons name='pencil-outline' size={18} color={c.brand} />
              </TouchableOpacity>
            )}
          </View>

          {editing ? (
            <>
              <EditField S={S} c={c} label='Full Name' value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} />
              <EditField S={S} c={c} label='Phone Number' value={form.phoneNumber} onChangeText={v => setForm(p => ({ ...p, phoneNumber: v }))} keyboardType='phone-pad' />
              <EditField S={S} c={c} label='Village / Area' value={form.village} onChangeText={v => setForm(p => ({ ...p, village: v }))} />
              <EditField S={S} c={c} label='Emergency Contact' value={form.emergencyContact} onChangeText={v => setForm(p => ({ ...p, emergencyContact: v }))} keyboardType='phone-pad' />

              <Text style={S.label}>Language Preference</Text>
              <View style={S.langRow}>
                {(['English', 'Luganda'] as const).map(lang => (
                  <TouchableOpacity
                    key={lang}
                    style={[S.langBtn, form.languagePreference === lang && S.langBtnActive]}
                    onPress={() => setForm(p => ({ ...p, languagePreference: lang }))}
                  >
                    <Text style={[S.langBtnText, form.languagePreference === lang && S.langBtnTextActive]}>
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={S.editBtns}>
                <TouchableOpacity style={S.cancelBtn} onPress={() => setEditing(false)}>
                  <Text style={S.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[S.saveBtn, saving && S.saveBtnDisabled]} onPress={handleSave} disabled={saving}>
                  {saving ? <ActivityIndicator color={c.textOnBrand} size='small' /> : <Text style={S.saveBtnText}>Save Changes</Text>}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <InfoRow S={S} c={c} icon='call-outline' label='Phone' value={mother?.phoneNumber ?? '—'} />
              <InfoRow S={S} c={c} icon='location-outline' label='Village' value={mother?.village || '—'} />
              <InfoRow S={S} c={c} icon='alert-circle-outline' label='Emergency Contact' value={mother?.emergencyContact || '—'} />
              <InfoRow S={S} c={c} icon='language-outline' label='Language' value={mother?.languagePreference ?? 'English'} />
            </>
          )}
        </View>

        <TouchableOpacity style={S.logoutBtn} onPress={handleLogout}>
          <Ionicons name='log-out-outline' size={18} color={c.danger} />
          <Text style={S.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

// Read-only labelled row with leading Ionicon __Lizz
function InfoRow({
  S,
  c,
  icon,
  label,
  value,
}: {
  S: ReturnType<typeof makeStyles>
  c: Colors
  icon: React.ComponentProps<typeof Ionicons>['name']
  label: string
  value: string
}) {
  return (
    <View style={S.infoRow}>
      <Ionicons name={icon} size={16} color={c.textMuted} />
      <View style={S.infoText}>
        <Text style={S.infoLabel}>{label}</Text>
        <Text style={S.infoValue}>{value}</Text>
      </View>
    </View>
  )
}

// Labeled text input used in edit mode __Lizz
function EditField({
  S,
  c,
  label,
  ...props
}: {
  S: ReturnType<typeof makeStyles>
  c: Colors
  label: string
} & React.ComponentProps<typeof TextInput>) {
  return (
    <>
      <Text style={S.label}>{label}</Text>
      <TextInput style={S.input} placeholderTextColor={c.placeholder} {...props} />
    </>
  )
}

// Dynamic stylesheet — regenerated when colour scheme changes __Lizz
const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scroll: { padding: 20 },
    profileHeader: { alignItems: 'center', marginBottom: 24 },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: c.brand,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    avatarText: { fontSize: 30, fontWeight: '800', color: c.textOnBrand },
    nameText: { fontSize: 20, fontWeight: '700', color: c.text },
    patientId: { fontSize: 13, color: c.textMuted, marginTop: 4 },
    // Always green — risk is always displayed as a positive badge __Lizz
    riskBadge: { backgroundColor: c.greenBg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8 },
    riskText: { fontSize: 12, fontWeight: '600', color: c.green },
    section: {
      backgroundColor: c.surface,
      borderRadius: 14,
      padding: 16,
      marginBottom: 14,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: c.text, marginBottom: 12 },
    infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
    infoText: { flex: 1 },
    infoLabel: { fontSize: 11, color: c.textMuted, fontWeight: '600', textTransform: 'uppercase' },
    infoValue: { fontSize: 14, color: c.text, fontWeight: '500', marginTop: 2 },
    label: { fontSize: 13, fontWeight: '600', color: c.text, marginBottom: 6, marginTop: 8 },
    input: {
      backgroundColor: c.inputBg,
      borderWidth: 1,
      borderColor: c.inputBorder,
      padding: 12,
      borderRadius: 10,
      marginBottom: 4,
      fontSize: 15,
      color: c.text,
    },
    langRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
    langBtn: { flex: 1, borderWidth: 1, borderColor: c.inputBorder, borderRadius: 8, padding: 12, alignItems: 'center', backgroundColor: c.inputBg },
    langBtnActive: { backgroundColor: c.brandLight, borderColor: c.brand },
    langBtnText: { fontSize: 14, color: c.textSub, fontWeight: '500' },
    langBtnTextActive: { color: c.brand, fontWeight: '700' },
    editBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
    cancelBtn: { flex: 1, borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 14, alignItems: 'center' },
    cancelBtnText: { fontSize: 14, color: c.textSub, fontWeight: '600' },
    saveBtn: { flex: 1, backgroundColor: c.brand, borderRadius: 10, padding: 14, alignItems: 'center' },
    saveBtnDisabled: { opacity: 0.5 },
    saveBtnText: { fontSize: 14, color: c.textOnBrand, fontWeight: '700' },
    logoutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderColor: c.dangerBorder,
      borderRadius: 12,
      padding: 14,
      backgroundColor: c.dangerBg,
      marginTop: 4,
    },
    logoutText: { fontSize: 14, color: c.danger, fontWeight: '600' },
  })
