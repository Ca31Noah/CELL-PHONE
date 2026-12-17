import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { fetchUnidadPorImei } from '@/features/inventory/api'
import { useUnidades } from '@/features/inventory/queries'
import type { Unidad } from '@/features/inventory/types'
import { toApiError, toFieldErrors } from '@/lib/api'
import { formatMoney } from '@/lib/format'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { METODOS_PAGO } from './metodos-pago'
import { useCreateVenta } from './queries'
import type { MetodoPago } from './types'

interface PaymentRow {
  metodo: MetodoPago
  monto: string
  referencia: string
}

const inputClass = 'input-neon'

function toCents(value: string): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0
}

function centsToMoney(cents: number): string {
  return formatMoney((cents / 100).toFixed(2))
}

export function NewSalePage() {
  const navigate = useNavigate()
  const crearVenta = useCreateVenta()

  const [cart, setCart] = useState<Unidad[]>([])
  const [search, setSearch] = useState('')
  const [imei, setImei] = useState('')
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [buscandoImei, setBuscandoImei] = useState(false)
  const [pagos, setPagos] = useState<PaymentRow[]>([
    { metodo: 'efectivo', monto: '', referencia: '' },
  ])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const disponibles = useUnidades({
    estado: 'disponible',
    search: debouncedSearch || undefined,
    per_page: 8,
  })

  const totalCents = cart.reduce((sum, unidad) => sum + toCents(unidad.precio), 0)
  const pagadoCents = pagos.reduce((sum, pago) => sum + toCents(pago.monto), 0)
  const restanteCents = totalCents - pagadoCents

  function addToCart(unidad: Unidad) {
    setLookupError(null)

    if (unidad.estado !== 'disponible') {
      setLookupError('Ese equipo ya no está disponible.')
      return
    }

    setCart((current) =>
      current.some((item) => item.id === unidad.id) ? current : [...current, unidad],
    )
  }

  async function handleImeiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLookupError(null)
    setBuscandoImei(true)

    try {
      const unidad = await fetchUnidadPorImei(imei.replace(/[\s-]+/g, ''))
      addToCart(unidad)
      setImei('')
    } catch (error) {
      const apiError = toApiError(error)
      setLookupError(
        apiError.status === 404 ? 'No existe un equipo con ese IMEI.' : apiError.message,
      )
    } finally {
      setBuscandoImei(false)
    }
  }

  function updatePago(index: number, patch: Partial<PaymentRow>) {
    setPagos((current) =>
      current.map((pago, position) => (position === index ? { ...pago, ...patch } : pago)),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    if (cart.length === 0) {
      setGeneralError('Agregá al menos un equipo.')
      return
    }
    if (pagos.some((pago) => toCents(pago.monto) <= 0)) {
      setGeneralError('Cada pago debe tener un monto mayor a cero.')
      return
    }
    if (restanteCents !== 0) {
      setGeneralError('Los pagos deben cubrir exactamente el total de la venta.')
      return
    }

    try {
      const venta = await crearVenta.mutateAsync({
        unidad_ids: cart.map((unidad) => unidad.id),
        pagos: pagos.map((pago) => ({
          metodo: pago.metodo,
          monto: pago.monto.trim(),
          referencia: pago.referencia.trim() || null,
        })),
      })

      navigate(`/ventas/${venta.id}/recibo`)
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Nueva venta</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Buscá equipos por IMEI o modelo, cargá los pagos y emití el recibo.
          </p>
        </div>
        <Link
          to="/ventas"
          className="btn-outline"
        >
          Volver al historial
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card-neon animate-fade-up space-y-4 p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Agregar equipos</h2>

            <form onSubmit={handleImeiSubmit} className="flex gap-2">
              <input
                value={imei}
                onChange={(event) => setImei(event.target.value)}
                inputMode="numeric"
                placeholder="IMEI exacto (15 dígitos)"
                className={`${inputClass} font-mono`}
              />
              <button
                type="submit"
                disabled={buscandoImei || imei.trim() === ''}
                className="btn-neon shrink-0"
              >
                {buscandoImei ? 'Buscando…' : 'Buscar'}
              </button>
            </form>

            {lookupError && (
              <p role="alert" className="alert-error">
                {lookupError}
              </p>
            )}

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filtrar disponibles por IMEI o modelo…"
              className={inputClass}
            />

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="table-neon">
                <thead>
                  <tr>
                    <th className="px-3 py-2 font-medium">IMEI</th>
                    <th className="px-3 py-2 font-medium">Modelo</th>
                    <th className="px-3 py-2 text-right font-medium">Precio</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {disponibles.isPending && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                        Cargando equipos…
                      </td>
                    </tr>
                  )}

                  {disponibles.isSuccess && disponibles.data.data.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                        No hay equipos disponibles con ese filtro.
                      </td>
                    </tr>
                  )}

                  {disponibles.data?.data.map((unidad) => {
                    const enCarrito = cart.some((item) => item.id === unidad.id)

                    return (
                      <tr key={unidad.id}>
                        <td className="px-3 py-2 font-mono text-xs text-slate-600 dark:text-slate-300">
                          {unidad.imei}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {unidad.modelo
                            ? `${unidad.modelo.marca} ${unidad.modelo.nombre}`
                            : '—'}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-900 dark:text-white">
                          {formatMoney(unidad.precio)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            disabled={enCarrito}
                            onClick={() => addToCart(unidad)}
                            className="text-xs font-medium text-neon-cyan transition hover:text-neon-cyan/80 disabled:cursor-not-allowed disabled:text-slate-500 dark:disabled:text-slate-500"
                          >
                            {enCarrito ? 'En carrito' : 'Agregar'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card-neon space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Carrito</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">{cart.length} equipos</span>
            </div>

            {cart.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Todavía no agregaste equipos.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {cart.map((unidad) => (
                  <li key={unidad.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {unidad.modelo
                          ? `${unidad.modelo.marca} ${unidad.modelo.nombre}`
                          : 'Equipo'}
                      </p>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{unidad.imei}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm tabular-nums text-slate-900 dark:text-white">
                        {formatMoney(unidad.precio)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((current) => current.filter((item) => item.id !== unidad.id))
                        }
                        className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80"
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {fieldErrors.unidad_ids && (
              <p className="text-xs text-neon-rose">{fieldErrors.unidad_ids}</p>
            )}
          </section>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 self-start lg:sticky lg:top-6">
          <section className="card-neon space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Pagos</h2>
              <button
                type="button"
                onClick={() =>
                  setPagos((current) => [
                    ...current,
                    { metodo: 'efectivo', monto: '', referencia: '' },
                  ])
                }
                className="text-xs font-medium text-neon-cyan transition hover:text-neon-cyan/80"
              >
                + Agregar pago
              </button>
            </div>

            {pagos.map((pago, index) => (
              <div key={index} className="animate-scale-in space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="grid grid-cols-[1fr_120px] gap-2">
                  <select
                    value={pago.metodo}
                    onChange={(event) =>
                      updatePago(index, { metodo: event.target.value as MetodoPago })
                    }
                    className={inputClass}
                  >
                    {METODOS_PAGO.map((metodo) => (
                      <option key={metodo.value} value={metodo.value}>
                        {metodo.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={pago.monto}
                    onChange={(event) => updatePago(index, { monto: event.target.value })}
                    placeholder="Monto"
                    className={inputClass}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    value={pago.referencia}
                    onChange={(event) => updatePago(index, { referencia: event.target.value })}
                    placeholder="Referencia (opcional)"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    disabled={pagos.length === 1}
                    onClick={() =>
                      setPagos((current) => current.filter((_, position) => position !== index))
                    }
                    className="btn-outline shrink-0 px-3 text-xs"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}

            {fieldErrors.pagos && <p className="text-xs text-neon-rose">{fieldErrors.pagos}</p>}
          </section>

          <section className="card-neon space-y-2 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Total</span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {centsToMoney(totalCents)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Pagado</span>
              <span className="tabular-nums text-slate-600 dark:text-slate-300">{centsToMoney(pagadoCents)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-sm">
              <span className="text-slate-500 dark:text-slate-400">
                {restanteCents > 0 ? 'Falta' : restanteCents < 0 ? 'Excede' : 'Estado'}
              </span>
              <span
                className={`font-semibold tabular-nums ${
                  restanteCents === 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : restanteCents > 0
                      ? 'text-neon-amber'
                      : 'text-neon-rose'
                }`}
              >
                {restanteCents === 0 ? 'Pago completo' : centsToMoney(Math.abs(restanteCents))}
              </span>
            </div>

            {generalError && (
              <p role="alert" className="alert-error">
                {generalError}
              </p>
            )}

            <button
              type="submit"
              disabled={crearVenta.isPending}
              className="btn-neon mt-2 w-full"
            >
              {crearVenta.isPending ? 'Registrando venta…' : 'Registrar venta'}
            </button>
          </section>
        </form>
      </div>
    </div>
  )
}
