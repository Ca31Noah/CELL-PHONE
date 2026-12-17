interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

interface TablePaginationProps {
  meta: PaginationMeta | undefined
  onPageChange: (page: number) => void
  /** Plural noun shown next to the total, e.g. "equipos". */
  itemLabel?: string
}

export function TablePagination({ meta, onPageChange, itemLabel = 'registros' }: TablePaginationProps) {
  if (!meta || meta.total === 0) {
    return null
  }

  const from = (meta.current_page - 1) * meta.per_page + 1
  const to = Math.min(meta.current_page * meta.per_page, meta.total)
  const isFirst = meta.current_page <= 1
  const isLast = meta.current_page >= meta.last_page

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <span>
        Mostrando <span className="font-medium text-slate-700 dark:text-slate-200">{from}–{to}</span> de{' '}
        <span className="font-medium text-slate-700 dark:text-slate-200">{meta.total}</span> {itemLabel}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(1)}
          aria-label="Primera página"
          className="btn-outline px-2.5 py-1.5 text-xs disabled:opacity-40"
        >
          «
        </button>
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(meta.current_page - 1)}
          className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
        >
          Anterior
        </button>
        <span className="px-2 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {meta.current_page} / {meta.last_page}
        </span>
        <button
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(meta.current_page + 1)}
          className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
        >
          Siguiente
        </button>
        <button
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(meta.last_page)}
          aria-label="Última página"
          className="btn-outline px-2.5 py-1.5 text-xs disabled:opacity-40"
        >
          »
        </button>
      </div>
    </div>
  )
}
