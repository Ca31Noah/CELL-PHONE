import { Link, Outlet } from 'react-router-dom'

import { CartProvider } from './CartProvider'
import { useCart } from './useCart'

function StoreHeader() {
  const cart = useCart()

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/tienda" className="text-lg font-semibold tracking-tight text-slate-900">
          CELL-PHONE
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link
            to="/tienda/checkout"
            className="font-medium text-slate-700 transition hover:text-slate-900"
          >
            Carrito
            {cart.totalItems > 0 && (
              <span className="ml-1.5 rounded-full bg-slate-900 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                {cart.totalItems}
              </span>
            )}
          </Link>
          <Link to="/login" className="text-slate-500 transition hover:text-slate-900">
            Ingresar
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function StoreLayout() {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col bg-slate-50">
        <StoreHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Outlet />
        </main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-slate-500">
            <span>CELL-PHONE · Tienda online</span>
            <span>Pago simulado en esta versión</span>
          </div>
        </footer>
      </div>
    </CartProvider>
  )
}
