import axios from 'axios'
import api from './axios.js'

const TIMEOUT_MS = 5000

// One check of the backend: 'up', 'waking' (no answer yet: it sleeps when idle
// on its free plan) or 'down'. Resolves to null when `signal` aborted it.
export async function checkHealth(signal) {
  try {
    const { data } = await api.get('/health', { timeout: TIMEOUT_MS, signal })
    if (data.db === 'connected') return 'up'
    return data.db === 'connecting' ? 'waking' : 'down'
  } catch (error) {
    if (axios.isCancel(error)) return null
    return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' ? 'waking' : 'down'
  }
}
