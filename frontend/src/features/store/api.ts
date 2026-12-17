import { api, ensureCsrfCookie } from '@/lib/api'

import type {
  CatalogoModelo,
  CatalogoModeloDetalle,
  PedidoPayload,
  PedidoPublico,
} from './types'

interface DataEnvelope<T> {
  data: T
}

export async function fetchCatalogo(): Promise<CatalogoModelo[]> {
  const { data } = await api.get<DataEnvelope<CatalogoModelo[]>>('/api/store/catalogo')
  return data.data
}

export async function fetchModeloPublico(id: number): Promise<CatalogoModeloDetalle> {
  const { data } = await api.get<DataEnvelope<CatalogoModeloDetalle>>(`/api/store/modelos/${id}`)
  return data.data
}

export async function fetchPedidoPublico(token: string): Promise<PedidoPublico> {
  const { data } = await api.get<DataEnvelope<PedidoPublico>>(`/api/store/pedidos/${token}`)
  return data.data
}

export async function crearPedido(payload: PedidoPayload): Promise<PedidoPublico> {
  await ensureCsrfCookie()
  const { data } = await api.post<DataEnvelope<PedidoPublico>>('/api/store/pedidos', payload)
  return data.data
}

export async function pagarPedidoSimulado(token: string): Promise<PedidoPublico> {
  await ensureCsrfCookie()
  const { data } = await api.post<DataEnvelope<PedidoPublico>>(
    `/api/store/pedidos/${token}/pagar-simulado`,
  )
  return data.data
}

export async function cancelarPedidoPublico(token: string): Promise<PedidoPublico> {
  await ensureCsrfCookie()
  const { data } = await api.post<DataEnvelope<PedidoPublico>>(
    `/api/store/pedidos/${token}/cancelar`,
  )
  return data.data
}
