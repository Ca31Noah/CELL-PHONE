import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createModelo,
  createUnidad,
  deleteModelo,
  deleteModeloFoto,
  deleteUnidad,
  fetchModelo,
  fetchModelos,
  fetchUnidad,
  fetchUnidades,
  updateModelo,
  updateUnidad,
  uploadModeloFoto,
} from './api'
import type { ModeloPayload, UnidadFilters, UnidadPayload } from './types'

export const inventoryKeys = {
  modelos: (search = '') => ['modelos', search] as const,
  modelo: (id: number) => ['modelo', id] as const,
  unidades: (filters: UnidadFilters) => ['unidades', filters] as const,
  unidad: (id: number) => ['unidad', id] as const,
}

export function useModelos(search = '') {
  return useQuery({
    queryKey: inventoryKeys.modelos(search),
    queryFn: () => fetchModelos(search),
  })
}

export function useModelo(id: number) {
  return useQuery({
    queryKey: inventoryKeys.modelo(id),
    queryFn: () => fetchModelo(id),
    enabled: Number.isFinite(id),
  })
}

export function useUnidades(filters: UnidadFilters) {
  return useQuery({
    queryKey: inventoryKeys.unidades(filters),
    queryFn: () => fetchUnidades(filters),
    placeholderData: keepPreviousData,
  })
}

export function useUnidad(id: number | null) {
  return useQuery({
    queryKey: inventoryKeys.unidad(id ?? 0),
    queryFn: () => fetchUnidad(id as number),
    enabled: id !== null,
  })
}

function useInvalidateUnidades() {
  const queryClient = useQueryClient()

  return () => queryClient.invalidateQueries({ queryKey: ['unidades'] })
}

export function useCreateUnidad() {
  const invalidate = useInvalidateUnidades()

  return useMutation({ mutationFn: createUnidad, onSuccess: invalidate })
}

export function useUpdateUnidad(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UnidadPayload) => updateUnidad(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['unidades'] })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.unidad(id) })
    },
  })
}

export function useDeleteUnidad() {
  const invalidate = useInvalidateUnidades()

  return useMutation({ mutationFn: deleteUnidad, onSuccess: invalidate })
}

export function useCreateModelo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createModelo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['modelos'] }),
  })
}

export function useUpdateModelo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ModeloPayload }) =>
      updateModelo(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['modelos'] })
      void queryClient.invalidateQueries({ queryKey: ['modelo'] })
    },
  })
}

export function useDeleteModelo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteModelo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['modelos'] }),
  })
}

export function useUploadModeloFoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ modeloId, file }: { modeloId: number; file: File }) =>
      uploadModeloFoto(modeloId, file),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['modelos'] })
      void queryClient.invalidateQueries({ queryKey: ['modelo'] })
    },
  })
}

export function useDeleteModeloFoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ modeloId, fotoId }: { modeloId: number; fotoId: number }) =>
      deleteModeloFoto(modeloId, fotoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['modelos'] })
      void queryClient.invalidateQueries({ queryKey: ['modelo'] })
    },
  })
}
