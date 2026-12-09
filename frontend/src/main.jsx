import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { warmUpServer } from './api/warmUp.js'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'

warmUpServer()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
