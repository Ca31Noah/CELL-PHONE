import { useState } from 'react'
import type { FormEvent } from 'react'

import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { toApiError } from '@/lib/api'

import { useAuth } from './useAuth'

interface LocationState {
  from?: { pathname: string }
}

export function LoginPage() {
  const { signIn, status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = (location.state as LocationState | null)?.from?.pathname ?? '/panel'

  if (status === 'authenticated') {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await signIn({ email, password })
      navigate(redirectTo, { replace: true })
    } catch (caught) {
      const apiError = toApiError(caught)
      setError(
        apiError.errors?.email?.[0] ??
          (apiError.status === 422 ? 'Email o contraseña incorrectos.' : apiError.message),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-full items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 size-72 animate-float rounded-full bg-neon-violet/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 -left-20 size-80 animate-float-slow rounded-full bg-neon-cyan/15 blur-3xl"
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 animate-fade-up text-center">
          <h1 className="text-gradient text-3xl font-bold tracking-tight">CELL-PHONE</h1>
          <p className="mt-1 text-sm text-slate-500">Sistema de ventas</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="card-neon neon-frame animate-scale-in space-y-4 p-6 shadow-glow-violet [animation-delay:100ms]"
        >
          <div>
            <label htmlFor="email" className="label-neon">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-neon"
            />
          </div>

          <div>
            <label htmlFor="password" className="label-neon">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-neon"
            />
          </div>

          {error && (
            <p role="alert" className="alert-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-neon w-full">
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="mt-6 animate-fade-up text-center text-sm text-slate-500 [animation-delay:200ms]">
          <Link to="/" className="transition hover:text-neon-cyan">
            ← Volver a la tienda
          </Link>
        </p>
      </div>
    </div>
  )
}
