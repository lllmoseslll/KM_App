// Shared design tokens for light and dark mode __Lizz
export type Colors = typeof lightColors

export const lightColors = {
  // Brand
  brand: '#B500B2',
  brandLight: '#F5E8FF',
  brandDisabled: '#D580D4',

  // Structure
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F0FA',
  border: '#E8E4F0',

  // Text
  text: '#0F0A1A',
  textSub: '#475569',
  textMuted: '#94A3B8',
  textOnBrand: '#FFFFFF',

  // Inputs
  inputBg: '#F8FAFC',
  inputBorder: '#E2E8F0',
  placeholder: '#94A3B8',

  // Tab / header chrome
  tabBar: '#FFFFFF',
  tabBarBorder: '#F1F5F9',
  header: '#FFFFFF',

  // Status bar text
  statusBar: 'dark' as 'light' | 'dark',

  // Semantic — status colours __Lizz
  green: '#16A34A',
  greenBg: '#DCFCE7',
  red: '#DC2626',
  redBg: '#FEE2E2',
  amber: '#D97706',
  amberBg: '#FEF3C7',
  amberText: '#92400E',
  amberTextStrong: '#78350F',
  blue: '#0284C7',
  blueBg: '#E0F2FE',

  // Logout / destructive
  danger: '#DC2626',
  dangerBg: '#FFF5F5',
  dangerBorder: '#FEE2E2',
}

// Deep purple-charcoal dark palette — matches dashboard dark mode __Lizz
export const darkColors: Colors = {
  brand: '#D946EF',
  brandLight: '#2D1040',
  brandDisabled: '#8B3090',

  background: '#121018',
  surface: '#1C1425',
  surfaceAlt: '#180F22',
  border: '#2D2040',

  text: '#F0E8FF',
  textSub: '#C4B0D9',
  textMuted: '#6B5F80',
  textOnBrand: '#FFFFFF',

  inputBg: '#180F22',
  inputBorder: '#2D2040',
  placeholder: '#6B5F80',

  tabBar: '#1C1425',
  tabBarBorder: '#2D2040',
  header: '#1C1425',

  statusBar: 'light' as const,

  green: '#4ADE80',
  greenBg: '#052E16',
  red: '#F87171',
  redBg: '#450A0A',
  amber: '#FCD34D',
  amberBg: '#422006',
  amberText: '#FCD34D',
  amberTextStrong: '#FDE68A',
  blue: '#38BDF8',
  blueBg: '#082F49',

  danger: '#F87171',
  dangerBg: '#2D0A0A',
  dangerBorder: '#5A1414',
}
