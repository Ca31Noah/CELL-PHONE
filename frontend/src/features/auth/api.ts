import { api, ensureCsrfCookie, toApiError } from '@/lib/api'

import type { LoginPayload, User } from './types'

/**
 * Returns the authenticated user, or `null` when there is no active session.
 * A 401 is the expected "guest" answer, not an error worth surfacing.
 */
export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get<User>('/api/user')
    return data
  } catch (error) {
    if (toApiError(error).status === 401) return null
    throw error
  }
}

export async function login(payload: LoginPayload): Promise<User> {
  await ensureCsrfCookie()
  const { data } = await api.post<User>('/api/login', payload)
  return data
}

export async function logout(): Promise<void> {
  await api.post('/api/logout')
}
