import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { cancelarPedido, entregarPedido, fetchPedido, fetchPedidos } from './api'
import type { PedidoFilters } from './types'

export const orderKeys = {
  pedidos: (filters: PedidoFilters) => ['pedidos', filters] as const,
  pedido: (id: number) => ['pedido', id] as const,
}

export function usePedidos(filters: PedidoFilters) {
  return useQuery({
    queryKey: orderKeys.pedidos(filters),
    queryFn: () => fetchPedidos(filters),
    placeholderData: keepPreviousData,
  })
}

export function usePedido(id: number) {
  return useQuery({
    queryKey: orderKeys.pedido(id),
    queryFn: () => fetchPedido(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

function useInvalidatePedido(id: number) {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: ['pedidos'] })
    void queryClient.invalidateQueries({ queryKey: orderKeys.pedido(id) })
    // Cancelling releases reserved units, so the public catalog changes too.
    void queryClient.invalidateQueries({ queryKey: ['store', 'catalogo'] })
    void queryClient.invalidateQueries({ queryKey: ['unidades'] })
  }
}

export function useEntregarPedido(id: number) {
  const invalidate = useInvalidatePedido(id)

  return useMutation({ mutationFn: () => entregarPedido(id), onSuccess: invalidate })
}

export function useCancelarPedido(id: number) {
  const invalidate = useInvalidatePedido(id)

  return useMutation({ mutationFn: () => cancelarPedido(id), onSuccess: invalidate })
}
