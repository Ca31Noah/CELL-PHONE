import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
      <p className="text-gradient animate-float text-7xl font-bold tracking-tight">404</p>
      <p className="animate-fade-up text-sm text-slate-500">La página que buscás no existe.</p>
      <Link
        to="/"
        className="btn-outline animate-fade-up [animation-delay:120ms]"
      >
        Volver al inicio
      </Link>
    </div>
  )
}
