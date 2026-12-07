export function FullScreenLoader() {
  return (
    <div className="flex min-h-full items-center justify-center">
      <div
        role="status"
        aria-label="Cargando"
        className="size-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900"
      />
    </div>
  )
}
