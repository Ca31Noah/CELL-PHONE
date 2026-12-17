const styles: Record<string, string> = {
  pendiente: 'border-neon-amber/30 bg-neon-amber/10 text-neon-amber',
  pagado: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300',
  entregado: 'border-neon-violet/30 bg-neon-violet/10 text-neon-violet dark:text-indigo-300',
  cancelado: 'border-neon-rose/30 bg-neon-rose/10 text-neon-rose',
}

export function EstadoPedidoBadge({ estado, label }: { estado: string; label: string }) {
  return (
    <span className={`chip-neon ${styles[estado] ?? styles.cancelado}`}>
      <span
        className={`size-1.5 rounded-full bg-current ${estado === 'pendiente' ? 'animate-pulse' : ''}`}
      />
      {label}
    </span>
  )
}
