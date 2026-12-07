import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { createDevolucion, createVenta, fetchVenta, fetchVentas } from './api'
import type { VentaFilters } from './types'

export const salesKeys = {
  ventas: (filters: VentaFilters) => ['ventas', filters] as const,
  venta: (id: number) => ['venta', id] as const,
}

export function useVentas(filters: VentaFilters) {
  return useQuery({
    queryKey: salesKeys.ventas(filters),
    queryFn: () => fetchVentas(filters),
    placeholderData: keepPreviousData,
  })
}

export function useVenta(id: number) {
  return useQuery({
    queryKey: salesKeys.venta(id),
    queryFn: () => fetchVenta(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useCreateVenta() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createVenta,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['ventas'] })
      void queryClient.invalidateQueries({ queryKey: ['unidades'] })
    },
  })
}

export function useDevolverUnidad(ventaId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { unidad_id: number; motivo: string }) =>
      createDevolucion(ventaId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salesKeys.venta(ventaId) })
      void queryClient.invalidateQueries({ queryKey: ['ventas'] })
      void queryClient.invalidateQueries({ queryKey: ['unidades'] })
    },
  })
}
