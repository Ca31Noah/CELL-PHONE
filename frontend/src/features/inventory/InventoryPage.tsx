import { useState } from 'react'
import { Link } from 'react-router-dom'

import { AnimatedNumber } from '@/components/AnimatedNumber'
import { toApiError } from '@/lib/api'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

import { EstadoBadge } from './EstadoBadge'
import { useDeleteUnidad, useModelos, useUnidades } from './queries'
import type { EstadoUnidad } from './types'

const PAGE_SIZE = 15

const inputClass = 'input-neon'

export function InventoryPage() {
  const [search, setSearch] = useState('')
  const [estado, setEstado] = useState<EstadoUnidad | ''>('')
  const [modeloId, setModeloId] = useState<number | ''>('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const unidades = useUnidades({
    search: debouncedSearch || undefined,
    estado: estado || undefined,
    modelo_id: modeloId || undefined,
    page,
    per_page: PAGE_SIZE,
  })
  const modelos = useModelos()
  const eliminar = useDeleteUnidad()

  const resumen = unidades.data?.resumen
  const meta = unidades.data?.meta

  const cards = [
    { label: 'Disponibles', value: resumen?.disponibles, tone: 'text-emerald-300' },
    { label: 'Reservados', value: resumen?.reservados, tone: 'text-neon-amber' },
    { label: 'Vendidos', value: resumen?.vendidos, tone: 'text-slate-300' },
    { label: 'Defectuosos', value: resumen?.defectuosos, tone: 'text-neon-rose' },
    { label: 'Total', value: resumen?.total, tone: 'text-white' },
  ]

  function handleDelete(id: number, imei: string) {
    if (window.confirm(`¿Eliminar el equipo con IMEI ${imei}? Esta acción no se puede deshacer.`)) {
      eliminar.mutate(id)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Inventario</h1>
          <p className="mt-1 text-sm text-slate-400">Alta y seguimiento de equipos por IMEI.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/inventario/modelos"
            className="btn-outline"
          >
            Modelos
          </Link>
          <Link
            to="/inventario/nueva"
            className="btn-neon"
          >
            Registrar equipo
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card, index) => (
          <div
            key={card.label}
            style={{ animationDelay: `${index * 60}ms` }}
            className="card-neon card-neon-hover animate-fade-up p-5"
          >
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className={`mt-2 text-3xl font-semibold tabular-nums ${card.tone}`}>
              {card.value !== undefined ? <AnimatedNumber value={card.value} /> : '—'}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_220px]">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Buscar por IMEI o modelo…"
          className={inputClass}
        />
        <select
          value={estado}
          onChange={(event) => {
            setEstado(event.target.value as EstadoUnidad | '')
            setPage(1)
          }}
          className={inputClass}
        >
          <option value="">Todos los estados</option>
          <option value="disponible">Disponible</option>
          <option value="reservado">Reservado</option>
          <option value="vendido">Vendido</option>
          <option value="defectuoso">Defectuoso</option>
        </select>
        <select
          value={modeloId}
          onChange={(event) => {
            setModeloId(event.target.value ? Number(event.target.value) : '')
            setPage(1)
          }}
          className={inputClass}
        >
          <option value="">Todos los modelos</option>
          {(modelos.data ?? []).map((modelo) => (
            <option key={modelo.id} value={modelo.id}>
              {modelo.marca} {modelo.nombre}
            </option>
          ))}
        </select>
      </div>

      {unidades.isError && (
        <p role="alert" className="alert-error">
          {toApiError(unidades.error).message}
        </p>
      )}

      {eliminar.isError && (
        <p role="alert" className="alert-error">
          {toApiError(eliminar.error).message}
        </p>
      )}

      <div className="card-neon animate-fade-up overflow-hidden [animation-delay:150ms]">
        <div className="overflow-x-auto">
          <table className="table-neon">
            <thead>
              <tr>
                <th className="px-4 py-3 font-medium">IMEI</th>
                <th className="px-4 py-3 font-medium">Modelo</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Costo</th>
                <th className="px-4 py-3 text-right font-medium">Precio</th>
                <th className="px-4 py-3 font-medium">Alta</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {unidades.isPending && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Cargando equipos…
                  </td>
                </tr>
              )}

              {unidades.isSuccess && unidades.data.data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No hay equipos que coincidan con el filtro.
                  </td>
                </tr>
              )}

              {unidades.data?.data.map((unidad) => (
                <tr key={unidad.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">{unidad.imei}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {unidad.modelo ? `${unidad.modelo.marca} ${unidad.modelo.nombre}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <EstadoBadge estado={unidad.estado} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-400">
                    {formatMoney(unidad.costo)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-white">
                    {formatMoney(unidad.precio)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {formatDateTime(unidad.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {unidad.estado === 'disponible' ? (
                      <div className="flex justify-end gap-3">
                        <Link
                          to={`/inventario/${unidad.id}/editar`}
                          className="text-xs font-medium text-slate-300 transition hover:text-neon-cyan"
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(unidad.id, unidad.imei)}
                          disabled={eliminar.isPending}
                          className="text-xs font-medium text-neon-rose transition hover:text-neon-rose/80 disabled:opacity-50"
                        >
                          Eliminar
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-400">
            <span>
              Página {meta.current_page} de {meta.last_page} · {meta.total} equipos
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((current) => current + 1)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
