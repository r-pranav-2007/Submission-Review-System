import { Toaster } from 'sonner'
import { useTheme } from '../hooks/useTheme.js'

// One toaster for the whole app, following the current theme. Colours come
// from the design tokens (see "Toasts" in index.css).
export default function AppToaster() {
  const { theme } = useTheme()
  return <Toaster theme={theme} position="top-right" closeButton duration={5000} />
}
