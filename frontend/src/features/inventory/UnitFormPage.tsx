import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { useToast } from '@/components/ToastProvider'
import { toApiError, toFieldErrors } from '@/lib/api'

import {
  useCreateModelo,
  useCreateUnidad,
  useDeleteModeloFoto,
  useModelos,
  useUnidad,
  useUpdateUnidad,
  useUploadModeloFoto,
} from './queries'
import type { Unidad } from './types'

const inputClass = 'input-neon'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-neon-rose">{message}</p> : null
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
        <p role="alert" className="alert-error">
          {toApiError(unidad.error).message}
        </p>
        <Link to="/inventario" className="text-sm font-medium text-neon-cyan underline underline-offset-4">
          Volver al inventario
        </Link>
      </div>
    )
  }

  return <UnitForm key={id ?? 'nueva'} unidad={id !== null ? unidad.data : undefined} />
}

function UnitForm({ unidad }: { unidad?: Unidad }) {
  const navigate = useNavigate()
  const { notify } = useToast()
  const modelos = useModelos()
  const crearUnidad = useCreateUnidad()
  const actualizarUnidad = useUpdateUnidad(unidad?.id ?? 0)
  const crearModelo = useCreateModelo()
  const subirFoto = useUploadModeloFoto()
  const borrarFoto = useDeleteModeloFoto()

  const [modeloId, setModeloId] = useState(unidad?.modelo ? String(unidad.modelo.id) : '')
  const [imei, setImei] = useState(unidad?.imei ?? '')
  const [costo, setCosto] = useState(unidad?.costo ?? '')
  const [precio, setPrecio] = useState(unidad?.precio ?? '')
  const [nuevoModelo, setNuevoModelo] = useState(false)
  const [marca, setMarca] = useState('')
  const [nombre, setNombre] = useState('')
  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [fotoPreview, setFotoPreview] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const submitting =
    crearUnidad.isPending ||
    actualizarUnidad.isPending ||
    crearModelo.isPending ||
    subirFoto.isPending

  useEffect(() => {
    return () => {
      if (fotoPreview) {
        URL.revokeObjectURL(fotoPreview)
      }
    }
  }, [fotoPreview])

  function handleNuevaFotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    event.target.value = ''
    setFotoFile(file)
    setFotoPreview(file ? URL.createObjectURL(file) : null)
  }

  // Photos belong to the model, so only an already saved model can receive one.
  const modeloSeleccionado = nuevoModelo
    ? undefined
    : (modelos.data ?? []).find((modelo) => String(modelo.id) === modeloId)

  async function handleFotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file || !modeloSeleccionado) {
      return
    }

    try {
      await subirFoto.mutateAsync({ modeloId: modeloSeleccionado.id, file })
      notify('Foto cargada')
    } catch (error) {
      notify(toApiError(error).message, 'error')
    }
  }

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

        // The photo needs the model id, so it uploads right after creation.
        if (fotoFile) {
          try {
            await subirFoto.mutateAsync({ modeloId: modelo.id, file: fotoFile })
          } catch (error) {
            notify(toApiError(error).message, 'error')
          }
        }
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

      notify(unidad ? 'Equipo actualizado' : 'Equipo registrado')
      navigate('/inventario')
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {unidad ? 'Editar equipo' : 'Registrar equipo'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Cada equipo es una unidad única identificada por su IMEI.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="card-neon animate-fade-up space-y-5 p-6"
      >
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="modelo_id" className="block text-sm font-medium text-slate-600 dark:text-slate-300">
              Modelo
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={nuevoModelo}
                onChange={(event) => setNuevoModelo(event.target.checked)}
                className="accent-neon-cyan"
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
              <div className="sm:col-span-2">
                <label htmlFor="nueva-foto" className="label-neon">
                  Foto del modelo{' '}
                  <span className="font-normal normal-case text-slate-500 dark:text-slate-400">
                    (opcional)
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  {fotoPreview && (
                    <img
                      src={fotoPreview}
                      alt=""
                      className="size-16 rounded-lg border border-slate-200 object-cover dark:border-slate-800"
                    />
                  )}
                  <input
                    id="nueva-foto"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleNuevaFotoChange}
                    className="text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 dark:text-slate-400 dark:file:bg-slate-800 dark:file:text-slate-200"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Se convierte a WebP y queda asociada al modelo nuevo al guardar.
                </p>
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

        {modeloSeleccionado && (
          <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Foto del modelo
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {modeloSeleccionado.marca} {modeloSeleccionado.nombre} · se muestra en la
                  tienda para todos sus equipos
                </p>
              </div>
              <label className="btn-outline cursor-pointer px-3 py-1.5 text-xs">
                {subirFoto.isPending ? 'Subiendo…' : 'Subir foto'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={subirFoto.isPending}
                  onChange={handleFotoChange}
                />
              </label>
            </div>

            {(modeloSeleccionado.fotos?.length ?? 0) > 0 ? (
              <ul className="grid grid-cols-4 gap-2">
                {modeloSeleccionado.fotos?.map((foto) => (
                  <li
                    key={foto.id}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <img src={foto.url} alt="" className="aspect-square w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        borrarFoto.mutate(
                          { modeloId: modeloSeleccionado.id, fotoId: foto.id },
                          {
                            onSuccess: () => notify('Foto eliminada'),
                            onError: (error) => notify(toApiError(error).message, 'error'),
                          },
                        )
                      }
                      disabled={borrarFoto.isPending}
                      className="absolute inset-x-1 bottom-1 rounded bg-slate-900/70 px-1 py-0.5 text-[10px] font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 disabled:opacity-40"
                    >
                      Eliminar
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Este modelo todavía no tiene foto.
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="imei" className="label-neon">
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
            <label htmlFor="costo" className="label-neon">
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
            <label htmlFor="precio" className="label-neon">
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
          <p role="alert" className="alert-error">
            {generalError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to="/inventario"
            className="btn-outline"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="btn-neon"
          >
            {submitting ? 'Guardando…' : unidad ? 'Guardar cambios' : 'Guardar equipo'}
          </button>
        </div>
      </form>
    </div>
  )
}
