import api from './axios.js'

// The backend sleeps when idle on its free plan. A request on page load starts it
// waking up while the user is still typing; the result and any error are ignored.
export const warmUpServer = () => {
  api.get('/health').catch(() => {})
}
