import { useColorScheme } from 'react-native'
import { lightColors, darkColors, Colors } from '@/constants/theme'

// Returns the correct colour set based on system colour scheme __Lizz
export function useColors(): Colors {
  const scheme = useColorScheme()
  return scheme === 'dark' ? darkColors : lightColors
}
