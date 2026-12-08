import { useState } from 'react'
import { Link } from 'react-router-dom'

import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { useVentas } from './queries'

const PAGE_SIZE = 15

export function SalesPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const ventas = useVentas({ search: debouncedSearch || undefined, page, per_page: PAGE_SIZE })

  const meta = ventas.data?.meta

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Ventas</h1>
          <p className="mt-1 text-sm text-slate-400">
            Historial de ventas con sus recibos y medios de pago.
          </p>
        </div>

        <Link
          to="/ventas/nueva"
          className="btn-neon"
        >
          Nueva venta
        </Link>
      </header>

      <input
        type="search"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value)
          setPage(1)
        }}
        placeholder="Buscar por número de venta o IMEI…"
        className="input-neon w-full max-w-md"
      />

      {ventas.isError && (
        <p role="alert" className="alert-error">
          {toApiError(ventas.error).message}
        </p>
      )}

      <div className="card-neon animate-fade-up overflow-hidden [animation-delay:100ms]">
        <div className="overflow-x-auto">
          <table className="table-neon">
            <thead>
              <tr>
                <th className="px-4 py-3 font-medium">Número</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Vendedor</th>
                <th className="px-4 py-3 text-right font-medium">Equipos</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventas.isPending && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Cargando ventas…
                  </td>
                </tr>
              )}

              {ventas.isSuccess && ventas.data.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Todavía no hay ventas registradas.
                  </td>
                </tr>
              )}

              {ventas.data?.data.map((venta) => (
                <tr key={venta.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">
                    {venta.numero ?? `#${venta.id}`}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {formatDateTime(venta.fecha)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{venta.vendedor?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-400">
                    {venta.items_count ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-white">
                    {formatMoney(venta.total)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <Link
                        to={`/ventas/${venta.id}`}
                        className="text-xs font-medium text-slate-300 transition hover:text-neon-cyan"
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/ventas/${venta.id}/recibo`}
                        className="text-xs font-medium text-slate-300 transition hover:text-neon-cyan"
                      >
                        Recibo
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-400">
            <span>
              Página {meta.current_page} de {meta.last_page} · {meta.total} ventas
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((current) => current + 1)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
