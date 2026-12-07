import type { EstadoUnidad } from './types'

const styles: Record<EstadoUnidad, string> = {
  disponible: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  reservado: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  vendido: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  defectuoso: 'bg-red-50 text-red-700 ring-red-600/20',
}

const labels: Record<EstadoUnidad, string> = {
  disponible: 'Disponible',
  reservado: 'Reservado',
  vendido: 'Vendido',
  defectuoso: 'Defectuoso',
}

export function EstadoBadge({ estado }: { estado: EstadoUnidad }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[estado]}`}
    >
      {labels[estado]}
    </span>
  )
}
