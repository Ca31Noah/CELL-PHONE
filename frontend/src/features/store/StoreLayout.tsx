import { Link, Outlet, useLocation } from 'react-router-dom'

import { AdminIcon, CartIcon } from '@/components/icons'

import { CartProvider } from './CartProvider'
import { CartDrawer } from './CartDrawer'
import { useCart } from './useCart'

const promos = [
  'Envío gratis en compras seleccionadas',
  'Hasta 12 cuotas sin interés',
  'Equipos con garantía oficial',
  'Nuevos ingresos cada semana',
  'Pago 100% seguro',
  'Atención personalizada',
]

function StoreHeader() {
  const cart = useCart()

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="size-2 animate-glow-pulse rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta shadow-glow-cyan" />
          <span className="text-gradient text-lg font-bold tracking-tight">CELL-PHONE</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <button
            type="button"
            onClick={cart.open}
            className="nav-link inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-slate-900"
          >
            <CartIcon className="size-4" />
            Carrito
            {cart.totalItems > 0 && (
              <span
                key={cart.totalItems}
                className="ml-1.5 inline-flex animate-pop items-center rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-1.5 py-0.5 text-[11px] font-bold text-white"
              >
                {cart.totalItems}
              </span>
            )}
          </button>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-1.5 text-slate-600 transition hover:border-neon-cyan/50 hover:text-slate-900 hover:shadow-glow-cyan"
          >
            <AdminIcon className="size-4" />
            ADMIN
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function StoreLayout() {
  const location = useLocation()

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 right-[-10%] size-96 animate-float rounded-full bg-neon-violet/10 blur-3xl" />
          <div className="absolute bottom-[-20%] left-[-10%] size-[28rem] animate-float-slow rounded-full bg-neon-cyan/10 blur-3xl" />
        </div>

        <StoreHeader />

        <div
          aria-hidden
          className="overflow-hidden border-b border-slate-200 bg-gradient-to-r from-neon-cyan/10 via-neon-violet/10 to-neon-magenta/10"
        >
          <div className="flex w-max animate-marquee">
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0 items-center gap-10 pr-10">
                {promos.map((promo) => (
                  <span
                    key={promo}
                    className="flex items-center gap-2 whitespace-nowrap py-2 text-[11px] uppercase tracking-[0.25em] text-slate-600"
                  >
                    <span className="size-1.5 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta" />
                    {promo}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <main
          key={location.pathname}
          className="animate-page-in mx-auto w-full max-w-6xl flex-1 px-4 py-8"
        >
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white/50 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-slate-500">
            <span>CELL-PHONE · Tienda online</span>
            <span>Pago simulado en esta versión</span>
          </div>
        </footer>

        <CartDrawer />
      </div>
    </CartProvider>
  )
}
