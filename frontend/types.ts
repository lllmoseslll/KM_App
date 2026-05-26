export interface RegistrationFormData {
  name: string
  email: string
  phone: string
  password: string
  age: string
  lmp: string
  previousPregnancies: string
  village: string
  languagePreference: 'English' | 'Luganda'
  emergencyContact: string
}

export interface RegistrationResponse {
  success: boolean
  message: string
  token: string
  edd: string
  patientId: string
  mother: MotherProfile
}

export interface LoginResponse {
  success: boolean
  token: string
  mother: MotherProfile
}

export interface MotherProfile {
  id: string
  patientId: string
  name: string
  email: string
  lmp: string
  edd: string
  age: number
  village: string
  languagePreference: 'English' | 'Luganda'
  phoneNumber?: string
  emergencyContact?: string
  previousPregnancies?: number
  currentRiskLevel?: 'Low' | 'Medium' | 'High'
  gestationalWeeks?: number
}

export interface Appointment {
  _id: string
  visitNumber: number
  scheduledDate: string
  status: 'Scheduled' | 'Attended' | 'Missed'
  notes: string
  reminderSent: boolean
}
