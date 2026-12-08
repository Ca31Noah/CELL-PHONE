import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { toApiError, toFieldErrors } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'
import { useCrearPedido } from './queries'

const inputClass = 'input-neon'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-neon-rose">{message}</p> : null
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
      <div className="card-neon mx-auto max-w-md animate-fade-up border-dashed px-6 py-12 text-center">
        <p className="text-sm text-slate-400">Tu carrito está vacío.</p>
        <Link to="/" className="btn-neon mt-4">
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
      navigate(`/pedido/${pedido.token}`)
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Finalizar pedido</h1>
          <p className="mt-1 text-sm text-slate-400">
            Dejanos tus datos y reservamos los equipos para el pago.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-medium text-slate-400 transition hover:text-neon-cyan"
        >
          Seguir comprando
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSubmit}
          className="card-neon animate-fade-up space-y-5 p-6 [animation-delay:60ms]"
        >
          <h2 className="text-sm font-semibold text-white">Datos de contacto</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nombre" className="label-neon">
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
              <label htmlFor="telefono" className="label-neon">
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
            <label htmlFor="email" className="label-neon">
              Email <span className="font-normal normal-case text-slate-500">(opcional)</span>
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
            <p className="text-sm font-medium text-slate-300">Entrega</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { value: 'retiro' as const, label: 'Retiro en el local' },
                { value: 'envio' as const, label: 'Envío a domicilio' },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition duration-300 ${
                    entrega === option.value
                      ? 'border-neon-cyan/60 bg-neon-cyan/10 font-medium text-white shadow-glow-cyan'
                      : 'border-white/10 text-slate-400 hover:border-white/25 hover:bg-white/5'
                  }`}
                >
                  <input
                    type="radio"
                    name="entrega"
                    value={option.value}
                    checked={entrega === option.value}
                    onChange={() => setEntrega(option.value)}
                    className="accent-neon-cyan"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          {entrega === 'envio' && (
            <div>
              <label htmlFor="direccion" className="label-neon">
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
            <p role="alert" className="alert-error">
              {generalError}
            </p>
          )}

          <button
            type="submit"
            disabled={crearPedido.isPending}
            className="btn-neon w-full"
          >
            {crearPedido.isPending ? 'Creando pedido…' : 'Crear pedido y continuar al pago'}
          </button>
        </form>

        <aside className="card-neon h-fit animate-fade-up space-y-3 p-5 [animation-delay:120ms]">
          <h2 className="text-sm font-semibold text-white">Tu carrito</h2>

          <ul className="divide-y divide-white/5">
            {cart.lines.map((line) => (
              <li key={line.modeloId} className="space-y-2 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {line.marca} {line.nombre}
                    </p>
                    <p className="text-xs text-slate-400">
                      Desde {formatMoney(line.precio)} c/u
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(line.modeloId)}
                    className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80"
                  >
                    Quitar
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cart.decrement(line.modeloId)}
                    className="size-7 rounded-md border border-white/15 text-sm text-slate-200 transition hover:border-neon-cyan/50 hover:bg-white/10"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums">{line.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => cart.increment(line.modeloId)}
                    disabled={line.cantidad >= line.disponibles}
                    className="size-7 rounded-md border border-white/15 text-sm text-slate-200 transition hover:border-neon-cyan/50 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-sm text-slate-400">Total estimado</span>
            <span className="text-gradient text-lg font-semibold tabular-nums">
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
