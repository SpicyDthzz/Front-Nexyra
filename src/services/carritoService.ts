const API_URL = 'http://localhost:8080/api'

export interface CarritoItem {
  id: number
  productoId: number
  productoNombre: string
  productoImagen: string | null
  precioUnitario: number
  cantidad: number
  subtotal: number
  stockDisponible: number
}

export interface CarritoResponse {
  items: CarritoItem[]
  total: number
  totalItems: number
}

export interface PedidoItem {
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface Pedido {
  id: number
  total: number
  estado: string
  fechaPedido: string
  items: PedidoItem[]
}

function headers(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// ─── Carrito ───
export async function getCarrito(token: string): Promise<CarritoResponse> {
  const res = await fetch(`${API_URL}/carrito`, { headers: headers(token) })
  if (!res.ok) throw new Error('Error al obtener el carrito')
  return res.json()
}

export async function agregarAlCarrito(
  token: string,
  productoId: number,
  cantidad: number = 1
): Promise<CarritoResponse> {
  const res = await fetch(`${API_URL}/carrito/agregar`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ productoId, cantidad }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Error al agregar al carrito')
  }
  return res.json()
}

export async function actualizarCantidad(
  token: string,
  itemId: number,
  cantidad: number
): Promise<CarritoResponse> {
  const res = await fetch(`${API_URL}/carrito/${itemId}`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ cantidad }),
  })
  if (!res.ok) throw new Error('Error al actualizar cantidad')
  return res.json()
}

export async function eliminarDelCarrito(
  token: string,
  itemId: number
): Promise<CarritoResponse> {
  const res = await fetch(`${API_URL}/carrito/${itemId}`, {
    method: 'DELETE',
    headers: headers(token),
  })
  if (!res.ok) throw new Error('Error al eliminar del carrito')
  return res.json()
}

export async function vaciarCarrito(token: string): Promise<void> {
  const res = await fetch(`${API_URL}/carrito/vaciar`, {
    method: 'DELETE',
    headers: headers(token),
  })
  if (!res.ok) throw new Error('Error al vaciar el carrito')
}

export async function confirmarPedido(token: string): Promise<Pedido> {
  const res = await fetch(`${API_URL}/pedidos/confirmar`, {
    method: 'POST',
    headers: headers(token),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Error al confirmar el pedido')
  }
  return res.json()
}

// ─── Pedidos ───
export async function getMisPedidos(token: string): Promise<Pedido[]> {
  const res = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
    headers: headers(token),
  })
  if (!res.ok) throw new Error('Error al obtener pedidos')
  return res.json()
}
