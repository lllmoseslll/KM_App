import axios from 'axios'
import Cookies from 'js-cookie'

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const client = axios.create({ baseURL: BASE })

client.interceptors.request.use(config => {
  const token = Cookies.get('doctor_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      Cookies.remove('doctor_token')
      Cookies.remove('doctor_name')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export const doctorLogin = async (username: string, password: string) => {
  const res = await client.post('/doctor/login', { username, password })
  return res.data
}

export const doctorSignup = async (name: string, username: string, password: string) => {
  const res = await client.post('/doctor/setup', { name, username, password })
  return res.data
}

export const getStats = async () => {
  const res = await client.get('/doctor/stats')
  return res.data
}

export const getAttendanceChart = async () => {
  const res = await client.get('/doctor/attendance-chart')
  return res.data
}

export const getMothers = async (params?: {
  search?: string
  riskLevel?: string
  page?: number
}) => {
  const res = await client.get('/doctor/mothers', { params })
  return res.data
}

export const getMother = async (id: string) => {
  const res = await client.get(`/doctor/mothers/${id}`)
  return res.data
}

export const updateRisk = async (id: string, riskLevel: string) => {
  const res = await client.patch(`/doctor/mothers/${id}/risk`, { riskLevel })
  return res.data
}

export const addNote = async (id: string, text: string) => {
  const res = await client.post(`/doctor/mothers/${id}/notes`, { text })
  return res.data
}

export const updateAppointment = async (
  id: string,
  data: { status?: string; notes?: string },
) => {
  const res = await client.patch(`/doctor/appointments/${id}`, data)
  return res.data
}

export const getReports = async () => {
  const res = await client.get('/doctor/reports')
  return res.data
}
