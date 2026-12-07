import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { toApiError, toFieldErrors } from '@/lib/api'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import {
  useCreateModelo,
  useDeleteModelo,
  useModelos,
  useUpdateModelo,
} from './queries'

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null
}

export function ModelosPage() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const modelos = useModelos(debouncedSearch)

  const crear = useCreateModelo()
  const actualizar = useUpdateModelo()
  const eliminar = useDeleteModelo()

  const [marca, setMarca] = useState('')
  const [nombre, setNombre] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const submitting = crear.isPending || actualizar.isPending

  function resetForm() {
    setMarca('')
    setNombre('')
    setEditingId(null)
    setFieldErrors({})
    setGeneralError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    try {
      const payload = { marca: marca.trim(), nombre: nombre.trim() }

      if (editingId !== null) {
        await actualizar.mutateAsync({ id: editingId, payload })
      } else {
        await crear.mutateAsync(payload)
      }

      resetForm()
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  function handleEdit(modelo: { id: number; marca: string; nombre: string }) {
    setEditingId(modelo.id)
    setMarca(modelo.marca)
    setNombre(modelo.nombre)
    setFieldErrors({})
    setGeneralError(null)
  }

  function handleDelete(id: number, label: string) {
    if (window.confirm(`¿Eliminar el modelo ${label}?`)) {
      eliminar.mutate(id)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Modelos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Catálogo de marcas y modelos para dar de alta equipos.
          </p>
        </div>
        <Link
          to="/inventario"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Volver al inventario
        </Link>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-[200px_1fr_auto] sm:items-start">
          <div>
            <label htmlFor="marca" className="mb-1 block text-sm font-medium text-slate-700">
              Marca
            </label>
            <input
              id="marca"
              value={marca}
              onChange={(event) => setMarca(event.target.value)}
              placeholder="Samsung"
              className={inputClass}
            />
            <FieldError message={fieldErrors.marca} />
          </div>
          <div>
            <label htmlFor="nombre" className="mb-1 block text-sm font-medium text-slate-700">
              Modelo
            </label>
            <input
              id="nombre"
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              placeholder="Galaxy A15"
              className={inputClass}
            />
            <FieldError message={fieldErrors.nombre} />
          </div>
          <div className="flex gap-2 sm:pt-7">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Guardando…' : editingId !== null ? 'Guardar' : 'Agregar'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        {generalError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {generalError}
          </p>
        )}
      </form>

      <div className="space-y-3">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar modelo…"
          className={`${inputClass} max-w-sm`}
        />

        {eliminar.isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {toApiError(eliminar.error).message}
          </p>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Marca</th>
                <th className="px-4 py-3 font-medium">Modelo</th>
                <th className="px-4 py-3 text-right font-medium">Equipos</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modelos.isPending && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    Cargando modelos…
                  </td>
                </tr>
              )}

              {modelos.isSuccess && modelos.data.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    Todavía no hay modelos cargados.
                  </td>
                </tr>
              )}

              {modelos.data?.map((modelo) => (
                <tr key={modelo.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-slate-700">{modelo.marca}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{modelo.nombre}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                    {modelo.unidades_count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(modelo)}
                        className="text-xs font-medium text-slate-700 hover:text-slate-900"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(modelo.id, `${modelo.marca} ${modelo.nombre}`)
                        }
                        disabled={(modelo.unidades_count ?? 0) > 0 || eliminar.isPending}
                        title={
                          (modelo.unidades_count ?? 0) > 0
                            ? 'Tiene equipos registrados'
                            : undefined
                        }
                        className="text-xs font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
