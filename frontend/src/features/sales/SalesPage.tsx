export function SalesPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Ventas</h1>
        <p className="mt-1 text-sm text-slate-500">Historial, detalle y devoluciones.</p>
      </header>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
        <p className="text-sm text-slate-500">
          Pendiente de la fase de ventas: alta con pagos mixtos, detalle y devolución.
        </p>
      </div>
    </div>
  )
}
