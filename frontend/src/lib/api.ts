import axios from 'axios'

/**
 * Shared HTTP client.
 *
 * Sanctum SPA authentication is cookie based: the browser keeps the session
 * cookie and axios forwards the XSRF-TOKEN cookie as the X-XSRF-TOKEN header.
 * In development Vite proxies `/api` and `/sanctum` to Laravel, so the browser
 * always talks to a single origin.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  headers: { Accept: 'application/json' },
  withCredentials: true,
  withXSRFToken: true,
})

/** Laravel rejects stateful requests until this cookie has been issued. */
export async function ensureCsrfCookie(): Promise<void> {
  await api.get('/sanctum/csrf-cookie')
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
  status?: number
}

/** Turns any axios failure into a predictable shape for the UI. */
export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined

    return {
      message: data?.message ?? 'No se pudo completar la operación.',
      errors: data?.errors,
      status: error.response?.status,
    }
  }

  return { message: 'No se pudo completar la operación.' }
}

/** Flattens Laravel validation errors to the first message per field. */
export function toFieldErrors(error: unknown): Record<string, string> {
  const { errors } = toApiError(error)

  return Object.fromEntries(
    Object.entries(errors ?? {}).map(([field, messages]) => [field, messages[0]]),
  )
}
