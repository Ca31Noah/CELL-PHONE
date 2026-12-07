import { api } from '@/lib/api'

import type { Pedido, PedidoFilters, PedidosResponse } from './types'

interface DataEnvelope<T> {
  data: T
}

export async function fetchPedidos(filters: PedidoFilters = {}): Promise<PedidosResponse> {
  const { data } = await api.get<PedidosResponse>('/api/pedidos', { params: filters })
  return data
}

export async function fetchPedido(id: number): Promise<Pedido> {
  const { data } = await api.get<DataEnvelope<Pedido>>(`/api/pedidos/${id}`)
  return data.data
}

export async function entregarPedido(id: number): Promise<Pedido> {
  const { data } = await api.post<DataEnvelope<Pedido>>(`/api/pedidos/${id}/entregar`)
  return data.data
}

export async function cancelarPedido(id: number): Promise<Pedido> {
  const { data } = await api.post<DataEnvelope<Pedido>>(`/api/pedidos/${id}/cancelar`)
  return data.data
}
