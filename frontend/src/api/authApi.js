import api from './axios.js'

const data = (response) => response.data

export const register = (details) => api.post('/auth/register', details).then(data)
export const login = (credentials) => api.post('/auth/login', credentials).then(data)
export const getMe = () => api.get('/auth/me').then(data)
