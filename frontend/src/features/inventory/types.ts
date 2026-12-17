export type EstadoUnidad = 'disponible' | 'reservado' | 'vendido' | 'defectuoso'

export interface ModeloFoto {
  id: number
  modelo_id: number
  url: string
  orden: number
}

export interface Modelo {
  id: number
  marca: string
  nombre: string
  nombre_completo?: string
  unidades_count?: number
  fotos?: ModeloFoto[]
  created_at: string | null
}

export interface Unidad {
  id: number
  imei: string
  estado: EstadoUnidad
  estado_label: string
  costo: string
  precio: string
  modelo?: Modelo
  created_at: string | null
}

export interface ResumenInventario {
  disponibles: number
  reservados: number
  vendidos: number
  defectuosos: number
  total: number
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface UnidadesResponse {
  data: Unidad[]
  meta: PaginationMeta
  resumen: ResumenInventario
}

export interface UnidadFilters {
  search?: string
  estado?: EstadoUnidad
  modelo_id?: number
  page?: number
  per_page?: number
}

export interface UnidadPayload {
  modelo_id: number
  imei: string
  costo: string
  precio: string
}

export interface ModeloPayload {
  marca: string
  nombre: string
}
