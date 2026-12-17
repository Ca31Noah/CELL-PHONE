import { Link, useSearchParams } from 'react-router-dom'

import { EstadoPedidoBadge } from '@/components/EstadoPedidoBadge'
import { TablePagination } from '@/components/TablePagination'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { usePedidos } from './queries'
import type { EstadoPedido } from './types'

const PAGE_SIZE = 15

export function OrdersPage() {
  const [params, setParams] = useSearchParams()

  const search = params.get('q') ?? ''
  const estado = (params.get('estado') ?? '') as EstadoPedido | ''
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1)
  const hasFilters = search !== '' || estado !== ''

  function update(next: Record<string, string | number | undefined>) {
    const updated = new URLSearchParams(params)

    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === '') {
        updated.delete(key)
      } else {
        updated.set(key, String(value))
      }
    }

    setParams(updated, { replace: true })
  }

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
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Pedidos online</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pedidos hechos desde la tienda pública y su estado de pago y entrega.
          </p>
        </div>
        <Link
          to="/"
          className="btn-outline"
        >
          Ver tienda
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto]">
        <input
          type="search"
          value={search}
          onChange={(event) => update({ q: event.target.value, page: undefined })}
          placeholder="Buscar por número, cliente o teléfono…"
          className="input-neon"
        />
        <select
          value={estado}
          onChange={(event) => update({ estado: event.target.value, page: undefined })}
          className="input-neon"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente de pago</option>
          <option value="pagado">Pagado</option>
          <option value="entregado">Entregado</option>
          <option value="cancelado">Cancelado</option>
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={() => setParams(new URLSearchParams(), { replace: true })}
            className="btn-outline whitespace-nowrap text-xs"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {pedidos.isError && (
        <p role="alert" className="alert-error">
          {toApiError(pedidos.error).message}
        </p>
      )}

      <div className="card-neon animate-fade-up overflow-hidden [animation-delay:100ms]">
        <div className="overflow-x-auto">
          <table className="table-neon">
            <thead>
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
            <tbody>
              {pedidos.isPending && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Cargando pedidos…
                  </td>
                </tr>
              )}

              {pedidos.isSuccess && pedidos.data.data.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Todavía no hay pedidos online.
                  </td>
                </tr>
              )}

              {pedidos.data?.data.map((pedido) => (
                <tr key={pedido.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{pedido.numero}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(pedido.creado_en)}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {pedido.cliente.nombre}
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{pedido.cliente.telefono}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{pedido.entrega_label}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {pedido.items_count ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900 dark:text-white">
                    {formatMoney(pedido.total)}
                  </td>
                  <td className="px-4 py-3">
                    <EstadoPedidoBadge estado={pedido.estado} label={pedido.estado_label} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/pedidos/${pedido.id}`}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 transition hover:text-neon-cyan"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TablePagination
          meta={meta}
          onPageChange={(next) => update({ page: next === 1 ? undefined : next })}
          itemLabel="pedidos"
        />
      </div>
    </div>
  )
}
