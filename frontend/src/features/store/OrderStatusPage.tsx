import { Link, useParams } from 'react-router-dom'

import { EstadoPedidoBadge } from '@/components/EstadoPedidoBadge'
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
      <div className="card-neon mx-auto max-w-md animate-fade-up space-y-4 p-6 text-center">
        <p role="alert" className="text-sm text-slate-400">
          No encontramos ese pedido o el enlace ya no es válido.
        </p>
        <Link to="/" className="text-sm font-medium text-neon-cyan underline underline-offset-4">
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
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Pedido {data.numero}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Creado {formatDateTime(data.creado_en)}
          </p>
        </div>
        <EstadoPedidoBadge estado={data.estado} label={data.estado_label} />
      </header>

      {data.estado === 'pendiente' && (
        <section className="animate-fade-up space-y-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/10 p-5 shadow-[0_0_30px_rgb(251_191_36/0.08)]">
          <h2 className="text-sm font-semibold text-neon-amber">Pago pendiente</h2>
          <p className="text-sm text-amber-200/80">
            Reservamos tus equipos. Completá el pago para confirmar el pedido.
          </p>

          <div className="rounded-xl border border-white/10 bg-ink-950/60 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Simulación de MercadoPago
            </p>
            <p className="mt-1 text-xs text-slate-400">
              MercadoPago todavía no está conectado: no se cobra dinero real.
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-400">Total a pagar</span>
              <span className="text-gradient text-xl font-semibold tabular-nums">
                {formatMoney(data.total)}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pagar.isPending}
                onClick={() => pagar.mutate()}
                className="btn-neon"
              >
                {pagar.isPending ? 'Procesando pago…' : 'Pagar ahora (simulado)'}
              </button>
              <button
                type="button"
                disabled={cancelar.isPending}
                onClick={() => cancelar.mutate()}
                className="btn-outline"
              >
                {cancelar.isPending ? 'Cancelando…' : 'Cancelar pedido'}
              </button>
            </div>
          </div>

          {actionError && (
            <p role="alert" className="text-sm text-neon-rose">
              {actionError}
            </p>
          )}
        </section>
      )}

      {data.estado === 'pagado' && (
        <section className="alert-success animate-fade-up p-5">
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
        <section className="card-neon animate-fade-up p-5 text-sm text-slate-400">
          Pedido entregado. ¡Gracias por tu compra!
        </section>
      )}

      {data.estado === 'cancelado' && (
        <section className="card-neon animate-fade-up p-5 text-sm text-slate-400">
          Pedido cancelado. Los equipos volvieron al stock.
        </section>
      )}

      <section className="card-neon animate-fade-up overflow-hidden [animation-delay:80ms]">
        <table className="table-neon">
          <thead>
            <tr>
              <th>Equipo</th>
              <th>IMEI</th>
              <th className="text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id}>
                <td className="text-slate-300">{item.unidad.modelo ?? 'Equipo'}</td>
                <td className="font-mono text-xs text-slate-400">
                  {item.unidad.imei}
                </td>
                <td className="text-right tabular-nums text-white">
                  {formatMoney(item.precio)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
          <span className="text-sm text-slate-400">Total</span>
          <span className="text-gradient text-lg font-semibold tabular-nums">
            {formatMoney(data.total)}
          </span>
        </div>
      </section>

      <section className="card-neon animate-fade-up p-5 text-sm text-slate-400 [animation-delay:120ms]">
        <h2 className="text-sm font-semibold text-white">Datos del pedido</h2>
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

      <Link to="/" className="inline-block text-sm font-medium text-neon-cyan underline underline-offset-4">
        Volver a la tienda
      </Link>
    </div>
  )
}
