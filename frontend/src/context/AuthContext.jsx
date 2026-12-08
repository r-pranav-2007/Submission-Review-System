import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { getErrorMessage } from '../api/axios.js'
import { clearToken, getToken, setToken } from '../api/tokenStorage.js'
import { AuthContext } from './authContextObject.js'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const token = getToken()
    return { user: null, token, loading: Boolean(token), error: null }
  })

  // Restore the session: the user, including the role, is always read from /auth/me.
  useEffect(() => {
    if (!getToken()) return undefined
    let ignore = false

    authApi
      .getMe()
      .then(({ user }) => {
        if (!ignore) setSession({ user, token: getToken(), loading: false, error: null })
      })
      .catch((error) => {
        if (ignore) return
        // On 401 the axios interceptor has already removed the token. Any other
        // failure (server down) keeps it, so a retry can restore the session.
        setSession({
          user: null,
          token: getToken(),
          loading: false,
          error: getToken() ? getErrorMessage(error) : null,
        })
      })

    return () => {
      ignore = true
    }
  }, [])

  const startSession = useCallback(({ token, user }) => {
    setToken(token)
    setSession({ user, token, loading: false, error: null })
    return user
  }, [])

  const login = useCallback(
    async (credentials) => startSession(await authApi.login(credentials)),
    [startSession],
  )

  const register = useCallback(
    async (details) => startSession(await authApi.register(details)),
    [startSession],
  )

  const logout = useCallback(() => {
    clearToken()
    setSession({ user: null, token: null, loading: false, error: null })
  }, [])

  const value = useMemo(
    () => ({ ...session, login, register, logout }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
