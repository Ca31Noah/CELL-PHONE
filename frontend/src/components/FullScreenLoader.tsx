export function FullScreenLoader() {
  return (
    <div className="flex min-h-full items-center justify-center">
      <div className="relative size-10">
        <div className="absolute -inset-2 animate-glow-pulse rounded-full bg-neon-violet/40 blur-xl" />
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse-ring rounded-full border border-neon-cyan/60"
        />
        <div
          role="status"
          aria-label="Cargando"
          className="relative size-10 animate-spin rounded-full border-2 border-slate-200 border-t-neon-cyan border-r-neon-violet dark:border-slate-800"
        />
      </div>
    </div>
  )
}
