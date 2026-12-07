import { Link, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useVenta } from './queries'

export function ReceiptPage() {
  const { ventaId } = useParams()
  const venta = useVenta(Number(ventaId))

  if (venta.isPending) {
    return <FullScreenLoader />
  }

  if (venta.isError) {
    return (
      <div className="mx-auto max-w-md space-y-4 p-6">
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
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto w-[80mm] max-w-full bg-white p-4 font-mono text-[12px] leading-tight text-black shadow-sm print:w-[80mm] print:p-0 print:shadow-none">
        <header className="text-center">
          <p className="text-base font-bold tracking-widest">CELL-PHONE</p>
          <p className="text-[11px]">Recibo de venta</p>
        </header>

        <div className="my-3 border-t border-dashed border-black/40" />

        <div className="space-y-0.5">
          <p>Nº: {data.numero ?? `#${data.id}`}</p>
          <p>Fecha: {formatDateTime(data.fecha)}</p>
          <p>Vendedor: {data.vendedor?.name ?? '—'}</p>
        </div>

        <div className="my-3 border-t border-dashed border-black/40" />

        <ul className="space-y-2">
          {data.items?.map((item) => (
            <li key={item.id}>
              <p className="font-semibold">{item.unidad?.modelo ?? 'Equipo'}</p>
              <div className="flex justify-between gap-2">
                <span>IMEI {item.unidad?.imei ?? '—'}</span>
                <span>{formatMoney(item.precio)}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="my-3 border-t border-dashed border-black/40" />

        <div className="flex justify-between text-sm font-bold">
          <span>TOTAL</span>
          <span>{formatMoney(data.total)}</span>
        </div>

        <div className="my-3 border-t border-dashed border-black/40" />

        <div className="space-y-1">
          {data.pagos?.map((pago) => (
            <div key={pago.id} className="flex justify-between gap-2">
              <span>
                {pago.metodo_label}
                {pago.referencia ? ` (${pago.referencia})` : ''}
              </span>
              <span>{formatMoney(pago.monto)}</span>
            </div>
          ))}
        </div>

        <div className="my-3 border-t border-dashed border-black/40" />

        <p className="text-center">¡Gracias por su compra!</p>
      </div>

      <div className="mx-auto mt-4 flex w-[80mm] max-w-full justify-between print:hidden">
        <Link
          to="/ventas"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Volver
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Imprimir
        </button>
      </div>
    </div>
  )
}
