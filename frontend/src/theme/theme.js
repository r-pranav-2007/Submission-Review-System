// The theme lives on <html data-theme>. index.html sets it before the first
// paint; this module keeps it in sync and lets React subscribe to it.
const STORAGE_KEY = 'theme'
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

const isTheme = (value) => value === 'light' || value === 'dark'

// localStorage throws when storage is blocked (private modes, strict settings).
const readStored = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

const apply = (theme) => {
  document.documentElement.dataset.theme = theme
  listeners.forEach((listener) => listener())
}

export const getTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

// An explicit choice is remembered and wins over the system setting.
export const setTheme = (theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Not stored: the choice still applies until the page is reloaded.
  }
  apply(theme)
}

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Without a stored choice, follow the system setting live.
darkQuery.addEventListener('change', (event) => {
  if (!readStored()) apply(event.matches ? 'dark' : 'light')
})
