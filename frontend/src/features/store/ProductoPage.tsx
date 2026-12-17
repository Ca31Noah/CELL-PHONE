import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { useToast } from '@/components/ToastProvider'
import { toApiError } from '@/lib/api'
import { formatMoney } from '@/lib/format'

import { useModeloPublico } from './queries'
import { useCart } from './useCart'

export function ProductoPage() {
  const { modeloId } = useParams()
  const id = Number(modeloId)
  const modelo = useModeloPublico(id)
  const cart = useCart()
  const { notify } = useToast()
  const [fotoActiva, setFotoActiva] = useState(0)

  if (modelo.isPending) {
    return (
      <div className="grid gap-8 md:grid-cols-2" aria-hidden>
        <div className="card-neon aspect-[4/5] animate-pulse bg-slate-100" />
        <div className="space-y-4">
          <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    )
  }

  if (modelo.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="alert-error">
          {toApiError(modelo.error).message}
        </p>
        <Link
          to="/"
          className="text-sm font-medium text-neon-cyan underline underline-offset-4"
        >
          Volver al catálogo
        </Link>
      </div>
    )
  }

  const data = modelo.data
  const foto = data.fotos[fotoActiva] ?? data.fotos[0]
  const enCarrito = cart.lines.find((line) => line.modeloId === data.id)?.cantidad ?? 0
  const sinStock = data.disponibles === 0 || enCarrito >= data.disponibles
  const rango =
    data.precio_desde === data.precio_hasta
      ? formatMoney(data.precio_desde)
      : `${formatMoney(data.precio_desde)} – ${formatMoney(data.precio_hasta)}`

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-neon-cyan"
      >
        ← Volver al catálogo
      </Link>

      <div className="grid items-start gap-8 md:grid-cols-2">
        <div className="space-y-3">
          <div className="card-neon relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
            {foto ? (
              <img
                src={foto.url}
                alt={`${data.marca} ${data.nombre}`}
                className="h-full w-full object-contain p-6"
              />
            ) : (
              <div
                aria-hidden
                className="flex h-full w-full items-center justify-center text-6xl text-slate-300"
              >
                📱
              </div>
            )}
          </div>

          {data.fotos.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {data.fotos.map((opcion, index) => (
                <button
                  key={opcion.id}
                  type="button"
                  onClick={() => setFotoActiva(index)}
                  aria-pressed={index === fotoActiva}
                  aria-label={`Ver foto ${index + 1}`}
                  className={`size-16 overflow-hidden rounded-xl border-2 bg-slate-50 transition ${
                    index === fotoActiva
                      ? 'border-neon-cyan'
                      : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  <img src={opcion.url} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-neon-cyan">{data.marca}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {data.nombre}
            </h1>
          </div>

          <p className="text-3xl font-semibold tabular-nums text-slate-900">{rango}</p>

          <span
            className={`chip-neon ${
              data.disponibles > 0
                ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                : 'border-neon-rose/30 bg-rose-50 text-neon-rose'
            }`}
          >
            {data.disponibles > 0
              ? `${data.disponibles} ${data.disponibles === 1 ? 'equipo disponible' : 'equipos disponibles'}`
              : 'Sin stock'}
          </span>

          <p className="text-sm text-slate-500">
            Cada equipo es una unidad única identificada por su IMEI. El precio final se
            confirma al asignar el equipo en el pedido.
          </p>

          <button
            type="button"
            disabled={sinStock}
            onClick={() => {
              cart.add({
                modeloId: data.id,
                marca: data.marca,
                nombre: data.nombre,
                precio: data.precio_desde,
                disponibles: data.disponibles,
                foto: data.fotos[0]?.url ?? null,
              })
              notify(`${data.marca} ${data.nombre} agregado al carrito`, 'info')
            }}
            className="btn-neon w-full"
          >
            {sinStock ? (data.disponibles === 0 ? 'Sin stock' : 'Ya está en el carrito') : 'Agregar al carrito'}
          </button>

          <button type="button" onClick={cart.open} className="btn-outline w-full">
            Ver carrito
          </button>
        </div>
      </div>
    </div>
  )
}
