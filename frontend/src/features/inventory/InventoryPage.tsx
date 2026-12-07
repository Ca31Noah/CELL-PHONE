export function InventoryPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Inventario</h1>
        <p className="mt-1 text-sm text-slate-500">
          Alta y seguimiento de equipos por IMEI.
        </p>
      </header>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
        <p className="text-sm text-slate-500">
          Pendiente de la fase de inventario: listado, alta manual y búsqueda por IMEI.
        </p>
      </div>
    </div>
  )
}
