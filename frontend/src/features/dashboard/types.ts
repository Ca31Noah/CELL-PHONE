export interface ResumenUnidades {
  disponibles: number
  reservados: number
  vendidos: number
  defectuosos: number
  total: number
}

export interface UltimaVenta {
  id: number
  numero: string | null
  fecha: string | null
  total: string
  vendedor: string | null
  items_count: number
}

export interface DashboardResumen {
  unidades: ResumenUnidades
  ventas_hoy: { cantidad: number; monto: string }
  pedidos: { pendientes: number; por_entregar: number }
  devoluciones: { total: number; ultimos_7_dias: number }
  ultimas_ventas: UltimaVenta[]
}
