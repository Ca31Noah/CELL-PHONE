import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { useTheme } from '@/theme/useTheme'

type ToastTone = 'success' | 'error' | 'info'

interface Toast {
  id: number
  tone: ToastTone
  message: string
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TONES: Record<ToastTone, string> = {
  success:
    'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  error: 'border-neon-rose/30 bg-rose-50 text-neon-rose dark:bg-rose-950/70',
  info: 'border-neon-cyan/30 bg-blue-50 text-neon-cyan dark:bg-blue-950/70',
}

/** Errors stay longer: they carry more to read. */
const DURACION_MS: Record<ToastTone, number> = {
  success: 4000,
  info: 4000,
  error: 7000,
}

/** Older toasts drop off so the stack never floods the screen. */
const MAX_TOASTS = 4

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) {
      return
    }

    const timer = window.setTimeout(() => onDismiss(toast.id), DURACION_MS[toast.tone])

    return () => window.clearTimeout(timer)
  }, [paused, toast.id, toast.tone, onDismiss])

  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`animate-pop pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${TONES[toast.tone]}`}
    >
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Cerrar notificación"
        className="shrink-0 opacity-60 transition hover:opacity-100"
      >
        ×
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const { resolved } = useTheme()

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = nextId.current++

    setToasts((current) => [...current.slice(-(MAX_TOASTS - 1)), { id, tone, message }])
  }, [])

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end ${
          resolved === 'dark' ? 'dark' : ''
        }`}
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider')
  }

  return context
}
