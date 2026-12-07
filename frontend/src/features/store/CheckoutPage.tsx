import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { toApiError, toFieldErrors } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'
import { useCrearPedido } from './queries'

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const cart = useCart()
  const crearPedido = useCrearPedido()

  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [entrega, setEntrega] = useState<'retiro' | 'envio'>('retiro')
  const [direccion, setDireccion] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm text-slate-500">Tu carrito está vacío.</p>
        <Link
          to="/tienda"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Ver celulares
        </Link>
      </div>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    try {
      const pedido = await crearPedido.mutateAsync({
        cliente: {
          nombre: nombre.trim(),
          telefono: telefono.trim(),
          email: email.trim() || undefined,
        },
        entrega,
        direccion: entrega === 'envio' ? direccion.trim() : undefined,
        items: cart.lines.map((line) => ({
          modelo_id: line.modeloId,
          cantidad: line.cantidad,
        })),
      })

      cart.clear()
      navigate(`/tienda/pedido/${pedido.token}`)
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Finalizar pedido</h1>
          <p className="mt-1 text-sm text-slate-500">
            Dejanos tus datos y reservamos los equipos para el pago.
          </p>
        </div>
        <Link to="/tienda" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Seguir comprando
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-sm font-semibold text-slate-900">Datos de contacto</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nombre" className="mb-1 block text-sm font-medium text-slate-700">
                Nombre y apellido
              </label>
              <input
                id="nombre"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className={inputClass}
              />
              <FieldError message={fieldErrors['cliente.nombre']} />
            </div>
            <div>
              <label htmlFor="telefono" className="mb-1 block text-sm font-medium text-slate-700">
                Teléfono
              </label>
              <input
                id="telefono"
                value={telefono}
                onChange={(event) => setTelefono(event.target.value)}
                className={inputClass}
              />
              <FieldError message={fieldErrors['cliente.telefono']} />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
            <FieldError message={fieldErrors['cliente.email']} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Entrega</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { value: 'retiro' as const, label: 'Retiro en el local' },
                { value: 'envio' as const, label: 'Envío a domicilio' },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    entrega === option.value
                      ? 'border-slate-900 bg-slate-50 font-medium text-slate-900'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="entrega"
                    value={option.value}
                    checked={entrega === option.value}
                    onChange={() => setEntrega(option.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          {entrega === 'envio' && (
            <div>
              <label
                htmlFor="direccion"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Dirección de envío
              </label>
              <input
                id="direccion"
                value={direccion}
                onChange={(event) => setDireccion(event.target.value)}
                className={inputClass}
              />
              <FieldError message={fieldErrors.direccion} />
            </div>
          )}

          {generalError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {generalError}
            </p>
          )}

          <button
            type="submit"
            disabled={crearPedido.isPending}
            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {crearPedido.isPending ? 'Creando pedido…' : 'Crear pedido y continuar al pago'}
          </button>
        </form>

        <aside className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Tu carrito</h2>

          <ul className="divide-y divide-slate-100">
            {cart.lines.map((line) => (
              <li key={line.modeloId} className="space-y-2 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {line.marca} {line.nombre}
                    </p>
                    <p className="text-xs text-slate-500">
                      Desde {formatMoney(line.precio)} c/u
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(line.modeloId)}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    Quitar
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cart.decrement(line.modeloId)}
                    className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums">{line.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => cart.increment(line.modeloId)}
                    disabled={line.cantidad >= line.disponibles}
                    className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-500">Total estimado</span>
            <span className="text-lg font-semibold tabular-nums text-slate-900">
              {formatMoney(cart.totalEstimado)}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            El total final se calcula con los equipos asignados al confirmar el pedido.
          </p>
        </aside>
      </div>
    </div>
  )
}
