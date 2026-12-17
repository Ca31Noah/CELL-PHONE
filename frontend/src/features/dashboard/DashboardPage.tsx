import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/useAuth'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useDashboard } from './queries'

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError } = useDashboard()

  const cards = [
    {
      label: 'Equipos disponibles',
      value: data ? String(data.unidades.disponibles) : '—',
      detail: data ? `de ${data.unidades.total} en inventario` : undefined,
      accent: 'from-neon-cyan/60',
    },
    {
      label: 'Ventas de hoy',
      value: data ? formatMoney(data.ventas_hoy.monto) : '—',
      detail: data
        ? `${data.ventas_hoy.cantidad} ${data.ventas_hoy.cantidad === 1 ? 'venta' : 'ventas'}`
        : undefined,
      accent: 'from-neon-violet/60',
    },
    {
      label: 'Pedidos por entregar',
      value: data ? String(data.pedidos.por_entregar) : '—',
      detail: data ? `${data.pedidos.pendientes} esperando pago` : undefined,
      accent: 'from-neon-magenta/60',
    },
  ]

  const stock = data
    ? [
        { label: 'Reservados', value: data.unidades.reservados },
        { label: 'Vendidos', value: data.unidades.vendidos },
        { label: 'Defectuosos', value: data.unidades.defectuosos },
        { label: 'Devoluciones', value: data.devoluciones.total },
        { label: 'Devoluciones (7 días)', value: data.devoluciones.ultimos_7_dias },
      ]
    : []

  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Hola, <span className="text-gradient">{user?.name.split(' ')[0]}</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Un vistazo rápido al inventario, las ventas y los pedidos de hoy.
        </p>
      </header>

      {isError && (
        <p role="alert" className="alert-error">
          No se pudieron cargar las métricas. Probá recargando la página.
        </p>
      )}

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
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            <p
              className={`mt-2 text-3xl font-semibold tabular-nums text-slate-900 dark:text-white ${
                isLoading ? 'animate-pulse' : ''
              }`}
            >
              {card.value}
            </p>
            {card.detail && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.detail}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="card-neon animate-fade-up p-5 [animation-delay:120ms]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Últimas ventas</h2>
            <Link
              to="/ventas"
              className="text-xs font-medium text-neon-cyan transition hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Cargando…</p>
          ) : data && data.ultimas_ventas.length > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {data.ultimas_ventas.map((venta) => (
                <li key={venta.id}>
                  <Link
                    to={`/ventas/${venta.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {venta.numero ?? `Venta #${venta.id}`}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {venta.vendedor ?? 'Sin vendedor'} · {venta.items_count}{' '}
                        {venta.items_count === 1 ? 'equipo' : 'equipos'} ·{' '}
                        {formatDateTime(venta.fecha)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatMoney(venta.total)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Todavía no hay ventas registradas.</p>
          )}
        </section>

        <section className="card-neon h-fit animate-fade-up space-y-2 p-5 [animation-delay:160ms]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Estado del inventario</h2>
          <dl className="space-y-1.5 pt-1">
            {stock.map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <dt className="text-slate-500 dark:text-slate-400">{item.label}</dt>
                <dd className="font-medium tabular-nums text-slate-900 dark:text-white">{item.value}</dd>
              </div>
            ))}
          </dl>
          <Link
            to="/inventario"
            className="mt-2 inline-block text-xs font-medium text-neon-cyan transition hover:underline"
          >
            Ir al inventario
          </Link>
        </section>
      </div>
    </div>
  )
}
