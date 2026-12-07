import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 text-center">
      <p className="text-5xl font-semibold text-slate-300">404</p>
      <p className="text-sm text-slate-600">La página que buscás no existe.</p>
      <Link to="/" className="text-sm font-medium text-slate-900 underline underline-offset-4">
        Volver al panel
      </Link>
    </div>
  )
}
