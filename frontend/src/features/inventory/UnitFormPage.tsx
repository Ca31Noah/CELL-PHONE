import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { toApiError, toFieldErrors } from '@/lib/api'

import {
  useCreateModelo,
  useCreateUnidad,
  useModelos,
  useUnidad,
  useUpdateUnidad,
} from './queries'
import type { Unidad } from './types'

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null
}

export function UnitFormPage() {
  const { unidadId } = useParams()
  const id = unidadId ? Number(unidadId) : null
  const unidad = useUnidad(id)

  if (id !== null && unidad.isPending) {
    return <FullScreenLoader />
  }

  if (id !== null && unidad.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {toApiError(unidad.error).message}
        </p>
        <Link to="/inventario" className="text-sm font-medium text-slate-700 underline">
          Volver al inventario
        </Link>
      </div>
    )
  }

  return <UnitForm key={id ?? 'nueva'} unidad={id !== null ? unidad.data : undefined} />
}

function UnitForm({ unidad }: { unidad?: Unidad }) {
  const navigate = useNavigate()
  const modelos = useModelos()
  const crearUnidad = useCreateUnidad()
  const actualizarUnidad = useUpdateUnidad(unidad?.id ?? 0)
  const crearModelo = useCreateModelo()

  const [modeloId, setModeloId] = useState(unidad?.modelo ? String(unidad.modelo.id) : '')
  const [imei, setImei] = useState(unidad?.imei ?? '')
  const [costo, setCosto] = useState(unidad?.costo ?? '')
  const [precio, setPrecio] = useState(unidad?.precio ?? '')
  const [nuevoModelo, setNuevoModelo] = useState(false)
  const [marca, setMarca] = useState('')
  const [nombre, setNombre] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const submitting =
    crearUnidad.isPending || actualizarUnidad.isPending || crearModelo.isPending

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {}

    if (!nuevoModelo && !modeloId) {
      errors.modelo_id = 'Seleccioná un modelo.'
    }
    if (nuevoModelo && !marca.trim()) {
      errors.marca = 'Ingresá la marca.'
    }
    if (nuevoModelo && !nombre.trim()) {
      errors.nombre = 'Ingresá el nombre del modelo.'
    }
    if (!/^\d{15}$/.test(imei.replace(/[\s-]+/g, ''))) {
      errors.imei = 'El IMEI debe tener 15 dígitos.'
    }
    if (!costo.trim()) {
      errors.costo = 'Ingresá el costo.'
    }
    if (!precio.trim()) {
      errors.precio = 'Ingresá el precio.'
    }

    return errors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    try {
      let destinoModelo = Number(modeloId)

      if (nuevoModelo) {
        const modelo = await crearModelo.mutateAsync({
          marca: marca.trim(),
          nombre: nombre.trim(),
        })
        destinoModelo = modelo.id
      }

      const payload = {
        modelo_id: destinoModelo,
        imei: imei.trim(),
        costo: costo.trim(),
        precio: precio.trim(),
      }

      if (unidad) {
        await actualizarUnidad.mutateAsync(payload)
      } else {
        await crearUnidad.mutateAsync(payload)
      }

      navigate('/inventario')
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {unidad ? 'Editar equipo' : 'Registrar equipo'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Cada equipo es una unidad única identificada por su IMEI.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="modelo_id" className="block text-sm font-medium text-slate-700">
              Modelo
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-500">
              <input
                type="checkbox"
                checked={nuevoModelo}
                onChange={(event) => setNuevoModelo(event.target.checked)}
              />
              Crear modelo nuevo
            </label>
          </div>

          {nuevoModelo ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <input
                  value={marca}
                  onChange={(event) => setMarca(event.target.value)}
                  placeholder="Marca (ej. Samsung)"
                  className={inputClass}
                />
                <FieldError message={fieldErrors.marca} />
              </div>
              <div>
                <input
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  placeholder="Modelo (ej. Galaxy A15)"
                  className={inputClass}
                />
                <FieldError message={fieldErrors.nombre} />
              </div>
            </div>
          ) : (
            <select
              id="modelo_id"
              value={modeloId}
              onChange={(event) => setModeloId(event.target.value)}
              className={inputClass}
            >
              <option value="">Seleccioná un modelo…</option>
              {(modelos.data ?? []).map((modelo) => (
                <option key={modelo.id} value={modelo.id}>
                  {modelo.marca} {modelo.nombre}
                </option>
              ))}
            </select>
          )}
          <FieldError message={fieldErrors.modelo_id} />
        </div>

        <div>
          <label htmlFor="imei" className="mb-1 block text-sm font-medium text-slate-700">
            IMEI
          </label>
          <input
            id="imei"
            inputMode="numeric"
            value={imei}
            onChange={(event) => setImei(event.target.value)}
            placeholder="15 dígitos"
            className={`${inputClass} font-mono`}
          />
          <FieldError message={fieldErrors.imei} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="costo" className="mb-1 block text-sm font-medium text-slate-700">
              Costo
            </label>
            <input
              id="costo"
              type="number"
              min="0"
              step="0.01"
              value={costo}
              onChange={(event) => setCosto(event.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
            <FieldError message={fieldErrors.costo} />
          </div>
          <div>
            <label htmlFor="precio" className="mb-1 block text-sm font-medium text-slate-700">
              Precio de venta
            </label>
            <input
              id="precio"
              type="number"
              min="0"
              step="0.01"
              value={precio}
              onChange={(event) => setPrecio(event.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
            <FieldError message={fieldErrors.precio} />
          </div>
        </div>

        {generalError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {generalError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to="/inventario"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Guardando…' : unidad ? 'Guardar cambios' : 'Guardar equipo'}
          </button>
        </div>
      </form>
    </div>
  )
}
