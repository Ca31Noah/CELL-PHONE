import { createContext } from 'react'

export interface CartLine {
  modeloId: number
  marca: string
  nombre: string
  /** Catalog reference price (the cheapest unit of that model). */
  precio: string
  cantidad: number
  disponibles: number
  /** Cover photo URL, when the catalog had one. */
  foto?: string | null
}

export interface CartContextValue {
  lines: CartLine[]
  totalItems: number
  totalEstimado: number
  isOpen: boolean
  open: () => void
  close: () => void
  add: (line: Omit<CartLine, 'cantidad'>) => void
  increment: (modeloId: number) => void
  decrement: (modeloId: number) => void
  remove: (modeloId: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
