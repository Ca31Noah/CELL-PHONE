import { Link, useParams } from 'react-router-dom'

import { EstadoPedidoBadge } from '@/components/EstadoPedidoBadge'
import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useCancelarPedido, useEntregarPedido, usePedido } from './queries'

export function OrderDetailPage() {
  const { pedidoId } = useParams()
  const id = Number(pedidoId)
  const pedido = usePedido(id)
  const entregar = useEntregarPedido(id)
  const cancelar = useCancelarPedido(id)

  if (pedido.isPending) {
    return <FullScreenLoader />
  }

  if (pedido.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(pedido.error).message}
        </p>
        <Link to="/pedidos" className="text-sm font-medium text-slate-700 underline">
          Volver a pedidos
        </Link>
      </div>
    )
  }

  const data = pedido.data
  const actionError = entregar.isError
    ? toApiError(entregar.error).message
    : cancelar.isError
      ? toApiError(cancelar.error).message
      : null

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Pedido {data.numero}
            </h1>
            <EstadoPedidoBadge estado={data.estado} label={data.estado_label} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Creado {formatDateTime(data.creado_en)}
            {data.pagado_en ? ` · Pagado ${formatDateTime(data.pagado_en)}` : ''}
            {data.entregado_en ? ` · Entregado ${formatDateTime(data.entregado_en)}` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/pedidos"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Volver
          </Link>
          {data.estado === 'pagado' && (
            <button
              type="button"
              disabled={entregar.isPending}
              onClick={() => entregar.mutate()}
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {entregar.isPending ? 'Marcando…' : 'Marcar entregado'}
            </button>
          )}
          {data.estado === 'pendiente' && (
            <button
              type="button"
              disabled={cancelar.isPending}
              onClick={() => cancelar.mutate()}
              className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cancelar.isPending ? 'Cancelando…' : 'Cancelar pedido'}
            </button>
          )}
        </div>
      </header>

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Cliente y entrega</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-400">Cliente</dt>
            <dd className="text-slate-700">{data.cliente.nombre}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Teléfono</dt>
            <dd className="text-slate-700">{data.cliente.telefono}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Email</dt>
            <dd className="text-slate-700">{data.cliente.email ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Entrega</dt>
            <dd className="text-slate-700">{data.entrega_label}</dd>
          </div>
          {data.direccion && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-400">Dirección</dt>
              <dd className="text-slate-700">{data.direccion}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Modelo</th>
              <th className="px-4 py-3 font-medium">IMEI</th>
              <th className="px-4 py-3 text-right font-medium">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-slate-700">{item.unidad.modelo ?? 'Equipo'}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">
                  {item.unidad.imei}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-900">
                  {formatMoney(item.precio)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Pago</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-400">Método</dt>
            <dd className="text-slate-700">{data.metodo_pago ?? 'Sin pago'}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Referencia</dt>
            <dd className="font-mono text-xs text-slate-700">{data.referencia_pago ?? '—'}</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
          <span className="text-sm font-medium text-slate-500">Total</span>
          <span className="text-xl font-semibold tabular-nums text-slate-900">
            {formatMoney(data.total)}
          </span>
        </div>
      </section>
    </div>
  )
}
