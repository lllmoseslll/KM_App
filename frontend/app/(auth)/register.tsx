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
import { Stack, useRouter } from 'expo-router'
import { useAuth } from '@/context/AuthContext'
import { useColors } from '@/hooks/useColors'
import { Colors } from '@/constants/theme'
import { registerMother } from '@/services/api'
import { RegistrationFormData } from '@/types'

const EMPTY_FORM: RegistrationFormData = {
  name: '',
  email: '',
  phone: '',
  password: '',
  age: '',
  lmp: '',
  previousPregnancies: '0',
  village: '',
  languagePreference: 'English',
  emergencyContact: '',
}

// Mother registration screen — collects demographic and pregnancy info __Lizz
export default function RegisterScreen() {
  const [form, setForm] = useState<RegistrationFormData>(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()
  const c = useColors()
  const S = useMemo(() => makeStyles(c), [c])

  const update = (key: keyof RegistrationFormData, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }))

  // Submit registration, show success alert with EDD, then enter app __Lizz
  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.password || !form.age || !form.lmp) {
      Alert.alert('Incomplete', 'Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      const data = await registerMother(form)
      if (data.success) {
        const dateString = new Date(data.edd).toDateString()
        Alert.alert(
          'Profile Created',
          `Welcome! Patient ID: ${data.patientId}\nExpected Due Date: ${dateString}\n\nA welcome email has been sent.`,
          [
            {
              text: 'Enter Portal',
              onPress: async () => {
                await login(data.token, data.mother)
                router.replace('/(tabs)/home')
              },
            },
          ],
        )
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Check your connection.'
      Alert.alert('Error', msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={S.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Create Profile' }} />
      <ScrollView contentContainerStyle={S.scroll} keyboardShouldPersistTaps='handled'>
        <View style={S.header}>
          <Text style={S.title}>Kiswa Health Centre</Text>
          <Text style={S.tagline}>Intelligent Maternal Care</Text>
        </View>

        <View style={S.card}>
          <Field S={S} c={c} label='Full Name *' placeholder='e.g., Akello Sarah' value={form.name} onChangeText={v => update('name', v)} />
          <Field S={S} c={c} label='Email *' placeholder='your@email.com' value={form.email} onChangeText={v => update('email', v)} keyboardType='email-address' autoCapitalize='none' />
          <Field S={S} c={c} label='Phone Number *' placeholder='e.g., 0770000000' value={form.phone} onChangeText={v => update('phone', v)} keyboardType='phone-pad' />
          <Field S={S} c={c} label='Password *' placeholder='••••••••' value={form.password} onChangeText={v => update('password', v)} secureTextEntry />
          <Field S={S} c={c} label='Age *' placeholder='e.g., 24' value={form.age} onChangeText={v => update('age', v)} keyboardType='numeric' />
          <Field S={S} c={c} label='Last Menstrual Period (LMP) *' placeholder='YYYY-MM-DD' value={form.lmp} onChangeText={v => update('lmp', v)} autoCapitalize='none' />
          <Field S={S} c={c} label='Previous Pregnancies' placeholder='e.g., 1' value={form.previousPregnancies} onChangeText={v => update('previousPregnancies', v)} keyboardType='numeric' />
          <Field S={S} c={c} label='Village / Area' placeholder='e.g., Nakawa' value={form.village} onChangeText={v => update('village', v)} />
          <Field S={S} c={c} label='Emergency Contact' placeholder='e.g., 0780000000' value={form.emergencyContact} onChangeText={v => update('emergencyContact', v)} keyboardType='phone-pad' />

          {/* Language preference toggle — English or Luganda __Lizz */}
          <Text style={S.label}>Language Preference</Text>
          <View style={S.langRow}>
            {(['English', 'Luganda'] as const).map(lang => (
              <TouchableOpacity
                key={lang}
                style={[S.langBtn, form.languagePreference === lang && S.langBtnActive]}
                onPress={() => update('languagePreference', lang)}
              >
                <Text style={[S.langBtnText, form.languagePreference === lang && S.langBtnTextActive]}>
                  {lang}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[S.btn, loading && S.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={c.textOnBrand} />
            ) : (
              <Text style={S.btnText}>Register & Generate ANC Schedule</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={S.linkBtn} onPress={() => router.back()}>
            <Text style={S.linkText}>
              Already registered? <Text style={S.linkBold}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

// Labeled input field for the registration form __Lizz
function Field({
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
    header: { alignItems: 'center', marginTop: 8, marginBottom: 20 },
    title: { fontSize: 24, fontWeight: '700', color: c.brand },
    tagline: { fontSize: 13, color: c.textMuted, marginTop: 4 },
    card: {
      backgroundColor: c.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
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
    langBtn: {
      flex: 1,
      borderWidth: 1,
      borderColor: c.inputBorder,
      borderRadius: 8,
      padding: 12,
      alignItems: 'center',
      backgroundColor: c.inputBg,
    },
    langBtnActive: { backgroundColor: c.brandLight, borderColor: c.brand },
    langBtnText: { fontSize: 14, color: c.textSub, fontWeight: '500' },
    langBtnTextActive: { color: c.brand, fontWeight: '700' },
    btn: {
      backgroundColor: c.brand,
      padding: 16,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 16,
    },
    btnDisabled: { opacity: 0.5 },
    btnText: { color: c.textOnBrand, fontSize: 15, fontWeight: '700' },
    linkBtn: { marginTop: 18, alignItems: 'center' },
    linkText: { fontSize: 14, color: c.textSub },
    linkBold: { color: c.brand, fontWeight: '600' },
  })
