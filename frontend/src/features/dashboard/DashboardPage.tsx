import { useAuth } from '@/features/auth/useAuth'

const cards = [
  { label: 'Equipos disponibles', value: '—', accent: 'from-neon-cyan/60' },
  { label: 'Ventas de hoy', value: '—', accent: 'from-neon-violet/60' },
  { label: 'Devoluciones pendientes', value: '—', accent: 'from-neon-magenta/60' },
]

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Hola, <span className="text-gradient">{user?.name.split(' ')[0]}</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Las métricas se activan cuando el backend esté conectado.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card, index) => (
          <div
            key={card.label}
            style={{ animationDelay: `${index * 80}ms` }}
            className="card-neon card-neon-hover group relative animate-fade-up overflow-hidden p-5"
          >
            <span
              className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${card.accent} to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-100`}
            />
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-white">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
