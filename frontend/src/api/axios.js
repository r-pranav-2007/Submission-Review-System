import axios from 'axios'
import { clearToken, getToken } from './tokenStorage.js'

// A 401 from these means "wrong credentials", not "your session has ended".
const PUBLIC_ENDPOINTS = ['/auth/login', '/auth/register']

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // The backend is on a free plan that sleeps when idle; the first request can take ~50 s.
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !PUBLIC_ENDPOINTS.includes(error.config?.url)) {
      clearToken()
      // A full navigation also discards all in-memory state of the old session.
      if (window.location.pathname !== '/login') window.location.replace('/login')
    }
    return Promise.reject(error)
  },
)

export const SERVER_WAKING_MESSAGE =
  'The server is waking up (free hosting). This can take up to a minute — please try again.'

export const getErrorMessage = (error, fallback = 'Something went wrong, please try again') => {
  if (error.response?.data?.message) return error.response.data.message
  // No response at all: a network error or a timeout, most likely a cold start.
  if (error.request && !error.response) return SERVER_WAKING_MESSAGE
  return fallback
}

export default api
