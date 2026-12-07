import { Link, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useCancelarPedidoPublico, usePagarPedido, usePedidoPublico } from './queries'

export function OrderStatusPage() {
  const { token = '' } = useParams()
  const pedido = usePedidoPublico(token)
  const pagar = usePagarPedido(token)
  const cancelar = useCancelarPedidoPublico(token)

  if (pedido.isPending) {
    return <FullScreenLoader />
  }

  if (pedido.isError) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p role="alert" className="text-sm text-slate-600">
          No encontramos ese pedido o el enlace ya no es válido.
        </p>
        <Link to="/tienda" className="text-sm font-medium text-slate-900 underline">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  const data = pedido.data
  const actionError = pagar.isError
    ? toApiError(pagar.error).message
    : cancelar.isError
      ? toApiError(cancelar.error).message
      : null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Pedido {data.numero}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Creado {formatDateTime(data.creado_en)}
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-500/20">
          {data.estado_label}
        </span>
      </header>

      {data.estado === 'pendiente' && (
        <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-sm font-semibold text-amber-900">Pago pendiente</h2>
          <p className="text-sm text-amber-800">
            Reservamos tus equipos. Completá el pago para confirmar el pedido.
          </p>

          <div className="rounded-lg border border-amber-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Simulación de MercadoPago
            </p>
            <p className="mt-1 text-xs text-slate-500">
              MercadoPago todavía no está conectado: no se cobra dinero real.
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">Total a pagar</span>
              <span className="text-xl font-semibold tabular-nums text-slate-900">
                {formatMoney(data.total)}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pagar.isPending}
                onClick={() => pagar.mutate()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pagar.isPending ? 'Procesando pago…' : 'Pagar ahora (simulado)'}
              </button>
              <button
                type="button"
                disabled={cancelar.isPending}
                onClick={() => cancelar.mutate()}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelar.isPending ? 'Cancelando…' : 'Cancelar pedido'}
              </button>
            </div>
          </div>

          {actionError && (
            <p role="alert" className="text-sm text-red-700">
              {actionError}
            </p>
          )}
        </section>
      )}

      {data.estado === 'pagado' && (
        <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
          <p className="font-semibold">¡Pago acreditado!</p>
          <p className="mt-1">
            Referencia {data.referencia_pago ?? '—'}. Te esperamos para{' '}
            {data.entrega === 'retiro'
              ? 'retirar el equipo en el local'
              : `enviarlo a ${data.direccion}`}.
          </p>
        </section>
      )}

      {data.estado === 'entregado' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          Pedido entregado. ¡Gracias por tu compra!
        </section>
      )}

      {data.estado === 'cancelado' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          Pedido cancelado. Los equipos volvieron al stock.
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Equipo</th>
              <th className="px-4 py-3 font-medium">IMEI</th>
              <th className="px-4 py-3 text-right font-medium">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((item) => (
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

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
          <span className="text-sm text-slate-500">Total</span>
          <span className="text-lg font-semibold tabular-nums text-slate-900">
            {formatMoney(data.total)}
          </span>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <h2 className="text-sm font-semibold text-slate-900">Datos del pedido</h2>
        <dl className="mt-3 grid gap-1 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-400">Cliente</dt>
            <dd>{data.cliente.nombre}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Teléfono</dt>
            <dd>{data.cliente.telefono}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Entrega</dt>
            <dd>{data.entrega_label}</dd>
          </div>
          {data.direccion && (
            <div>
              <dt className="text-xs text-slate-400">Dirección</dt>
              <dd>{data.direccion}</dd>
            </div>
          )}
        </dl>
      </section>

      <Link to="/tienda" className="inline-block text-sm font-medium text-slate-700 underline">
        Volver a la tienda
      </Link>
    </div>
  )
}
