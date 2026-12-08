import { Link, Outlet, useLocation } from 'react-router-dom'

import { CartProvider } from './CartProvider'
import { useCart } from './useCart'

function StoreHeader() {
  const cart = useCart()

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="size-2 animate-glow-pulse rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta shadow-glow-cyan" />
          <span className="text-gradient text-lg font-bold tracking-tight">CELL-PHONE</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link
            to="/checkout"
            className="font-medium text-slate-300 transition hover:text-white"
          >
            Carrito
            {cart.totalItems > 0 && (
              <span
                key={cart.totalItems}
                className="ml-1.5 inline-flex animate-pop items-center rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-1.5 py-0.5 text-[11px] font-bold text-ink-950"
              >
                {cart.totalItems}
              </span>
            )}
          </Link>
          <Link
            to="/login"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-slate-300 transition hover:border-neon-cyan/50 hover:text-white hover:shadow-glow-cyan"
          >
            Ingresar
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

        <main
          key={location.pathname}
          className="animate-page-in mx-auto w-full max-w-6xl flex-1 px-4 py-8"
        >
          <Outlet />
        </main>

        <footer className="border-t border-white/10 bg-ink-900/50 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-slate-500">
            <span>CELL-PHONE · Tienda online</span>
            <span>Pago simulado en esta versión</span>
          </div>
        </footer>
      </div>
    </CartProvider>
  )
}
