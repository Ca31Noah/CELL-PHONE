import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useToast } from '@/components/ToastProvider'
import { toApiError, toFieldErrors } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useCart } from './useCart'
import { useCrearPedido } from './queries'

const inputClass = 'input-neon'

const PASOS = [
  { id: 1, label: 'Contacto' },
  { id: 2, label: 'Entrega' },
  { id: 3, label: 'Confirmar' },
] as const

type Paso = (typeof PASOS)[number]['id']

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-neon-rose">{message}</p> : null
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const cart = useCart()
  const crearPedido = useCrearPedido()
  const { notify } = useToast()

  const [paso, setPaso] = useState<Paso>(1)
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
        <p className="text-sm text-slate-500">Tu carrito está vacío.</p>
        <Link to="/" className="btn-neon mt-4">
          Ver celulares
        </Link>
      </div>
    )
  }

  function validateStep(step: Paso): boolean {
    const errors: Record<string, string> = {}

    if (step === 1) {
      if (!nombre.trim()) {
        errors['cliente.nombre'] = 'Ingresá tu nombre.'
      }
      if (!telefono.trim()) {
        errors['cliente.telefono'] = 'Ingresá tu teléfono.'
      }
    }

    if (step === 2 && entrega === 'envio' && !direccion.trim()) {
      errors.direccion = 'Ingresá la dirección de envío.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function advance() {
    if (validateStep(paso)) {
      setPaso((paso + 1) as Paso)
    }
  }

  function goBack() {
    setFieldErrors({})
    setGeneralError(null)
    setPaso((paso - 1) as Paso)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (paso < 3) {
      advance()
      return
    }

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
      notify('Pedido creado, ahora completá el pago')
      navigate(`/pedido/${pedido.token}`)
    } catch (error) {
      const mappedErrors = toFieldErrors(error)
      setFieldErrors(mappedErrors)
      setGeneralError(toApiError(error).message)

      // Send the customer back to the step that owns the failing field.
      const keys = Object.keys(mappedErrors)
      if (keys.some((key) => key.startsWith('cliente.'))) {
        setPaso(1)
      } else if (mappedErrors.direccion) {
        setPaso(2)
      }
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
        <Link
          to="/"
          className="text-sm font-medium text-slate-500 transition hover:text-neon-cyan"
        >
          Seguir comprando
        </Link>
      </header>

      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {PASOS.map((item, index) => {
          const activo = paso === item.id
          const completado = paso > item.id

          return (
            <li key={item.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => completado && setPaso(item.id)}
                disabled={!completado}
                aria-current={activo ? 'step' : undefined}
                className="flex items-center gap-2 disabled:cursor-default"
              >
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                    activo
                      ? 'bg-slate-900 text-white'
                      : completado
                        ? 'bg-neon-cyan/15 text-neon-cyan'
                        : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {completado ? '✓' : item.id}
                </span>
                <span
                  className={
                    activo ? 'font-semibold text-slate-900' : 'text-slate-500'
                  }
                >
                  {item.label}
                </span>
              </button>
              {index < PASOS.length - 1 && (
                <span aria-hidden className="h-px w-6 bg-slate-300" />
              )}
            </li>
          )
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSubmit}
          className="card-neon animate-fade-up space-y-5 p-6 [animation-delay:60ms]"
        >
          {paso === 1 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Datos de contacto</h2>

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
            </section>
          )}

          {paso === 2 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Entrega</h2>

              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { value: 'retiro' as const, label: 'Retiro en el local' },
                  { value: 'envio' as const, label: 'Envío a domicilio' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition duration-300 ${
                      entrega === option.value
                        ? 'border-neon-cyan/60 bg-neon-cyan/10 font-medium text-slate-900 shadow-glow-cyan'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-100'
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
            </section>
          )}

          {paso === 3 && (
            <section className="space-y-5">
              <h2 className="text-sm font-semibold text-slate-900">Confirmá tu pedido</h2>

              <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Contacto
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaso(1)}
                    className="text-xs font-medium text-neon-cyan hover:underline"
                  >
                    Editar
                  </button>
                </div>
                <p className="text-sm text-slate-900">{nombre}</p>
                <p className="text-sm text-slate-500">
                  {telefono}
                  {email && ` · ${email}`}
                </p>
              </div>

              <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Entrega
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaso(2)}
                    className="text-xs font-medium text-neon-cyan hover:underline"
                  >
                    Editar
                  </button>
                </div>
                <p className="text-sm text-slate-900">
                  {entrega === 'retiro' ? 'Retiro en el local' : 'Envío a domicilio'}
                </p>
                {entrega === 'envio' && (
                  <p className="text-sm text-slate-500">{direccion}</p>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Equipos
                </p>
                {cart.lines.map((line) => (
                  <div
                    key={line.modeloId}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-slate-700">
                      {line.cantidad} × {line.marca} {line.nombre}
                    </span>
                    <span className="tabular-nums text-slate-900">
                      {formatMoney(Number(line.precio) * line.cantidad)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {generalError && (
            <p role="alert" className="alert-error">
              {generalError}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {paso > 1 ? (
              <button type="button" onClick={goBack} className="btn-outline">
                Volver
              </button>
            ) : (
              <Link to="/" className="btn-outline">
                Seguir comprando
              </Link>
            )}

            {paso < 3 ? (
              <button type="button" onClick={advance} className="btn-neon">
                Continuar
              </button>
            ) : (
              <button type="submit" disabled={crearPedido.isPending} className="btn-neon">
                {crearPedido.isPending
                  ? 'Creando pedido…'
                  : 'Crear pedido y continuar al pago'}
              </button>
            )}
          </div>
        </form>

        <aside className="card-neon h-fit animate-fade-up space-y-3 p-5 [animation-delay:120ms]">
          <h2 className="text-sm font-semibold text-slate-900">Tu carrito</h2>

          <ul className="divide-y divide-white/5">
            {cart.lines.map((line) => (
              <li key={line.modeloId} className="animate-slide-in space-y-2 py-3">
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
                    className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80"
                  >
                    Quitar
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cart.decrement(line.modeloId)}
                    className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:border-neon-cyan/50 hover:bg-slate-200"
                  >
                    −
                  </button>
                  <span
                    key={line.cantidad}
                    className="w-8 animate-pop text-center text-sm tabular-nums"
                  >
                    {line.cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() => cart.increment(line.modeloId)}
                    disabled={line.cantidad >= line.disponibles}
                    className="size-7 rounded-md border border-slate-300 text-sm text-slate-700 transition hover:border-neon-cyan/50 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-500">Total estimado</span>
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
