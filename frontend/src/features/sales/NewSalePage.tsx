export function NewSalePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Nueva venta</h1>
        <p className="mt-1 text-sm text-slate-500">
          Buscar equipos por IMEI, cargar pagos y emitir el recibo.
        </p>
      </header>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
        <p className="text-sm text-slate-500">
          Pendiente de la fase de ventas: carrito, medios de pago y recibo.
        </p>
      </div>
    </div>
  )
}
