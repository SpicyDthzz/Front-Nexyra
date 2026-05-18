import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CarritoItem } from '@/types/cart.types'

interface GuestCartState {
  items: CarritoItem[]
  addItem: (item: CarritoItem) => void
  updateCantidad: (itemId: number, cantidad: number) => void
  removeItem: (itemId: number) => void
  clearCart: () => void
  total: () => number
  totalItems: () => number
}

export const useGuestCartStore = create<GuestCartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const items = get().items
        const existingIndex = items.findIndex((i) => i.productoId === item.productoId)
        if (existingIndex >= 0) {
          const updated = [...items]
          updated[existingIndex].cantidad += item.cantidad
          updated[existingIndex].subtotal = updated[existingIndex].cantidad * updated[existingIndex].precioUnitario
          set({ items: updated })
        } else {
          set({ items: [...items, item] })
        }
      },

      updateCantidad: (itemId, cantidad) => {
        const updated = get().items.map((i) =>
          i.id === itemId ? { ...i, cantidad, subtotal: cantidad * i.precioUnitario } : i
        )
        set({ items: updated })
      },

      removeItem: (itemId) => set({ items: get().items.filter((i) => i.id !== itemId) }),

      clearCart: () => set({ items: [] }),

      total: () => get().items.reduce((acc, i) => acc + i.subtotal, 0),

      totalItems: () => get().items.reduce((acc, i) => acc + i.cantidad, 0),
    }),
    { name: 'spicy_guest_cart' }
  )
)
