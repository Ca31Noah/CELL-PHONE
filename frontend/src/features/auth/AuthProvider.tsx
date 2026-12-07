import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { queryClient } from '@/lib/queryClient'

import { fetchCurrentUser, login as loginRequest, logout as logoutRequest } from './api'
import { AuthContext } from './auth-context'
import type { AuthStatus } from './auth-context'
import type { LoginPayload, User } from './types'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let cancelled = false

    fetchCurrentUser()
      .then((current) => {
        if (cancelled) return
        setUser(current)
        setStatus(current ? 'authenticated' : 'guest')
      })
      .catch(() => {
        if (cancelled) return
        setUser(null)
        setStatus('guest')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const signIn = useCallback(async (payload: LoginPayload) => {
    const current = await loginRequest(payload)
    setUser(current)
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
      setStatus('guest')
      queryClient.clear()
    }
  }, [])

  const value = useMemo(
    () => ({ user, status, signIn, signOut }),
    [user, status, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
