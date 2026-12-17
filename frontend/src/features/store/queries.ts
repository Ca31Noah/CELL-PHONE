import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  cancelarPedidoPublico,
  crearPedido,
  fetchCatalogo,
  fetchModeloPublico,
  fetchPedidoPublico,
  pagarPedidoSimulado,
} from './api'

export const storeKeys = {
  catalogo: ['store', 'catalogo'] as const,
  modelo: (id: number) => ['store', 'modelo', id] as const,
  pedido: (token: string) => ['store', 'pedido', token] as const,
}

export function useCatalogo() {
  return useQuery({ queryKey: storeKeys.catalogo, queryFn: fetchCatalogo })
}

export function useModeloPublico(id: number) {
  return useQuery({
    queryKey: storeKeys.modelo(id),
    queryFn: () => fetchModeloPublico(id),
    enabled: Number.isFinite(id),
  })
}

export function usePedidoPublico(token: string) {
  return useQuery({
    queryKey: storeKeys.pedido(token),
    queryFn: () => fetchPedidoPublico(token),
  })
}

function useInvalidateStore() {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: storeKeys.catalogo })
    void queryClient.invalidateQueries({ queryKey: ['store', 'pedido'] })
  }
}

export function useCrearPedido() {
  const invalidate = useInvalidateStore()

  return useMutation({ mutationFn: crearPedido, onSuccess: invalidate })
}

export function usePagarPedido(token: string) {
  const invalidate = useInvalidateStore()

  return useMutation({
    mutationFn: () => pagarPedidoSimulado(token),
    onSuccess: invalidate,
  })
}

export function useCancelarPedidoPublico(token: string) {
  const invalidate = useInvalidateStore()

  return useMutation({
    mutationFn: () => cancelarPedidoPublico(token),
    onSuccess: invalidate,
  })
}
