import { useAuth } from '@/features/auth/useAuth'

const cards = [
  { label: 'Equipos disponibles', value: '—' },
  { label: 'Ventas de hoy', value: '—' },
  { label: 'Devoluciones pendientes', value: '—' },
]

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Hola, {user?.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Las métricas se activan cuando el backend esté conectado.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
