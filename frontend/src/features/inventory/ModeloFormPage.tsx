import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { FullScreenLoader } from '@/components/FullScreenLoader'
import { useToast } from '@/components/ToastProvider'
import { toApiError, toFieldErrors } from '@/lib/api'

import {
  useDeleteModelo,
  useDeleteModeloFoto,
  useModelo,
  useUpdateModelo,
  useUploadModeloFoto,
} from './queries'
import type { Modelo } from './types'

const inputClass = 'input-neon'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-neon-rose">{message}</p> : null
}

export function ModeloFormPage() {
  const { modeloId } = useParams()
  const id = Number(modeloId)
  const modelo = useModelo(id)

  if (modelo.isPending) {
    return <FullScreenLoader />
  }

  if (modelo.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="alert-error">
          {toApiError(modelo.error).message}
        </p>
        <Link
          to="/inventario/modelos"
          className="text-sm font-medium text-neon-cyan underline underline-offset-4"
        >
          Volver a modelos
        </Link>
      </div>
    )
  }

  return <ModeloForm key={modelo.data.id} modelo={modelo.data} />
}

function ModeloForm({ modelo }: { modelo: Modelo }) {
  const navigate = useNavigate()
  const actualizar = useUpdateModelo()
  const eliminar = useDeleteModelo()
  const subirFoto = useUploadModeloFoto()
  const borrarFoto = useDeleteModeloFoto()
  const { notify } = useToast()

  const [marca, setMarca] = useState(modelo.marca)
  const [nombre, setNombre] = useState(modelo.nombre)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    try {
      await actualizar.mutateAsync({ id: modelo.id, payload: { marca: marca.trim(), nombre: nombre.trim() } })
      notify('Cambios guardados')
      navigate('/inventario/modelos')
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  async function handleFotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    setGeneralError(null)

    try {
      await subirFoto.mutateAsync({ modeloId: modelo.id, file })
      notify('Foto cargada')
    } catch (error) {
      notify(toApiError(error).message, 'error')
    }
  }

  async function handleDeleteModelo() {
    if (!window.confirm(`¿Eliminar el modelo ${modelo.marca} ${modelo.nombre}?`)) {
      return
    }

    try {
      await eliminar.mutateAsync(modelo.id)
      notify('Modelo eliminado')
      navigate('/inventario/modelos')
    } catch (error) {
      notify(toApiError(error).message, 'error')
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Editar modelo</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Datos y fotos de {modelo.marca} {modelo.nombre}.
          </p>
        </div>
        <Link to="/inventario/modelos" className="btn-outline">
          Volver a modelos
        </Link>
      </header>

      <form onSubmit={handleSubmit} className="card-neon animate-fade-up space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="marca" className="label-neon">
              Marca
            </label>
            <input
              id="marca"
              value={marca}
              onChange={(event) => setMarca(event.target.value)}
              className={inputClass}
            />
            <FieldError message={fieldErrors.marca} />
          </div>
          <div>
            <label htmlFor="nombre" className="label-neon">
              Modelo
            </label>
            <input
              id="nombre"
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              className={inputClass}
            />
            <FieldError message={fieldErrors.nombre} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Link to="/inventario/modelos" className="btn-outline">
            Cancelar
          </Link>
          <button type="submit" disabled={actualizar.isPending} className="btn-neon">
            {actualizar.isPending ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>

      <section className="card-neon animate-fade-up space-y-4 p-5 [animation-delay:80ms]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Fotos</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              La primera foto es la que se muestra en la tienda. Se convierten a WebP
              automáticamente.
            </p>
          </div>
          <label className="btn-outline cursor-pointer">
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

        {(modelo.fotos?.length ?? 0) === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Todavía no hay fotos cargadas.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {modelo.fotos?.map((foto) => (
              <li
                key={foto.id}
                className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <img src={foto.url} alt="" className="aspect-square w-full object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    borrarFoto.mutate(
                      { modeloId: modelo.id, fotoId: foto.id },
                      {
                        onSuccess: () => notify('Foto eliminada'),
                        onError: (error) => notify(toApiError(error).message, 'error'),
                      },
                    )
                  }
                  disabled={borrarFoto.isPending}
                  className="absolute inset-x-2 bottom-2 rounded-lg bg-slate-900/70 px-2 py-1 text-xs font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 disabled:opacity-40"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {generalError && (
        <p role="alert" className="alert-error">
          {generalError}
        </p>
      )}

      <section className="card-neon space-y-2 border-neon-rose/40 p-5">
        <h2 className="text-sm font-semibold text-neon-rose">Eliminar modelo</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {(modelo.unidades_count ?? 0) > 0
            ? 'Tiene equipos registrados, primero dá de baja esos equipos.'
            : 'Esta acción no se puede deshacer.'}
        </p>
        <button
          type="button"
          onClick={handleDeleteModelo}
          disabled={(modelo.unidades_count ?? 0) > 0 || eliminar.isPending}
          className="btn-outline text-neon-rose disabled:cursor-not-allowed disabled:opacity-40"
        >
          {eliminar.isPending ? 'Eliminando…' : 'Eliminar modelo'}
        </button>
      </section>
    </div>
  )
}
