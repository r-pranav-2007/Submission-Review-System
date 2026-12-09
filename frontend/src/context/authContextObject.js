import { createContext } from 'react'

// Kept apart from the provider so that fast refresh works for the component file.
export const AuthContext = createContext(null)
