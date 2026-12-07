import type { PaginationMeta } from '@/features/inventory/types'

export type MetodoPago = 'efectivo' | 'transferencia' | 'tarjeta_debito' | 'tarjeta_credito'

export interface VentaItem {
  id: number
  precio: string
  unidad?: {
    id: number
    imei: string
    modelo: string | null
  }
}

export interface Pago {
  id: number
  metodo: MetodoPago
  metodo_label: string
  monto: string
  referencia: string | null
}

export interface Venta {
  id: number
  numero: string | null
  fecha: string | null
  total: string
  vendedor?: { id: number; name: string }
  items_count?: number
  items?: VentaItem[]
  pagos?: Pago[]
  devoluciones?: Devolucion[]
}

export interface Devolucion {
  id: number
  motivo: string
  fecha: string | null
  unidad?: {
    id: number
    imei: string
    modelo: string | null
  }
}

export interface VentaFilters {
  search?: string
  page?: number
  per_page?: number
}

export interface VentasResponse {
  data: Venta[]
  meta: PaginationMeta
}

export interface VentaPayload {
  unidad_ids: number[]
  pagos: { metodo: MetodoPago; monto: string; referencia?: string | null }[]
}
