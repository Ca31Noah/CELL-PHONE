export function FullScreenLoader() {
  return (
    <div className="flex min-h-full items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 animate-glow-pulse rounded-full bg-neon-violet/40 blur-xl" />
        <div
          role="status"
          aria-label="Cargando"
          className="relative size-10 animate-spin rounded-full border-2 border-white/10 border-t-neon-cyan border-r-neon-violet"
        />
      </div>
    </div>
  )
}
