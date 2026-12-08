import type { EstadoUnidad } from './types'

const styles: Record<EstadoUnidad, string> = {
  disponible: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  reservado: 'border-neon-amber/30 bg-neon-amber/10 text-neon-amber',
  vendido: 'border-slate-400/30 bg-slate-400/10 text-slate-300',
  defectuoso: 'border-neon-rose/30 bg-neon-rose/10 text-neon-rose',
}

const labels: Record<EstadoUnidad, string> = {
  disponible: 'Disponible',
  reservado: 'Reservado',
  vendido: 'Vendido',
  defectuoso: 'Defectuoso',
}

export function EstadoBadge({ estado }: { estado: EstadoUnidad }) {
  return (
    <span className={`chip-neon ${styles[estado]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {labels[estado]}
    </span>
  )
}
