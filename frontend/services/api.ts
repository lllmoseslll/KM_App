import axios from 'axios'
import { Platform } from 'react-native'
import Constants from 'expo-constants'
import {
  RegistrationFormData,
  RegistrationResponse,
  LoginResponse,
  MotherProfile,
  Appointment,
} from '@/types'

function getBaseUrl(): string {
  // 1. Explicit env var — set once in frontend/.env, works everywhere
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL
  }

  // Web browser via expo start --web
  if (Platform.OS === 'web') return 'http://localhost:5000/api'

  // 2. Extract host from Expo Go's linkingUri (e.g. "exp://192.168.1.10:8081")
  //    This is always set in Expo Go dev mode and contains the correct LAN IP.
  const linkingUri: string | undefined = Constants.linkingUri
  if (linkingUri) {
    const match = linkingUri.match(/exp:\/\/([\d.]+)/)
    if (match) return `http://${match[1]}:5000/api`
  }

  // 3. Newer Expo Go SDK ≥ 49 hostUri field
  const hostUri: string | undefined = Constants.expoConfig?.hostUri
  if (hostUri) {
    return `http://${hostUri.split(':')[0]}:5000/api`
  }

  // 4. Android emulator — host machine alias
  if (Platform.OS === 'android') return 'http://10.0.2.2:5000/api'

  return 'http://localhost:5000/api'
}

const BASE_URL = getBaseUrl()
console.log('[API] base url:', BASE_URL)

const client = axios.create({ baseURL: BASE_URL })

export const setAuthToken = (token: string | null) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete client.defaults.headers.common['Authorization']
  }
}

export const registerMother = async (
  data: RegistrationFormData,
): Promise<RegistrationResponse> => {
  const response = await client.post<RegistrationResponse>('/auth/register', {
    name: data.name,
    email: data.email,
    phoneNumber: data.phone,
    password: data.password,
    age: parseInt(data.age, 10),
    lmp: data.lmp,
    previousPregnancies: parseInt(data.previousPregnancies || '0', 10),
    village: data.village,
    languagePreference: data.languagePreference,
    emergencyContact: data.emergencyContact,
  })
  return response.data
}

export const loginMother = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await client.post<LoginResponse>('/auth/login', { email, password })
  return response.data
}

export const getProfile = async (): Promise<MotherProfile> => {
  const response = await client.get<MotherProfile>('/mothers/profile')
  return response.data
}

export const updateProfile = async (
  data: Partial<MotherProfile>,
): Promise<MotherProfile> => {
  const response = await client.put<MotherProfile>('/mothers/profile', data)
  return response.data
}

export const getAppointments = async (): Promise<Appointment[]> => {
  const response = await client.get<Appointment[]>('/mothers/appointments')
  return response.data
}
