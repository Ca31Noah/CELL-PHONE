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
        <p role="alert" className="alert-error">
          {toApiError(venta.error).message}
        </p>
        <Link to="/ventas" className="text-sm font-medium text-neon-cyan underline underline-offset-4">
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
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Venta {data.numero ?? `#${data.id}`}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formatDateTime(data.fecha)} · {data.vendedor?.name ?? 'Vendedor desconocido'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/ventas"
            className="btn-outline"
          >
            Volver
          </Link>
          <Link
            to={`/ventas/${data.id}/recibo`}
            className="btn-neon"
          >
            Imprimir recibo
          </Link>
        </div>
      </header>

      <section className="card-neon animate-fade-up overflow-hidden">
        <table className="table-neon">
          <thead>
            <tr>
              <th className="px-4 py-3 font-medium">Modelo</th>
              <th className="px-4 py-3 font-medium">IMEI</th>
              <th className="px-4 py-3 text-right font-medium">Precio</th>
              <th className="px-4 py-3 text-right font-medium">Devolución</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item) => {
              const devolucion = item.unidad
                ? devolucionesPorUnidad.get(item.unidad.id)
                : undefined

              return (
                <tr key={item.id} className="align-top">
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{item.unidad?.modelo ?? 'Equipo'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {item.unidad?.imei ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-900 dark:text-white">
                    {formatMoney(item.precio)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {devolucion ? (
                      <div className="space-y-1">
                        <span className="chip-neon border-neon-rose/30 bg-neon-rose/10 text-neon-rose">
                          Devuelto
                        </span>
                        <p className="max-w-48 text-xs text-slate-500 dark:text-slate-400">{devolucion.motivo}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
                        className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80"
                      >
                        Devolver
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">Registrando…</span>
                    )}
                  </td>
                </tr>
              )
            })}

            {returningItemId !== null && (
              <tr>
                <td colSpan={4} className="bg-slate-100 px-4 py-4 dark:bg-slate-800/60">
                  <div className="flex flex-wrap items-start gap-2">
                    <input
                      value={motivo}
                      onChange={(event) => setMotivo(event.target.value)}
                      placeholder="Motivo de la devolución (ej. pantalla rota)"
                      className="input-neon min-w-60 flex-1"
                    />
                    <button
                      type="button"
                      disabled={devolver.isPending || motivo.trim().length < 3}
                      onClick={() => handleReturn(returningItemId)}
                      className="btn-danger"
                    >
                      {devolver.isPending ? 'Registrando…' : 'Confirmar devolución'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReturningItemId(null)
                        setReturnError(null)
                      }}
                      className="btn-outline"
                    >
                      Cancelar
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    El equipo queda marcado como defectuoso y no vuelve al stock.
                  </p>
                  {returnError && (
                    <p role="alert" className="mt-2 text-xs text-neon-rose">
                      {returnError}
                    </p>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="card-neon animate-fade-up p-5 [animation-delay:80ms]">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Pagos</h2>
        <ul className="mt-3 divide-y divide-white/5">
          {data.pagos?.map((pago) => (
            <li key={pago.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div>
                <p className="text-slate-600 dark:text-slate-300">{pago.metodo_label}</p>
                {pago.referencia && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Referencia: {pago.referencia}</p>
                )}
              </div>
              <span className="tabular-nums text-slate-900 dark:text-white">{formatMoney(pago.monto)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total</span>
          <span className="text-gradient text-xl font-semibold tabular-nums">
            {formatMoney(data.total)}
          </span>
        </div>
      </section>
    </div>
  )
}
