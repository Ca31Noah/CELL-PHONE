import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'

import { useDevolverUnidad, useVenta } from './queries'
import type { Devolucion } from './types'

export function SaleDetailPage() {
  const { ventaId } = useParams()
  const id = Number(ventaId)
  const venta = useVenta(id)
  const devolver = useDevolverUnidad(id)

  const [returningItemId, setReturningItemId] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const [returnError, setReturnError] = useState<string | null>(null)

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

  const devolucionesPorUnidad = new Map<number, Devolucion>()
  for (const devolucion of data.devoluciones ?? []) {
    if (devolucion.unidad) {
      devolucionesPorUnidad.set(devolucion.unidad.id, devolucion)
    }
  }

  async function handleReturn(unidadId: number) {
    setReturnError(null)

    try {
      await devolver.mutateAsync({ unidad_id: unidadId, motivo: motivo.trim() })
      setReturningItemId(null)
      setMotivo('')
    } catch (error) {
      setReturnError(toApiError(error).message)
    }
  }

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
              <th className="px-4 py-3 text-right font-medium">Devolución</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items?.map((item) => {
              const devolucion = item.unidad
                ? devolucionesPorUnidad.get(item.unidad.id)
                : undefined

              return (
                <tr key={item.id} className="align-top">
                  <td className="px-4 py-3 text-slate-700">{item.unidad?.modelo ?? 'Equipo'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {item.unidad?.imei ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-900">
                    {formatMoney(item.precio)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {devolucion ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                          Devuelto
                        </span>
                        <p className="max-w-48 text-xs text-slate-500">{devolucion.motivo}</p>
                        <p className="text-[11px] text-slate-400">
                          {formatDateTime(devolucion.fecha)}
                        </p>
                      </div>
                    ) : item.unidad && returningItemId !== item.unidad.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReturningItemId(item.unidad!.id)
                          setMotivo('')
                          setReturnError(null)
                        }}
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                      >
                        Devolver
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Registrando…</span>
                    )}
                  </td>
                </tr>
              )
            })}

            {returningItemId !== null && (
              <tr>
                <td colSpan={4} className="bg-slate-50 px-4 py-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <input
                      value={motivo}
                      onChange={(event) => setMotivo(event.target.value)}
                      placeholder="Motivo de la devolución (ej. pantalla rota)"
                      className="min-w-60 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                    />
                    <button
                      type="button"
                      disabled={devolver.isPending || motivo.trim().length < 3}
                      onClick={() => handleReturn(returningItemId)}
                      className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {devolver.isPending ? 'Registrando…' : 'Confirmar devolución'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReturningItemId(null)
                        setReturnError(null)
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      Cancelar
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    El equipo queda marcado como defectuoso y no vuelve al stock.
                  </p>
                  {returnError && (
                    <p role="alert" className="mt-2 text-xs text-red-600">
                      {returnError}
                    </p>
                  )}
                </td>
              </tr>
            )}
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
