export type EstadoPedido = 'pendiente' | 'pagado' | 'cancelado' | 'entregado'

export interface CatalogoModelo {
  id: number
  marca: string
  nombre: string
  nombre_completo: string
  disponibles: number
  precio_desde: string
}

export interface PedidoItemPublico {
  id: number
  precio: string
  unidad: {
    imei: string
    modelo: string | null
  }
}

export interface PedidoPublico {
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
  creado_en: string | null
  items: PedidoItemPublico[]
}

export interface PedidoPayload {
  cliente: { nombre: string; telefono: string; email?: string }
  entrega: 'retiro' | 'envio'
  direccion?: string
  items: { modelo_id: number; cantidad: number }[]
}
