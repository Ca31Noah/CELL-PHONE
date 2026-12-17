import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { TablePagination } from '@/components/TablePagination'
import { toApiError, toFieldErrors } from '@/lib/api'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { useToast } from '@/components/ToastProvider'

import { useCreateModelo, useDeleteModelo, useModelos } from './queries'

const inputClass = 'input-neon'
const PAGE_SIZE = 15

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-neon-rose">{message}</p> : null
}

export function ModelosPage() {
  const [params, setParams] = useSearchParams()

  const search = params.get('q') ?? ''
  const requestedPage = Math.max(1, Number(params.get('page') ?? '1') || 1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const modelos = useModelos(debouncedSearch)

  /** Filters live in the URL so reloads, links and the back button keep them. */
  function update(next: Record<string, string | number | undefined>) {
    const updated = new URLSearchParams(params)

    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === '') {
        updated.delete(key)
      } else {
        updated.set(key, String(value))
      }
    }

    setParams(updated, { replace: true })
  }

  // The endpoint returns the whole catalog (selects elsewhere need it), so the
  // table paginates in memory while keeping the same URL contract as the rest.
  const all = modelos.data ?? []
  const total = all.length
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(requestedPage, lastPage)
  const visibles = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const meta = modelos.data
    ? { current_page: page, last_page: lastPage, per_page: PAGE_SIZE, total }
    : undefined

  const crear = useCreateModelo()
  const eliminar = useDeleteModelo()
  const { notify } = useToast()

  const [marca, setMarca] = useState('')
  const [nombre, setNombre] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  function resetForm() {
    setMarca('')
    setNombre('')
    setFieldErrors({})
    setGeneralError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setGeneralError(null)

    try {
      await crear.mutateAsync({ marca: marca.trim(), nombre: nombre.trim() })
      notify('Modelo agregado')
      resetForm()
    } catch (error) {
      setFieldErrors(toFieldErrors(error))
      setGeneralError(toApiError(error).message)
    }
  }

  function handleDelete(id: number, label: string) {
    if (window.confirm(`¿Eliminar el modelo ${label}?`)) {
      eliminar.mutate(id, {
        onSuccess: () => notify('Modelo eliminado'),
        onError: (error) => notify(toApiError(error).message, 'error'),
      })
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Modelos</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Catálogo de marcas y modelos para dar de alta equipos.
          </p>
        </div>
        <Link to="/inventario" className="btn-outline">
          Volver al inventario
        </Link>
      </header>

      <form onSubmit={handleSubmit} className="card-neon animate-fade-up space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-[200px_1fr_auto] sm:items-start">
          <div>
            <label htmlFor="marca" className="label-neon">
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
            <label htmlFor="nombre" className="label-neon">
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
            <button type="submit" disabled={crear.isPending} className="btn-neon">
              {crear.isPending ? 'Guardando…' : 'Agregar'}
            </button>
          </div>
        </div>

        {generalError && (
          <p role="alert" className="alert-error">
            {generalError}
          </p>
        )}
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(event) => update({ q: event.target.value, page: undefined })}
            placeholder="Buscar modelo…"
            className={`${inputClass} max-w-sm`}
          />
          {search !== '' && (
            <button
              type="button"
              onClick={() => setParams(new URLSearchParams(), { replace: true })}
              className="btn-outline whitespace-nowrap text-xs"
            >
              Limpiar búsqueda
            </button>
          )}
        </div>

        {eliminar.isError && (
          <p role="alert" className="alert-error">
            {toApiError(eliminar.error).message}
          </p>
        )}

        <div className="card-neon animate-fade-up overflow-hidden [animation-delay:100ms]">
          <table className="table-neon">
            <thead>
              <tr>
                <th className="px-4 py-3 font-medium">Marca</th>
                <th className="px-4 py-3 font-medium">Modelo</th>
                <th className="px-4 py-3 text-right font-medium">Equipos</th>
                <th className="px-4 py-3 text-right font-medium">Fotos</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {modelos.isPending && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Cargando modelos…
                  </td>
                </tr>
              )}

              {modelos.isSuccess && all.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    {search !== ''
                      ? 'No hay modelos que coincidan con la búsqueda.'
                      : 'Todavía no hay modelos cargados.'}
                  </td>
                </tr>
              )}

              {visibles.map((modelo) => (
                <tr key={modelo.id}>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{modelo.marca}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{modelo.nombre}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {modelo.unidades_count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {modelo.fotos?.length ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <Link
                        to={`/inventario/modelos/${modelo.id}/editar`}
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 transition hover:text-neon-cyan"
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(modelo.id, `${modelo.marca} ${modelo.nombre}`)}
                        disabled={(modelo.unidades_count ?? 0) > 0 || eliminar.isPending}
                        title={
                          (modelo.unidades_count ?? 0) > 0 ? 'Tiene equipos registrados' : undefined
                        }
                        className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <TablePagination
            meta={meta}
            onPageChange={(next) => update({ page: next === 1 ? undefined : next })}
            itemLabel="modelos"
          />
        </div>
      </div>
    </div>
  )
}
