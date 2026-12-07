import type { PaginationMeta } from '@/features/inventory/types'

export type EstadoPedido = 'pendiente' | 'pagado' | 'cancelado' | 'entregado'

export interface PedidoItem {
  id: number
  precio: string
  unidad: {
    imei: string
    modelo: string | null
  }
}

export interface Pedido {
  id: number
  numero: string
  token: string
  estado: EstadoPedido
  estado_label: string
  entrega: 'retiro' | 'envio'
  entrega_label: string
  direccion: string | null
  cliente: {
    nombre: string
    telefono: string
    email: string | null
  }
  total: string
  metodo_pago: string | null
  referencia_pago: string | null
  pagado_en: string | null
  entregado_en: string | null
  creado_en: string | null
  items_count?: number
  items?: PedidoItem[]
}

export interface PedidoFilters {
  search?: string
  estado?: EstadoPedido | ''
  page?: number
  per_page?: number
}

export interface PedidosResponse {
  data: Pedido[]
  meta: PaginationMeta
}
