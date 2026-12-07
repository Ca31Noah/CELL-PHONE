import { api } from '@/lib/api'

import type { Devolucion, Venta, VentaFilters, VentaPayload, VentasResponse } from './types'

interface DataEnvelope<T> {
  data: T
}

export async function fetchVentas(filters: VentaFilters = {}): Promise<VentasResponse> {
  const { data } = await api.get<VentasResponse>('/api/ventas', { params: filters })
  return data
}

export async function fetchVenta(id: number): Promise<Venta> {
  const { data } = await api.get<DataEnvelope<Venta>>(`/api/ventas/${id}`)
  return data.data
}

export async function createVenta(payload: VentaPayload): Promise<Venta> {
  const { data } = await api.post<DataEnvelope<Venta>>('/api/ventas', payload)
  return data.data
}

export async function createDevolucion(
  ventaId: number,
  payload: { unidad_id: number; motivo: string },
): Promise<Devolucion> {
  const { data } = await api.post<DataEnvelope<Devolucion>>(
    `/api/ventas/${ventaId}/devoluciones`,
    payload,
  )
  return data.data
}
