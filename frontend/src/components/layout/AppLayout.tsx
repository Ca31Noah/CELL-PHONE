import { NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '@/features/auth/useAuth'

const navigation = [
  { to: '/', label: 'Panel', end: true },
  { to: '/inventario', label: 'Inventario', end: false },
  { to: '/ventas', label: 'Ventas', end: false },
  { to: '/ventas/nueva', label: 'Nueva venta', end: false },
  { to: '/pedidos', label: 'Pedidos online', end: false },
  { to: '/tienda', label: 'Tienda online', end: false },
]

export function AppLayout() {
  const { user, signOut } = useAuth()

  return (
    <div className="flex min-h-full">
      <aside className="flex w-60 shrink-0 flex-col bg-slate-900 text-slate-300">
        <div className="px-5 py-6">
          <p className="text-base font-semibold tracking-tight text-white">CELL-PHONE</p>
          <p className="mt-0.5 text-xs text-slate-400">Sistema de ventas</p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'block rounded-lg px-3 py-2 text-sm transition',
                  isActive
                    ? 'bg-white/10 font-medium text-white'
                    : 'hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="truncate text-sm font-medium text-white">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-3 w-full rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 transition hover:bg-white/10"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
