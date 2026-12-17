import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { CartContext } from './cart-context'
import type { CartContextValue, CartLine } from './cart-context'

const STORAGE_KEY = 'cell-phone-cart'

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartLine[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readStoredCart)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const value = useMemo<CartContextValue>(() => {
    function add(line: Omit<CartLine, 'cantidad'>) {
      setLines((current) => {
        const existing = current.find((item) => item.modeloId === line.modeloId)

        if (!existing) {
          return [...current, { ...line, cantidad: 1 }]
        }

        return current.map((item) =>
          item.modeloId === line.modeloId
            ? { ...item, ...line, cantidad: Math.min(item.cantidad + 1, line.disponibles) }
            : item,
        )
      })
    }

    function increment(modeloId: number) {
      setLines((current) =>
        current.map((item) =>
          item.modeloId === modeloId
            ? { ...item, cantidad: Math.min(item.cantidad + 1, item.disponibles) }
            : item,
        ),
      )
    }

    function decrement(modeloId: number) {
      setLines((current) =>
        current
          .map((item) =>
            item.modeloId === modeloId ? { ...item, cantidad: item.cantidad - 1 } : item,
          )
          .filter((item) => item.cantidad > 0),
      )
    }

    function remove(modeloId: number) {
      setLines((current) => current.filter((item) => item.modeloId !== modeloId))
    }

    return {
      lines,
      totalItems: lines.reduce((sum, item) => sum + item.cantidad, 0),
      totalEstimado: lines.reduce(
        (sum, item) => sum + Number(item.precio) * item.cantidad,
        0,
      ),
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      increment,
      decrement,
      remove,
      clear: () => setLines([]),
    }
  }, [lines, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
