import { Link, useSearchParams } from 'react-router-dom'

import { useToast } from '@/components/ToastProvider'
import { toApiError } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'
import { useCatalogo } from './queries'

const ORDENES = [
  { value: 'relevancia', label: 'Relevancia' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'nuevo', label: 'Más nuevos' },
] as const

export function StorePage() {
  const catalogo = useCatalogo()
  const cart = useCart()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const marcaSeleccionada = searchParams.get('marca')
  const orden = searchParams.get('orden') ?? 'relevancia'

  const modelos = catalogo.data ?? []
  const marcas = [...new Set(modelos.map((modelo) => modelo.marca))].sort((a, b) =>
    a.localeCompare(b),
  )
  const modelosVisibles = modelos
    .filter((modelo) => !marcaSeleccionada || modelo.marca === marcaSeleccionada)
    .sort((a, b) => {
      switch (orden) {
        case 'precio-asc':
          return Number(a.precio_desde) - Number(b.precio_desde)
        case 'precio-desc':
          return Number(b.precio_desde) - Number(a.precio_desde)
        case 'nuevo':
          return b.id - a.id
        default:
          return 0
      }
    })

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams)

    if (value === null || value === '') {
      next.delete(key)
    } else {
      next.set(key, value)
    }

    setSearchParams(next)
  }

  function contarPorMarca(marca: string): number {
    return modelos.filter((modelo) => modelo.marca === marca).length
  }

  return (
    <div className="space-y-8">
      <section className="card-neon neon-frame relative animate-fade-up overflow-hidden px-6 py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 size-64 animate-glow-pulse rounded-full bg-neon-violet/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-10 size-52 animate-float rounded-full bg-neon-cyan/15 blur-3xl"
        />
        <p className="text-xs uppercase tracking-[0.3em] text-neon-cyan">CELL-PHONE</p>
        <h1 className="mt-3 max-w-xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Celulares{' '}
          <span className="text-gradient animate-gradient-x bg-[length:200%_auto]">
            disponibles
          </span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-slate-500">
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
              <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-8 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))}
          <span className="sr-only">Cargando catálogo…</span>
        </div>
      )}

      {catalogo.isSuccess && catalogo.data.length === 0 && (
        <p className="card-neon animate-fade-up border-dashed px-6 py-12 text-center text-sm text-slate-500">
          No hay equipos disponibles por ahora. Volvé a visitarnos pronto.
        </p>
      )}

      {catalogo.isSuccess && marcas.length > 0 && (
        <div className="space-y-6">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Filtrar
              </span>
              <button
                type="button"
                onClick={() => setParam('marca', null)}
                aria-pressed={marcaSeleccionada === null}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  marcaSeleccionada === null
                    ? 'border-transparent bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                Todas
                <span
                  className={`text-xs tabular-nums ${
                    marcaSeleccionada === null ? 'text-white/70' : 'text-slate-400'
                  }`}
                >
                  {modelos.length}
                </span>
              </button>
              {marcas.map((marca) => (
                <button
                  key={marca}
                  type="button"
                  onClick={() => setParam('marca', marca)}
                  aria-pressed={marcaSeleccionada === marca}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    marcaSeleccionada === marca
                      ? 'border-transparent bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {marca}
                  <span
                    className={`text-xs tabular-nums ${
                      marcaSeleccionada === marca ? 'text-white/70' : 'text-slate-400'
                    }`}
                  >
                    {contarPorMarca(marca)}
                  </span>
                </button>
              ))}
              <span aria-hidden className="mx-1 h-5 w-px bg-slate-200" />
              <select
                value={orden}
                onChange={(event) =>
                  setParam('orden', event.target.value === 'relevancia' ? null : event.target.value)
                }
                aria-label="Ordenar catálogo"
                className="rounded-full border border-slate-200 bg-white/70 px-4 py-1.5 text-sm font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-neon-cyan/60"
              >
                {ORDENES.map((opcion) => (
                  <option key={opcion.value} value={opcion.value}>
                    {opcion.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {modelosVisibles.map((modelo, index) => {
          const enCarrito =
            cart.lines.find((line) => line.modeloId === modelo.id)?.cantidad ?? 0
          const sinStockEnCarrito = enCarrito >= modelo.disponibles

          return (
            <article
              key={modelo.id}
              style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              className="card-neon card-tilt group relative flex animate-fade-up flex-col overflow-hidden p-5 will-change-transform"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/70 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-slate-900/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:animate-shimmer group-hover:opacity-100"
              />

              <Link
                to={`/modelo/${modelo.id}`}
                className="relative -mx-5 -mt-5 mb-4 block aspect-[4/5] overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-slate-50 to-slate-100"
              >
                {modelo.foto ? (
                  <img
                    src={modelo.foto}
                    alt={`${modelo.marca} ${modelo.nombre}`}
                    loading="lazy"
                    className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    aria-hidden
                    className="flex h-full w-full items-center justify-center text-4xl text-slate-300"
                  >
                    📱
                  </div>
                )}
              </Link>

              <p className="text-xs uppercase tracking-wide text-neon-cyan/80">{modelo.marca}</p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                <Link to={`/modelo/${modelo.id}`} className="transition hover:text-neon-cyan">
                  {modelo.nombre}
                </Link>
              </h2>

              <p className="mt-4 text-2xl font-semibold tabular-nums text-slate-900">
                {formatMoney(modelo.precio_desde)}
              </p>
              <p className="text-xs text-slate-500">
                Desde · {modelo.disponibles}{' '}
                {modelo.disponibles === 1 ? 'equipo' : 'equipos'} disponibles
              </p>

              <button
                type="button"
                disabled={sinStockEnCarrito}
                onClick={() => {
                  cart.add({
                    modeloId: modelo.id,
                    marca: modelo.marca,
                    nombre: modelo.nombre,
                    precio: modelo.precio_desde,
                    disponibles: modelo.disponibles,
                    foto: modelo.foto,
                  })
                  notify(`${modelo.marca} ${modelo.nombre} agregado al carrito`, 'info')
                }}
                className="btn-neon mt-5 w-full"
              >
                {sinStockEnCarrito ? 'Ya está en el carrito' : 'Agregar al carrito'}
              </button>
            </article>
          )
        })}
            {modelosVisibles.length === 0 && (
              <p className="card-neon border-dashed px-6 py-12 text-center text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
                No hay equipos de esa marca por ahora.
              </p>
            )}
          </div>
        </div>
      )}

      {cart.totalItems > 0 && (
        <div className="animate-fade-up sticky bottom-4 z-10 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 px-5 py-4 shadow-glow-violet backdrop-blur-xl">
          <div>
            <p className="text-sm font-medium text-slate-900">
              {cart.totalItems} {cart.totalItems === 1 ? 'equipo' : 'equipos'} en el carrito
            </p>
            <p className="text-xs text-slate-500">
              Estimado {formatMoney(cart.totalEstimado)} · el total final se calcula con los
              equipos asignados
            </p>
          </div>
          <button type="button" onClick={cart.open} className="btn-neon shrink-0">
            Ver carrito
          </button>
        </div>
      )}
    </div>
  )
}
