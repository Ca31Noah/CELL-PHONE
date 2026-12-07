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
      <section className="rounded-2xl bg-slate-900 px-6 py-10 text-white">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">CELL-PHONE</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Celulares disponibles</h1>
        <p className="mt-2 max-w-xl text-sm text-slate-300">
          Elegí tu equipo, armá el carrito y completá tu pedido online.
        </p>
      </section>

      {catalogo.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(catalogo.error).message}
        </p>
      )}

      {catalogo.isPending && <p className="text-sm text-slate-500">Cargando catálogo…</p>}

      {catalogo.isSuccess && catalogo.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
          No hay equipos disponibles por ahora. Volvé a visitarnos pronto.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalogo.data?.map((modelo) => {
          const enCarrito =
            cart.lines.find((line) => line.modeloId === modelo.id)?.cantidad ?? 0
          const sinStockEnCarrito = enCarrito >= modelo.disponibles

          return (
            <article
              key={modelo.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-xs uppercase tracking-wide text-slate-400">{modelo.marca}</p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">{modelo.nombre}</h2>

              <p className="mt-4 text-2xl font-semibold tabular-nums text-slate-900">
                {formatMoney(modelo.precio_desde)}
              </p>
              <p className="text-xs text-slate-500">
                Desde · {modelo.disponibles} {modelo.disponibles === 1 ? 'equipo' : 'equipos'} disponibles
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
                className="mt-5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sinStockEnCarrito ? 'Ya está en el carrito' : 'Agregar al carrito'}
              </button>
            </article>
          )
        })}
      </div>

      {cart.totalItems > 0 && (
        <div className="sticky bottom-4 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-lg">
          <div>
            <p className="text-sm font-medium text-slate-900">
              {cart.totalItems} {cart.totalItems === 1 ? 'equipo' : 'equipos'} en el carrito
            </p>
            <p className="text-xs text-slate-500">
              Estimado {formatMoney(cart.totalEstimado)} · el total final se calcula con los equipos asignados
            </p>
          </div>
          <Link
            to="/tienda/checkout"
            className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Ver carrito
          </Link>
        </div>
      )}
    </div>
  )
}
