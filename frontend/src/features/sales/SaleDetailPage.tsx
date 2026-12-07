import { Link, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useVenta } from './queries'

export function SaleDetailPage() {
  const { ventaId } = useParams()
  const venta = useVenta(Number(ventaId))

  if (venta.isPending) {
    return <FullScreenLoader />
  }

  if (venta.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(venta.error).message}
        </p>
        <Link to="/ventas" className="text-sm font-medium text-slate-700 underline">
          Volver a ventas
        </Link>
      </div>
    )
  }

  const data = venta.data

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Venta {data.numero ?? `#${data.id}`}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {formatDateTime(data.fecha)} · {data.vendedor?.name ?? 'Vendedor desconocido'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/ventas"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Volver
          </Link>
          <Link
            to={`/ventas/${data.id}/recibo`}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Imprimir recibo
          </Link>
        </div>
      </header>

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
                <td className="px-4 py-3 text-slate-700">{item.unidad?.modelo ?? 'Equipo'}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">
                  {item.unidad?.imei ?? '—'}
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
        <h2 className="text-sm font-semibold text-slate-900">Pagos</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {data.pagos?.map((pago) => (
            <li key={pago.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div>
                <p className="text-slate-700">{pago.metodo_label}</p>
                {pago.referencia && (
                  <p className="text-xs text-slate-500">Referencia: {pago.referencia}</p>
                )}
              </div>
              <span className="tabular-nums text-slate-900">{formatMoney(pago.monto)}</span>
            </li>
          ))}
        </ul>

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
