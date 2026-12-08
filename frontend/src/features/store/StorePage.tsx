import { Link } from 'react-router-dom'

import { toApiError } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'
import { useCatalogo } from './queries'

export function StorePage() {
  const catalogo = useCatalogo()
  const cart = useCart()

  return (
    <div className="space-y-8">
      <section className="card-neon relative animate-fade-up overflow-hidden px-6 py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 size-64 animate-glow-pulse rounded-full bg-neon-violet/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-10 size-52 animate-float rounded-full bg-neon-cyan/15 blur-3xl"
        />
        <p className="text-xs uppercase tracking-[0.3em] text-neon-cyan">CELL-PHONE</p>
        <h1 className="mt-3 max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Celulares{' '}
          <span className="text-gradient animate-gradient-x bg-[length:200%_auto]">
            disponibles
          </span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-slate-400">
          Elegí tu equipo, armá el carrito y completá tu pedido online.
        </p>
      </section>

      {catalogo.isError && (
        <p role="alert" className="alert-error">
          {toApiError(catalogo.error).message}
        </p>
      )}

      {catalogo.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((index) => (
            <div key={index} className="card-neon space-y-4 p-5">
              <div className="h-3 w-16 animate-pulse rounded bg-white/10" />
              <div className="h-5 w-32 animate-pulse rounded bg-white/10" />
              <div className="h-8 w-24 animate-pulse rounded bg-white/10" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-white/10" />
            </div>
          ))}
          <span className="sr-only">Cargando catálogo…</span>
        </div>
      )}

      {catalogo.isSuccess && catalogo.data.length === 0 && (
        <p className="card-neon animate-fade-up border-dashed px-6 py-12 text-center text-sm text-slate-400">
          No hay equipos disponibles por ahora. Volvé a visitarnos pronto.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalogo.data?.map((modelo, index) => {
          const enCarrito =
            cart.lines.find((line) => line.modeloId === modelo.id)?.cantidad ?? 0
          const sinStockEnCarrito = enCarrito >= modelo.disponibles

          return (
            <article
              key={modelo.id}
              style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              className="card-neon card-neon-hover group relative flex animate-fade-up flex-col overflow-hidden p-5"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:animate-shimmer group-hover:opacity-100"
              />

              <p className="text-xs uppercase tracking-wide text-neon-cyan/80">{modelo.marca}</p>
              <h2 className="mt-1 text-lg font-semibold text-white">{modelo.nombre}</h2>

              <p className="mt-4 text-2xl font-semibold tabular-nums text-white">
                {formatMoney(modelo.precio_desde)}
              </p>
              <p className="text-xs text-slate-400">
                Desde · {modelo.disponibles}{' '}
                {modelo.disponibles === 1 ? 'equipo' : 'equipos'} disponibles
              </p>

              <button
                type="button"
                disabled={sinStockEnCarrito}
                onClick={() =>
                  cart.add({
                    modeloId: modelo.id,
                    marca: modelo.marca,
                    nombre: modelo.nombre,
                    precio: modelo.precio_desde,
                    disponibles: modelo.disponibles,
                  })
                }
                className="btn-neon mt-5 w-full"
              >
                {sinStockEnCarrito ? 'Ya está en el carrito' : 'Agregar al carrito'}
              </button>
            </article>
          )
        })}
      </div>

      {cart.totalItems > 0 && (
        <div className="animate-fade-up sticky bottom-4 z-10 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-ink-900/90 px-5 py-4 shadow-glow-violet backdrop-blur-xl">
          <div>
            <p className="text-sm font-medium text-white">
              {cart.totalItems} {cart.totalItems === 1 ? 'equipo' : 'equipos'} en el carrito
            </p>
            <p className="text-xs text-slate-400">
              Estimado {formatMoney(cart.totalEstimado)} · el total final se calcula con los
              equipos asignados
            </p>
          </div>
          <Link to="/checkout" className="btn-neon shrink-0">
            Ver carrito
          </Link>
        </div>
      )}
    </div>
  )
}
