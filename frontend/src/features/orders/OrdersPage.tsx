import { useState } from 'react'
import { Link } from 'react-router-dom'

import { EstadoPedidoBadge } from '@/components/EstadoPedidoBadge'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { usePedidos } from './queries'
import type { EstadoPedido } from './types'

const PAGE_SIZE = 15

export function OrdersPage() {
  const [search, setSearch] = useState('')
  const [estado, setEstado] = useState<EstadoPedido | ''>('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const pedidos = usePedidos({
    search: debouncedSearch || undefined,
    estado: estado || undefined,
    page,
    per_page: PAGE_SIZE,
  })

  const meta = pedidos.data?.meta

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Pedidos online</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pedidos hechos desde la tienda pública y su estado de pago y entrega.
          </p>
        </div>
        <Link
          to="/tienda"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Ver tienda
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Buscar por número, cliente o teléfono…"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        />
        <select
          value={estado}
          onChange={(event) => {
            setEstado(event.target.value as EstadoPedido | '')
            setPage(1)
          }}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente de pago</option>
          <option value="pagado">Pagado</option>
          <option value="entregado">Entregado</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </div>

      {pedidos.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(pedidos.error).message}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Número</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Entrega</th>
                <th className="px-4 py-3 text-right font-medium">Equipos</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pedidos.isPending && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    Cargando pedidos…
                  </td>
                </tr>
              )}

              {pedidos.isSuccess && pedidos.data.data.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    Todavía no hay pedidos online.
                  </td>
                </tr>
              )}

              {pedidos.data?.data.map((pedido) => (
                <tr key={pedido.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{pedido.numero}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(pedido.creado_en)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {pedido.cliente.nombre}
                    <span className="block text-xs text-slate-400">{pedido.cliente.telefono}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{pedido.entrega_label}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                    {pedido.items_count ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                    {formatMoney(pedido.total)}
                  </td>
                  <td className="px-4 py-3">
                    <EstadoPedidoBadge estado={pedido.estado} label={pedido.estado_label} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/pedidos/${pedido.id}`}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
            <span>
              Página {meta.current_page} de {meta.last_page} · {meta.total} pedidos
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
