import api from '@/shared/services/api'
import { useAuthStore } from '@/shared/store/authStore'
import type { CarritoItem, CarritoResponse } from '@/types/cart.types'

const GUEST_CART_KEY = 'spicy_guest_cart'

function isAuth() {
  return useAuthStore.getState().isAuthenticated
}

function getGuestCarrito(): CarritoResponse {
  const cartStr = localStorage.getItem(GUEST_CART_KEY)
  const items: CarritoItem[] = cartStr ? JSON.parse(cartStr) : []
  const total = items.reduce((acc, item) => acc + item.subtotal, 0)
  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0)
  return { items, total, totalItems }
}

export async function getCarrito(): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.get('/carrito')
    return res.data
  }
  return getGuestCarrito()
}

export async function agregarAlCarrito(productoId: number, cantidad = 1): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.post('/carrito/agregar', { productoId, cantidad })
    return res.data
  }
  const cart = getGuestCarrito().items
  const existingIndex = cart.findIndex((i) => i.productoId === productoId)
  if (existingIndex >= 0) {
    cart[existingIndex].cantidad += cantidad
    cart[existingIndex].subtotal = cart[existingIndex].cantidad * cart[existingIndex].precioUnitario
  } else {
    const res = await api.get(`/productos/${productoId}`)
    const prod = res.data
    cart.push({
      id: Date.now(),
      productoId: prod.id,
      productoNombre: prod.nombre,
      productoImagen: prod.imagen,
      precioUnitario: prod.precio,
      cantidad,
      subtotal: prod.precio * cantidad,
      stockDisponible: prod.stock,
    })
  }
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart))
  return getGuestCarrito()
}

export async function actualizarCantidad(itemId: number, cantidad: number): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.put(`/carrito/${itemId}`, { cantidad })
    return res.data
  }
  const cart = getGuestCarrito().items
  const index = cart.findIndex((i) => i.id === itemId)
  if (index >= 0) {
    cart[index].cantidad = cantidad
    cart[index].subtotal = cart[index].cantidad * cart[index].precioUnitario
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart))
  }
  return getGuestCarrito()
}

export async function eliminarDelCarrito(itemId: number): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.delete(`/carrito/${itemId}`)
    return res.data
  }
  const items = getGuestCarrito().items.filter((i) => i.id !== itemId)
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
  return getGuestCarrito()
}

export async function vaciarCarrito(): Promise<void> {
  if (isAuth()) {
    await api.delete('/carrito/vaciar')
  } else {
    localStorage.removeItem(GUEST_CART_KEY)
  }
}

export { getGuestCarrito, GUEST_CART_KEY }
