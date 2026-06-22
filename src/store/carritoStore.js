import { create } from 'zustand'

const useCarritoStore = create((set, get) => ({
  items: [],

  agregar: (producto) => {
    const items = get().items
    const existe = items.find(i => i.id === producto.id)
    if (existe) {
      set({ items: items.map(i => i.id === producto.id
        ? { ...i, cantidad: i.cantidad + 1 }
        : i
      )})
    } else {
      set({ items: [...items, { ...producto, cantidad: 1 }] })
    }
  },

  quitar: (id) => set({ items: get().items.filter(i => i.id !== id) }),

  limpiar: () => set({ items: [] }),

  total: () => get().items.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
}))

export default useCarritoStore