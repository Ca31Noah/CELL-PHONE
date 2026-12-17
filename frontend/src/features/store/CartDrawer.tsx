import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'

export function CartDrawer() {
  const cart = useCart()
  const navigate = useNavigate()
  const { isOpen, close } = cart

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close()
      }
    }

    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, close])

  function goToCheckout() {
    close()
    navigate('/checkout')
  }

  function keepShopping() {
    close()
    navigate('/')
  }

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-40 ${isOpen ? '' : 'pointer-events-none'}`}
    >
      <div
        onClick={close}
        className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        inert={!isOpen}
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Tu carrito
            {cart.totalItems > 0 && (
              <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                {cart.totalItems}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar carrito"
            className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
          >
            ×
          </button>
        </header>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-sm text-slate-500">Tu carrito está vacío.</p>
            <button type="button" onClick={keepShopping} className="btn-neon">
              Ver celulares
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5">
              {cart.lines.map((line) => (
                <li key={line.modeloId} className="flex gap-3 py-4">
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {line.foto ? (
                      <img
                        src={line.foto}
                        alt=""
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <div
                        aria-hidden
                        className="flex h-full items-center justify-center text-xl text-slate-300"
                      >
                        📱
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {line.marca} {line.nombre}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatMoney(line.precio)} c/u
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.remove(line.modeloId)}
                        aria-label={`Quitar ${line.marca} ${line.nombre}`}
                        className="shrink-0 text-lg leading-none text-slate-400 transition hover:text-neon-rose"
                      >
                        ×
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => cart.decrement(line.modeloId)}
                          aria-label="Restar uno"
                          className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:border-neon-cyan/50 hover:bg-slate-100"
                        >
                          −
                        </button>
                        <span
                          key={line.cantidad}
                          className="w-6 animate-pop text-center text-sm tabular-nums"
                        >
                          {line.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => cart.increment(line.modeloId)}
                          disabled={line.cantidad >= line.disponibles}
                          aria-label="Sumar uno"
                          className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:border-neon-cyan/50 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-slate-900">
                        {formatMoney(Number(line.precio) * line.cantidad)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="space-y-3 border-t border-slate-200 px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Total estimado</span>
                <span className="text-gradient text-lg font-semibold tabular-nums">
                  {formatMoney(cart.totalEstimado)}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                El total final se calcula con los equipos asignados al confirmar el pedido.
              </p>
              <button type="button" onClick={goToCheckout} className="btn-neon w-full">
                Ir a pagar
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
