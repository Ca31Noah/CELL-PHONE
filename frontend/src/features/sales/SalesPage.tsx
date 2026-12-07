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
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Ventas</h1>
          <p className="mt-1 text-sm text-slate-500">
            Historial de ventas con sus recibos y medios de pago.
          </p>
        </div>

        <Link
          to="/ventas/nueva"
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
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
        className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      />

      {ventas.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(ventas.error).message}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Número</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Vendedor</th>
                <th className="px-4 py-3 text-right font-medium">Equipos</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventas.isPending && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Cargando ventas…
                  </td>
                </tr>
              )}

              {ventas.isSuccess && ventas.data.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Todavía no hay ventas registradas.
                  </td>
                </tr>
              )}

              {ventas.data?.data.map((venta) => (
                <tr key={venta.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {venta.numero ?? `#${venta.id}`}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(venta.fecha)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{venta.vendedor?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                    {venta.items_count ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                    {formatMoney(venta.total)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <Link
                        to={`/ventas/${venta.id}`}
                        className="text-xs font-medium text-slate-700 hover:text-slate-900"
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/ventas/${venta.id}/recibo`}
                        className="text-xs font-medium text-slate-700 hover:text-slate-900"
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
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
            <span>
              Página {meta.current_page} de {meta.last_page} · {meta.total} ventas
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
