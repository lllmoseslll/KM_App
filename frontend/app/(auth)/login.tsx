import React, { useState, useMemo } from 'react'
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Stack, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/context/AuthContext'
import { useColors } from '@/hooks/useColors'
import { Colors } from '@/constants/theme'
import { loginMother } from '@/services/api'

// Mother login screen — validates credentials and stores JWT via auth context __Lizz
export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()
  const c = useColors()
  const S = useMemo(() => makeStyles(c), [c])

  // Submit login, store token, navigate to home tab __Lizz
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter your email and password.')
      return
    }
    setLoading(true)
    try {
      const data = await loginMother(email.trim(), password)
      await login(data.token, data.mother)
      router.replace('/(tabs)/home')
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Check your connection.'
      Alert.alert('Login Error', msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={S.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Kiswa Health Centre', headerShown: true }} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={S.scroll} keyboardShouldPersistTaps='handled'>
          {/* Brand header with medical icon __Lizz */}
          <View style={S.header}>
            <View style={S.iconWrap}>
              <Ionicons name='medical' size={32} color={c.textOnBrand} />
            </View>
            <Text style={S.title}>Kiswa Health Centre</Text>
            <Text style={S.tagline}>Maternal Care Portal</Text>
          </View>

          <View style={S.card}>
            <Text style={S.label}>Email Address</Text>
            <TextInput
              style={S.input}
              placeholder='your@email.com'
              placeholderTextColor={c.placeholder}
              value={email}
              onChangeText={setEmail}
              keyboardType='email-address'
              autoCapitalize='none'
              autoCorrect={false}
            />

            <Text style={S.label}>Password</Text>
            <TextInput
              style={S.input}
              placeholder='••••••••'
              placeholderTextColor={c.placeholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={[S.btn, loading && S.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={c.textOnBrand} />
              ) : (
                <Text style={S.btnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={S.linkBtn}
              onPress={() => router.push('/(auth)/register')}
            >
              <Text style={S.linkText}>
                New here?{' '}
                <Text style={S.linkBold}>Register your profile</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

// Dynamic stylesheet — regenerated when colour scheme changes __Lizz
const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scroll: { padding: 24, flexGrow: 1, justifyContent: 'center' },
    header: { alignItems: 'center', marginBottom: 32 },
    iconWrap: {
      width: 68,
      height: 68,
      borderRadius: 20,
      backgroundColor: c.brand,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    title: { fontSize: 24, fontWeight: '700', color: c.brand },
    tagline: { fontSize: 13, color: c.textMuted, marginTop: 4 },
    card: {
      backgroundColor: c.surface,
      borderRadius: 16,
      padding: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    label: { fontSize: 13, fontWeight: '600', color: c.text, marginBottom: 6, marginTop: 8 },
    input: {
      backgroundColor: c.inputBg,
      borderWidth: 1,
      borderColor: c.inputBorder,
      padding: 13,
      borderRadius: 10,
      marginBottom: 14,
      fontSize: 15,
      color: c.text,
    },
    btn: {
      backgroundColor: c.brand,
      padding: 16,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 8,
    },
    btnDisabled: { opacity: 0.5 },
    btnText: { color: c.textOnBrand, fontSize: 16, fontWeight: '700' },
    linkBtn: { marginTop: 20, alignItems: 'center' },
    linkText: { fontSize: 14, color: c.textSub },
    linkBold: { color: c.brand, fontWeight: '600' },
  })
