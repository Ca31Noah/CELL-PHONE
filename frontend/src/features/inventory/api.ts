import { api } from '@/lib/api'

import type {
  Modelo,
  ModeloFoto,
  ModeloPayload,
  Unidad,
  UnidadFilters,
  UnidadPayload,
  UnidadesResponse,
} from './types'

interface DataEnvelope<T> {
  data: T
}

export async function fetchUnidades(filters: UnidadFilters = {}): Promise<UnidadesResponse> {
  const { data } = await api.get<UnidadesResponse>('/api/unidades', { params: filters })
  return data
}

export async function fetchUnidad(id: number): Promise<Unidad> {
  const { data } = await api.get<DataEnvelope<Unidad>>(`/api/unidades/${id}`)
  return data.data
}

export async function fetchUnidadPorImei(imei: string): Promise<Unidad> {
  const { data } = await api.get<DataEnvelope<Unidad>>(`/api/unidades/por-imei/${imei}`)
  return data.data
}

export async function createUnidad(payload: UnidadPayload): Promise<Unidad> {
  const { data } = await api.post<DataEnvelope<Unidad>>('/api/unidades', payload)
  return data.data
}

export async function updateUnidad(id: number, payload: UnidadPayload): Promise<Unidad> {
  const { data } = await api.put<DataEnvelope<Unidad>>(`/api/unidades/${id}`, payload)
  return data.data
}

export async function deleteUnidad(id: number): Promise<void> {
  await api.delete(`/api/unidades/${id}`)
}

export async function fetchModelos(search?: string): Promise<Modelo[]> {
  const { data } = await api.get<DataEnvelope<Modelo[]>>('/api/modelos', {
    params: search ? { search } : undefined,
  })
  return data.data
}

export async function fetchModelo(id: number): Promise<Modelo> {
  const { data } = await api.get<DataEnvelope<Modelo>>(`/api/modelos/${id}`)
  return data.data
}

export async function createModelo(payload: ModeloPayload): Promise<Modelo> {
  const { data } = await api.post<DataEnvelope<Modelo>>('/api/modelos', payload)
  return data.data
}

export async function updateModelo(id: number, payload: ModeloPayload): Promise<Modelo> {
  const { data } = await api.put<DataEnvelope<Modelo>>(`/api/modelos/${id}`, payload)
  return data.data
}

export async function deleteModelo(id: number): Promise<void> {
  await api.delete(`/api/modelos/${id}`)
}

export async function uploadModeloFoto(modeloId: number, file: File): Promise<ModeloFoto> {
  const form = new FormData()
  form.append('foto', file)

  const { data } = await api.post<DataEnvelope<ModeloFoto>>(`/api/modelos/${modeloId}/fotos`, form)
  return data.data
}

export async function deleteModeloFoto(modeloId: number, fotoId: number): Promise<void> {
  await api.delete(`/api/modelos/${modeloId}/fotos/${fotoId}`)
}
