import { useSyncExternalStore } from 'react'
import { getTheme, setTheme, subscribe } from '../theme/theme.js'

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light')
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
  return { theme, toggleTheme }
}
