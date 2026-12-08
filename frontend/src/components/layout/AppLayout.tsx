import { NavLink, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '@/features/auth/useAuth'

const navigation = [
  { to: '/panel', label: 'Panel', end: true },
  { to: '/inventario', label: 'Inventario', end: false },
  { to: '/ventas', label: 'Ventas', end: false },
  { to: '/ventas/nueva', label: 'Nueva venta', end: false },
  { to: '/pedidos', label: 'Pedidos online', end: false },
  { to: '/', label: 'Tienda online', end: true },
]

export function AppLayout() {
  const { user, signOut } = useAuth()
  const location = useLocation()

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-white/10 bg-ink-900/70 backdrop-blur-xl">
        <div className="px-5 py-6">
          <p className="text-gradient text-base font-bold tracking-tight">CELL-PHONE</p>
          <p className="mt-0.5 text-xs text-slate-400">Sistema de ventas</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {navigation.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={{ animationDelay: `${index * 40}ms` }}
              className={({ isActive }) =>
                [
                  'animate-fade-up group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-neon-cyan/20 via-neon-violet/10 to-transparent font-medium text-white shadow-[inset_0_0_20px_rgb(34_211_238/0.08)]'
                    : 'text-slate-400 hover:translate-x-0.5 hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              <span className="size-1.5 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta opacity-60 transition group-hover:opacity-100" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-neon-cyan via-neon-violet to-neon-magenta text-sm font-bold text-ink-950">
              {user?.name?.charAt(0).toUpperCase() ?? '?'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="btn-outline mt-3 w-full px-3 py-1.5 text-xs"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main
        key={location.pathname}
        className="animate-page-in min-w-0 flex-1 overflow-x-hidden px-8 py-8"
      >
        <Outlet />
      </main>
    </div>
  )
}
