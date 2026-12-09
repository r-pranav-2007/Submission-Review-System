// The token is the only thing kept in localStorage; user data always comes from the API.
const KEY = 'token'

export const getToken = () => localStorage.getItem(KEY)
export const setToken = (token) => localStorage.setItem(KEY, token)
export const clearToken = () => localStorage.removeItem(KEY)
